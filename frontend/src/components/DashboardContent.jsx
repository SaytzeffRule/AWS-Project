import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { FiHardDrive, FiUploadCloud, FiShield } from 'react-icons/fi';
import { useToast } from '../context/ToastContext';
import { uploadFile } from '../services/api';
import StatsCard from './StatsCard';
import UploadZone from './UploadZone';
import FileCard from './FileCard';
import UploadProgressModal from './UploadProgressModal';
import FilePreviewModal from './FilePreviewModal';

export const DashboardContent = ({ onFilesSelected }) => {
  const toast = useToast();
  const [showUploadProgress, setShowUploadProgress] = useState(false);
  const [uploads, setUploads] = useState([]);
  const [showPreview, setShowPreview] = useState(false);
  const [previewFile, setPreviewFile] = useState(null);
  // Dummy data for stats
  const stats = [
    {
      id: 1,
      icon: FiHardDrive,
      label: 'Total Storage',
      value: '125.4 GB',
      subtext: '152 GB',
      gradient: 'from-blue-500 to-blue-600',
      isActive: true,
    },
    {
      id: 2,
      icon: FiUploadCloud,
      label: 'Recent Uploads',
      value: '1,248',
      subtext: 'New uploads today',
      gradient: 'from-purple-500 to-purple-600',
      isActive: false,
    },
    {
      id: 3,
      icon: FiShield,
      label: 'Security Score',
      value: '98%',
      subtext: 'End-to-end encryption active',
      gradient: 'from-emerald-500 to-emerald-600',
      isActive: false,
    },
  ];

  // Dummy recent files
  const recentFiles = [
    {
      id: 1,
      fileName: 'Nebula_Concept_V1.png',
      originalName: 'Nebula_Concept_V1.png',
      fileSize: 2048576,
      type: 'image',
      uploadedAt: Date.now() - 3600000,
    },
    {
      id: 2,
      fileName: 'Project_Guidelines_2024.pdf',
      originalName: 'Project_Guidelines_2024.pdf',
      fileSize: 1536000,
      type: 'pdf',
      uploadedAt: Date.now() - 7200000,
    },
    {
      id: 3,
      fileName: 'Client_Meeting_Notes.docx',
      originalName: 'Client_Meeting_Notes.docx',
      fileSize: 245760,
      type: 'word',
      uploadedAt: Date.now() - 10800000,
    },
    {
      id: 4,
      fileName: 'Dashboard_Mockup_Final.png',
      originalName: 'Dashboard_Mockup_Final.png',
      fileSize: 3145728,
      type: 'image',
      uploadedAt: Date.now() - 14400000,
    },
  ];

  // Handle file selection and show progress modal
  const handleFilesSelected = (files) => {
    if (onFilesSelected) {
      onFilesSelected(files);
    }

    console.log('📁 Files selected:', files);
    console.log('📤 Starting upload to:', 'http://localhost:5000/api/files/upload');

    // Create upload tracking objects
    const uploadObjects = Array.from(files).map((file, index) => ({
      id: `upload-${Date.now()}-${index}`,
      file: file,
      name: file.name,
      size: file.size,
      uploadedSize: 0,
      progress: 0,
      speed: '2.5 MB/s',
      eta: '~5s remaining',
      status: 'uploading',
    }));

    setUploads(uploadObjects);
    setShowUploadProgress(true);

    // ✅ Actually upload each file
    uploadObjects.forEach(async (uploadObj) => {
      try {
        console.log(`🚀 Uploading file: ${uploadObj.name}`);
        
        const result = await uploadFile(uploadObj.file);
        
        console.log('✅ Upload success:', result);
        toast.addToast(`${uploadObj.name} uploaded successfully`, 'success');
        
        // Update progress to 100%
        setUploads((prev) =>
          prev.map((u) =>
            u.id === uploadObj.id
              ? { ...u, progress: 100, status: 'completed' }
              : u
          )
        );
      } catch (error) {
        console.error('❌ Upload failed:', error);
        toast.addToast(`Failed to upload ${uploadObj.name}: ${error.message}`, 'error');
        
        // Mark as failed
        setUploads((prev) =>
          prev.map((u) =>
            u.id === uploadObj.id
              ? { ...u, progress: 0, status: 'error' }
              : u
          )
        );
      }
    });
  };

  const handleCancelUpload = (uploadId) => {
    setUploads((prev) => prev.filter((u) => u.id !== uploadId));
    toast.addToast('Upload cancelled', 'info');
  };

  const handlePauseResumeUpload = (uploadId, newStatus) => {
    setUploads((prev) =>
      prev.map((u) => (u.id === uploadId ? { ...u, status: newStatus } : u))
    );
    toast.addToast(
      newStatus === 'paused' ? 'Upload paused' : 'Upload resumed',
      'info'
    );
  };

  const handleCloseUploadProgress = () => {
    setShowUploadProgress(false);
  };

  const handlePreviewFile = (file) => {
    setPreviewFile(file);
    setShowPreview(true);
    toast.addToast(`Previewing: ${file.fileName || file.originalName}`, 'info');
  };

  const handleClosePreview = () => {
    setShowPreview(false);
    setPreviewFile(null);
  };

  const handleDownloadFile = (file) => {
    console.log('Downloading:', file);
    toast.addToast(`Downloading: ${file.fileName || file.originalName}`, 'info');
    // TODO: Implement actual download
  };

  const handleDeleteFile = (file) => {
    console.log('Deleting:', file);
    toast.addToast(`Deleted: ${file.fileName || file.originalName}`, 'success');
    handleClosePreview();
    // TODO: Implement delete with confirmation
  };

  const handleShareFile = (file) => {
    console.log('Sharing:', file);
    toast.addToast(`Sharing link copied to clipboard`, 'success');
    // TODO: Implement share modal
  };

  const handleAddToFavorite = (file) => {
    console.log('Added to favorite:', file);
    toast.addToast(`Added to favorites: ${file.fileName || file.originalName}`, 'success');
  };

  return (
    <div className="space-y-8">
      {/* Stats Cards */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="grid grid-cols-1 md:grid-cols-3 gap-6"
      >
        {stats.map((stat, index) => (
          <StatsCard key={stat.id} {...stat} />
        ))}
      </motion.div>

      {/* Upload Zone */}
      <UploadZone onFilesSelected={handleFilesSelected} />

      {/* Recent Files Section */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
      >
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-white">Recent Files</h2>
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="px-4 py-2 rounded-lg bg-slate-800/50 hover:bg-slate-800 text-slate-300 hover:text-white text-sm font-medium transition-all border border-slate-700/50"
          >
            View All
          </motion.button>
        </div>

        {/* Files Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {recentFiles.map((file, index) => (
            <FileCard
              key={file.id}
              file={file}
              index={index}
              onDownload={handleDownloadFile}
              onShare={handleShareFile}
              onDelete={handleDeleteFile}
              onPreview={handlePreviewFile}
            />
          ))}
        </div>
      </motion.div>

      {/* User Info Section */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
        className="border-t border-slate-800/50 pt-8 mt-8"
      >
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-cyan-400 to-blue-600 flex items-center justify-center text-white font-bold">
            AR
          </div>
          <div>
            <p className="text-sm font-semibold text-white">Alex Chen</p>
            <p className="text-xs text-slate-400">Pro Member</p>
          </div>
        </div>
      </motion.div>

      {/* Upload Progress Modal */}
      <UploadProgressModal
        isOpen={showUploadProgress}
        uploads={uploads}
        onCancel={handleCancelUpload}
        onPauseResume={handlePauseResumeUpload}
        onClose={handleCloseUploadProgress}
      />

      {/* File Preview Modal */}
      <FilePreviewModal
        isOpen={showPreview}
        file={previewFile}
        onClose={handleClosePreview}
        onDownload={handleDownloadFile}
        onDelete={handleDeleteFile}
        onShare={handleShareFile}
        onAddToFavorite={handleAddToFavorite}
      />
    </div>
  );
};

export default DashboardContent;
