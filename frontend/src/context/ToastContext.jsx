/**
 * Toast Container - Manages Multiple Toast Notifications
 * Displays a queue of toast notifications with animations
 */

import React, { useState, useCallback, createContext, useContext } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  FiCheckCircle,
  FiAlertCircle,
  FiInfo,
  FiX,
  FiAlertTriangle,
} from 'react-icons/fi';

// Create Toast Context
const ToastContext = createContext(null);

export const ToastProvider = ({ children }) => {
  const [toasts, setToasts] = useState([]);

  const addToast = useCallback(
    (message, type = 'info', duration = 4000) => {
      const id = Date.now();
      const toast = { id, message, type, duration };

      setToasts((prev) => [...prev, toast]);

      if (duration > 0) {
        setTimeout(() => {
          removeToast(id);
        }, duration);
      }

      return id;
    },
    []
  );

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const value = { toasts, addToast, removeToast };

  return (
    <ToastContext.Provider value={value}>
      {children}
      <ToastContainer />
    </ToastContext.Provider>
  );
};

// Custom Hook
export const useToast = () => {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error('useToast must be used within ToastProvider');
  }
  return context;
};

// Toast Container Component
const ToastContainer = () => {
  const { toasts, removeToast } = useToast();

  const getToastConfig = (type) => {
    switch (type) {
      case 'success':
        return {
          bgColor: 'from-emerald-500/10 to-emerald-600/5',
          borderColor: 'border-emerald-500/30',
          icon: <FiCheckCircle className="w-5 h-5 text-emerald-500" />,
          textColor: 'text-emerald-200',
          progressColor: 'bg-emerald-500',
        };
      case 'error':
        return {
          bgColor: 'from-red-500/10 to-red-600/5',
          borderColor: 'border-red-500/30',
          icon: <FiAlertCircle className="w-5 h-5 text-red-500" />,
          textColor: 'text-red-200',
          progressColor: 'bg-red-500',
        };
      case 'warning':
        return {
          bgColor: 'from-amber-500/10 to-amber-600/5',
          borderColor: 'border-amber-500/30',
          icon: <FiAlertTriangle className="w-5 h-5 text-amber-500" />,
          textColor: 'text-amber-200',
          progressColor: 'bg-amber-500',
        };
      default:
        return {
          bgColor: 'from-blue-500/10 to-blue-600/5',
          borderColor: 'border-blue-500/30',
          icon: <FiInfo className="w-5 h-5 text-blue-500" />,
          textColor: 'text-blue-200',
          progressColor: 'bg-blue-500',
        };
    }
  };

  return (
    <div className="fixed top-6 right-6 z-[9999] pointer-events-none space-y-3 max-w-md">
      <AnimatePresence mode="popLayout">
        {toasts.map((toast, index) => {
          const config = getToastConfig(toast.type);
          return (
            <motion.div
              key={toast.id}
              initial={{ opacity: 0, y: -20, x: 50 }}
              animate={{ opacity: 1, y: 0, x: 0 }}
              exit={{ opacity: 0, y: -20, x: 50 }}
              transition={{ duration: 0.3 }}
              className="pointer-events-auto"
            >
              <div
                className={`rounded-lg border ${config.borderColor} bg-gradient-to-br ${config.bgColor} backdrop-blur-xl p-4 shadow-lg`}
              >
                <div className="flex items-start gap-3">
                  <div className="flex-shrink-0 mt-0.5">{config.icon}</div>
                  <div className="flex-1 min-w-0">
                    <p className={`text-sm font-medium ${config.textColor}`}>
                      {toast.message}
                    </p>
                  </div>
                  <motion.button
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => removeToast(toast.id)}
                    className="flex-shrink-0 text-slate-500 hover:text-slate-300 transition-colors"
                  >
                    <FiX className="w-4 h-4" />
                  </motion.button>
                </div>

                {/* Progress Bar */}
                {toast.duration > 0 && (
                  <motion.div
                    className={`h-1 ${config.progressColor} rounded-full mt-2`}
                    initial={{ width: '100%' }}
                    animate={{ width: '0%' }}
                    transition={{ duration: toast.duration / 1000, ease: 'linear' }}
                  />
                )}
              </div>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
};

export default ToastProvider;
