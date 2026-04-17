import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FiCheck, FiX, FiShield } from 'react-icons/fi';

const KYCSection = () => {
  const [requests, setRequests] = useState([
    { id: 1, name: "Alice Johnson", address: "0x1234...abcd", status: "Pending" },
    { id: 2, name: "Bob Smith", address: "0x5678...efgh", status: "Pending" },
    { id: 3, name: "Charlie Davis", address: "0x9abc...ijkl", status: "Approved" },
    { id: 4, name: "Diana Prince", address: "0xdef0...1234", status: "Rejected" },
  ]);

  const handleAccept = (id) => {
    setRequests(requests.map(req => req.id === id ? { ...req, status: "Approved" } : req));
  };

  const handleReject = (id) => {
    setRequests(requests.map(req => req.id === id ? { ...req, status: "Rejected" } : req));
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'Pending':
        return 'text-yellow-300 bg-yellow-500/20 border-yellow-500/30';
      case 'Approved':
        return 'text-green-300 bg-green-500/20 border-green-500/30';
      case 'Rejected':
        return 'text-red-300 bg-red-500/20 border-red-500/30';
      default:
        return 'text-gray-300 bg-gray-500/20 border-gray-500/30';
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="relative overflow-hidden rounded-2xl backdrop-blur-xl border p-6 mt-8 shadow-2xl"
      style={{
        background: "linear-gradient(135deg, rgba(2, 5, 3, 0.8) 0%, rgba(6, 20, 10, 0.8) 50%, rgba(2, 5, 3, 0.8) 100%)",
        borderColor: "rgba(34, 197, 94, 0.2)",
      }}
    >
      {/* Background effects */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-bl from-green-600/10 to-transparent rounded-full blur-2xl"></div>
        <div className="absolute bottom-0 left-0 w-32 h-32 bg-gradient-to-tr from-emerald-600/10 to-transparent rounded-full blur-2xl"></div>
      </div>
      
      <div className="relative z-10">
        {/* Header */}
        <div className="flex items-center space-x-3 mb-6">
          <div className="p-3 rounded-xl bg-gradient-to-r from-green-600/20 to-emerald-600/20 border border-green-500/30">
            <FiShield className="h-6 w-6 text-green-300" />
          </div>
          <div>
            <h2 className="text-2xl font-bold bg-gradient-to-r from-green-400 to-emerald-400 bg-clip-text text-transparent">
              KYC Requests
            </h2>
            <p className="text-gray-400 text-sm">Review newly submitted user identities</p>
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[600px]">
            <thead>
              <tr className="border-b border-green-500/20 text-gray-400 text-sm">
                <th className="pb-3 px-4 font-semibold">Name</th>
                <th className="pb-3 px-4 font-semibold">Wallet Address</th>
                <th className="pb-3 px-4 font-semibold">KYC Status</th>
                <th className="pb-3 px-4 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              <AnimatePresence>
                {requests.map((req) => (
                  <motion.tr
                    key={req.id}
                    layout // Animate layout changes like positioning
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    whileHover={{ backgroundColor: 'rgba(34, 197, 94, 0.05)' }}
                    className="border-b border-green-500/10 transition-colors"
                  >
                    <td className="py-4 px-4 text-white font-medium">{req.name}</td>
                    <td className="py-4 px-4 text-gray-300 font-mono text-sm">{req.address}</td>
                    <td className="py-4 px-4">
                      <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-bold border transition-colors duration-300 ${getStatusColor(req.status)}`}>
                        {req.status}
                      </span>
                    </td>
                    <td className="py-4 px-4 flex items-center justify-end space-x-3 min-h-[64px]">
                      {req.status === 'Pending' ? (
                        <motion.div 
                          className="flex space-x-2"
                          initial={{ opacity: 1 }}
                          exit={{ opacity: 0 }}
                        >
                          <motion.button
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={() => handleAccept(req.id)}
                            className="flex items-center space-x-1 px-4 py-2 rounded-xl bg-gradient-to-r from-green-600 via-emerald-600 to-teal-600 text-white font-semibold shadow-lg hover:shadow-green-500/25 transition-all text-sm"
                          >
                            <FiCheck className="w-4 h-4" />
                            <span>Accept</span>
                          </motion.button>
                          <motion.button
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={() => handleReject(req.id)}
                            className="flex items-center space-x-1 px-4 py-2 rounded-xl bg-gradient-to-r from-red-600 via-red-500 to-rose-600 text-white font-semibold shadow-lg hover:shadow-red-500/25 transition-all text-sm"
                          >
                            <FiX className="w-4 h-4" />
                            <span>Reject</span>
                          </motion.button>
                        </motion.div>
                      ) : (
                        <span className="text-gray-500 text-sm italic mr-2">No actions available</span>
                      )}
                    </td>
                  </motion.tr>
                ))}
              </AnimatePresence>
            </tbody>
          </table>
        </div>
      </div>
    </motion.div>
  );
};

export default KYCSection;
