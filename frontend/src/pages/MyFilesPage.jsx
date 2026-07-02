/**
 * My Files Page - CloudVault Design
 * Full page view for managing all user files
 */

import React, { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import { FiSearch, FiFilter, FiList, FiGrid } from 'react-icons/fi';
import { useToast } from '../context/ToastContext';
import FilesTable from '../components/FilesTable';
import FileCard from '../components/FileCard';
import FilePreviewModal from '../components/FilePreviewModal';

export const MyFilesPage = () => {
  const toast = useToast();
  const [viewMode, setViewMode] = useState('table'); // 'table' or 'grid'
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState('all'); // 'all', 'pdf', 'image', 'document'
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [showPreview, setShowPreview] = useState(false);
  const [previewFile, setPreviewFile] = useState(null);

  // Dummy files data
  const allFiles = [
    {
      id: 1,
      fileName: 'Nebula_Concept_V1.png',
      originalName: 'Nebula_Concept_V1.png',
      fileSize: 2048576,
      type: 'image',
      isPublic: false,
      uploadedAt: Date.now() - 3600000,
    },
    {
      id: 2,
      fileName: 'Project_Guidelines_2024.pdf',
      originalName: 'Project_Guidelines_2024.pdf',
      fileSize: 1536000,
      type: 'pdf',
      isPublic: true,
      uploadedAt: Date.now() - 7200000,
    },
    {
      id: 3,
      fileName: 'Client_Meeting_Notes.docx',
      originalName: 'Client_Meeting_Notes.docx',
      fileSize: 245760,
      type: 'word',
      isPublic: false,
      uploadedAt: Date.now() - 10800000,
    },
    {
      id: 4,
      fileName: 'Dashboard_Mockup_Final.png',
      originalName: 'Dashboard_Mockup_Final.png',
      fileSize: 3145728,
      type: 'image',
      isPublic: false,
      uploadedAt: Date.now() - 14400000,
    },
    {
      id: 5,
      fileName: 'Q4_Financial_Report.pdf',
      originalName: 'Q4_Financial_Report.pdf',
      fileSize: 2859008,
      type: 'pdf',
      isPublic: false,
      uploadedAt: Date.now() - 86400000,
    },
    {
      id: 6,
      fileName: 'Team_Presentation.pptx',
      originalName: 'Team_Presentation.pptx',
      fileSize: 4567890,
      type: 'presentation',
      isPublic: true,
      uploadedAt: Date.now() - 172800000,
    },
    {
      id: 7,
      fileName: 'Design_System_v2.fig',
      originalName: 'Design_System_v2.fig',
      fileSize: 8912345,
      type: 'design',
      isPublic: false,
      uploadedAt: Date.now() - 259200000,
    },
    {
      id: 8,
      fileName: 'API_Documentation.docx',
      originalName: 'API_Documentation.docx',
      fileSize: 567890,
      type: 'word',
      isPublic: true,
      uploadedAt: Date.now() - 345600000,
    },
  ];

  // Filter files
  const filteredFiles = useMemo(() => {
    let result = allFiles;

    // Search filter
    if (searchTerm) {
      result = result.filter((file) =>
        file.fileName.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Type filter
    if (filterType !== 'all') {
      result = result.filter((file) => {
        if (filterType === 'pdf') return file.type === 'pdf';
        if (filterType === 'image') return file.type === 'image';
        if (filterType === 'document') return ['word', 'presentation'].includes(file.type);
        return true;
      });
    }

    return result;
  }, [searchTerm, filterType]);

  const handleDownload = (file) => {
    console.log('Downloading:', file);
    toast.addToast(`Downloading: ${file.fileName}`, 'info');
    // TODO: Implement download
  };

  const handleDelete = (file) => {
    console.log('Deleting:', file);
    toast.addToast(`Deleted: ${file.fileName}`, 'success');
    // TODO: Implement delete with confirmation
  };

  const handleShare = (file) => {
    console.log('Sharing:', file);
    toast.addToast(`Sharing link copied to clipboard`, 'success');
    // TODO: Implement share modal
  };

  const handlePreview = (file) => {
    setPreviewFile(file);
    setShowPreview(true);
    toast.addToast(`Previewing: ${file.fileName}`, 'info');
  };

  const handleClosePreview = () => {
    setShowPreview(false);
    setPreviewFile(null);
  };

  const handleAddToFavorite = (file) => {
    console.log('Added to favorite:', file);
    toast.addToast(`Added to favorites: ${file.fileName}`, 'success');
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.3 }}
      className="space-y-6"
    >
      {/* Header */}
      <div className="space-y-4">
        <h1 className="text-3xl font-bold text-white">My Files</h1>
        <p className="text-slate-400">Manage and organize all your uploaded files</p>
      </div>

      {/* Controls */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        {/* Search Bar */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="relative flex-1 max-w-md"
        >
          <FiSearch className="absolute left-3 top-3 w-5 h-5 text-slate-500" />
          <input
            type="text"
            placeholder="Search files..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-slate-800/50 border border-slate-700/50 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:border-blue-500/50 transition-colors"
          />
        </motion.div>

        {/* Filters and View Toggle */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className="flex items-center gap-3"
        >
          {/* Filter Dropdown */}
          <div className="relative">
            <select
              value={filterType}
              onChange={(e) => setFilterType(e.target.value)}
              className="px-4 py-2 bg-slate-800/50 border border-slate-700/50 rounded-lg text-slate-300 focus:outline-none focus:border-blue-500/50 transition-colors cursor-pointer appearance-none pr-10"
            >
              <option value="all">All Files</option>
              <option value="pdf">PDF</option>
              <option value="image">Images</option>
              <option value="document">Documents</option>
            </select>
            <FiFilter className="absolute right-3 top-3 w-4 h-4 text-slate-500 pointer-events-none" />
          </div>

          {/* View Mode Toggle */}
          <div className="flex items-center gap-2 bg-slate-800/50 border border-slate-700/50 rounded-lg p-1">
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setViewMode('table')}
              className={`p-2 rounded transition-all ${
                viewMode === 'table'
                  ? 'bg-blue-500/20 text-blue-400'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <FiList className="w-4 h-4" />
            </motion.button>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setViewMode('grid')}
              className={`p-2 rounded transition-all ${
                viewMode === 'grid'
                  ? 'bg-blue-500/20 text-blue-400'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <FiGrid className="w-4 h-4" />
            </motion.button>
          </div>
        </motion.div>
      </div>

      {/* Results Info */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-sm text-slate-400"
      >
        Showing {filteredFiles.length} of {allFiles.length} files
      </motion.div>

      {/* Files View */}
      <motion.div
        key={viewMode}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
      >
        {viewMode === 'table' ? (
          <FilesTable
            files={filteredFiles}
            onDownload={handleDownload}
            onDelete={handleDelete}
            onShare={handleShare}
            onPreview={handlePreview}
            onSelectionChange={setSelectedFiles}
          />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {filteredFiles.map((file, index) => (
              <FileCard
                key={file.id}
                file={file}
                index={index}
                onDownload={handleDownload}
                onDelete={handleDelete}
                onShare={handleShare}
                onPreview={handlePreview}
              />
            ))}
          </div>
        )}
      </motion.div>

      {/* File Preview Modal */}
      <FilePreviewModal
        isOpen={showPreview}
        file={previewFile}
        onClose={handleClosePreview}
        onDownload={handleDownload}
        onDelete={handleDelete}
        onShare={handleShare}
        onAddToFavorite={handleAddToFavorite}
      />
    </motion.div>
  );
};

export default MyFilesPage;
