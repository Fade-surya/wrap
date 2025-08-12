// Analytics and performance tracking for Study BFF
export class AnalyticsManager {
  private static instance: AnalyticsManager;
  private events: Array<{ name: string; data: any; timestamp: number }> = [];
  private sessionStart: number;

  private constructor() {
    this.sessionStart = Date.now();
    this.trackPageLoad();
  }

  static getInstance(): AnalyticsManager {
    if (!AnalyticsManager.instance) {
      AnalyticsManager.instance = new AnalyticsManager();
    }
    return AnalyticsManager.instance;
  }

  // Track custom events
  trackEvent(name: string, data: any = {}): void {
    const event = {
      name,
      data: {
        ...data,
        userAgent: navigator.userAgent,
        url: window.location.href,
        timestamp: Date.now()
      },
      timestamp: Date.now()
    };

    this.events.push(event);
    console.log('📊 Analytics Event:', event);

    // Keep only last 100 events to prevent memory issues
    if (this.events.length > 100) {
      this.events = this.events.slice(-100);
    }
  }

  // Track page performance
  private trackPageLoad(): void {
    if ('performance' in window) {
      window.addEventListener('load', () => {
        setTimeout(() => {
          const navigation = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming;
          if (navigation) {
            this.trackEvent('page_load', {
              loadTime: navigation.loadEventEnd - navigation.loadEventStart,
              domContentLoaded: navigation.domContentLoadedEventEnd - navigation.domContentLoadedEventStart,
              firstPaint: this.getFirstPaint(),
              firstContentfulPaint: this.getFirstContentfulPaint()
            });
          }
        }, 0);
      });
    }
  }

  // Get First Paint timing
  private getFirstPaint(): number | null {
    const paintEntries = performance.getEntriesByType('paint');
    const firstPaint = paintEntries.find(entry => entry.name === 'first-paint');
    return firstPaint ? firstPaint.startTime : null;
  }

  // Get First Contentful Paint timing
  private getFirstContentfulPaint(): number | null {
    const paintEntries = performance.getEntriesByType('paint');
    const fcp = paintEntries.find(entry => entry.name === 'first-contentful-paint');
    return fcp ? fcp.startTime : null;
  }

  // Track user interactions
  trackInteraction(element: string, action: string, data: any = {}): void {
    this.trackEvent('user_interaction', {
      element,
      action,
      ...data
    });
  }

  // Track feature usage
  trackFeatureUsage(feature: string, data: any = {}): void {
    this.trackEvent('feature_usage', {
      feature,
      sessionDuration: Date.now() - this.sessionStart,
      ...data
    });
  }

  // Track errors
  trackError(error: Error, context: string = 'unknown'): void {
    this.trackEvent('error', {
      message: error.message,
      stack: error.stack,
      context,
      userAgent: navigator.userAgent
    });
  }

  // Get session analytics
  getSessionAnalytics(): {
    duration: number;
    eventCount: number;
    featureUsage: Record<string, number>;
    errorCount: number;
  } {
    const duration = Date.now() - this.sessionStart;
    const eventCount = this.events.length;
    
    const featureUsage: Record<string, number> = {};
    const errorCount = this.events.filter(event => event.name === 'error').length;
    
    this.events
      .filter(event => event.name === 'feature_usage')
      .forEach(event => {
        const feature = event.data.feature;
        featureUsage[feature] = (featureUsage[feature] || 0) + 1;
      });

    return {
      duration,
      eventCount,
      featureUsage,
      errorCount
    };
  }

  // Get performance metrics
  getPerformanceMetrics(): {
    averageLoadTime: number;
    totalEvents: number;
    errorRate: number;
    mostUsedFeatures: Array<{ feature: string; count: number }>;
  } {
    const loadEvents = this.events.filter(event => event.name === 'page_load');
    const averageLoadTime = loadEvents.length > 0 
      ? loadEvents.reduce((sum, event) => sum + (event.data.loadTime || 0), 0) / loadEvents.length
      : 0;

    const totalEvents = this.events.length;
    const errorEvents = this.events.filter(event => event.name === 'error').length;
    const errorRate = totalEvents > 0 ? (errorEvents / totalEvents) * 100 : 0;

    const featureUsage: Record<string, number> = {};
    this.events
      .filter(event => event.name === 'feature_usage')
      .forEach(event => {
        const feature = event.data.feature;
        featureUsage[feature] = (featureUsage[feature] || 0) + 1;
      });

    const mostUsedFeatures = Object.entries(featureUsage)
      .map(([feature, count]) => ({ feature, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);

    return {
      averageLoadTime,
      totalEvents,
      errorRate,
      mostUsedFeatures
    };
  }

  // Export analytics data
  exportData(): string {
    return JSON.stringify({
      sessionStart: this.sessionStart,
      sessionAnalytics: this.getSessionAnalytics(),
      performanceMetrics: this.getPerformanceMetrics(),
      events: this.events
    }, null, 2);
  }

  // Track accessibility metrics
  trackAccessibility(): void {
    const metrics = {
      prefersReducedMotion: window.matchMedia('(prefers-reduced-motion: reduce)').matches,
      prefersHighContrast: window.matchMedia('(prefers-contrast: high)').matches,
      prefersDarkMode: window.matchMedia('(prefers-color-scheme: dark)').matches,
      screenReaderDetected: this.detectScreenReader(),
      keyboardNavigation: this.detectKeyboardNavigation()
    };

    this.trackEvent('accessibility_metrics', metrics);
  }

  // Detect screen reader (basic heuristic)
  private detectScreenReader(): boolean {
    return !!(
      navigator.userAgent.match(/NVDA|JAWS|VoiceOver|ORCA|Dragon/i) ||
      window.speechSynthesis ||
      'speechSynthesis' in window
    );
  }

  // Detect keyboard navigation preference
  private detectKeyboardNavigation(): boolean {
    let keyboardDetected = false;
    
    const keyHandler = (e: KeyboardEvent) => {
      if (e.key === 'Tab') {
        keyboardDetected = true;
        document.removeEventListener('keydown', keyHandler);
      }
    };
    
    document.addEventListener('keydown', keyHandler);
    
    // Remove listener after 30 seconds
    setTimeout(() => {
      document.removeEventListener('keydown', keyHandler);
    }, 30000);
    
    return keyboardDetected;
  }
}

// Create singleton instance
export const analytics = AnalyticsManager.getInstance();

// Set up global error tracking
window.addEventListener('error', (event) => {
  analytics.trackError(new Error(event.message), 'global_error_handler');
});

window.addEventListener('unhandledrejection', (event) => {
  analytics.trackError(new Error(event.reason), 'unhandled_promise_rejection');
});

// Track accessibility preferences on load
document.addEventListener('DOMContentLoaded', () => {
  analytics.trackAccessibility();
});
