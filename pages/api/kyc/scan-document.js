// pages/api/kyc/scan-document.js
// Server-side Google Vision OCR for KYC document scanning
// Accepts: multipart form data with 'image' (file) + 'docType' (string)
// Returns: extracted fields (name, dob, idNumber, address, rawText, confidence)

import { IncomingForm } from "formidable";
import fs from "fs";
import path from "path";

export const config = {
  api: { bodyParser: false }, // Required for file upload
};

// ── Google Vision helper (JWT via REST — no heavy SDK) ───────────────────────
async function getGoogleAccessToken() {
  const { SignJWT } = await import("jose");

  const privateKey = process.env.GOOGLE_VISION_PRIVATE_KEY?.replace(/\\n/g, "\n");
  const clientEmail = process.env.GOOGLE_VISION_CLIENT_EMAIL;

  if (!privateKey || !clientEmail) {
    throw new Error(
      "Missing GOOGLE_VISION_PRIVATE_KEY or GOOGLE_VISION_CLIENT_EMAIL in .env.local"
    );
  }

  // Import the PEM private key
  const { importPKCS8 } = await import("jose");
  const key = await importPKCS8(privateKey, "RS256");

  const now = Math.floor(Date.now() / 1000);
  const jwt = await new SignJWT({
    iss: clientEmail,
    scope: "https://www.googleapis.com/auth/cloud-vision",
    aud: "https://oauth2.googleapis.com/token",
    iat: now,
    exp: now + 3600,
  })
    .setProtectedHeader({ alg: "RS256" })
    .sign(key);

  const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer",
      assertion: jwt,
    }),
  });

  const tokenData = await tokenRes.json();
  if (!tokenData.access_token) {
    throw new Error("Failed to obtain access token: " + JSON.stringify(tokenData));
  }
  return tokenData.access_token;
}

async function callVisionOCR(base64Image, mimeType, accessToken) {
  const res = await fetch(
    "https://vision.googleapis.com/v1/images:annotate",
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        requests: [
          {
            image: { content: base64Image },
            features: [
              { type: "TEXT_DETECTION", maxResults: 1 },
              { type: "DOCUMENT_TEXT_DETECTION", maxResults: 1 },
            ],
          },
        ],
      }),
    }
  );

  const data = await res.json();
  if (data.error) throw new Error(data.error.message);

  const annotation =
    data.responses?.[0]?.fullTextAnnotation?.text ||
    data.responses?.[0]?.textAnnotations?.[0]?.description ||
    "";
  return annotation;
}

// ── Document parsers ─────────────────────────────────────────────────────────

function parseAadhaar(text) {
  const lines = text.split("\n").map((l) => l.trim()).filter(Boolean);

  // Aadhaar number: 4-4-4 digits
  const aadhaarMatch = text.match(/\d{4}\s+\d{4}\s+\d{4}/);
  const aadhaarNumber = aadhaarMatch
    ? aadhaarMatch[0].replace(/\s+/g, " ")
    : null;

  // DOB: DD/MM/YYYY or DOB: DD-MM-YYYY
  const dobMatch = text.match(
    /(?:DOB|Date of Birth|D\.O\.B)[:\s]+(\d{1,2}[\/\-]\d{1,2}[\/\-]\d{4})/i
  ) || text.match(/(\d{2}[\/\-]\d{2}[\/\-]\d{4})/);
  const dob = dobMatch ? dobMatch[1] : null;

  // Gender
  const gender =
    /\bMALE\b/i.test(text) ? "Male" : /\bFEMALE\b/i.test(text) ? "Female" : null;

  // Name: usually on a line above "DOB" or after "To"
  let name = null;
  for (let i = 0; i < lines.length; i++) {
    if (/government of india/i.test(lines[i])) continue;
    if (/aadhaar/i.test(lines[i])) continue;
    if (/\d/.test(lines[i])) continue; // skip lines with numbers
    if (lines[i].length > 3 && lines[i].length < 60 && /^[A-Za-z\s]+$/.test(lines[i])) {
      name = lines[i];
      break;
    }
  }

  // Address: multi-line block after name/gender
  let addressLines = [];
  let capturing = false;
  for (const line of lines) {
    if (/\d{4}\s+\d{4}\s+\d{4}/.test(line)) break; // stop at Aadhaar number
    if (dob && line.includes(dob.split("/")[0])) capturing = true;
    if (capturing && line.length > 5) addressLines.push(line);
  }
  const address = addressLines.join(", ").replace(/DOB.*/, "").trim() || null;

  return { name, dob, idNumber: aadhaarNumber, gender, address };
}

