/**
 * FileCard Component - CloudVault Design
 * Individual file card with preview and actions
 */

import React from 'react';
import { motion } from 'framer-motion';
import {
  FiDownload,
  FiTrash2,
  FiShare2,
  FiMoreVertical,
} from 'react-icons/fi';
import { FaFilePdf, FaFileImage, FaFileWord } from 'react-icons/fa';
import { formatFileSize, formatRelativeTime, getFileExtension } from '../utils/formatters.js';

export const FileCard = ({
  file,
  index = 0,
  onDownload,
  onDelete,
  onShare,
  onPreview,
  isLoading = false,
}) => {
  const extension = getFileExtension(file.originalName || file.fileName);
  
  const getFileIcon = () => {
    switch (extension) {
      case 'pdf':
        return <FaFilePdf className="w-8 h-8 text-red-500" />;
      case 'jpg':
      case 'jpeg':
      case 'png':
        return <FaFileImage className="w-8 h-8 text-blue-500" />;
      case 'docx':
      case 'doc':
        return <FaFileWord className="w-8 h-8 text-blue-600" />;
      default:
        return <FaFileImage className="w-8 h-8 text-slate-400" />;
    }
  };

  const getFileColor = () => {
    switch (extension) {
      case 'pdf':
        return 'from-red-500/20 to-red-600/10';
      case 'jpg':
      case 'jpeg':
      case 'png':
        return 'from-blue-500/20 to-cyan-600/10';
      case 'docx':
      case 'doc':
        return 'from-purple-500/20 to-purple-600/10';
      default:
        return 'from-yellow-500/20 to-yellow-600/10';
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.1 }}
      exit={{ opacity: 0, y: 20 }}
      whileHover={{ y: -5 }}
      className="group relative h-full"
    >
      <div className="h-full rounded-xl bg-gradient-to-br from-slate-800/40 to-slate-900/40 border border-slate-700/30 hover:border-slate-600/50 transition-all overflow-hidden backdrop-blur-xl p-4">
        {/* Hover overlay */}
        <div className="absolute inset-0 bg-gradient-to-br from-blue-500/10 via-transparent to-purple-500/10 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />

        {/* Content */}
        <div className="relative z-10 flex flex-col h-full">
          {/* File thumbnail */}
          <div
            className={`mb-4 p-4 rounded-lg bg-gradient-to-br ${getFileColor()} flex items-center justify-center aspect-square group-hover:scale-105 transition-transform`}
          >
            {file.thumbnail ? (
              <img
                src={file.thumbnail}
                alt={file.originalName || file.fileName}
                className="w-full h-full object-cover rounded-md"
              />
            ) : (
              getFileIcon()
            )}
          </div>

          {/* File info */}
          <h4 className="font-semibold text-white truncate mb-1 text-sm">
            {file.originalName || file.fileName}
          </h4>
          <p className="text-xs text-slate-400 mb-2">
            {formatFileSize(file.fileSize)}
          </p>
          <p className="text-xs text-slate-500 mb-4">
            {formatRelativeTime(file.uploadedAt)}
          </p>

          {/* File badge */}
          <div className="mb-4">
            <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-slate-800/50 text-slate-300 border border-slate-700/50">
              {extension.toUpperCase()}
            </span>
          </div>

          {/* Divider */}
          <div className="h-px bg-gradient-to-r from-transparent via-slate-700/30 to-transparent mb-4 flex-1" />

          {/* Action buttons */}
          <div className="flex items-center gap-2">
            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              onClick={() => onDownload?.(file)}
              disabled={isLoading}
              className="flex-1 flex items-center justify-center px-2 py-2 rounded-lg text-sm text-slate-300 hover:text-white hover:bg-slate-700/50 transition-all disabled:opacity-50"
              title="Download"
            >
              <FiDownload className="w-4 h-4" />
            </motion.button>

            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              onClick={() => onShare?.(file)}
              disabled={isLoading}
              className="flex-1 flex items-center justify-center px-2 py-2 rounded-lg text-sm text-slate-300 hover:text-white hover:bg-slate-700/50 transition-all disabled:opacity-50"
              title="Share"
            >
              <FiShare2 className="w-4 h-4" />
            </motion.button>

            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              onClick={() => onDelete?.(file)}
              disabled={isLoading}
              className="flex-1 flex items-center justify-center px-2 py-2 rounded-lg text-sm text-slate-300 hover:text-red-400 hover:bg-red-500/10 transition-all disabled:opacity-50"
              title="Delete"
            >
              <FiTrash2 className="w-4 h-4" />
            </motion.button>

            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              className="px-2 py-2 rounded-lg text-sm text-slate-400 hover:text-white hover:bg-slate-700/50 transition-all"
              title="More options"
            >
              <FiMoreVertical className="w-4 h-4" />
            </motion.button>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default FileCard;
