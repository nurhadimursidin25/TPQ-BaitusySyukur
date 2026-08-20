import React, { useEffect } from 'react';
import { CheckCircle, Info, AlertTriangle } from 'lucide-react';

interface ToastProps {
  message: string | null;
  type?: 'success' | 'info' | 'error';
  onClose: () => void;
}

export const Toast: React.FC<ToastProps> = ({ message, type = 'success', onClose }) => {
  useEffect(() => {
    if (!message) return;
    const timer = setTimeout(() => {
      onClose();
    }, 3200);
    return () => clearTimeout(timer);
  }, [message, onClose]);

  if (!message) return null;

  const bgColors = {
    success: 'bg-[#3EE08F] text-white shadow-lg shadow-[#3EE08F]/20',
    info: 'bg-[#2AB7CA] text-white shadow-lg shadow-[#2AB7CA]/20',
    error: 'bg-[#FF6B6B] text-white shadow-lg shadow-[#FF6B6B]/20',
  };

  const Icons = {
    success: CheckCircle,
    info: Info,
    error: AlertTriangle,
  };

  const IconComponent = Icons[type];

  return (
    <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 transition-all duration-300 animate-bounce-short max-w-md w-[90%] sm:w-auto">
      <div
        className={`px-5 py-3.5 rounded-2xl font-bold text-sm flex items-center justify-center gap-3 text-center ${bgColors[type]}`}
      >
        <IconComponent className="w-5 h-5 shrink-0" />
        <span>{message}</span>
      </div>
    </div>
  );
};
