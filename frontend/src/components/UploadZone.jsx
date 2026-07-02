import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { FiUploadCloud } from 'react-icons/fi';

export const UploadZone = ({ onFilesSelected }) => {
  const [isDragging, setIsDragging] = useState(false);

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    const files = e.dataTransfer.files;
    if (onFilesSelected) onFilesSelected(files);
  };

  const handleFileInput = (e) => {
    const files = e.target.files;
    if (onFilesSelected) onFilesSelected(files);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.3 }}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      className={`relative group rounded-xl p-12 transition-all duration-300 border-2 border-dashed overflow-hidden cursor-pointer ${
        isDragging
          ? 'border-blue-500 bg-blue-500/10'
          : 'border-slate-700/50 bg-slate-800/20 hover:border-slate-600/50 hover:bg-slate-800/30'
      }`}
    >
      {/* Background glow */}
      <div className="absolute inset-0 bg-gradient-to-br from-blue-500/5 via-transparent to-purple-500/5 opacity-0 group-hover:opacity-100 transition-opacity" />

      {/* Content */}
      <div className="relative z-10 flex flex-col items-center justify-center text-center">
        {/* Upload Icon */}
        <motion.div
          animate={{ y: isDragging ? -5 : 0 }}
          transition={{ duration: 0.2 }}
          className="mb-4"
        >
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gradient-to-br from-blue-500/20 to-purple-500/20 group-hover:from-blue-500/30 group-hover:to-purple-500/30 transition-all">
            <FiUploadCloud className="w-8 h-8 text-blue-400" />
          </div>
        </motion.div>

        {/* Text */}
        <h3 className="text-xl font-semibold text-white mb-2">Upload your nebula files</h3>
        <p className="text-sm text-slate-400 mb-6">Drag and drop anywhere, or pick a specific cluster</p>

        {/* Button */}
        <label className="inline-flex">
          <input
            type="file"
            multiple
            onChange={handleFileInput}
            className="hidden"
            accept=".pdf,.jpg,.png,.docx"
          />
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={(e) => {
              e.currentTarget.parentElement.querySelector('input').click();
            }}
            className="px-6 py-2.5 rounded-lg bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-500 hover:to-blue-600 text-white font-medium text-sm transition-all shadow-lg shadow-blue-500/20"
          >
            Select Files
          </motion.button>
        </label>
      </div>
    </motion.div>
  );
};

export default UploadZone;
