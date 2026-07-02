/**
 * Toast Component - Deprecated
 * This component is deprecated. Use the useToast hook instead.
 * 
 * Import: import { useToast } from '../context/ToastContext';
 * Usage:
 *   const toast = useToast();
 *   toast.addToast('Success message', 'success');
 *   toast.addToast('Error message', 'error');
 *   toast.addToast('Warning message', 'warning');
 *   toast.addToast('Info message', 'info');
 */

// This file is kept for backward compatibility but should not be used in new code.
export const Toast = () => {
  console.warn(
    'Toast component is deprecated. Use useToast hook from ToastContext instead.'
  );
  return null;
};

export default Toast;

