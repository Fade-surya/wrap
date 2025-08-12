// Enhanced localStorage management with validation and error handling
export class StorageManager {
  private static instance: StorageManager;
  private cache = new Map<string, any>();

  private constructor() {}

  static getInstance(): StorageManager {
    if (!StorageManager.instance) {
      StorageManager.instance = new StorageManager();
    }
    return StorageManager.instance;
  }

  // Get item with validation and fallback
  getItem<T>(key: string, defaultValue: T, validator?: (value: any) => boolean): T {
    try {
      // Check cache first
      if (this.cache.has(key)) {
        return this.cache.get(key);
      }

      const item = localStorage.getItem(key);
      if (item === null) {
        this.cache.set(key, defaultValue);
        return defaultValue;
      }

      const parsed = JSON.parse(item);
      
      // Validate if validator is provided
      if (validator && !validator(parsed)) {
        console.warn(`Invalid data for key ${key}, using default value`);
        this.cache.set(key, defaultValue);
        return defaultValue;
      }

      this.cache.set(key, parsed);
      return parsed;
    } catch (error) {
      console.error(`Error reading from localStorage for key ${key}:`, error);
      this.cache.set(key, defaultValue);
      return defaultValue;
    }
  }

  // Set item with error handling
  setItem<T>(key: string, value: T, skipCache = false): boolean {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      if (!skipCache) {
        this.cache.set(key, value);
      }
      return true;
    } catch (error) {
      console.error(`Error writing to localStorage for key ${key}:`, error);
      this.handleStorageError(error);
      return false;
    }
  }

  // Remove item
  removeItem(key: string): boolean {
    try {
      localStorage.removeItem(key);
      this.cache.delete(key);
      return true;
    } catch (error) {
      console.error(`Error removing from localStorage for key ${key}:`, error);
      return false;
    }
  }

  // Clear all data
  clear(): boolean {
    try {
      localStorage.clear();
      this.cache.clear();
      return true;
    } catch (error) {
      console.error('Error clearing localStorage:', error);
      return false;
    }
  }

  // Get storage usage info
  getStorageInfo(): { used: number; available: number; percentage: number } {
    try {
      let used = 0;
      for (let key in localStorage) {
        if (localStorage.hasOwnProperty(key)) {
          used += localStorage[key].length + key.length;
        }
      }

      const available = 5 * 1024 * 1024; // Rough estimate of 5MB
      const percentage = (used / available) * 100;

      return { used, available, percentage };
    } catch (error) {
      console.error('Error calculating storage info:', error);
      return { used: 0, available: 0, percentage: 0 };
    }
  }

  // Export data for backup
  exportData(): string {
    try {
      const data: Record<string, any> = {};
      for (let key in localStorage) {
        if (localStorage.hasOwnProperty(key) && key.startsWith('studyBFF_')) {
          data[key] = JSON.parse(localStorage[key]);
        }
      }
      return JSON.stringify(data, null, 2);
    } catch (error) {
      console.error('Error exporting data:', error);
      return '{}';
    }
  }

  // Import data from backup
  importData(jsonString: string): boolean {
    try {
      const data = JSON.parse(jsonString);
      for (const [key, value] of Object.entries(data)) {
        if (key.startsWith('studyBFF_')) {
          this.setItem(key, value);
        }
      }
      return true;
    } catch (error) {
      console.error('Error importing data:', error);
      return false;
    }
  }

  // Handle storage errors (quota exceeded, etc.)
  private handleStorageError(error: any): void {
    if (error.name === 'QuotaExceededError') {
      console.warn('Storage quota exceeded. Attempting to free space...');
      this.cleanupOldData();
    }
  }

  // Cleanup old data to free space
  private cleanupOldData(): void {
    try {
      const keys = Object.keys(localStorage);
      const studyBFFKeys = keys.filter(key => key.startsWith('studyBFF_'));
      
      // Remove oldest diary entries if storage is full
      const diaryKeys = studyBFFKeys.filter(key => key.includes('diary_'));
      if (diaryKeys.length > 30) {
        diaryKeys
          .sort()
          .slice(0, diaryKeys.length - 30)
          .forEach(key => this.removeItem(key));
      }
    } catch (error) {
      console.error('Error during cleanup:', error);
    }
  }

  // Validate data structure
  static createValidator<T>(schema: Record<string, string>): (value: any) => value is T {
    return (value: any): value is T => {
      if (typeof value !== 'object' || value === null) return false;
      
      for (const [key, type] of Object.entries(schema)) {
        if (!(key in value)) return false;
        if (typeof value[key] !== type) return false;
      }
      
      return true;
    };
  }
}

// Create singleton instance
export const storage = StorageManager.getInstance();

// Common validators
export const validators = {
  task: StorageManager.createValidator<any>({
    id: 'number',
    text: 'string',
    completed: 'boolean',
    priority: 'string',
    createdAt: 'string'
  }),
  
  pomodoroStats: StorageManager.createValidator<any>({
    sessionsToday: 'number',
    totalMinutes: 'number',
    currentStreak: 'number'
  }),
  
  moodEntry: StorageManager.createValidator<any>({
    date: 'string',
    mood: 'string',
    timestamp: 'number'
  })
};
