/**
 * App Component
 * Main application component
 */

import { useState } from 'react';
import Layout from './components/Layout.jsx';
import Dashboard from './pages/Dashboard.jsx';
import MyFilesPage from './pages/MyFilesPage.jsx';
import ToastProvider from './context/ToastContext.jsx';
import './styles/globals.css';

function App() {
  const [currentPage, setCurrentPage] = useState('dashboard');

  return (
    <ToastProvider>
      <Layout currentPage={currentPage} setCurrentPage={setCurrentPage}>
        {currentPage === 'dashboard' && <Dashboard />}
        {currentPage === 'files' && <MyFilesPage />}
        {currentPage === 'upload' && <div className="text-white text-2xl">Upload Page (Coming Soon)</div>}
        {currentPage === 'settings' && <div className="text-white text-2xl">Settings Page (Coming Soon)</div>}
      </Layout>
    </ToastProvider>
  );
}

export default App;
