import React from 'react';
import { motion } from 'framer-motion';

export const StatsCard = ({ icon: Icon, label, value, subtext, gradient, isActive = false }) => {
  return (
    <motion.div
      whileHover={{ scale: 1.02, y: -5 }}
      whileTap={{ scale: 0.98 }}
      className={`group relative overflow-hidden rounded-xl p-6 transition-all duration-300 ${
        isActive ? 'border-0' : 'border border-slate-700/50'
      }`}
      style={{
        background: isActive
          ? `linear-gradient(135deg, rgba(59, 130, 246, 0.1), rgba(139, 92, 246, 0.05))`
          : 'rgba(30, 41, 59, 0.5)',
      }}
    >
      {/* Glow background */}
      {isActive && (
        <div className="absolute inset-0 bg-gradient-to-r from-blue-500/10 via-transparent to-purple-500/10 blur-2xl" />
      )}

      {/* Content */}
      <div className="relative z-10">
        {/* Icon */}
        <div
          className={`mb-4 w-12 h-12 rounded-lg flex items-center justify-center transition-all duration-300 ${
            isActive
              ? `bg-gradient-to-br ${gradient} text-white shadow-lg`
              : 'bg-slate-800/50 text-slate-400 group-hover:text-slate-200'
          }`}
        >
          <Icon className="w-6 h-6" />
        </div>

        {/* Label */}
        <p className="text-sm text-slate-400 mb-2 font-medium">{label}</p>

        {/* Value */}
        <p className="text-3xl font-bold text-white mb-1">{value}</p>

        {/* Subtext */}
        {subtext && <p className="text-xs text-slate-500">{subtext}</p>}
      </div>

      {/* Border glow */}
      {isActive && (
        <div className="absolute inset-0 rounded-xl bg-gradient-to-r from-blue-500/20 to-purple-500/20 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />
      )}
    </motion.div>
  );
};

export default StatsCard;
