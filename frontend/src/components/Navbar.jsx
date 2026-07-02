import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { FiSearch, FiBell, FiInfo } from 'react-icons/fi';

export const Navbar = () => {
  const [searchFocus, setSearchFocus] = useState(false);

  return (
    <div className="fixed top-0 left-64 right-0 h-20 bg-gradient-to-r from-slate-900/40 via-slate-900/30 to-slate-900/40 backdrop-blur-xl border-b border-slate-800/50 z-40 flex items-center px-8">
      {/* Left Section - Search */}
      <div className="flex-1 max-w-md">
        <motion.div
          animate={{
            borderColor: searchFocus
              ? 'rgba(59, 130, 246, 0.5)'
              : 'rgba(71, 85, 105, 0.5)',
          }}
          className="relative group"
        >
          <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 group-focus-within:text-blue-400 transition-colors" />
          <input
            type="text"
            placeholder="Search files, folders..."
            onFocus={() => setSearchFocus(true)}
            onBlur={() => setSearchFocus(false)}
            className="w-full pl-10 pr-4 py-2.5 bg-slate-800/50 border border-slate-700/50 rounded-lg text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500/50 transition-all"
          />
        </motion.div>
      </div>

      {/* Right Section - Icons & Button */}
      <div className="flex items-center gap-4 ml-auto">
        {/* Notifications */}
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          className="relative p-2.5 rounded-lg hover:bg-slate-800/50 transition-colors group"
        >
          <FiBell className="w-5 h-5 text-slate-400 group-hover:text-slate-200 transition-colors" />
          <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full animate-pulse" />
        </motion.button>

        {/* Info */}
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          className="p-2.5 rounded-lg hover:bg-slate-800/50 transition-colors group"
        >
          <FiInfo className="w-5 h-5 text-slate-400 group-hover:text-slate-200 transition-colors" />
        </motion.button>

        {/* Upgrade Button */}
        <motion.button
          whileHover={{ scale: 1.02, boxShadow: '0 0 20px rgba(147, 51, 234, 0.3)' }}
          whileTap={{ scale: 0.98 }}
          className="px-6 py-2 rounded-lg bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 text-white font-medium text-sm transition-all shadow-lg shadow-purple-500/20"
        >
          Upgrade Space
        </motion.button>
      </div>
    </div>
  );
};

export default Navbar;
