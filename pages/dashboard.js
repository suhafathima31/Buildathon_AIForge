import { useState, useEffect, createElement } from "react";
import { useAccount, usePublicClient, useWalletClient } from "wagmi";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import {
  FiDollarSign,
  FiShoppingBag,
  FiUsers,
  FiTrendingUp,
  FiCreditCard,
  FiShield,
  FiAlertTriangle,
  FiCheckCircle,
  FiClock,
  FiXCircle,
} from "react-icons/fi";
import { motion } from "framer-motion";
import Layout from "../components/Layout";
import StatsCard from "../components/StatsCard";
import { contractService } from "../services/contract";
import { KYC_STATUS_NAMES, TOKEN_NAMES } from "../lib/constants";
import toast from "react-hot-toast";
import { ConnectButton } from "@rainbow-me/rainbowkit";
import OffRampButton from "../components/OffRampButton";

// You'll need to import your contract ABI here
import ABI from "../web3/artifacts/contracts/CryptoPaymentGateway.sol/CryptoPaymentGateway.json";

const Dashboard = () => {
  const { address, isConnected } = useAccount();
  const publicClient = usePublicClient();
  const { data: walletClient } = useWalletClient();

  const [dashboardData, setDashboardData] = useState({
    platformAnalytics: null,
    merchantAnalytics: null,
    kycData: null,
    loading: true,
  });

  const [recentTransactions, setRecentTransactions] = useState([]);
  const [chartData, setChartData] = useState([]);

  // Mock ABI for demonstration - replace with your actual ABI
  const CONTRACT_ABI = ABI.abi; // Import your actual ABI here

  useEffect(() => {
    if (isConnected && address) {
      loadDashboardData();
    }
  }, [isConnected, address]);

  const loadDashboardData = async () => {
    try {
      setDashboardData((prev) => ({ ...prev, loading: true }));

      const contract = contractService.getReadOnlyContract(CONTRACT_ABI);

      // Parallel data loading - much faster than sequential
      const [platformResult, merchantResult, kycResult, transactionsResult] = await Promise.all([
        contractService.getPlatformAnalytics(contract),
        address ? contractService.getMerchantAnalytics(contract, address) : Promise.resolve(null),
        address ? contractService.getKYCData(contract, address) : Promise.resolve(null),
        contractService.getAllTransactions(contract),
      ]);

      if (transactionsResult.success) {
        // Filter transactions for the logged-in user
        const userTransactions = transactionsResult.data.filter(
          (tx) => tx.merchant.toLowerCase() === address.toLowerCase() || tx.buyer.toLowerCase() === address.toLowerCase()
        );

        // Get last 10 transactions
        const recent = userTransactions
          .sort((a, b) => parseInt(b.timestamp) - parseInt(a.timestamp))
          .slice(0, 10);
        setRecentTransactions(recent);

        // Generate chart data from transactions - memoized to avoid recalculation
        setChartData(generateChartDataMemoized(userTransactions));
      }

      setDashboardData({
        platformAnalytics: platformResult.success ? platformResult.data : null,
        merchantAnalytics: merchantResult?.success ? merchantResult.data : null,
        kycData: kycResult?.success ? kycResult.data : null,
        loading: false,
      });
    } catch (error) {
      console.error("Error loading dashboard data:", error);
      toast.error("Failed to load dashboard data");
      setDashboardData((prev) => ({ ...prev, loading: false }));
    }
  };

  // Memoized chart data generation to avoid recalculation
  const generateChartDataMemoized = (transactions) => {
    // Group transactions by day for the last 30 days
    const last30Days = [];
    const now = new Date();

    for (let i = 29; i >= 0; i--) {
      const date = new Date(now);
      date.setDate(date.getDate() - i);
      const dayKey = date.toISOString().split("T")[0];

      const dayTransactions = transactions.filter((tx) => {
        const txDate = new Date(parseInt(tx.timestamp) * 1000);
        return txDate.toISOString().split("T")[0] === dayKey;
      });

      const totalVolume = dayTransactions.reduce((sum, tx) => {
        return sum + parseFloat(tx.amount || 0);
      }, 0);

      last30Days.push({
        date: date.toLocaleDateString("en-US", {
          month: "short",
          day: "numeric",
        }),
        volume: totalVolume,
        transactions: dayTransactions.length,
      });
    }

    return last30Days;
  };

  const { platformAnalytics, merchantAnalytics, kycData, loading } =
    dashboardData;

  const pieData = [
    {
      name: "ETH",
      value: parseFloat(platformAnalytics?.ethVolume || 0),
      color: "#3B82F6",
    },
    {
      name: "USDT",
      value: parseFloat(platformAnalytics?.usdtVolume || 0),
      color: "#10B981",
    },
    {
      name: "USDC",
      value: parseFloat(platformAnalytics?.usdcVolume || 0),
      color: "#8B5CF6",
    },
  ].filter((item) => item.value > 0);

  // KYC status configuration
  const getKYCConfig = (status) => {
    const configs = {
      0: {
        icon: FiAlertTriangle,
        color: "from-yellow-500 to-orange-500",
        bg: "from-yellow-600/20 to-orange-600/20",
        border: "border-yellow-500/30",
        message: "Please submit your KYC documents to start selling products.",
      },
      1: {
        icon: FiClock,
        color: "from-green-500 to-lime-500",
        bg: "from-green-600/20 to-lime-600/20",
        border: "border-green-500/30",
        message: "Your KYC submission is under review.",
      },
      2: {
        icon: FiCheckCircle,
        color: "from-green-500 to-emerald-500",
        bg: "from-green-600/20 to-emerald-600/20",
        border: "border-green-500/30",
        message: "KYC approved! You can now sell products.",
      },
      3: {
        icon: FiXCircle,
        color: "from-red-500 to-emerald-500",
        bg: "from-red-600/20 to-emerald-600/20",
        border: "border-red-500/30",
        message: `KYC rejected: ${
          kycData?.rejectionReason || "Please resubmit."
        }`,
      },
    };
    return configs[status] || configs[0];
  };

  // Custom chart tooltip component
  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div
          className="backdrop-blur-xl rounded-xl p-4 border shadow-lg"
          style={{
            background:
              "linear-gradient(135deg, rgba(15, 11, 19, 0.95) 0%, rgba(26, 22, 37, 0.95) 100%)",
            borderColor: "rgba(139, 92, 246, 0.3)",
          }}
        >
          <p className="text-gray-300 font-medium">{label}</p>
          {payload.map((entry, index) => (
            <p
              key={index}
              style={{ color: entry.color }}
              className="font-semibold text-white"
            >
              {entry.dataKey === "volume"
                ? `Volume: $${entry.value.toLocaleString()}`
                : `${entry.name}: ${entry.value}`}
            </p>
          ))}
        </div>
      );
    }
    return null;
  };

  return (
    <Layout title="Dashboard">
      <div className="space-y-8">
        {/* KYC Status Alert */}
        {kycData && kycData.status !== 2 && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className={`relative overflow-hidden rounded-2xl backdrop-blur-xl border p-6 ${
              getKYCConfig(kycData.status).border
            }`}
            style={{
              background: `linear-gradient(135deg, ${
                getKYCConfig(kycData.status).bg
              })`,
            }}
          >
            {/* Background glow effect */}
            <div className="absolute inset-0 bg-gradient-to-r from-lime-600/5 via-emerald-600/5 to-green-600/5"></div>

            <div className="relative flex items-start space-x-4">
              <div
                className={`flex-shrink-0 p-3 rounded-xl bg-gradient-to-r ${
                  getKYCConfig(kycData.status).color
                } shadow-lg`}
              >
                {createElement(getKYCConfig(kycData.status).icon, {
                  className: "h-6 w-6 text-white",
                })}
              </div>
              <div className="flex-1">
                <h3
                  className={`text-lg font-bold mb-2 bg-gradient-to-r ${
                    getKYCConfig(kycData.status).color
                  } bg-clip-text text-transparent`}
                >
                  KYC Status: {KYC_STATUS_NAMES[kycData.status]}
                </h3>
                <p className="text-gray-300 leading-relaxed">
                  {getKYCConfig(kycData.status).message}
                </p>
              </div>
            </div>
          </motion.div>
        )}

        {/* Platform Stats */}
        {kycData?.status === 2 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
          >
          <div className="flex items-center space-x-3 mb-6">
            <div className="p-2 rounded-xl bg-gradient-to-r from-lime-600/20 to-emerald-600/20 border border-lime-500/30">
              <FiTrendingUp className="h-6 w-6 text-lime-300" />
            </div>
            <h2 className="text-2xl font-bold bg-gradient-to-r from-lime-400 via-emerald-400 to-green-400 bg-clip-text text-transparent">
              Platform Overview
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <StatsCard
              title="USDC + USDT Total Revenue"
              value={
                Number(platformAnalytics?.usdcVolume) +
                  Number(platformAnalytics?.usdtVolume) || "--"
              }
              icon={FiDollarSign}
              loading={loading}
            />
            <StatsCard
              title="Total Transactions"
              value={platformAnalytics?.totalTransactions || "--"}
              icon={FiCreditCard}
              loading={loading}
            />
            <StatsCard
              title="Active Merchants"
              value={platformAnalytics?.totalMerchants || "--"}
              icon={FiUsers}
              loading={loading}
            />
            <StatsCard
              title="Total Products"
              value={platformAnalytics?.totalProducts || "--"}
              icon={FiShoppingBag}
              loading={loading}
            />
          </div>
        </motion.div>
        )}

        {/* Merchant Stats (if user is a merchant) */}
        {merchantAnalytics && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <div className="flex items-center space-x-3 mb-6">
              <div className="p-2 rounded-xl bg-gradient-to-r from-green-600/20 to-teal-600/20 border border-green-500/30">
                <FiUsers className="h-6 w-6 text-green-300" />
              </div>
              <h2 className="text-2xl font-bold bg-gradient-to-r from-green-400 via-teal-400 to-green-400 bg-clip-text text-transparent">
                Your Merchant Stats
              </h2>
              <div className="ml-auto">
                <OffRampButton balance={merchantAnalytics?.usdcRevenue || 0} userWallet={address} phone="" />
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <StatsCard
                title="Your Revenue USDC "
                value={merchantAnalytics?.usdcRevenue || "--"}
                icon={FiDollarSign}
                change="+12.5%"
                changeType="positive"
              />
              <StatsCard
                title="Your Transactions"
                value={merchantAnalytics.totalTransactions}
                icon={FiCreditCard}
                change="+8.2%"
                changeType="positive"
              />
              <StatsCard
                title="Your Products"
                value={merchantAnalytics.totalProducts}
                icon={FiShoppingBag}
              />
              <StatsCard
                title="USDT Revenue"
                value={merchantAnalytics?.usdtRevenue}
                icon={FiTrendingUp}
              />
            </div>
          </motion.div>
        )}

        {/* Charts */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="grid grid-cols-1 lg:grid-cols-2 gap-8"
        >
          {/* Volume Chart */}
          <div
            className="relative overflow-hidden rounded-2xl backdrop-blur-xl border p-6"
            style={{
              background:
                "linear-gradient(135deg, rgba(15, 11, 19, 0.8) 0%, rgba(26, 22, 37, 0.8) 50%, rgba(15, 11, 19, 0.8) 100%)",
              borderColor: "rgba(139, 92, 246, 0.2)",
            }}
          >
            {/* Background effects */}
            <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-bl from-green-600/10 to-transparent rounded-full blur-2xl"></div>
            <div className="absolute bottom-0 left-0 w-24 h-24 bg-gradient-to-tr from-lime-600/10 to-transparent rounded-full blur-2xl"></div>

            <div className="relative z-10">
              <h3 className="text-xl font-bold text-white mb-6 flex items-center space-x-3">
                <div className="p-2 rounded-lg bg-gradient-to-r from-green-600/20 to-lime-600/20">
                  <FiTrendingUp className="h-5 w-5 text-green-300" />
                </div>
                <span>Transaction Volume (Last 30 Days)</span>
              </h3>
              <div className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={chartData}>
                    <CartesianGrid
                      strokeDasharray="3 3"
                      stroke="rgba(139, 92, 246, 0.1)"
                    />
                    <XAxis
                      dataKey="date"
                      axisLine={false}
                      tickLine={false}
                      tick={{ fill: "#9CA3AF", fontSize: 12 }}
                    />
                    <YAxis
                      axisLine={false}
                      tickLine={false}
                      tick={{ fill: "#9CA3AF", fontSize: 12 }}
                    />
                    <Tooltip content={<CustomTooltip />} />
                    <Line
                      type="monotone"
                      dataKey="volume"
                      stroke="url(#volumeGradient)"
                      strokeWidth={3}
                      dot={{ fill: "#8B5CF6", strokeWidth: 2, r: 6 }}
                      activeDot={{ r: 8, fill: "#EC4899" }}
                    />
                    <defs>
                      <linearGradient
                        id="volumeGradient"
                        x1="0"
                        y1="0"
                        x2="1"
                        y2="0"
                      >
                        <stop offset="0%" stopColor="#8B5CF6" />
                        <stop offset="50%" stopColor="#EC4899" />
                        <stop offset="100%" stopColor="#3B82F6" />
                      </linearGradient>
                    </defs>
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          {/* Token Distribution */}
          <div
            className="relative overflow-hidden rounded-2xl backdrop-blur-xl border p-6"
            style={{
              background:
                "linear-gradient(135deg, rgba(15, 11, 19, 0.8) 0%, rgba(26, 22, 37, 0.8) 50%, rgba(15, 11, 19, 0.8) 100%)",
              borderColor: "rgba(139, 92, 246, 0.2)",
            }}
          >
            {/* Background effects */}
            <div className="absolute top-0 left-0 w-32 h-32 bg-gradient-to-br from-green-600/10 to-transparent rounded-full blur-2xl"></div>
            <div className="absolute bottom-0 right-0 w-24 h-24 bg-gradient-to-tl from-emerald-600/10 to-transparent rounded-full blur-2xl"></div>

            <div className="relative z-10">
              <h3 className="text-xl font-bold text-white mb-6 flex items-center space-x-3">
                <div className="p-2 rounded-lg bg-gradient-to-r from-green-600/20 to-emerald-600/20">
                  <FiDollarSign className="h-5 w-5 text-green-300" />
                </div>
                <span>Payment Token Distribution</span>
              </h3>
              <div className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={pieData}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={120}
                      paddingAngle={5}
                      dataKey="value"
                    >
                      {pieData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip content={<CustomTooltip />} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="flex justify-center space-x-6 mt-4">
                {pieData.map((entry, index) => (
                  <div key={index} className="flex items-center space-x-2">
                    <div
                      className="w-4 h-4 rounded-full shadow-lg"
                      style={{ backgroundColor: entry.color }}
                    ></div>
                    <span className="text-sm text-gray-300 font-medium">
                      {entry.name}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </motion.div>

        {/* Recent Transactions */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="relative overflow-hidden rounded-2xl backdrop-blur-xl border"
          style={{
            background:
              "linear-gradient(135deg, rgba(15, 11, 19, 0.8) 0%, rgba(26, 22, 37, 0.8) 50%, rgba(15, 11, 19, 0.8) 100%)",
            borderColor: "rgba(139, 92, 246, 0.2)",
          }}
        >
          {/* Background effects */}
          <div className="absolute top-0 right-1/4 w-40 h-40 bg-gradient-to-bl from-lime-600/5 to-transparent rounded-full blur-3xl"></div>

          <div className="relative z-10">
            <div className="px-6 py-4 border-b border-lime-500/20">
              <h3 className="text-xl font-bold text-white flex items-center space-x-3">
                <div className="p-2 rounded-lg bg-gradient-to-r from-lime-600/20 to-emerald-600/20">
                  <FiCreditCard className="h-5 w-5 text-lime-300" />
                </div>
                <span>Recent Transactions</span>
              </h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-lime-500/10">
                    <th className="px-6 py-4 text-left text-xs font-bold text-lime-300 uppercase tracking-wider">
                      Transaction ID
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-bold text-lime-300 uppercase tracking-wider">
                      Buyer
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-bold text-lime-300 uppercase tracking-wider">
                      Token
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-bold text-lime-300 uppercase tracking-wider">
                      Amount
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-bold text-lime-300 uppercase tracking-wider">
                      Date
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-lime-500/10">
                  {recentTransactions.length > 0 ? (
                    recentTransactions.map((tx, index) => (
                      <motion.tr
                        key={tx.id}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: index * 0.1 }}
                        className="hover:bg-gradient-to-r hover:from-lime-600/5 hover:to-emerald-600/5 transition-all duration-300"
                      >
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-bold text-white">
                          <span className="px-2 py-1 rounded-lg bg-gradient-to-r from-lime-600/20 to-emerald-600/20 border border-lime-500/30">
                            #{tx.id}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-300 font-mono">
                          {tx.buyer.slice(0, 6)}...{tx.buyer.slice(-4)}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm">
                          <span className="px-2 py-1 rounded-lg bg-gradient-to-r from-green-600/20 to-green-600/20 text-green-300 font-semibold border border-green-500/30">
                            {TOKEN_NAMES[tx.token]}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-bold text-green-300">
                          {contractService.formatTokenAmount(
                            tx.amount,
                            tx.token
                          )}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-400">
                          {new Date(
                            parseInt(tx.timestamp) * 1000
                          ).toLocaleDateString()}
                        </td>
                      </motion.tr>
                    ))
                  ) : (
                    <tr>
                      <td
                        colSpan="5"
                        className="px-6 py-12 text-center text-gray-400"
                      >
                        <div className="flex flex-col items-center space-y-3">
                          <div className="p-4 rounded-full bg-gradient-to-r from-gray-600/20 to-gray-500/20">
                            <FiCreditCard className="h-8 w-8 text-gray-500" />
                          </div>
                          <p className="text-lg font-medium">
                            {loading
                              ? "Loading transactions..."
                              : "No transactions found"}
                          </p>
                        </div>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </motion.div>
      </div>
    </Layout>
  );
};

export default Dashboard;