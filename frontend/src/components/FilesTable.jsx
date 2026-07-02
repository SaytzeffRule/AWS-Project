/**
 * FilesTable Component - CloudVault Design
 * Sortable table view for files with selection and actions
 */

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  FiDownload,
  FiTrash2,
  FiShare2,
  FiMoreVertical,
  FiChevronUp,
  FiChevronDown,
} from 'react-icons/fi';
import { FaFilePdf, FaFileImage, FaFileWord } from 'react-icons/fa';
import { formatFileSize, formatDate, getFileExtension } from '../utils/formatters.js';

export const FilesTable = ({
  files = [],
  onDownload,
  onDelete,
  onShare,
  onPreview,
  onSelectionChange,
  isLoading = false,
}) => {
  const [sortConfig, setSortConfig] = useState({
    key: 'uploadedAt',
    direction: 'desc',
  });
  const [selectedRows, setSelectedRows] = useState(new Set());
  const [openMenuId, setOpenMenuId] = useState(null);

  // Sort files
  const sortedFiles = React.useMemo(() => {
    let sorted = [...files];
    sorted.sort((a, b) => {
      let aVal = a[sortConfig.key];
      let bVal = b[sortConfig.key];

      if (sortConfig.key === 'fileName') {
        return sortConfig.direction === 'asc'
          ? aVal.localeCompare(bVal)
          : bVal.localeCompare(aVal);
      }

      if (sortConfig.direction === 'asc') {
        return aVal > bVal ? 1 : -1;
      } else {
        return aVal < bVal ? 1 : -1;
      }
    });
    return sorted;
  }, [files, sortConfig]);

  const handleSort = (key) => {
    setSortConfig((prev) => ({
      key,
      direction: prev.key === key && prev.direction === 'asc' ? 'desc' : 'asc',
    }));
  };

  const handleSelectAll = () => {
    if (selectedRows.size === sortedFiles.length) {
      setSelectedRows(new Set());
    } else {
      setSelectedRows(new Set(sortedFiles.map((f) => f.id)));
    }
  };

  const handleSelectRow = (fileId) => {
    const newSelection = new Set(selectedRows);
    if (newSelection.has(fileId)) {
      newSelection.delete(fileId);
    } else {
      newSelection.add(fileId);
    }
    setSelectedRows(newSelection);
    onSelectionChange?.(Array.from(newSelection));
  };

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

  const SortHeader = ({ label, sortKey, className = '' }) => (
    <button
      onClick={() => handleSort(sortKey)}
      className={`flex items-center gap-2 font-semibold text-slate-300 hover:text-white transition-colors ${className}`}
    >
      {label}
      {sortConfig.key === sortKey && (
        sortConfig.direction === 'asc' ? (
          <FiChevronUp className="w-4 h-4" />
        ) : (
          <FiChevronDown className="w-4 h-4" />
        )
      )}
    </button>
  );

  return (
    <div className="rounded-xl overflow-hidden border border-slate-700/30 backdrop-blur-md bg-slate-800/20">
      {/* Table Header */}
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-slate-700/30 bg-slate-900/50">
              {/* Checkbox Column */}
              <th className="px-6 py-4 text-left">
                <input
                  type="checkbox"
                  checked={selectedRows.size === sortedFiles.length && sortedFiles.length > 0}
                  onChange={handleSelectAll}
                  className="w-4 h-4 rounded border-slate-600 bg-slate-800 text-blue-500 cursor-pointer"
                />
              </th>

              {/* Name Column */}
              <th className="px-6 py-4 text-left">
                <SortHeader label="File Name" sortKey="fileName" />
              </th>

              {/* Size Column */}
              <th className="px-6 py-4 text-left">
                <SortHeader label="Size" sortKey="fileSize" />
              </th>

              {/* Date Column */}
              <th className="px-6 py-4 text-left">
                <SortHeader label="Date" sortKey="uploadedAt" />
              </th>

              {/* Visibility Column */}
              <th className="px-6 py-4 text-left">
                <span className="font-semibold text-slate-300">Visibility</span>
              </th>

              {/* Actions Column */}
              <th className="px-6 py-4 text-left">
                <span className="font-semibold text-slate-300">Actions</span>
              </th>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-700/20">
            <AnimatePresence>
              {sortedFiles.length === 0 ? (
                <tr>
                  <td colSpan="6" className="px-6 py-12 text-center">
                    <p className="text-slate-400">No files found</p>
                  </td>
                </tr>
              ) : (
                sortedFiles.map((file, index) => (
                  <motion.tr
                    key={file.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    transition={{ delay: index * 0.05 }}
                    className="hover:bg-slate-800/30 transition-colors group"
                  >
                    {/* Checkbox */}
                    <td className="px-6 py-4">
                      <input
                        type="checkbox"
                        checked={selectedRows.has(file.id)}
                        onChange={() => handleSelectRow(file.id)}
                        className="w-4 h-4 rounded border-slate-600 bg-slate-800 text-blue-500 cursor-pointer"
                      />
                    </td>

                    {/* File Name */}
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="flex-shrink-0">
                          {getFileIcon(file.fileName || file.originalName)}
                        </div>
                        <div className="flex-1 min-w-0">
                          <button
                            onClick={() => onPreview?.(file)}
                            className="text-sm font-medium text-white hover:text-blue-400 truncate text-left transition-colors"
                          >
                            {file.fileName || file.originalName}
                          </button>
                          <p className="text-xs text-slate-500 truncate">
                            {file.id}
                          </p>
                        </div>
                      </div>
                    </td>

                    {/* Size */}
                    <td className="px-6 py-4">
                      <span className="text-sm text-slate-300">
                        {formatFileSize(file.fileSize || 0)}
                      </span>
                    </td>

                    {/* Date */}
                    <td className="px-6 py-4">
                      <span className="text-sm text-slate-300">
                        {formatDate(file.uploadedAt)}
                      </span>
                    </td>

                    {/* Visibility */}
                    <td className="px-6 py-4">
                      <motion.span
                        initial={{ scale: 0.9 }}
                        animate={{ scale: 1 }}
                        className={`inline-flex px-3 py-1 rounded-full text-xs font-medium ${
                          file.isPublic
                            ? 'bg-green-500/20 text-green-400'
                            : 'bg-slate-600/20 text-slate-300'
                        }`}
                      >
                        {file.isPublic ? 'Public' : 'Private'}
                      </motion.span>
                    </td>

                    {/* Actions */}
                    <td className="px-6 py-4">
                      <div className="relative">
                        <motion.button
                          whileHover={{ scale: 1.1 }}
                          whileTap={{ scale: 0.95 }}
                          onClick={() =>
                            setOpenMenuId(openMenuId === file.id ? null : file.id)
                          }
                          className="p-2 rounded-lg bg-slate-800/50 hover:bg-slate-800 text-slate-400 hover:text-white transition-all"
                        >
                          <FiMoreVertical className="w-4 h-4" />
                        </motion.button>

                        {/* Action Menu */}
                        <AnimatePresence>
                          {openMenuId === file.id && (
                            <motion.div
                              initial={{ opacity: 0, scale: 0.95, y: -10 }}
                              animate={{ opacity: 1, scale: 1, y: 0 }}
                              exit={{ opacity: 0, scale: 0.95, y: -10 }}
                              className="absolute right-0 mt-2 w-48 rounded-lg bg-slate-900 border border-slate-700/50 shadow-xl z-50 overflow-hidden"
                            >
                              <button
                                onClick={() => {
                                  onDownload?.(file);
                                  setOpenMenuId(null);
                                }}
                                className="w-full px-4 py-2 text-left text-sm text-slate-300 hover:text-white hover:bg-slate-800/50 flex items-center gap-2 transition-colors"
                              >
                                <FiDownload className="w-4 h-4" />
                                Download
                              </button>

                              <button
                                onClick={() => {
                                  onShare?.(file);
                                  setOpenMenuId(null);
                                }}
                                className="w-full px-4 py-2 text-left text-sm text-slate-300 hover:text-white hover:bg-slate-800/50 flex items-center gap-2 transition-colors"
                              >
                                <FiShare2 className="w-4 h-4" />
                                Share
                              </button>

                              <div className="border-t border-slate-700/30" />

                              <button
                                onClick={() => {
                                  onDelete?.(file);
                                  setOpenMenuId(null);
                                }}
                                className="w-full px-4 py-2 text-left text-sm text-red-400 hover:text-red-300 hover:bg-red-500/10 flex items-center gap-2 transition-colors"
                              >
                                <FiTrash2 className="w-4 h-4" />
                                Delete
                              </button>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>
                    </td>
                  </motion.tr>
                ))
              )}
            </AnimatePresence>
          </tbody>
        </table>
      </div>

      {/* Table Footer */}
      <div className="border-t border-slate-700/30 px-6 py-4 bg-slate-900/30 text-sm text-slate-400">
        <div className="flex items-center justify-between">
          <span>
            {selectedRows.size > 0 ? `${selectedRows.size} selected` : `${sortedFiles.length} files`}
          </span>
          <div className="flex gap-4">
            {selectedRows.size > 0 && (
              <>
                <button
                  onClick={() => {
                    selectedRows.forEach((id) => {
                      const file = sortedFiles.find((f) => f.id === id);
                      if (file) onDownload?.(file);
                    });
                    setSelectedRows(new Set());
                  }}
                  className="text-blue-400 hover:text-blue-300 transition-colors"
                >
                  Download All
                </button>
                <button
                  onClick={() => {
                    selectedRows.forEach((id) => {
                      const file = sortedFiles.find((f) => f.id === id);
                      if (file) onDelete?.(file);
                    });
                    setSelectedRows(new Set());
                  }}
                  className="text-red-400 hover:text-red-300 transition-colors"
                >
                  Delete All
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default FilesTable;
