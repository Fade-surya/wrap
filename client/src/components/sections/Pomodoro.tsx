import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Play, Pause, Square, Settings, BarChart3, Maximize } from 'lucide-react';
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { VisuallyHidden } from '@radix-ui/react-visually-hidden';
import { useLocalStorage } from '../../hooks/useLocalStorage';
import { useNotification } from '../../hooks/useNotification';
import { useAccessibility } from '../../hooks/useAccessibility';

interface PomodoroState {
  isRunning: boolean;
  isBreak: boolean;
  timeLeft: number;
  studyTime: number;
  breakTime: number;
  longBreakTime: number;
  sessionsCompleted: number;
  currentSession: number;
}

interface SessionStats {
  sessionsToday: number;
  totalMinutes: number;
  currentStreak: number;
  weeklyGoal: number;
  longestSession: number;
  averageSessionLength: number;
  totalSessions: number;
  weeklyData: { day: string; sessions: number }[];
}

export default function Pomodoro() {
  const { showNotification } = useNotification();
  const { announceToScreenReader } = useAccessibility();
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  
  const [pomodoroState, setPomodoroState] = useState<PomodoroState>({
    isRunning: false,
    isBreak: false,
    timeLeft: 25 * 60,
    studyTime: 25,
    breakTime: 5,
    longBreakTime: 15,
    sessionsCompleted: 0,
    currentSession: 1
  });

  const [sessionStats, setSessionStats] = useLocalStorage<SessionStats>('studyBFF_sessionStats', {
    sessionsToday: 0,
    totalMinutes: 0,
    currentStreak: 0,
    weeklyGoal: 40,
    longestSession: 0,
    averageSessionLength: 25,
    totalSessions: 0,
    weeklyData: [
      { day: 'Mon', sessions: 0 },
      { day: 'Tue', sessions: 0 },
      { day: 'Wed', sessions: 0 },
      { day: 'Thu', sessions: 0 },
      { day: 'Fri', sessions: 0 },
      { day: 'Sat', sessions: 0 },
      { day: 'Sun', sessions: 0 }
    ]
  });

  const [soundEnabled, setSoundEnabled] = useLocalStorage('studyBFF_pomodoroSound', true);
  const [autoStartBreaks, setAutoStartBreaks] = useLocalStorage('studyBFF_autoStartBreaks', false);
  const [showSettings, setShowSettings] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);

  // Initialize notification sound
  useEffect(() => {
    audioRef.current = new Audio('data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACBhYqFbF1fdJivrJBhNjVgodDbq2EcBj+a2/LDciUFLIHO8tiJNwgZaLvt559NEAxQp+PwtmMcBjiR1/LMeSwFJHfH8N2QQAoUXrTp66hVFApGn+DyvmcdBjqB0fLSfS4EKYzN8dWJOQcZZ73w8qFSDAp5rNW8fCkGHqXf9MZqHgI');
  }, []);

  // Timer logic
  useEffect(() => {
    if (pomodoroState.isRunning && pomodoroState.timeLeft > 0) {
      intervalRef.current = setInterval(() => {
        setPomodoroState(prev => ({ ...prev, timeLeft: prev.timeLeft - 1 }));
      }, 1000);
    } else {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [pomodoroState.isRunning, pomodoroState.timeLeft]);

  // Session completion logic
  useEffect(() => {
    if (pomodoroState.timeLeft === 0 && pomodoroState.isRunning) {
      handleSessionComplete();
    }
  }, [pomodoroState.timeLeft, pomodoroState.isRunning]);

  // Play notification sound
  const playNotificationSound = useCallback(() => {
    if (soundEnabled && audioRef.current) {
      audioRef.current.play().catch(console.error);
    }
  }, [soundEnabled]);

  // Handle session completion
  const handleSessionComplete = useCallback(() => {
    playNotificationSound();

    if (!pomodoroState.isBreak) {
      // Study session completed
      const newSessionsCompleted = pomodoroState.sessionsCompleted + 1;
      const isLongBreak = newSessionsCompleted % 4 === 0;
      
      setPomodoroState(prev => ({
        ...prev,
        sessionsCompleted: newSessionsCompleted,
        isBreak: true,
        timeLeft: isLongBreak ? prev.longBreakTime * 60 : prev.breakTime * 60,
        isRunning: autoStartBreaks
      }));

      // Update stats
      setSessionStats(prev => {
        const today = new Date().getDay();
        const newWeeklyData = [...prev.weeklyData];
        newWeeklyData[today === 0 ? 6 : today - 1].sessions += 1;

        return {
          ...prev,
          sessionsToday: prev.sessionsToday + 1,
          totalMinutes: prev.totalMinutes + pomodoroState.studyTime,
          totalSessions: prev.totalSessions + 1,
          longestSession: Math.max(prev.longestSession, pomodoroState.studyTime),
          averageSessionLength: Math.round((prev.totalMinutes + pomodoroState.studyTime) / (prev.totalSessions + 1)),
          weeklyData: newWeeklyData
        };
      });

      const message = isLongBreak ? 
        'Study session complete! Time for a long break! 🎉' : 
        'Study session complete! Take a short break! ☕';
      
      showNotification(message, 'success');
      announceToScreenReader(message);
    } else {
      // Break completed
      setPomodoroState(prev => ({
        ...prev,
        isBreak: false,
        timeLeft: prev.studyTime * 60,
        isRunning: false
      }));

      const message = 'Break over! Ready to focus? 💪';
      showNotification(message, 'success');
      announceToScreenReader(message);
    }
  }, [pomodoroState, showNotification, announceToScreenReader, playNotificationSound, autoStartBreaks, setSessionStats]);

  // Timer controls
  const startTimer = useCallback(() => {
    setPomodoroState(prev => ({ ...prev, isRunning: true }));
    const message = pomodoroState.isBreak ? 'Break timer started!' : 'Focus time started! 🍅';
    showNotification(message, 'success');
    announceToScreenReader(message);
  }, [pomodoroState.isBreak, showNotification, announceToScreenReader]);

  const pauseTimer = useCallback(() => {
    setPomodoroState(prev => ({ ...prev, isRunning: false }));
    const message = 'Timer paused';
    showNotification(message, 'warning');
    announceToScreenReader(message);
  }, [showNotification, announceToScreenReader]);

  const resetTimer = useCallback(() => {
    setPomodoroState(prev => ({
      ...prev,
      isRunning: false,
      isBreak: false,
      timeLeft: prev.studyTime * 60
    }));
    showNotification('Timer reset', 'success');
    announceToScreenReader('Timer has been reset');
  }, [showNotification, announceToScreenReader]);

  // Settings updates
  const updateStudyTime = useCallback((value: number) => {
    setPomodoroState(prev => ({
      ...prev,
      studyTime: value,
      timeLeft: !prev.isRunning && !prev.isBreak ? value * 60 : prev.timeLeft
    }));
  }, []);

  const updateBreakTime = useCallback((value: number) => {
    setPomodoroState(prev => ({ ...prev, breakTime: value }));
  }, []);

  const updateLongBreakTime = useCallback((value: number) => {
    setPomodoroState(prev => ({ ...prev, longBreakTime: value }));
  }, []);

  // Format time display
  const formatTime = useCallback((seconds: number) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes.toString().padStart(2, '0')}:${remainingSeconds.toString().padStart(2, '0')}`;
  }, []);

  // Calculate progress
  const getProgress = useCallback(() => {
    const totalTime = pomodoroState.isBreak ? 
      (pomodoroState.sessionsCompleted % 4 === 0 ? pomodoroState.longBreakTime * 60 : pomodoroState.breakTime * 60) :
      pomodoroState.studyTime * 60;
    
    return ((totalTime - pomodoroState.timeLeft) / totalTime) * 360;
  }, [pomodoroState]);

  // Calculate daily progress
  const dailyProgress = Math.min((sessionStats.sessionsToday / 8) * 100, 100);
  const weeklyProgress = Math.min((sessionStats.totalSessions / sessionStats.weeklyGoal) * 100, 100);

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyPress = (event: KeyboardEvent) => {
      if (event.target instanceof HTMLInputElement || event.target instanceof HTMLTextAreaElement) {
        return;
      }

      switch (event.code) {
        case 'Space':
          event.preventDefault();
          pomodoroState.isRunning ? pauseTimer() : startTimer();
          break;
        case 'KeyR':
          event.preventDefault();
          resetTimer();
          break;
        case 'KeyS':
          event.preventDefault();
          setShowSettings(!showSettings);
          break;
        case 'Escape':
          if (isFullscreen) {
            event.preventDefault();
            setIsFullscreen(false);
          }
          break;
      }
    };

    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, [pomodoroState.isRunning, startTimer, pauseTimer, resetTimer, showSettings, isFullscreen]);

  return (
    <section className="section active">
      <div className="section-header">
        <h2>🍅 Pomodoro Timer</h2>
        <p>Enhanced focus sessions with detailed analytics</p>
      </div>
      
      <div className="tool-card">
        <div className="flex flex-col items-center gap-8">
          {/* Enhanced Timer Display */}
          <div className="relative">
            <div 
              className="w-72 h-72 rounded-full flex flex-col items-center justify-center border-8 relative backdrop-blur-lg shadow-2xl transition-all duration-300"
              style={{ 
                borderColor: pomodoroState.isBreak ? 'var(--success)' : 'var(--primary-color)',
                background: 'var(--surface)',
                transform: pomodoroState.isRunning ? 'scale(1.02)' : 'scale(1)'
              }}
            >
              {/* Enhanced Progress Ring */}
              <svg className="absolute top-[-8px] left-[-8px] w-72 h-72 -rotate-90">
                <circle
                  cx="144"
                  cy="144"
                  r="136"
                  fill="none"
                  stroke="var(--border)"
                  strokeWidth="8"
                />
                <circle
                  cx="144"
                  cy="144"
                  r="136"
                  fill="none"
                  stroke={pomodoroState.isBreak ? 'var(--success)' : 'var(--primary-color)'}
                  strokeWidth="8"
                  strokeLinecap="round"
                  strokeDasharray={`${2 * Math.PI * 136}`}
                  strokeDashoffset={`${2 * Math.PI * 136 - (getProgress() / 360) * 2 * Math.PI * 136}`}
                  className="transition-all duration-1000 ease-out"
                />
              </svg>
              
              <div 
                className="text-6xl font-bold relative z-10 font-mono transition-all duration-300"
                style={{ 
                  color: pomodoroState.isBreak ? 'var(--success)' : 'var(--primary-color)',
                  textShadow: '2px 2px 4px var(--shadow)'
                }}
                aria-live="polite"
                aria-label={`Time remaining: ${formatTime(pomodoroState.timeLeft)}`}
              >
                {formatTime(pomodoroState.timeLeft)}
              </div>
              <div className="text-xl relative z-10 mt-2 font-semibold" style={{ color: 'var(--text-secondary)' }}>
                {pomodoroState.isBreak ? 
                  (pomodoroState.sessionsCompleted % 4 === 0 ? 'Long Break' : 'Short Break') : 
                  'Focus Time'
                }
              </div>
              
              {/* Session indicator */}
              <div className="flex gap-2 mt-4 relative z-10">
                {Array.from({ length: 4 }, (_, i) => (
                  <div
                    key={i}
                    className={`w-3 h-3 rounded-full transition-all duration-300 ${
                      i < (pomodoroState.sessionsCompleted % 4) ? 'opacity-100' : 'opacity-30'
                    }`}
                    style={{ 
                      background: pomodoroState.isBreak ? 'var(--success)' : 'var(--primary-color)'
                    }}
                    aria-label={`Session ${i + 1} ${i < (pomodoroState.sessionsCompleted % 4) ? 'completed' : 'pending'}`}
                  />
                ))}
              </div>
            </div>
          </div>
          
          {/* Enhanced Timer Controls */}
          <div className="flex gap-4 items-center">
            <button 
              className={`btn-primary btn-lg transition-all duration-300 ${pomodoroState.isRunning ? 'opacity-50 cursor-not-allowed' : 'hover:scale-105'}`}
              onClick={startTimer}
              disabled={pomodoroState.isRunning}
              aria-label="Start timer"
            >
              <Play size={20} />
              Start
            </button>
            <button 
              className={`btn-secondary btn-lg transition-all duration-300 ${!pomodoroState.isRunning ? 'opacity-50 cursor-not-allowed' : 'hover:scale-105'}`}
              onClick={pauseTimer}
              disabled={!pomodoroState.isRunning}
              aria-label="Pause timer"
            >
              <Pause size={20} />
              Pause
            </button>
            <button 
              className="btn-secondary btn-lg transition-all duration-300 hover:scale-105" 
              onClick={resetTimer}
              aria-label="Reset timer"
            >
              <Square size={20} />
              Reset
            </button>
            <button 
              className="btn-secondary btn-lg transition-all duration-300 hover:scale-105" 
              onClick={() => setShowSettings(!showSettings)}
              aria-label="Toggle settings"
            >
              <Settings size={20} />
            </button>
            <button 
              className="btn-secondary btn-lg transition-all duration-300 hover:scale-105" 
              onClick={() => setIsFullscreen(true)}
              aria-label="Fullscreen timer"
            >
              <Maximize size={20} />
            </button>
          </div>

          {/* Keyboard Shortcuts Help */}
          <div className="text-sm text-center opacity-70" style={{ color: 'var(--text-secondary)' }}>
            <p>Keyboard shortcuts: <kbd>Space</kbd> Start/Pause • <kbd>R</kbd> Reset • <kbd>S</kbd> Settings</p>
          </div>
          
          {/* Enhanced Timer Settings */}
          {showSettings && (
            <div className="w-full max-w-4xl space-y-6 p-6 rounded-xl border animate-in slide-in-from-top duration-300" 
                 style={{ background: 'var(--surface-hover)', borderColor: 'var(--border)' }}>
              <h3 className="text-xl font-semibold mb-4" style={{ color: 'var(--primary-color)' }}>
                <Settings className="inline mr-2" size={20} />
                Timer Settings
              </h3>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="space-y-3">
                  <label className="block font-semibold" style={{ color: 'var(--text-primary)' }}>
                    Study Time: {pomodoroState.studyTime} min
                  </label>
                  <input
                    type="range"
                    min="5"
                    max="60"
                    value={pomodoroState.studyTime}
                    onChange={(e) => updateStudyTime(parseInt(e.target.value))}
                    className="w-full h-3 rounded-lg appearance-none cursor-pointer"
                    style={{ background: 'var(--border)' }}
                    aria-label={`Study time: ${pomodoroState.studyTime} minutes`}
                  />
                  <div className="flex justify-between text-sm" style={{ color: 'var(--text-secondary)' }}>
                    <span>5 min</span>
                    <span>60 min</span>
                  </div>
                </div>
                
                <div className="space-y-3">
                  <label className="block font-semibold" style={{ color: 'var(--text-primary)' }}>
                    Break Time: {pomodoroState.breakTime} min
                  </label>
                  <input
                    type="range"
                    min="1"
                    max="30"
                    value={pomodoroState.breakTime}
                    onChange={(e) => updateBreakTime(parseInt(e.target.value))}
                    className="w-full h-3 rounded-lg appearance-none cursor-pointer"
                    style={{ background: 'var(--border)' }}
                    aria-label={`Break time: ${pomodoroState.breakTime} minutes`}
                  />
                  <div className="flex justify-between text-sm" style={{ color: 'var(--text-secondary)' }}>
                    <span>1 min</span>
                    <span>30 min</span>
                  </div>
                </div>
                
                <div className="space-y-3">
                  <label className="block font-semibold" style={{ color: 'var(--text-primary)' }}>
                    Long Break: {pomodoroState.longBreakTime} min
                  </label>
                  <input
                    type="range"
                    min="10"
                    max="60"
                    value={pomodoroState.longBreakTime}
                    onChange={(e) => updateLongBreakTime(parseInt(e.target.value))}
                    className="w-full h-3 rounded-lg appearance-none cursor-pointer"
                    style={{ background: 'var(--border)' }}
                    aria-label={`Long break time: ${pomodoroState.longBreakTime} minutes`}
                  />
                  <div className="flex justify-between text-sm" style={{ color: 'var(--text-secondary)' }}>
                    <span>10 min</span>
                    <span>60 min</span>
                  </div>
                </div>
              </div>
              
              {/* Additional Settings */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t" style={{ borderColor: 'var(--border)' }}>
                <label className="flex items-center gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={soundEnabled}
                    onChange={(e) => setSoundEnabled(e.target.checked)}
                    className="w-5 h-5 rounded border-2"
                  />
                  <span style={{ color: 'var(--text-primary)' }}>Enable notification sounds</span>
                </label>
                
                <label className="flex items-center gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={autoStartBreaks}
                    onChange={(e) => setAutoStartBreaks(e.target.checked)}
                    className="w-5 h-5 rounded border-2"
                  />
                  <span style={{ color: 'var(--text-primary)' }}>Auto-start breaks</span>
                </label>
              </div>
            </div>
          )}
          
          {/* Enhanced Session Stats */}
          <div className="w-full max-w-6xl">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-2xl font-semibold" style={{ color: 'var(--primary-color)' }}>
                <BarChart3 className="inline mr-2" size={24} />
                Session Analytics
              </h3>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <div className="text-center p-6 rounded-xl border backdrop-blur-lg transition-all duration-300 hover:scale-105" 
                   style={{ background: 'var(--surface)', borderColor: 'var(--border)' }}>
                <div className="text-4xl font-bold mb-2" style={{ color: 'var(--primary-color)' }}>
                  {sessionStats.sessionsToday}
                </div>
                <div className="text-sm font-semibold mb-3" style={{ color: 'var(--text-secondary)' }}>
                  Sessions Today
                </div>
                <div className="w-full h-3 rounded overflow-hidden" style={{ background: 'var(--border)' }}>
                  <div 
                    className="h-full rounded transition-all duration-1000 ease-out"
                    style={{ 
                      width: `${dailyProgress}%`,
                      background: 'linear-gradient(90deg, var(--primary-color), var(--secondary-color))'
                    }}
                  />
                </div>
                <div className="text-xs mt-1" style={{ color: 'var(--text-secondary)' }}>
                  Goal: 8 sessions
                </div>
              </div>
              
              <div className="text-center p-6 rounded-xl border backdrop-blur-lg transition-all duration-300 hover:scale-105" 
                   style={{ background: 'var(--surface)', borderColor: 'var(--border)' }}>
                <div className="text-4xl font-bold mb-2" style={{ color: 'var(--success)' }}>
                  {sessionStats.totalMinutes}
                </div>
                <div className="text-sm font-semibold mb-3" style={{ color: 'var(--text-secondary)' }}>
                  Total Minutes
                </div>
                <div className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                  {Math.round(sessionStats.totalMinutes / 60)} hours total
                </div>
              </div>
              
              <div className="text-center p-6 rounded-xl border backdrop-blur-lg transition-all duration-300 hover:scale-105" 
                   style={{ background: 'var(--surface)', borderColor: 'var(--border)' }}>
                <div className="text-4xl font-bold mb-2" style={{ color: 'var(--warning)' }}>
                  {sessionStats.currentStreak}
                </div>
                <div className="text-sm font-semibold mb-3" style={{ color: 'var(--text-secondary)' }}>
                  Day Streak
                </div>
                <div className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                  Keep it going! 🔥
                </div>
              </div>
              
              <div className="text-center p-6 rounded-xl border backdrop-blur-lg transition-all duration-300 hover:scale-105" 
                   style={{ background: 'var(--surface)', borderColor: 'var(--border)' }}>
                <div className="text-4xl font-bold mb-2" style={{ color: 'var(--accent-color)' }}>
                  {sessionStats.averageSessionLength}
                </div>
                <div className="text-sm font-semibold mb-3" style={{ color: 'var(--text-secondary)' }}>
                  Avg Session
                </div>
                <div className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                  Longest: {sessionStats.longestSession}m
                </div>
              </div>
            </div>
            
            {/* Weekly Progress Chart */}
            <div className="mt-8 p-6 rounded-xl border" style={{ background: 'var(--surface-hover)', borderColor: 'var(--border)' }}>
              <h4 className="text-lg font-semibold mb-4" style={{ color: 'var(--primary-color)' }}>
                Weekly Progress
              </h4>
              <div className="flex justify-between items-end h-32 gap-2">
                {sessionStats.weeklyData.map((data, index) => (
                  <div key={data.day} className="flex flex-col items-center gap-2">
                    <div 
                      className="w-8 rounded transition-all duration-500 hover:opacity-80 min-h-[8px]"
                      style={{ 
                        height: `${Math.max(8, (data.sessions / Math.max(...sessionStats.weeklyData.map(d => d.sessions), 1)) * 100)}px`,
                        background: `linear-gradient(to top, var(--primary-color), var(--secondary-color))`
                      }}
                      title={`${data.day}: ${data.sessions} sessions`}
                    />
                    <div className="text-xs font-medium" style={{ color: 'var(--text-secondary)' }}>
                      {data.day}
                    </div>
                    <div className="text-xs" style={{ color: 'var(--text-primary)' }}>
                      {data.sessions}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Fullscreen Timer Modal */}
      <Dialog open={isFullscreen} onOpenChange={setIsFullscreen}>
        <DialogContent className="max-w-none w-screen h-screen p-0 border-0 overflow-hidden m-0 bg-gradient-to-br from-purple-900/20 via-pink-900/20 to-orange-900/20 backdrop-blur-lg">
          <VisuallyHidden>
            <DialogTitle>Fullscreen Pomodoro Timer</DialogTitle>
          </VisuallyHidden>
          
          <div className="relative w-full h-full flex flex-col items-center justify-center">
            {/* Close button */}
            <Button
              variant="ghost"
              size="icon"
              className="absolute top-8 right-8 z-10 text-white hover:bg-white/20 rounded-full w-12 h-12"
              onClick={() => setIsFullscreen(false)}
            >
              <Maximize className="h-6 w-6 rotate-45" />
            </Button>

            {/* Giant Timer Display */}
            <div className="relative mb-16">
              <div 
                className="w-96 h-96 md:w-[32rem] md:h-[32rem] rounded-full flex flex-col items-center justify-center border-16 relative backdrop-blur-lg shadow-2xl transition-all duration-300"
                style={{ 
                  borderColor: pomodoroState.isBreak ? 'var(--success)' : 'var(--primary-color)',
                  background: 'rgba(255, 255, 255, 0.1)',
                  transform: pomodoroState.isRunning ? 'scale(1.02)' : 'scale(1)'
                }}
              >
                {/* Progress Ring */}
                <svg className="absolute top-[-16px] left-[-16px] w-96 h-96 md:w-[32rem] md:h-[32rem] -rotate-90">
                  <circle
                    cx="192"
                    cy="192"
                    r="176"
                    fill="none"
                    stroke="rgba(255, 255, 255, 0.2)"
                    strokeWidth="16"
                    className="md:r-256 md:cx-256 md:cy-256"
                  />
                  <circle
                    cx="192"
                    cy="192"
                    r="176"
                    fill="none"
                    stroke={pomodoroState.isBreak ? 'var(--success)' : 'var(--primary-color)'}
                    strokeWidth="16"
                    strokeLinecap="round"
                    strokeDasharray={`${2 * Math.PI * 176}`}
                    strokeDashoffset={`${2 * Math.PI * 176 - (getProgress() / 360) * 2 * Math.PI * 176}`}
                    className="transition-all duration-1000 ease-out md:r-256 md:cx-256 md:cy-256"
                  />
                </svg>
                
                <div 
                  className="text-8xl md:text-9xl font-bold relative z-10 font-mono transition-all duration-300 text-white text-center"
                  style={{ 
                    textShadow: '4px 4px 8px rgba(0, 0, 0, 0.5)',
                    filter: `drop-shadow(0 0 20px ${pomodoroState.isBreak ? 'var(--success)' : 'var(--primary-color)'})`
                  }}
                  aria-live="polite"
                  aria-label={`Time remaining: ${formatTime(pomodoroState.timeLeft)}`}
                >
                  {formatTime(pomodoroState.timeLeft)}
                </div>
                <div className="text-3xl md:text-4xl relative z-10 mt-6 font-semibold text-white text-center">
                  {pomodoroState.isBreak ? 
                    (pomodoroState.sessionsCompleted % 4 === 0 ? 'Long Break' : 'Short Break') : 
                    'Focus Time'
                  }
                </div>
                
                {/* Session indicator */}
                <div className="flex gap-4 mt-8 relative z-10">
                  {Array.from({ length: 4 }, (_, i) => (
                    <div
                      key={i}
                      className={`w-6 h-6 rounded-full transition-all duration-300 ${
                        i < (pomodoroState.sessionsCompleted % 4) ? 'opacity-100' : 'opacity-30'
                      }`}
                      style={{ 
                        background: pomodoroState.isBreak ? 'var(--success)' : 'var(--primary-color)',
                        boxShadow: `0 0 15px ${pomodoroState.isBreak ? 'var(--success)' : 'var(--primary-color)'}`
                      }}
                      aria-label={`Session ${i + 1} ${i < (pomodoroState.sessionsCompleted % 4) ? 'completed' : 'pending'}`}
                    />
                  ))}
                </div>
              </div>
            </div>

            {/* Fullscreen Controls */}
            <div className="flex gap-8 items-center">
              <Button 
                className={`bg-white/20 backdrop-blur-lg text-white border-white/30 hover:bg-white/30 text-2xl px-8 py-6 rounded-2xl transition-all duration-300 ${pomodoroState.isRunning ? 'opacity-50 cursor-not-allowed' : 'hover:scale-105'}`}
                onClick={startTimer}
                disabled={pomodoroState.isRunning}
                aria-label="Start timer"
                size="lg"
              >
                <Play size={32} className="mr-3" />
                Start
              </Button>
              <Button 
                className={`bg-white/20 backdrop-blur-lg text-white border-white/30 hover:bg-white/30 text-2xl px-8 py-6 rounded-2xl transition-all duration-300 ${!pomodoroState.isRunning ? 'opacity-50 cursor-not-allowed' : 'hover:scale-105'}`}
                onClick={pauseTimer}
                disabled={!pomodoroState.isRunning}
                aria-label="Pause timer"
                size="lg"
              >
                <Pause size={32} className="mr-3" />
                Pause
              </Button>
              <Button 
                className="bg-white/20 backdrop-blur-lg text-white border-white/30 hover:bg-white/30 text-2xl px-8 py-6 rounded-2xl transition-all duration-300 hover:scale-105" 
                onClick={resetTimer}
                aria-label="Reset timer"
                size="lg"
              >
                <Square size={32} className="mr-3" />
                Reset
              </Button>
            </div>

            {/* Fullscreen Instructions */}
            <div className="absolute bottom-8 text-center text-white/70 text-lg">
              <p>Press <kbd className="bg-white/20 px-2 py-1 rounded">Space</kbd> to Start/Pause • <kbd className="bg-white/20 px-2 py-1 rounded">R</kbd> to Reset • <kbd className="bg-white/20 px-2 py-1 rounded">Esc</kbd> to Exit</p>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </section>
  );
}
