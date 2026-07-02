/**
 * Dashboard Page - CloudVault Design
 * Main dashboard with stats, upload zone, and recent files
 */

import React from 'react';
import { motion } from 'framer-motion';
import { useToast } from '../context/ToastContext';
import DashboardContent from '../components/DashboardContent';

export const Dashboard = () => {
  const toast = useToast();

  const handleFilesSelected = (files) => {
    console.log('Files selected:', files);
    toast.addToast(`${files.length} file(s) selected for upload`, 'info');
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.3 }}
    >
      <DashboardContent onFilesSelected={handleFilesSelected} />
    </motion.div>
  );
};

export default Dashboard;