function parsePAN(text) {
  // PAN format: 5 letters + 4 digits + 1 letter (e.g. ABCDE1234F)
  const panMatch = text.match(/[A-Z]{5}[0-9]{4}[A-Z]/);
  const panNumber = panMatch ? panMatch[0] : null;

  const lines = text.split("\n").map((l) => l.trim()).filter(Boolean);

  // DOB
  const dobMatch = text.match(/(\d{2}\/\d{2}\/\d{4})/);
  const dob = dobMatch ? dobMatch[1] : null;

  // Name: usually on lines labelled "Name" or between IT dept header and PAN number
  let name = null;
  for (let i = 0; i < lines.length; i++) {
    if (/name/i.test(lines[i]) && lines[i + 1]) {
      name = lines[i + 1].trim();
      break;
    }
    if (
      lines[i].length > 3 &&
      lines[i].length < 50 &&
      /^[A-Z\s]+$/.test(lines[i]) &&
      !/INCOME|TAX|DEPT|GOVT|INDIA|PERMANENT|ACCOUNT/i.test(lines[i])
    ) {
      name = lines[i];
    }
  }

  // Father's name: line after name
  let fatherName = null;
  for (let i = 0; i < lines.length; i++) {
    if (/father/i.test(lines[i]) && lines[i + 1]) {
      fatherName = lines[i + 1].trim();
      break;
    }
  }

  return { name, dob, idNumber: panNumber, fatherName, address: null };
}

function parsePassport(text) {
  // MRZ line: P<IND...
  const mrzMatch = text.match(/P<([A-Z]{3})([A-Z<]+)<<([A-Z<]+)/);
  let name = null;
  if (mrzMatch) {
    const surname = mrzMatch[2].replace(/</g, " ").trim();
    const given = mrzMatch[3].replace(/</g, " ").trim();
    name = `${given} ${surname}`.trim();
  }

  // Passport number
  const passportMatch = text.match(/[A-Z][0-9]{7}/);
  const idNumber = passportMatch ? passportMatch[0] : null;

  // DOB from MRZ: YYMMDD
  const dobMrzMatch = text.match(/(\d{7})[MF<](\d{6})/);
  let dob = null;
  if (dobMrzMatch) {
    const raw = dobMrzMatch[2];
    const yy = parseInt(raw.substring(0, 2));
    const mm = raw.substring(2, 4);
    const dd = raw.substring(4, 6);
    const year = yy > 30 ? 1900 + yy : 2000 + yy;
    dob = `${dd}/${mm}/${year}`;
  } else {
    const dobMatch = text.match(/(?:DOB|Date of Birth)[:\s]+(\d{1,2}[\/\-]\d{1,2}[\/\-]\d{4})/i);
    dob = dobMatch ? dobMatch[1] : null;
  }

  return { name, dob, idNumber, address: null };
}

