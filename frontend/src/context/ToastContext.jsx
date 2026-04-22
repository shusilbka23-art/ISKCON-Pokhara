import React, { createContext, useContext, useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle, XCircle, Info, X } from 'lucide-react';

const ToastContext = createContext();

export const useToast = () => {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error('useToast must be used within a ToastProvider');
  }
  return context;
};

export const ToastProvider = ({ children }) => {
  const [toasts, setToasts] = useState([]);

  const addToast = useCallback((message, type = 'info', duration = 3000) => {
    const id = Date.now().toString(36) + Math.random().toString(36).substr(2);
    setToasts((prev) => [...prev, { id, message, type, duration }]);

    if (duration > 0) {
      setTimeout(() => {
        removeToast(id);
      }, duration);
    }
  }, []);

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((toast) => toast.id !== id));
  }, []);

  const toastInfo = (message, duration) => addToast(message, 'info', duration);
  const toastSuccess = (message, duration) => addToast(message, 'success', duration);
  const toastError = (message, duration) => addToast(message, 'error', duration);

  return (
    <ToastContext.Provider value={{ toastInfo, toastSuccess, toastError }}>
      {children}
      <div 
        style={{
          position: 'fixed',
          top: '20px',
          right: '20px',
          zIndex: 9999,
          display: 'flex',
          flexDirection: 'column',
          gap: '10px',
          pointerEvents: 'none'
        }}
      >
        <AnimatePresence>
          {toasts.map((toast) => (
            <ToastItem key={toast.id} toast={toast} onRemove={() => removeToast(toast.id)} />
          ))}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  );
};

const ToastItem = ({ toast, onRemove }) => {
  const getIcon = () => {
    switch (toast.type) {
      case 'success': return <CheckCircle size={20} color="#10b981" />;
      case 'error': return <XCircle size={20} color="#ef4444" />;
      default: return <Info size={20} color="#3b82f6" />;
    }
  };

  const getBackground = () => {
    switch (toast.type) {
      case 'success': return 'rgba(16, 185, 129, 0.1)';
      case 'error': return 'rgba(239, 68, 68, 0.1)';
      default: return 'rgba(59, 130, 246, 0.1)';
    }
  };

  const getBorder = () => {
    switch (toast.type) {
      case 'success': return '1px solid rgba(16, 185, 129, 0.2)';
      case 'error': return '1px solid rgba(239, 68, 68, 0.2)';
      default: return '1px solid rgba(59, 130, 246, 0.2)';
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, x: 50, scale: 0.9 }}
      animate={{ opacity: 1, x: 0, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9, transition: { duration: 0.2 } }}
      style={{
        background: '#fff',
        backdropFilter: 'blur(10px)',
        border: getBorder(),
        boxShadow: '0 10px 25px rgba(0,0,0,0.1)',
        padding: '12px 16px',
        borderRadius: '12px',
        display: 'flex',
        alignItems: 'center',
        gap: '12px',
        minWidth: '280px',
        maxWidth: '350px',
        pointerEvents: 'auto'
      }}
    >
      <div style={{ padding: '6px', backgroundColor: getBackground(), borderRadius: '50%', display: 'grid', placeItems: 'center' }}>
        {getIcon()}
      </div>
      <p style={{ margin: 0, fontWeight: '500', fontSize: '0.95rem', color: '#1f2937', flex: 1 }}>{toast.message}</p>
      <button 
        onClick={onRemove}
        style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '4px', display: 'grid', placeItems: 'center', color: '#9ca3af' }}
      >
        <X size={16} />
      </button>
    </motion.div>
  );
};
