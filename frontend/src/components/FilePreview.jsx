/**
 * FilePreview Component
 * Modal for previewing files (images, PDFs)
 */

import { motion, AnimatePresence } from 'framer-motion';
import { FiX, FiDownload } from 'react-icons/fi';
import { getFileExtension } from '../utils/formatters.js';

export const FilePreview = ({ file, isOpen, onClose, onDownload }) => {
  const extension = getFileExtension(file?.originalName || file?.fileName || '');
  const isImage = ['jpg', 'jpeg', 'png'].includes(extension);

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50"
          />

          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.9, opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="fixed inset-0 flex items-center justify-center z-50 p-4"
          >
            <div className="glass backdrop-blur-2xl rounded-2xl border border-blue-500/20 max-w-4xl w-full max-h-[90vh] overflow-auto">
              {/* Header */}
              <div className="flex items-center justify-between p-6 border-b border-blue-500/10">
                <h2 className="text-xl font-bold text-white truncate">
                  {file?.originalName || file?.fileName}
                </h2>
                <div className="flex items-center gap-3">
                  <motion.button
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => onDownload?.(file)}
                    className="p-2 rounded-lg bg-blue-500/10 hover:bg-blue-500/20 border border-blue-500/30 text-blue-300 hover:text-blue-200 transition-all"
                  >
                    <FiDownload className="w-5 h-5" />
                  </motion.button>
                  <motion.button
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={onClose}
                    className="p-2 rounded-lg bg-red-500/10 hover:bg-red-500/20 border border-red-500/30 text-red-300 hover:text-red-200 transition-all"
                  >
                    <FiX className="w-5 h-5" />
                  </motion.button>
                </div>
              </div>

              {/* Preview Content */}
              <div className="p-6 flex items-center justify-center min-h-[400px]">
                {isImage ? (
                  <motion.img
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    src={file?.s3Url}
                    alt={file?.originalName}
                    className="max-w-full max-h-[70vh] rounded-lg object-contain"
                  />
                ) : extension === 'pdf' ? (
                  <div className="text-center">
                    <p className="text-gray-400 mb-4">PDF Preview</p>
                    <iframe
                      src={`${file?.s3Url}#toolbar=0`}
                      width="100%"
                      height="600"
                      className="rounded-lg"
                    />
                  </div>
                ) : (
                  <div className="text-center">
                    <p className="text-gray-400">Preview not available for this file type</p>
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

export default FilePreview;
