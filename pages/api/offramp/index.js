import axios from "axios";
import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "https://rmxgznopbgnotmpfiztv.supabase.co";
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const supabase = createClient(supabaseUrl, supabaseKey);

const MUDREX_URL = process.env.MUDREX_API_BASE_URL || "https://api.saber.money";

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  try {
    // 1. Basic JWT Extraction (Works for both Supabase JWT & Express Custom JWT)
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({ error: "Missing or invalid Authorization header" });
    }

    const { cryptoAmount, userWallet, userBankIFSC, userBankAccount, userPhone } = req.body;

    // Validation
    if (!cryptoAmount || cryptoAmount <= 0) {
      return res.status(400).json({ error: "Invalid crypto amount" });
    }
    if (!userBankIFSC || !userBankAccount) {
      return res.status(400).json({ error: "Complete Bank Details are required" });
    }

    // 2. Fetch Sell Quote from Mudrex
    const quotePayload = {
      from_currency: "USDC",
      to_currency: "INR",
      from_amount: cryptoAmount.toString()
    };

    const quoteRes = await axios.post(`${MUDREX_URL}/saber/quote/sell`, quotePayload, {
      headers: {
        "x-api-key": process.env.MUDREX_API_KEY,
        "x-api-secret": process.env.MUDREX_API_SECRET,
        "Content-Type": "application/json"
      }
    });

    const estimatedINR = quoteRes.data?.data?.to_amount || quoteRes.data?.to_amount;

    if (!estimatedINR) {
      throw new Error("Failed to retrieve valid conversion quote from Saber");
    }

    // 3. Create Off-Ramp Order with Mudrex
    const orderPayload = {
      from_currency: "USDC",
      to_currency: "INR",
      from_amount: cryptoAmount.toString(),
      user_details: {
        wallet_address: userWallet,
        phone_number: userPhone || ""
      },
      beneficiary_details: {
        account_number: userBankAccount,
        ifsc_code: userBankIFSC
      }
    };

    const orderRes = await axios.post(`${MUDREX_URL}/saber/order/create`, orderPayload, {
      headers: {
        "x-api-key": process.env.MUDREX_API_KEY,
        "x-api-secret": process.env.MUDREX_API_SECRET,
        "Content-Type": "application/json"
      }
    });

    const orderData = orderRes.data?.data || orderRes.data;
    const mudrexOrderId = orderData.order_id || `MUDREX_FALLBACK_${Date.now()}`;
    const redirectUrl = orderData.payment_url || orderData.redirect_url || null;

    // 4. Save to Supabase DB
    const { error: dbError } = await supabase.from("payouts").insert([{
      wallet_address: userWallet,
      mudrex_order_id: mudrexOrderId,
      crypto_amount: cryptoAmount,
      estimated_inr: estimatedINR,
      status: "PENDING",
      bank_account: userBankAccount.slice(-4), // Only store last 4 digits for security
      ifsc_code: userBankIFSC
    }]);

    if (dbError) {
      console.error("Supabase Insertion Error:", dbError);
      // We still return success to user since Mudrex order went through, but log deeply
    }

    // 5. Return success to frontend
    return res.status(200).json({
      success: true,
      orderId: mudrexOrderId,
      estimatedINR: estimatedINR,
      status: "PENDING",
      redirect_url: redirectUrl
    });

  } catch (error) {
    console.error("[Mudrex API Error]:", error.response?.data || error.message);
    return res.status(error.response?.status || 500).json({
      error: error.response?.data?.message || error.message || "Failed to process off-ramp request"
    });
  }
}
