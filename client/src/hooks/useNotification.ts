import { useState, useCallback } from 'react';

export interface Notification {
  id: number;
  message: string;
  type: 'success' | 'warning' | 'error' | 'info';
  duration?: number;
}

export function useNotification() {
  const [notifications, setNotifications] = useState<Notification[]>([]);

  const showNotification = useCallback((
    message: string, 
    type: 'success' | 'warning' | 'error' | 'info' = 'success',
    duration: number = 5000
  ) => {
    const id = Date.now() + Math.random();
    const notification: Notification = { id, message, type, duration };
    
    setNotifications(prev => [...prev, notification]);
  }, []);

  const removeNotification = useCallback((id: number) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
  }, []);

  const clearAllNotifications = useCallback(() => {
    setNotifications([]);
  }, []);

  return { 
    notifications, 
    showNotification, 
    removeNotification, 
    clearAllNotifications 
  };
}
