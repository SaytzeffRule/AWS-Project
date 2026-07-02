/**
 * Loader Component
 * Loading spinner for async operations
 */

import { motion } from 'framer-motion';

export const Loader = ({ size = 'md', message = 'Loading...' }) => {
  const sizeMap = {
    sm: 'w-6 h-6',
    md: 'w-10 h-10',
    lg: 'w-16 h-16',
  };

  return (
    <div className="flex flex-col items-center justify-center gap-4">
      <motion.div
        className={`${sizeMap[size]} rounded-full border-2 border-blue-500/20 border-t-blue-500`}
        animate={{ rotate: 360 }}
        transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
      />
      {message && <p className="text-sm text-gray-400">{message}</p>}
    </div>
  );
};

export const SkeletonLoader = ({ count = 6 }) => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={i}
          className="skeleton rounded-lg p-4 h-40"
        />
      ))}
    </div>
  );
};

export default Loader;
