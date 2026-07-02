import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { FiGrid, FiFile, FiUploadCloud, FiSettings, FiChevronRight, FiCloud } from 'react-icons/fi';

export const Sidebar = ({ currentPage, setCurrentPage }) => {
  const [isExpanded, setIsExpanded] = useState(true);

  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: FiGrid, color: 'from-blue-500 to-blue-600' },
    { id: 'files', label: 'Files', icon: FiFile, color: 'from-purple-500 to-purple-600' },
    { id: 'upload', label: 'Upload', icon: FiUploadCloud, color: 'from-cyan-500 to-cyan-600' },
    { id: 'settings', label: 'Settings', icon: FiSettings, color: 'from-pink-500 to-pink-600' },
  ];

  const userInfo = {
    name: 'Alex Rivera',
    role: 'Free Plan',
  };

  const menuVariants = {
    hidden: { opacity: 0, x: -20 },
    visible: (i) => ({
      opacity: 1,
      x: 0,
      transition: {
        delay: i * 0.05,
        duration: 0.3,
      },
    }),
  };

  return (
    <div className="fixed left-0 top-0 h-screen w-64 bg-gradient-to-b from-slate-900/80 via-slate-900/70 to-slate-950/80 backdrop-blur-xl border-r border-slate-800/50 flex flex-col z-50">
      {/* Logo Section */}
      <div className="px-6 py-6 border-b border-slate-800/30">
        <div className="flex items-center gap-3 mb-2">
          <div className="p-2 rounded-lg bg-gradient-to-br from-blue-500 to-purple-600">
            <FiCloud className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-lg font-bold bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
              CloudVault
            </h1>
            <p className="text-xs text-slate-400">Premium Storage</p>
          </div>
        </div>
      </div>

      {/* Navigation Menu */}
      <nav className="flex-1 px-4 py-6 space-y-2">
        {menuItems.map((item, index) => {
          const Icon = item.icon;
          const isActive = currentPage === item.id;

          return (
            <motion.button
              key={item.id}
              custom={index}
              variants={menuVariants}
              initial="hidden"
              animate="visible"
              onClick={() => setCurrentPage(item.id)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-300 group ${
                isActive
                  ? `bg-gradient-to-r ${item.color} text-white shadow-lg shadow-blue-500/20`
                  : 'text-slate-400 hover:text-white hover:bg-slate-800/50'
              }`}
            >
              <Icon className="w-5 h-5 flex-shrink-0" />
              <span className="flex-1 text-left font-medium">{item.label}</span>
              {isActive && (
                <motion.div
                  layoutId="activeIndicator"
                  className="w-1 h-6 bg-white rounded-full"
                />
              )}
            </motion.button>
          );
        })}
      </nav>

      {/* User Profile Section */}
      <div className="border-t border-slate-800/30 px-4 py-4">
        <div className="p-3 rounded-lg bg-slate-800/40 border border-slate-700/50 hover:border-slate-600/50 transition-all cursor-pointer group">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-cyan-400 to-blue-600 flex items-center justify-center text-white font-bold text-sm">
              AR
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-white truncate">{userInfo.name}</p>
              <p className="text-xs text-slate-400">{userInfo.role}</p>
            </div>
            <FiChevronRight className="w-4 h-4 text-slate-500 group-hover:text-slate-300 transition-colors" />
          </div>
        </div>
      </div>
    </div>
  );
};
