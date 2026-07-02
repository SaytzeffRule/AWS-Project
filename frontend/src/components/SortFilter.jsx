/**
 * SortFilter Component
 * Sort and filter files
 */

import { motion } from 'framer-motion';
import { FiChevronDown } from 'react-icons/fi';
import { SORT_OPTIONS, ORDER_OPTIONS } from '../utils/constants.js';

export const SortFilter = ({ onSortChange, onOrderChange, sortBy = 'date', order = 'desc' }) => {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.3 }}
      className="flex gap-3"
    >
      {/* Sort By */}
      <div className="relative">
        <select
          value={sortBy}
          onChange={(e) => onSortChange?.(e.target.value)}
          className="appearance-none pl-4 pr-10 py-2 rounded-lg glass border border-blue-500/20 focus:border-blue-500/50 focus:outline-none text-white bg-transparent text-sm font-medium cursor-pointer transition-all"
        >
          {SORT_OPTIONS.map((option) => (
            <option key={option.value} value={option.value} className="bg-slate-900">
              {option.label}
            </option>
          ))}
        </select>
        <FiChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4 pointer-events-none" />
      </div>

      {/* Order */}
      <div className="relative">
        <select
          value={order}
          onChange={(e) => onOrderChange?.(e.target.value)}
          className="appearance-none pl-4 pr-10 py-2 rounded-lg glass border border-blue-500/20 focus:border-blue-500/50 focus:outline-none text-white bg-transparent text-sm font-medium cursor-pointer transition-all"
        >
          {ORDER_OPTIONS.map((option) => (
            <option key={option.value} value={option.value} className="bg-slate-900">
              {option.label}
            </option>
          ))}
        </select>
        <FiChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4 pointer-events-none" />
      </div>
    </motion.div>
  );
};

export default SortFilter;
