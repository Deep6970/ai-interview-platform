import React from 'react';
import { useAuth } from '../context/AuthContext';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';

const ToastContainer = () => {
  const { toasts, dismissToast } = useAuth();

  if (toasts.length === 0) return null;

  return (
    <div className="fixed top-5 right-5 z-[9999] flex flex-col gap-3 w-full max-w-sm px-4 sm:px-0">
      {toasts.map((toast) => (
        <ToastItem
          key={toast.id}
          toast={toast}
          onDismiss={() => dismissToast(toast.id)}
        />
      ))}
    </div>
  );
};

const ToastItem = ({ toast, onDismiss }) => {
  const { message, type } = toast;

  const styles = {
    success: {
      bg: 'bg-emerald-950/80 border-emerald-500/30 text-emerald-300',
      icon: <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />,
    },
    error: {
      bg: 'bg-red-950/80 border-red-500/30 text-red-300',
      icon: <AlertCircle className="w-5 h-5 text-red-400 shrink-0" />,
    },
    info: {
      bg: 'bg-indigo-950/80 border-indigo-500/30 text-indigo-300',
      icon: <Info className="w-5 h-5 text-indigo-400 shrink-0" />,
    },
  };

  const activeStyle = styles[type] || styles.info;

  return (
    <div
      className={`flex items-center justify-between p-4 rounded-xl border backdrop-blur-md shadow-2xl transition-all duration-300 translate-x-0 animate-[slideIn_0.2s_ease-out] ${activeStyle.bg}`}
      role="alert"
    >
      <div className="flex items-center gap-3">
        {activeStyle.icon}
        <span className="text-sm font-medium tracking-wide leading-relaxed font-sans">
          {message}
        </span>
      </div>
      <button
        onClick={onDismiss}
        className="text-slate-400 hover:text-slate-200 transition-colors p-1 rounded-lg hover:bg-white/5 ml-3"
      >
        <X className="w-4 h-4" />
      </button>
    </div>
  );
};

// Add slide-in animation styles directly to head
if (typeof document !== 'undefined') {
  const style = document.createElement('style');
  style.innerHTML = `
    @keyframes slideIn {
      from {
        transform: translateX(100%);
        opacity: 0;
      }
      to {
        transform: translateX(0);
        opacity: 1;
      }
    }
  `;
  document.head.appendChild(style);
}

export default ToastContainer;
