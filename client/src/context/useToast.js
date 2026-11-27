import { useContext } from 'react';
import { ToastContext } from './toastContext';

// Usage: const toast = useToast();  toast.success('Saved'); toast.error('Failed'); toast.info('FYI');
export function useToast() {
  const value = useContext(ToastContext);
  if (!value) throw new Error('useToast must be used inside <ToastProvider>');
  return value;
}