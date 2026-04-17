// components/NetworkSwitcher.jsx
// ─────────────────────────────────────────────────────────────────────────────
// Small banner that shows the current network and lets you switch to Sepolia
// or back to localhost with one click.
// Usage: import and drop into any page in components/Layout.jsx or directly.
// ─────────────────────────────────────────────────────────────────────────────
import { useState, useEffect } from "react";
import { useChainId } from "wagmi";

const NETWORKS = {
  1337: { name: "Localhost (Hardhat)", color: "#f59e0b", badge: "🟡 LOCAL" },
  11155111: { name: "Sepolia Testnet", color: "#3b82f6", badge: "🔵 SEPOLIA" },
};

const SEPOLIA_CHAIN_PARAMS = {
  chainId: "0xaa36a7",          // 11155111 in hex
  chainName: "Sepolia",
  nativeCurrency: { name: "Sepolia ETH", symbol: "ETH", decimals: 18 },
  rpcUrls: ["https://rpc.sepolia.org", "https://ethereum-sepolia-rpc.publicnode.com"],
  blockExplorerUrls: ["https://sepolia.etherscan.io"],
};

export default function NetworkSwitcher() {
  const chainId = useChainId();
  const [switching, setSwitching] = useState(false);
  const [error, setError] = useState("");

  const current = NETWORKS[chainId] || { name: `Unknown (${chainId})`, color: "#6b7280", badge: "⚪ UNKNOWN" };
  const isOnSepolia = chainId === 11155111;
  const isOnLocalhost = chainId === 1337;

  const switchToSepolia = async () => {
    if (!window.ethereum) return setError("MetaMask not found");
    setSwitching(true);
    setError("");
    try {
      await window.ethereum.request({
        method: "wallet_switchEthereumChain",
        params: [{ chainId: "0xaa36a7" }],
      });
    } catch (switchErr) {
      // Chain not added yet — add it
      if (switchErr.code === 4902) {
        try {
          await window.ethereum.request({
            method: "wallet_addEthereumChain",
            params: [SEPOLIA_CHAIN_PARAMS],
          });
        } catch (addErr) {
          setError("Could not add Sepolia: " + addErr.message);
        }
      } else if (switchErr.code !== 4001) {
        setError("Switch failed: " + switchErr.message);
      }
    } finally {
      setSwitching(false);
    }
  };

  const switchToLocalhost = async () => {
    if (!window.ethereum) return setError("MetaMask not found");
    setSwitching(true);
    setError("");
    try {
      await window.ethereum.request({
        method: "wallet_switchEthereumChain",
        params: [{ chainId: "0x539" }], // 1337 in hex
      });
    } catch (e) {
      if (e.code !== 4001) setError("Switch failed: " + e.message);
    } finally {
      setSwitching(false);
    }
  };

  return (
    <div style={{
      background: "linear-gradient(135deg, rgba(15,11,19,0.9) 0%, rgba(26,22,37,0.9) 100%)",
      border: `1px solid ${current.color}44`,
      borderRadius: "12px",
      padding: "12px 16px",
      display: "flex",
      flexWrap: "wrap",
      alignItems: "center",
      gap: "10px",
      marginBottom: "16px",
      backdropFilter: "blur(10px)",
    }}>
      {/* Current network badge */}
      <span style={{ fontWeight: 700, color: current.color, fontSize: "14px" }}>
        {current.badge} &nbsp;{current.name}
      </span>

      {/* Chain ID */}
      <span style={{ color: "#6b7280", fontSize: "12px" }}>
        Chain ID: {chainId}
      </span>

      {/* Switch buttons */}
      {!isOnSepolia && (
        <button
          onClick={switchToSepolia}
          disabled={switching}
          style={{
            padding: "6px 14px",
            borderRadius: "8px",
            background: "linear-gradient(135deg, #3b82f6, #06b6d4)",
            color: "#fff",
            fontWeight: 600,
            fontSize: "13px",
            border: "none",
            cursor: switching ? "not-allowed" : "pointer",
            opacity: switching ? 0.7 : 1,
          }}
        >
          {switching ? "Switching…" : "⚡ Use Sepolia (Buy/Send Crypto)"}
        </button>
      )}

      {!isOnLocalhost && (
        <button
          onClick={switchToLocalhost}
          disabled={switching}
          style={{
            padding: "6px 14px",
            borderRadius: "8px",
            background: "linear-gradient(135deg, #78716c, #57534e)",
            color: "#fff",
            fontWeight: 600,
            fontSize: "13px",
            border: "none",
            cursor: switching ? "not-allowed" : "pointer",
            opacity: switching ? 0.7 : 1,
          }}
        >
          {switching ? "Switching…" : "🖥️ Use Localhost (Hardhat)"}
        </button>
      )}

      {isOnSepolia && (
        <span style={{ color: "#22c55e", fontSize: "13px", fontWeight: 600 }}>
          ✅ Ready to Buy/Send Crypto!
        </span>
      )}

      {error && (
        <span style={{ color: "#ef4444", fontSize: "12px" }}>⚠️ {error}</span>
      )}
    </div>
  );
}
