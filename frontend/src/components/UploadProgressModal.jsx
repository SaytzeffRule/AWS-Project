/**
 * Upload Progress Modal - CloudVault Design
 * Modal showing multi-file upload progress with individual tracking
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FiX, FiPause, FiPlay, FiCheck, FiAlertCircle } from 'react-icons/fi';
import { FaFilePdf, FaFileImage, FaFileWord } from 'react-icons/fa';
import { formatFileSize, getFileExtension } from '../utils/formatters.js';

export const UploadProgressModal = ({
  isOpen = false,
  uploads = [],
  onCancel,
  onPauseResume,
  onClose,
}) => {
  const [localUploads, setLocalUploads] = useState(uploads);

  // Simulate upload progress
  useEffect(() => {
    if (!isOpen || localUploads.length === 0) return;

    const interval = setInterval(() => {
      setLocalUploads((prev) =>
        prev.map((upload) => {
          // Skip if already completed or error
          if (upload.status === 'completed' || upload.status === 'error' || upload.status === 'paused') {
            return upload;
          }

          // Increment progress
          const newProgress = Math.min(upload.progress + Math.random() * 15, 95);
          return {
            ...upload,
            progress: newProgress,
            uploadedSize: Math.floor((newProgress / 100) * upload.size),
          };
        })
      );
    }, 500);

    return () => clearInterval(interval);
  }, [isOpen, localUploads.length]);

  // Calculate overall progress
  const overallProgress = uploads.length > 0
    ? Math.round(uploads.reduce((sum, u) => sum + u.progress, 0) / uploads.length)
    : 0;

  const completedCount = uploads.filter((u) => u.status === 'completed').length;
  const failedCount = uploads.filter((u) => u.status === 'error').length;

  const getFileIcon = (fileName) => {
    const ext = getFileExtension(fileName).toLowerCase();
    switch (ext) {
      case 'pdf':
        return <FaFilePdf className="w-4 h-4 text-red-500" />;
      case 'jpg':
      case 'jpeg':
      case 'png':
      case 'gif':
        return <FaFileImage className="w-4 h-4 text-blue-500" />;
      case 'docx':
      case 'doc':
        return <FaFileWord className="w-4 h-4 text-blue-600" />;
      default:
        return <FaFileImage className="w-4 h-4 text-slate-400" />;
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'completed':
        return 'text-green-400';
      case 'error':
        return 'text-red-400';
      case 'paused':
        return 'text-yellow-400';
      default:
        return 'text-blue-400';
    }
  };

  const getStatusIcon = (upload) => {
    switch (upload.status) {
      case 'completed':
        return <FiCheck className={`w-5 h-5 ${getStatusColor(upload.status)}`} />;
      case 'error':
        return <FiAlertCircle className={`w-5 h-5 ${getStatusColor(upload.status)}`} />;
      default:
        return null;
    }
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
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40"
          />

          {/* Modal */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            className="fixed inset-0 flex items-center justify-center p-4 z-50 pointer-events-none"
          >
            <div className="pointer-events-auto w-full max-w-2xl rounded-2xl bg-gradient-to-br from-slate-900 to-slate-950 border border-slate-700/50 shadow-2xl overflow-hidden">
              {/* Header */}
              <div className="relative overflow-hidden bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 px-6 py-4 border-b border-slate-700/50">
                <div className="absolute inset-0 bg-gradient-to-r from-blue-500/10 via-transparent to-purple-500/10 pointer-events-none" />
                
                <div className="relative flex items-center justify-between">
                  <div>
                    <h2 className="text-xl font-bold text-white">Upload Progress</h2>
                    <p className="text-sm text-slate-400 mt-1">
                      {completedCount} completed, {uploads.length - completedCount - failedCount} in progress
                      {failedCount > 0 && `, ${failedCount} failed`}
                    </p>
                  </div>
                  <motion.button
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={onClose}
                    className="p-2 hover:bg-slate-800/50 rounded-lg text-slate-400 hover:text-white transition-colors"
                  >
                    <FiX className="w-5 h-5" />
                  </motion.button>
                </div>
              </div>

              {/* Overall Progress */}
              <div className="px-6 py-4 bg-slate-800/20 border-b border-slate-700/50">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium text-slate-300">Overall Progress</span>
                  <span className="text-sm font-semibold text-blue-400">{overallProgress}%</span>
                </div>
                <div className="w-full h-2 bg-slate-700/50 rounded-full overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${overallProgress}%` }}
                    transition={{ duration: 0.3 }}
                    className="h-full bg-gradient-to-r from-blue-500 to-cyan-500 rounded-full"
                  />
                </div>
              </div>

              {/* Files List */}
              <div className="max-h-96 overflow-y-auto divide-y divide-slate-700/30">
                <AnimatePresence mode="popLayout">
                  {uploads.map((upload, index) => (
                    <motion.div
                      key={upload.id}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -20 }}
                      transition={{ delay: index * 0.05 }}
                      className="px-6 py-4 hover:bg-slate-800/30 transition-colors group"
                    >
                      {/* File Header */}
                      <div className="flex items-start justify-between mb-2">
                        <div className="flex items-center gap-3 flex-1 min-w-0">
                          <div className="flex-shrink-0 mt-0.5">
                            {getFileIcon(upload.name)}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium text-white truncate">
                              {upload.name}
                            </p>
                            <p className="text-xs text-slate-400">
                              {formatFileSize(upload.uploadedSize || 0)} of{' '}
                              {formatFileSize(upload.size)}
                            </p>
                          </div>
                        </div>

                        {/* Status Icon */}
                        <div className="flex items-center gap-2">
                          {getStatusIcon(upload)}
                          <span className={`text-xs font-semibold uppercase ${getStatusColor(upload.status)}`}>
                            {upload.status}
                          </span>
                        </div>
                      </div>

                      {/* Progress Bar */}
                      <div className="flex items-center gap-2 mb-2">
                        <div className="flex-1 h-1.5 bg-slate-700/50 rounded-full overflow-hidden">
                          <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${upload.progress}%` }}
                            transition={{ duration: 0.3 }}
                            className={`h-full rounded-full ${
                              upload.status === 'error'
                                ? 'bg-red-500'
                                : upload.status === 'completed'
                                ? 'bg-green-500'
                                : upload.status === 'paused'
                                ? 'bg-yellow-500'
                                : 'bg-gradient-to-r from-blue-500 to-cyan-500'
                            }`}
                          />
                        </div>
                        <span className="text-xs font-semibold text-slate-300 w-8 text-right">
                          {Math.round(upload.progress)}%
                        </span>
                      </div>

                      {/* Upload Speed */}
                      <div className="flex items-center justify-between text-xs text-slate-500">
                        <span>{upload.speed || '2.5 MB/s'}</span>
                        <span>{upload.eta || '~2s remaining'}</span>
                      </div>

                      {/* Action Buttons */}
                      {upload.status !== 'completed' && upload.status !== 'error' && (
                        <div className="flex gap-2 mt-3">
                          <motion.button
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={() =>
                              onPauseResume?.(
                                upload.id,
                                upload.status === 'paused' ? 'uploading' : 'paused'
                              )
                            }
                            className="flex-1 px-3 py-1.5 rounded-lg bg-slate-800/50 hover:bg-slate-800 text-slate-300 hover:text-white text-xs font-medium transition-all flex items-center justify-center gap-2"
                          >
                            {upload.status === 'paused' ? (
                              <>
                                <FiPlay className="w-3.5 h-3.5" /> Resume
                              </>
                            ) : (
                              <>
                                <FiPause className="w-3.5 h-3.5" /> Pause
                              </>
                            )}
                          </motion.button>
                          <motion.button
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={() => onCancel?.(upload.id)}
                            className="flex-1 px-3 py-1.5 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-red-400 hover:text-red-300 text-xs font-medium transition-all"
                          >
                            Cancel
                          </motion.button>
                        </div>
                      )}
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>

              {/* Footer */}
              <div className="px-6 py-4 bg-slate-800/20 border-t border-slate-700/50 flex items-center justify-between">
                <span className="text-sm text-slate-400">
                  {uploads.length} {uploads.length === 1 ? 'file' : 'files'} queued
                </span>
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={onClose}
                  className="px-4 py-2 rounded-lg bg-blue-500/20 hover:bg-blue-500/30 text-blue-400 hover:text-blue-300 text-sm font-medium transition-all"
                >
                  {completedCount === uploads.length ? 'Done' : 'Keep Open'}
                </motion.button>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

export default UploadProgressModal;
