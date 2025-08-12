import React, { useEffect } from 'react';
import { X, CheckCircle, AlertTriangle, XCircle, Info } from 'lucide-react';

export interface NotificationProps {
  id: number;
  message: string;
  type: 'success' | 'warning' | 'error' | 'info';
  duration?: number;
  onClose: (id: number) => void;
}

const iconMap = {
  success: CheckCircle,
  warning: AlertTriangle,
  error: XCircle,
  info: Info,
};

const colorMap = {
  success: 'var(--success)',
  warning: 'var(--warning)',
  error: 'var(--error)',
  info: 'var(--primary-color)',
};

export default function Notification({ 
  id, 
  message, 
  type, 
  duration = 5000, 
  onClose 
}: NotificationProps) {
  const Icon = iconMap[type];

  useEffect(() => {
    const timer = setTimeout(() => {
      onClose(id);
    }, duration);

    return () => clearTimeout(timer);
  }, [id, duration, onClose]);

  return (
    <div
      className="notification flex items-start gap-3 max-w-sm"
      style={{
        background: 'var(--surface)',
        borderColor: 'var(--border)',
        color: 'var(--text-primary)',
        borderLeftColor: colorMap[type],
      }}
      role="alert"
      aria-live={type === 'error' ? 'assertive' : 'polite'}
    >
      <Icon 
        className="flex-shrink-0 mt-0.5" 
        size={20} 
        style={{ color: colorMap[type] }}
        aria-hidden="true"
      />
      
      <div className="flex-1 text-sm font-medium">
        {message}
      </div>
      
      <button
        onClick={() => onClose(id)}
        className="flex-shrink-0 p-1 rounded-full hover:bg-opacity-20 hover:bg-gray-500 transition-colors"
        style={{ color: 'var(--text-secondary)' }}
        aria-label="Close notification"
      >
        <X size={16} />
      </button>
    </div>
  );
}
