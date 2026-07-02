import React from 'react';
import { Sidebar } from './Sidebar';
import { Navbar } from './Navbar';

export const Layout = ({ currentPage, setCurrentPage, children }) => {
  return (
    <div className="min-h-screen bg-slate-950">
      {/* Animated Background Pattern */}
      <div className="fixed inset-0 pointer-events-none z-0">
        {/* Main gradient background */}
        <div className="absolute inset-0 bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950" />
        
        {/* Dot pattern overlay */}
        <div 
          className="absolute inset-0 opacity-30"
          style={{
            backgroundImage: 'radial-gradient(circle, rgba(148, 163, 184, 0.3) 1px, transparent 1px)',
            backgroundSize: '50px 50px',
          }}
        />
        
        {/* Subtle glow effects */}
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-blue-600/10 rounded-full blur-3xl opacity-20" />
        <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-purple-600/10 rounded-full blur-3xl opacity-20" />
      </div>

      {/* Sidebar */}
      <Sidebar currentPage={currentPage} setCurrentPage={setCurrentPage} />

      {/* Navbar */}
      <Navbar />

      {/* Main Content */}
      <main className="relative z-10 ml-64 mt-20 p-8 min-h-screen">
        {children}
      </main>
    </div>
  );
};

export default Layout;
