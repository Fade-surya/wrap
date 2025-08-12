import React from 'react';
import Navigation from './Navigation';
import Notification from './Notification';
import { useNotification } from '../hooks/useNotification';
import { useAccessibility } from '../hooks/useAccessibility';

interface LayoutProps {
  children: React.ReactNode;
}

export default function Layout({ children }: LayoutProps) {
  const { notifications, removeNotification } = useNotification();
  const { announceToScreenReader } = useAccessibility();

  // Announce notifications to screen readers
  React.useEffect(() => {
    if (notifications.length > 0) {
      const latestNotification = notifications[notifications.length - 1];
      announceToScreenReader(latestNotification.message);
    }
  }, [notifications, announceToScreenReader]);

  return (
    <div className="min-h-screen">
      {/* Skip link for keyboard navigation */}
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>
      
      <Navigation />
      
      <main id="main-content" role="main">
        {children}
      </main>
      
      {/* Enhanced Notification Container */}
      <div 
        className="fixed top-24 right-4 z-50 space-y-2"
        style={{ zIndex: 'var(--z-toast)' }}
        aria-live="polite"
        aria-label="Notifications"
      >
        {notifications.map(notification => (
          <Notification
            key={notification.id}
            {...notification}
            onClose={removeNotification}
          />
        ))}
      </div>
      
      {/* Loading overlay for better UX */}
      <div 
        id="loading-overlay" 
        className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50 hidden"
        style={{ zIndex: 'var(--z-modal)' }}
        role="dialog"
        aria-label="Loading"
        aria-hidden="true"
      >
        <div className="text-center p-8 rounded-lg" style={{ background: 'var(--surface)' }}>
          <div className="loading-spinner mx-auto mb-4"></div>
          <p style={{ color: 'var(--text-primary)' }}>Loading...</p>
        </div>
      </div>
    </div>
  );
}
