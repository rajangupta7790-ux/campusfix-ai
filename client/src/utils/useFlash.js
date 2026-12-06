import { useEffect, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useToast } from '../context/useToast';

// Pages navigate with state { flash: 'message' }. This shows it once as a toast, then clears it.
export function useFlash() {
  const location = useLocation();
  const navigate = useNavigate();
  const toast = useToast();
  const shown = useRef(false);
  const flash = location.state?.flash;

  useEffect(() => {
    if (!flash) {
      shown.current = false;
      return;
    }
    if (shown.current) return; // React StrictMode runs effects twice in development
    shown.current = true;
    toast.success(flash);
    navigate(location.pathname + location.search, { replace: true, state: null });
  }, [flash, location.pathname, location.search, navigate, toast]);

  // The pages still read this value, but the message now appears as a toast instead
  return '';
}