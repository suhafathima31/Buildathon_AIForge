// lib/constants.js
// ─────────────────────────────────────────────────────────────────────────────
// Multi-network contract addresses
//
// After deploying to Sepolia, add these env vars to your .env.local:
//   NEXT_PUBLIC_SEPOLIA_PAYMENT_GATEWAY_ADDRESS=0x...
//   NEXT_PUBLIC_SEPOLIA_USDT_ADDRESS=0x...
//   NEXT_PUBLIC_SEPOLIA_USDC_ADDRESS=0x...
// ─────────────────────────────────────────────────────────────────────────────

// ✅ Per-network address map
export const NETWORK_ADDRESSES = {
  // Local Hardhat node (chainId 1337)
  localhost: {
    PAYMENT_GATEWAY:
      process.env.NEXT_PUBLIC_PAYMENT_GATEWAY_ADDRESS ||
      "0xCf7Ed3AccA5a467e9e704C703E8D87F634fB0Fc9", // ✅
    USDT:
      process.env.NEXT_PUBLIC_USDT_ADDRESS ||
      "0xe7f1725E7734CE288F8367e1Bb143E90bb3F0512", // ✅
    USDC:
      process.env.NEXT_PUBLIC_USDC_ADDRESS ||
      "0x9fE46736679d2D9a65F0992F2272dE9f3c7fa6e0",
  },

  // ✅ Sepolia Testnet (chainId 11155111)
  // Fill these in after running: npx hardhat run scripts/deploy-sepolia.js --network sepolia
  sepolia: {
    PAYMENT_GATEWAY:
      process.env.NEXT_PUBLIC_SEPOLIA_PAYMENT_GATEWAY_ADDRESS || "",
    USDT: process.env.NEXT_PUBLIC_SEPOLIA_USDT_ADDRESS || "",
    USDC: process.env.NEXT_PUBLIC_SEPOLIA_USDC_ADDRESS || "",
  },
};

// ─────────────────────────────────────────────────────────────────────────────
// Helper: resolve addresses by chainId at runtime
// chainId 1337  → localhost (Hardhat)
// chainId 11155111 → sepolia
// ─────────────────────────────────────────────────────────────────────────────
export function getContractAddresses(chainId) {
  const id = Number(chainId);
  if (id === 11155111) return NETWORK_ADDRESSES.sepolia;
  // Default to localhost for Hardhat
  return NETWORK_ADDRESSES.localhost;
}

// ─────────────────────────────────────────────────────────────────────────────
// Backward-compatible flat export used throughout the existing codebase.
// Reads NEXT_PUBLIC_NETWORK from .env.local ("localhost" | "sepolia").
// ─────────────────────────────────────────────────────────────────────────────
const activeNetwork = process.env.NEXT_PUBLIC_NETWORK || "localhost";
export const CONTRACT_ADDRESSES =
  NETWORK_ADDRESSES[activeNetwork] || NETWORK_ADDRESSES.localhost;

// Helper function to get token address based on network
export const getTokenAddress = (tokenSymbol) => {
  const networkName = process.env.NEXT_PUBLIC_NETWORK || "localhost";
  return (NETWORK_ADDRESSES[networkName] || NETWORK_ADDRESSES.localhost)[
    tokenSymbol
  ];
};

// ─────────────────────────────────────────────────────────────────────────────
// Payment Tokens
// ─────────────────────────────────────────────────────────────────────────────
export const PAYMENT_TOKENS = {
  ETH: 0,
  USDT: 1,
  USDC: 2,
};

export const TOKEN_NAMES = {
  0: "ETH",
  1: "USDT",
  2: "USDC",
};

// Token configurations
export const TOKEN_CONFIG = {
  ETH: {
    symbol: "ETH",
    name: "Ethereum",
    decimals: 18,
    color: "#627EEA",
    icon: "⚡",
    address: null, // Native token
  },
  USDT: {
    symbol: "USDT",
    name: "Tether USD",
    decimals: 6,
    color: "#26A17B",
    icon: "💵",
    getAddress: () => getTokenAddress("USDT"),
  },
  USDC: {
    symbol: "USDC",
    name: "USD Coin",
    decimals: 6,
    color: "#2775CA",
    icon: "💰",
    getAddress: () => getTokenAddress("USDC"),
  },
};

// KYC Status
export const KYC_STATUS = {
  NotSubmitted: 0,
  Pending: 1,
  Approved: 2,
  Rejected: 3,
  Cancelled: 4,
};

export const KYC_STATUS_NAMES = {
  0: "Not Submitted",
  1: "Pending",
  2: "Approved",
  3: "Rejected",
  4: "Cancelled",
};

// Product Status
export const PRODUCT_STATUS = {
  Active: 0,
  Deactivated: 1,
  Paused: 2,
};

export const PRODUCT_STATUS_NAMES = {
  0: "Active",
  1: "Deactivated",
  2: "Paused",
};

// Pinata Configuration
export const PINATA_CONFIG = {
  API_KEY: process.env.NEXT_PUBLIC_PINATA_API_KEY,
  SECRET_KEY: process.env.NEXT_PUBLIC_PINATA_SECRET_API_KEY,
  JWT: process.env.NEXT_PUBLIC_PINATA_JWT,
  GATEWAY: process.env.NEXT_PUBLIC_PINATA_GATEWAY,
};

// Fee Constants
export const MAX_FEE_RATE = 1000; // 10%
export const PAYOUT_INTERVAL = 7 * 24 * 60 * 60; // 7 days in seconds

// Validation function to check if all required addresses are set
export const validateContractAddresses = () => {
  const addresses = getContractAddresses(
    typeof window !== "undefined"
      ? window.__chainId || 1337
      : Number(process.env.NEXT_PUBLIC_CHAIN_ID) || 1337,
  );
  const issues = [];

  if (!addresses.PAYMENT_GATEWAY)
    issues.push("PAYMENT_GATEWAY address is missing");
  if (!addresses.USDT) issues.push("USDT address is missing");
  if (!addresses.USDC) issues.push("USDC address is missing");

  if (issues.length > 0) {
    console.warn("⚠️ Contract address issues:", issues);
    console.warn("Please check your .env.local file");
  }

  return issues.length === 0;
};

// Debug function to log current configuration
export const debugConfiguration = () => {
  console.log("🔧 Contract Configuration:");
  console.log("  Network:", process.env.NEXT_PUBLIC_NETWORK || "localhost");
  console.log("  Payment Gateway:", CONTRACT_ADDRESSES.PAYMENT_GATEWAY);
  console.log("  USDT Address:", getTokenAddress("USDT"));
  console.log("  USDC Address:", getTokenAddress("USDC"));

  validateContractAddresses();
};
