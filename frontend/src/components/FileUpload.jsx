/**
 * FileUpload Component
 * Drag & drop file upload interface
 */

import { useState, useRef } from 'react';
import { motion } from 'framer-motion';
import { FiUploadCloud, FiX } from 'react-icons/fi';
import { validateFile } from '../utils/validators.js';
import { formatFileSize } from '../utils/formatters.js';
import { MAX_FILE_SIZE, ALLOWED_FILE_TYPES } from '../utils/constants.js';

export const FileUpload = ({ onUpload, onClose, isOpen }) => {
  const [isDragging, setIsDragging] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const [error, setError] = useState(null);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const inputRef = useRef(null);

  const handleDragEnter = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    const files = e.dataTransfer.files;
    if (files.length > 0) {
      handleFileSelect(files[0]);
    }
  };

  const handleFileSelect = (file) => {
    const validation = validateFile(file);
    if (!validation.valid) {
      setError(validation.error);
      setSelectedFile(null);
      return;
    }

    setError(null);
    setSelectedFile(file);
  };

  const handleClick = () => {
    inputRef.current?.click();
  };

  const handleInputChange = (e) => {
    if (e.target.files?.[0]) {
      handleFileSelect(e.target.files[0]);
    }
  };

  const handleUpload = async () => {
    if (!selectedFile) {
      setError('Please select a file');
      return;
    }

    setIsUploading(true);
    try {
      await onUpload(selectedFile, (progress) => {
        setUploadProgress(progress);
      });
      setSelectedFile(null);
      setUploadProgress(0);
      onClose?.();
    } catch (err) {
      setError(err.message || 'Upload failed');
    } finally {
      setIsUploading(false);
    }
  };

  const handleClear = () => {
    setSelectedFile(null);
    setError(null);
    setUploadProgress(0);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.9, opacity: 0 }}
        transition={{ duration: 0.3 }}
        className="glass backdrop-blur-2xl rounded-2xl border border-blue-500/20 max-w-md w-full p-8"
      >
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-white">Upload File</h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-300 transition-colors"
          >
            <FiX className="w-6 h-6" />
          </button>
        </div>

        {/* Upload Area */}
        <motion.div
          onDragEnter={handleDragEnter}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          onClick={handleClick}
          whileHover={{ borderColor: 'rgba(59, 130, 246, 0.5)' }}
          className={`border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-all ${
            isDragging
              ? 'border-blue-400 bg-blue-500/10'
              : 'border-blue-500/30 hover:border-blue-500/50'
          } ${selectedFile ? 'border-green-500/50' : ''}`}
        >
          <input
            ref={inputRef}
            type="file"
            onChange={handleInputChange}
            className="hidden"
            accept={ALLOWED_FILE_TYPES.map((ext) => `.${ext}`).join(',')}
          />

          {!selectedFile ? (
            <>
              <FiUploadCloud className="w-12 h-12 mx-auto mb-3 text-blue-400" />
              <p className="text-lg font-semibold text-white mb-1">
                {isDragging ? 'Drop your file here' : 'Drag & drop your file'}
              </p>
              <p className="text-sm text-gray-400">
                or click to browse (Max {formatFileSize(MAX_FILE_SIZE)})
              </p>
            </>
          ) : (
            <div className="py-4">
              <p className="text-lg font-semibold text-green-400 mb-2">
                ✓ {selectedFile.name}
              </p>
              <p className="text-sm text-gray-400">
                {formatFileSize(selectedFile.size)}
              </p>
            </div>
          )}
        </motion.div>

        {/* Error Message */}
        {error && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="mt-4 p-3 bg-red-500/10 border border-red-500/30 rounded-lg text-red-200 text-sm"
          >
            {error}
          </motion.div>
        )}

        {/* Upload Progress */}
        {isUploading && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="mt-6"
          >
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium text-gray-300">Uploading...</span>
              <span className="text-sm font-bold text-blue-400">{uploadProgress}%</span>
            </div>
            <div className="w-full h-2 bg-gray-700 rounded-full overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${uploadProgress}%` }}
                transition={{ duration: 0.3 }}
                className="h-full bg-gradient-to-r from-blue-500 to-purple-600"
              />
            </div>
          </motion.div>
        )}

        {/* Action Buttons */}
        <div className="flex gap-3 mt-8">
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={handleClear}
            disabled={!selectedFile || isUploading}
            className="flex-1 px-4 py-2 rounded-lg border border-gray-500/30 text-gray-300 hover:text-white hover:border-gray-500/50 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
          >
            Clear
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={handleUpload}
            disabled={!selectedFile || isUploading}
            className="flex-1 btn-neon px-4 py-2 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isUploading ? 'Uploading...' : 'Upload'}
          </motion.button>
        </div>

        {/* File Type Info */}
        <p className="mt-6 text-xs text-gray-500 text-center">
          Allowed: {ALLOWED_FILE_TYPES.join(', ').toUpperCase()}
        </p>
      </motion.div>
    </div>
  );
};

export default FileUpload;