function parseDrivingLicence(text) {
  // DL number patterns: MH-14-20XX-XXXXXXX or similar
  const dlMatch = text.match(/[A-Z]{2}[-\s]?\d{2}[-\s]?\d{4}[-\s]?\d{7}/);
  const idNumber = dlMatch ? dlMatch[0].replace(/\s/g, "") : null;

  const dobMatch = text.match(
    /(?:DOB|D\.O\.B|Date of Birth)[:\s]+(\d{1,2}[\/\-]\d{1,2}[\/\-]\d{4})/i
  );
  const dob = dobMatch ? dobMatch[1] : null;

  const lines = text.split("\n").map((l) => l.trim()).filter(Boolean);
  let name = null;
  for (const line of lines) {
    if (/name/i.test(line)) continue;
    if (line.length > 3 && line.length < 55 && /^[A-Za-z\s]+$/.test(line)) {
      name = line;
      break;
    }
  }

  // Address block
  let address = null;
  const addrMatch = text.match(/(?:Address|Add)[:\s]+([^\n]+(?:\n[^\n]+){0,3})/i);
  if (addrMatch) address = addrMatch[1].replace(/\n/g, ", ").trim();

  return { name, dob, idNumber, address };
}

function parseGeneric(text) {
  const dobMatch = text.match(/(\d{2}[\/\-]\d{2}[\/\-]\d{4})/);
  const lines = text.split("\n").map((l) => l.trim()).filter(Boolean);
  let name = null;
  for (const line of lines) {
    if (line.length > 3 && line.length < 55 && /^[A-Za-z\s]+$/.test(line)) {
      name = line;
      break;
    }
  }
  return { name, dob: dobMatch?.[1] || null, idNumber: null, address: null };
}

function parseByDocType(text, docType) {
  const t = text; // full OCR text
  switch (docType) {
    case "aadhaar": return parseAadhaar(t);
    case "pan":     return parsePAN(t);
    case "passport": return parsePassport(t);
    case "dl":      return parseDrivingLicence(t);
    default:        return parseGeneric(t);
  }
}

// ── Confidence score ──────────────────────────────────────────────────────────
function calcConfidence(fields) {
  const keys = ["name", "dob", "idNumber"];
  const filled = keys.filter((k) => !!fields[k]).length;
  return Math.round((filled / keys.length) * 100);
}

// ── Main handler ──────────────────────────────────────────────────────────────
export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  try {
    // Parse multipart form
    const form = new IncomingForm({ keepExtensions: true, maxFileSize: 10 * 1024 * 1024 });
    const { fields, files } = await new Promise((resolve, reject) => {
      form.parse(req, (err, f, fi) =>
        err ? reject(err) : resolve({ fields: f, files: fi })
      );
    });

    const docType = (Array.isArray(fields.docType) ? fields.docType[0] : fields.docType) || "generic";
    const imageFile = Array.isArray(files.image) ? files.image[0] : files.image;

    if (!imageFile) {
      return res.status(400).json({ error: "No image file provided" });
    }

    // Read file and encode to base64
    const fileBuffer = fs.readFileSync(imageFile.filepath || imageFile.path);
    const base64Image = fileBuffer.toString("base64");
    const mimeType = imageFile.mimetype || imageFile.type || "image/jpeg";

    // Validate file type
    const allowed = ["image/jpeg", "image/png", "image/webp", "image/bmp", "image/gif"];
    if (!allowed.includes(mimeType)) {
      return res.status(400).json({
        error: "Unsupported file type. Please upload JPG, PNG, or WEBP.",
      });
    }

    // Get Google access token
    const accessToken = await getGoogleAccessToken();

    // Call Vision API
    const rawText = await callVisionOCR(base64Image, mimeType, accessToken);

    if (!rawText || rawText.length < 5) {
      return res.status(200).json({
        success: false,
        error: "No text detected in the image. Please ensure the image is clear and well-lit.",
        rawText: "",
        fields: {},
        confidence: 0,
      });
    }

    // Parse fields
    const extractedFields = parseByDocType(rawText, docType.toLowerCase());
    const confidence = calcConfidence(extractedFields);

    return res.status(200).json({
      success: true,
      docType,
      rawText,
      fields: extractedFields,
      confidence,
    });

  } catch (err) {
    console.error("Vision API error:", err);

    if (err.message?.includes("Missing GOOGLE_VISION")) {
      return res.status(500).json({
        error: "Google Vision credentials not configured. Check .env.local.",
      });
    }

    return res.status(500).json({ error: err.message || "Internal server error" });
  }
}
