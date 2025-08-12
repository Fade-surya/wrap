import { useCallback, useRef } from 'react';

export function useAccessibility() {
  const announcementRef = useRef<HTMLDivElement | null>(null);

  // Create announcement element if it doesn't exist
  const ensureAnnouncementElement = useCallback(() => {
    if (!announcementRef.current) {
      const element = document.createElement('div');
      element.setAttribute('aria-live', 'polite');
      element.setAttribute('aria-atomic', 'true');
      element.className = 'sr-only';
      element.id = 'accessibility-announcements';
      document.body.appendChild(element);
      announcementRef.current = element;
    }
    return announcementRef.current;
  }, []);

  // Announce message to screen readers
  const announceToScreenReader = useCallback((message: string, priority: 'polite' | 'assertive' = 'polite') => {
    const element = ensureAnnouncementElement();
    element.setAttribute('aria-live', priority);
    element.textContent = message;
    
    // Clear after a short delay to allow for repeated announcements
    setTimeout(() => {
      element.textContent = '';
    }, 1000);
  }, [ensureAnnouncementElement]);

  // Focus management for modal dialogs
  const trapFocus = useCallback((element: HTMLElement) => {
    const focusableElements = element.querySelectorAll(
      'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
    );
    const firstElement = focusableElements[0] as HTMLElement;
    const lastElement = focusableElements[focusableElements.length - 1] as HTMLElement;

    const handleTabKey = (e: KeyboardEvent) => {
      if (e.key !== 'Tab') return;

      if (e.shiftKey) {
        if (document.activeElement === firstElement) {
          lastElement.focus();
          e.preventDefault();
        }
      } else {
        if (document.activeElement === lastElement) {
          firstElement.focus();
          e.preventDefault();
        }
      }
    };

    element.addEventListener('keydown', handleTabKey);
    firstElement?.focus();

    return () => {
      element.removeEventListener('keydown', handleTabKey);
    };
  }, []);

  // Enhanced keyboard navigation
  const addKeyboardShortcuts = useCallback((shortcuts: Record<string, () => void>) => {
    const handleKeyPress = (event: KeyboardEvent) => {
      const key = event.key.toLowerCase();
      const modifiers = {
        ctrl: event.ctrlKey,
        alt: event.altKey,
        shift: event.shiftKey,
        meta: event.metaKey
      };

      for (const [shortcut, handler] of Object.entries(shortcuts)) {
        const parts = shortcut.split('+');
        const targetKey = parts.pop()?.toLowerCase();
        
        if (targetKey === key) {
          const requiredModifiers = parts.map(p => p.toLowerCase());
          const hasAllModifiers = requiredModifiers.every(mod => {
            switch (mod) {
              case 'ctrl': return modifiers.ctrl;
              case 'alt': return modifiers.alt;
              case 'shift': return modifiers.shift;
              case 'meta': return modifiers.meta;
              default: return false;
            }
          });

          if (hasAllModifiers) {
            event.preventDefault();
            handler();
          }
        }
      }
    };

    document.addEventListener('keydown', handleKeyPress);
    return () => document.removeEventListener('keydown', handleKeyPress);
  }, []);

  // Reduce motion detection
  const prefersReducedMotion = useCallback(() => {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }, []);

  // High contrast detection
  const prefersHighContrast = useCallback(() => {
    return window.matchMedia('(prefers-contrast: high)').matches;
  }, []);

  // Color scheme preference
  const prefersDarkMode = useCallback(() => {
    return window.matchMedia('(prefers-color-scheme: dark)').matches;
  }, []);

  return {
    announceToScreenReader,
    trapFocus,
    addKeyboardShortcuts,
    prefersReducedMotion,
    prefersHighContrast,
    prefersDarkMode
  };
}
