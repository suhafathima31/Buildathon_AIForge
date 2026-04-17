import { localhost } from "wagmi/chains";

// ✅ Import Sepolia chain for live demo
import { sepolia } from "wagmi/chains";
import { getDefaultConfig } from "@rainbow-me/rainbowkit";

export const config = getDefaultConfig({
  appName: process.env.NEXT_PUBLIC_APP_NAME || "CryptoPaymentGateway",

  // WalletConnect project ID
  projectId: "8b8afeeb851fe2c793314e42b58498c1",

  // ✅ Both localhost (Hardhat) and Sepolia are now supported.
  // RainbowKit will show a network switcher automatically.
  chains: [sepolia, localhost],
  ssr: true,
});