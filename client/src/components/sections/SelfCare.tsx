import React, { useState, useEffect } from 'react';
import { useLocalStorage } from '../../hooks/useLocalStorage';
import { useNotification } from '../../hooks/useNotification';
import { soundGenerator } from '../../lib/sounds';
import { MOODS, SOUND_TYPES } from '../../lib/constants';

export default function SelfCare() {
  const [waterCount, setWaterCount] = useLocalStorage('studyBFF_waterCount', 0);
  const [waterReminder, setWaterReminder] = useLocalStorage('studyBFF_waterReminder', false);
  const [currentMood, setCurrentMood] = useState('happy');
  const [moodHistory, setMoodHistory] = useLocalStorage('studyBFF_moodHistory', []);
  const [diaryText, setDiaryText] = useLocalStorage('studyBFF_diary', '');
  const [currentSound, setCurrentSound] = useState('none');
  const [volume, setVolume] = useState(50);
  const { showNotification } = useNotification();

  const addWater = () => {
    const newCount = waterCount + 1;
    setWaterCount(newCount);
    
    if (newCount >= 8) {
      showNotification('Hydration goal achieved! 🌊✨', 'success');
    } else {
      showNotification('Great job staying hydrated! 💧', 'success');
    }
  };

  const saveMood = () => {
    const today = new Date().toDateString();
    const moodEntry = {
      date: today,
      mood: currentMood,
      timestamp: Date.now()
    };
    
    const updatedHistory = moodHistory.filter(entry => entry.date !== today);
    updatedHistory.push(moodEntry);
    setMoodHistory(updatedHistory);
    
    showNotification('Mood saved! Thanks for checking in! 😊', 'success');
  };

  const saveDiary = () => {
    showNotification('Diary entry saved! 📝✨', 'success');
  };

  const playSound = async (soundType: string) => {
    setCurrentSound(soundType);
    await soundGenerator.playSound(soundType);
    
    if (soundType === 'none') {
      showNotification('Sound stopped', 'success');
    } else {
      showNotification(`Playing ${soundType} sounds 🎵`, 'success');
    }
  };

  const handleVolumeChange = (newVolume: number) => {
    setVolume(newVolume);
    soundGenerator.setVolume(newVolume / 100);
  };

  const getWordCount = () => {
    return diaryText.trim().split(/\s+/).filter(word => word.length > 0).length;
  };

  // Generate last 7 days of mood history for display
  const getRecentMoodHistory = () => {
    const last7Days = [];
    for (let i = 6; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      const dateString = date.toDateString();
      
      const moodEntry = moodHistory.find(entry => entry.date === dateString);
      const moodEmoji = moodEntry ? MOODS.find(m => m.value === moodEntry.mood)?.emoji : '😐';
      
      last7Days.push({ date: dateString, emoji: moodEmoji || '😐' });
    }
    return last7Days;
  };

  const recentMoods = getRecentMoodHistory();

  return (
    <section className="section active">
      <div className="section-header">
        <h2>🌸 Self-Care Center</h2>
        <p>Take care of yourself while you learn and grow</p>
      </div>
      
      {/* Water Reminder */}
      <div className="tool-card mb-8">
        <div className="card-header">
          <i className="fas fa-tint"></i>
          <h3>Water Reminder</h3>
        </div>
        
        <div className="text-center">
          <div className="text-6xl mb-4">💧</div>
          <h4 className="mb-4 text-xl font-semibold" style={{ color: 'var(--primary-color)' }}>
            Glasses Today: {waterCount}/8
          </h4>
          
          <div className="flex justify-center gap-2 mb-6 flex-wrap">
            {Array.from({ length: 8 }, (_, index) => (
              <div
                key={index}
                className={`w-10 h-12 border-3 rounded-b-lg cursor-pointer transition-all duration-300 hover:scale-110 ${
                  index < waterCount ? 'filled' : ''
                }`}
                style={{
                  borderColor: 'var(--primary-color)',
                  background: index < waterCount ? 
                    'linear-gradient(to top, var(--primary-color) 80%, transparent 80%)' : 
                    'transparent'
                }}
                onClick={() => setWaterCount(Math.max(0, index + 1))}
              ></div>
            ))}
          </div>
          
          <div className="flex justify-center items-center gap-4">
            <button className="btn-primary" onClick={addWater}>
              <i className="fas fa-plus mr-2"></i>
              Drink Water
            </button>
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={waterReminder}
                onChange={(e) => {
                  setWaterReminder(e.target.checked);
                  showNotification(
                    e.target.checked ? 'Water reminders enabled! 💧' : 'Water reminders disabled',
                    'success'
                  );
                }}
              />
              <span style={{ color: 'var(--text-primary)' }}>Hourly Reminders</span>
            </label>
          </div>
        </div>
      </div>
      
      {/* Mood Tracker */}
      <div className="tool-card mb-8">
        <div className="card-header">
          <i className="fas fa-smile"></i>
          <h3>Mood Tracker</h3>
        </div>
        
        <p className="text-center mb-6" style={{ color: 'var(--text-secondary)' }}>
          How are you feeling today?
        </p>
        
        <div className="flex justify-center gap-4 mb-6 flex-wrap">
          {MOODS.map(mood => (
            <button
              key={mood.value}
              className={`p-3 rounded-full border-3 transition-all duration-300 hover:scale-125 ${
                currentMood === mood.value ? 'selected' : ''
              }`}
              style={{
                borderColor: currentMood === mood.value ? 'var(--primary-color)' : 'transparent',
                background: currentMood === mood.value ? 'var(--surface)' : 'transparent',
                transform: currentMood === mood.value ? 'scale(1.1)' : 'scale(1)'
              }}
              onClick={() => setCurrentMood(mood.value)}
            >
              <span className="text-3xl">{mood.emoji}</span>
            </button>
          ))}
        </div>
        
        <div className="text-center mb-6">
          <button className="btn-primary" onClick={saveMood}>
            <i className="fas fa-save mr-2"></i>
            Save Mood
          </button>
        </div>
        
        <div className="grid grid-cols-7 gap-2">
          {recentMoods.map((day, index) => (
            <div
              key={index}
              className="aspect-square flex items-center justify-center rounded border"
              style={{ 
                background: 'var(--surface-hover)',
                borderColor: 'var(--border)'
              }}
            >
              <span className="text-lg">{day.emoji}</span>
            </div>
          ))}
        </div>
      </div>
      
      {/* Background Sounds */}
      <div className="tool-card mb-8">
        <div className="card-header">
          <i className="fas fa-music"></i>
          <h3>Focus Sounds</h3>
        </div>
        
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-6">
          {SOUND_TYPES.map(sound => (
            <button
              key={sound.id}
              className={`p-4 rounded-lg border-2 transition-all duration-300 hover:translate-y-[-2px] ${
                currentSound === sound.id ? 'active' : ''
              }`}
              style={{
                background: currentSound === sound.id ? 'var(--primary-color)' : 'var(--surface-hover)',
                color: currentSound === sound.id ? 'white' : 'var(--text-primary)',
                borderColor: currentSound === sound.id ? 'var(--primary-color)' : 'var(--border)'
              }}
              onClick={() => playSound(sound.id)}
            >
              <div className="flex flex-col items-center gap-2">
                <i className={`fas ${sound.icon} text-xl`}></i>
                <span className="text-sm font-medium">{sound.name}</span>
              </div>
            </button>
          ))}
        </div>
        
        <div>
          <label className="block mb-2 font-semibold" style={{ color: 'var(--text-primary)' }}>
            Volume: {volume}%
          </label>
          <input
            type="range"
            min="0"
            max="100"
            value={volume}
            onChange={(e) => handleVolumeChange(parseInt(e.target.value))}
            className="w-full h-2 rounded appearance-none cursor-pointer"
            style={{ background: 'var(--border)' }}
          />
        </div>
      </div>
      
      {/* Digital Diary */}
      <div className="tool-card">
        <div className="card-header">
          <i className="fas fa-book-open"></i>
          <h3>Digital Diary</h3>
        </div>
        
        <div className="mb-4">
          <label className="block mb-2 font-semibold" style={{ color: 'var(--text-primary)' }}>
            Today's Reflection
          </label>
          <textarea
            value={diaryText}
            onChange={(e) => setDiaryText(e.target.value)}
            rows={8}
            className="w-full p-4 border-2 rounded-lg resize-vertical"
            style={{ 
              borderColor: 'var(--border)',
              background: 'var(--surface)',
              color: 'var(--text-primary)',
              minHeight: '200px'
            }}
            placeholder="Write about your day, thoughts, goals, or anything on your mind..."
          />
        </div>
        
        <div className="flex justify-between items-center">
          <div style={{ color: 'var(--text-secondary)' }}>
            Word count: {getWordCount()}
          </div>
          <button className="btn-primary" onClick={saveDiary}>
            <i className="fas fa-save mr-2"></i>
            Save Entry
          </button>
        </div>
      </div>
    </section>
  );
}
