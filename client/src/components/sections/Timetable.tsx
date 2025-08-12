import React, { useState, useEffect } from 'react';
import { useLocalStorage } from '../../hooks/useLocalStorage';
import { useNotification } from '../../hooks/useNotification';
import { DAYS_OF_WEEK, TIME_SLOTS } from '../../lib/constants';

interface TimetableData {
  [key: string]: string;
}

export default function Timetable() {
  const [timetableData, setTimetableData] = useLocalStorage<TimetableData>('studyBFF_timetable', {});
  const { showNotification } = useNotification();

  const handleInputChange = (timeSlot: string, dayIndex: number, value: string) => {
    const key = `${timeSlot}-${dayIndex}`;
    setTimetableData(prev => ({
      ...prev,
      [key]: value
    }));
  };

  const saveTimetable = () => {
    showNotification('Timetable saved! 📅✨', 'success');
  };

  const clearTimetable = () => {
    setTimetableData({});
    showNotification('Timetable cleared!', 'warning');
  };

  return (
    <section className="section active">
      <div className="section-header">
        <h2>📅 Weekly Timetable</h2>
        <p>Plan your study schedule and stay organized</p>
      </div>
      
      <div className="tool-card">
        <div className="card-header">
          <i className="fas fa-calendar-alt"></i>
          <h3>My Study Schedule</h3>
        </div>
        
        <div className="grid gap-1 p-1 rounded-lg" style={{ 
          display: 'grid',
          gridTemplateColumns: '80px repeat(7, 1fr)',
          background: 'var(--border)'
        }}>
          {/* Header row */}
          <div className="flex items-center justify-center p-2 rounded font-bold text-white" style={{ background: 'var(--primary-color)' }}>
            Time
          </div>
          {DAYS_OF_WEEK.map(day => (
            <div key={day} className="flex items-center justify-center p-2 rounded font-bold text-white" style={{ background: 'var(--primary-color)' }}>
              {day.slice(0, 3)}
            </div>
          ))}
          
          {/* Time slots */}
          {TIME_SLOTS.map(timeSlot => (
            <React.Fragment key={timeSlot}>
              <div className="flex items-center justify-center p-2 rounded font-semibold" style={{ 
                background: 'var(--accent-color)',
                color: 'var(--text-primary)',
                writingMode: 'vertical-lr',
                textOrientation: 'mixed'
              }}>
                {timeSlot}
              </div>
              {DAYS_OF_WEEK.map((_, dayIndex) => {
                const key = `${timeSlot}-${dayIndex}`;
                return (
                  <div key={`${timeSlot}-${dayIndex}`} className="p-1" style={{ background: 'var(--surface)' }}>
                    <input
                      type="text"
                      className="w-full h-full text-center text-sm border-none outline-none bg-transparent rounded"
                      style={{ color: 'var(--text-primary)' }}
                      placeholder="Subject"
                      value={timetableData[key] || ''}
                      onChange={(e) => handleInputChange(timeSlot, dayIndex, e.target.value)}
                    />
                  </div>
                );
              })}
            </React.Fragment>
          ))}
        </div>
        
        <div className="flex justify-center gap-4 mt-6">
          <button className="btn-primary" onClick={saveTimetable}>
            <i className="fas fa-save mr-2"></i>
            Save Schedule
          </button>
          <button className="btn-secondary" onClick={clearTimetable}>
            <i className="fas fa-trash mr-2"></i>
            Clear All
          </button>
        </div>
      </div>
    </section>
  );
}
