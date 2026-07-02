/**
 * File Preview Modal - CloudVault Design
 * Modal for previewing files with metadata and actions
 */

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  FiX,
  FiDownload,
  FiShare2,
  FiTrash2,
  FiCopy,
  FiHeart,
  FiEye,
  FiLock,
  FiHardDrive,
  FiCalendar,
  FiUser,
} from 'react-icons/fi';
import { FaFilePdf, FaFileImage, FaFileWord } from 'react-icons/fa';
import { formatFileSize, formatDate, getFileExtension } from '../utils/formatters.js';

export const FilePreviewModal = ({
  isOpen = false,
  file = null,
  onClose,
  onDownload,
  onDelete,
  onShare,
  onAddToFavorite,
}) => {
  const [isFavorite, setIsFavorite] = useState(false);
  const [copied, setCopied] = useState(false);

  if (!file) return null;

  const extension = getFileExtension(file.fileName || file.originalName).toLowerCase();

  const getPreviewContent = () => {
    switch (extension) {
      case 'png':
      case 'jpg':
      case 'jpeg':
      case 'gif':
      case 'webp':
        return (
          <img
            src={file.thumbnail || 'https://via.placeholder.com/600x400?text=Image+Preview'}
            alt={file.fileName}
            className="w-full h-full object-contain"
          />
        );
      case 'pdf':
        return (
          <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-red-500/20 to-red-600/10">
            <div className="flex flex-col items-center gap-4">
              <FaFilePdf className="w-24 h-24 text-red-500" />
              <p className="text-slate-300 text-lg font-medium">PDF Document</p>
              <p className="text-slate-500 text-sm">Preview not available in browser</p>
            </div>
          </div>
        );
      case 'docx':
      case 'doc':
        return (
          <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-blue-500/20 to-blue-600/10">
            <div className="flex flex-col items-center gap-4">
              <FaFileWord className="w-24 h-24 text-blue-600" />
              <p className="text-slate-300 text-lg font-medium">Word Document</p>
              <p className="text-slate-500 text-sm">Download to view document</p>
            </div>
          </div>
        );
      default:
        return (
          <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-slate-600/20 to-slate-700/10">
            <div className="flex flex-col items-center gap-4">
              <FaFileImage className="w-24 h-24 text-slate-400" />
              <p className="text-slate-300 text-lg font-medium">File Preview</p>
              <p className="text-slate-500 text-sm">Preview not available</p>
            </div>
          </div>
        );
    }
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(file.id || file.fileId || '');
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/60 backdrop-blur-md z-40"
          />

          {/* Modal */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            className="fixed inset-0 flex items-center justify-center p-4 z-50 pointer-events-none"
          >
            <div className="pointer-events-auto w-full max-w-5xl h-[90vh] rounded-2xl bg-gradient-to-br from-slate-900 to-slate-950 border border-slate-700/50 shadow-2xl overflow-hidden flex flex-col"
            >
              {/* Header */}
              <div className="relative overflow-hidden bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 px-6 py-4 border-b border-slate-700/50 flex items-center justify-between">
                <div className="absolute inset-0 bg-gradient-to-r from-blue-500/10 via-transparent to-purple-500/10 pointer-events-none" />
                
                <div className="relative flex items-center gap-3 flex-1 min-w-0">
                  <p className="text-sm text-slate-400 truncate">Preview</p>
                  <p className="text-lg font-semibold text-white truncate">
                    {file.fileName || file.originalName}
                  </p>
                </div>

                <motion.button
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={onClose}
                  className="p-2 hover:bg-slate-800/50 rounded-lg text-slate-400 hover:text-white transition-colors flex-shrink-0"
                >
                  <FiX className="w-5 h-5" />
                </motion.button>
              </div>

              {/* Content */}
              <div className="flex-1 overflow-hidden flex gap-0">
                {/* Preview Area (70%) */}
                <div className="flex-1 bg-slate-800/20 border-r border-slate-700/30 overflow-auto">
                  <div className="w-full h-full flex items-center justify-center p-6">
                    <motion.div
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: 0.1 }}
                      className="w-full h-full max-w-3xl max-h-full rounded-lg overflow-hidden bg-gradient-to-br from-slate-800/50 to-slate-900/50 border border-slate-700/30"
                    >
                      {getPreviewContent()}
                    </motion.div>
                  </div>
                </div>

                {/* Metadata Sidebar (30%) */}
                <motion.div
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.15 }}
                  className="w-80 bg-slate-800/40 border-l border-slate-700/30 flex flex-col overflow-y-auto"
                >
                  {/* Metadata Section */}
                  <div className="px-6 py-6 space-y-6 border-b border-slate-700/30">
                    <h3 className="text-lg font-bold text-white">Details</h3>

                    {/* File Name */}
                    <div>
                      <label className="text-xs font-semibold text-slate-400 uppercase">File Name</label>
                      <p className="text-sm text-white mt-1.5 break-words">
                        {file.fileName || file.originalName}
                      </p>
                    </div>

                    {/* File Size */}
                    <div className="flex items-center gap-3">
                      <FiHardDrive className="w-4 h-4 text-slate-400" />
                      <div>
                        <label className="text-xs font-semibold text-slate-400 uppercase block">Size</label>
                        <p className="text-sm text-slate-300 mt-0.5">
                          {formatFileSize(file.fileSize || file.size || 0)}
                        </p>
                      </div>
                    </div>

                    {/* Upload Date */}
                    <div className="flex items-center gap-3">
                      <FiCalendar className="w-4 h-4 text-slate-400" />
                      <div>
                        <label className="text-xs font-semibold text-slate-400 uppercase block">Uploaded</label>
                        <p className="text-sm text-slate-300 mt-0.5">
                          {formatDate(file.uploadedAt || file.createdAt || Date.now())}
                        </p>
                      </div>
                    </div>

                    {/* Owner */}
                    <div className="flex items-center gap-3">
                      <FiUser className="w-4 h-4 text-slate-400" />
                      <div>
                        <label className="text-xs font-semibold text-slate-400 uppercase block">Owner</label>
                        <p className="text-sm text-slate-300 mt-0.5">Alex Chen</p>
                      </div>
                    </div>

                    {/* Visibility */}
                    <div className="flex items-center gap-3">
                      {file.isPublic ? (
                        <FiEye className="w-4 h-4 text-green-400" />
                      ) : (
                        <FiLock className="w-4 h-4 text-amber-400" />
                      )}
                      <div>
                        <label className="text-xs font-semibold text-slate-400 uppercase block">Visibility</label>
                        <p className={`text-sm mt-0.5 font-medium ${
                          file.isPublic ? 'text-green-400' : 'text-amber-400'
                        }`}>
                          {file.isPublic ? 'Public' : 'Private'}
                        </p>
                      </div>
                    </div>

                    {/* File ID */}
                    <div>
                      <label className="text-xs font-semibold text-slate-400 uppercase">File ID</label>
                      <div className="flex items-center gap-2 mt-1.5 bg-slate-900/50 rounded-lg px-3 py-2 border border-slate-700/30">
                        <span className="text-xs text-slate-400 truncate font-mono">
                          {file.id || file.fileId || 'N/A'}
                        </span>
                        <motion.button
                          whileHover={{ scale: 1.1 }}
                          whileTap={{ scale: 0.95 }}
                          onClick={copyToClipboard}
                          className="p-1 hover:bg-slate-800 rounded text-slate-500 hover:text-blue-400 transition-colors flex-shrink-0"
                        >
                          <FiCopy className="w-3.5 h-3.5" />
                        </motion.button>
                        {copied && (
                          <motion.span
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            className="text-xs text-green-400 absolute -top-6 right-0"
                          >
                            Copied!
                          </motion.span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="px-6 py-6 space-y-2">
                    <motion.button
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => onDownload?.(file)}
                      className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-blue-500/20 hover:bg-blue-500/30 text-blue-400 hover:text-blue-300 font-medium transition-all border border-blue-500/30"
                    >
                      <FiDownload className="w-4 h-4" />
                      Download
                    </motion.button>

                    <motion.button
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => onShare?.(file)}
                      className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-green-500/20 hover:bg-green-500/30 text-green-400 hover:text-green-300 font-medium transition-all border border-green-500/30"
                    >
                      <FiShare2 className="w-4 h-4" />
                      Share
                    </motion.button>

                    <motion.button
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => {
                        setIsFavorite(!isFavorite);
                        onAddToFavorite?.(file);
                      }}
                      className={`w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg font-medium transition-all border ${
                        isFavorite
                          ? 'bg-red-500/20 hover:bg-red-500/30 text-red-400 hover:text-red-300 border-red-500/30'
                          : 'bg-slate-800/50 hover:bg-slate-800 text-slate-400 hover:text-red-400 border-slate-700/50'
                      }`}
                    >
                      <FiHeart className={`w-4 h-4 ${isFavorite ? 'fill-current' : ''}`} />
                      {isFavorite ? 'Favorited' : 'Favorite'}
                    </motion.button>

                    <motion.button
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => onDelete?.(file)}
                      className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-red-500/20 hover:bg-red-500/30 text-red-400 hover:text-red-300 font-medium transition-all border border-red-500/30"
                    >
                      <FiTrash2 className="w-4 h-4" />
                      Delete
                    </motion.button>
                  </div>
                </motion.div>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

export default FilePreviewModal;
