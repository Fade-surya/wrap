import React, { useEffect, useState } from 'react';
import { AFFIRMATIONS } from '../../lib/constants';

interface HeroProps {
  onNavigate: (section: string) => void;
}

export default function Hero({ onNavigate }: HeroProps) {
  const [currentAffirmation, setCurrentAffirmation] = useState('');

  useEffect(() => {
    // Set random daily affirmation
    const randomIndex = Math.floor(Math.random() * AFFIRMATIONS.length);
    setCurrentAffirmation(AFFIRMATIONS[randomIndex]);
  }, []);

  const quickActions = [
    { section: 'pomodoro', icon: 'fas fa-clock', label: 'Start Studying' },
    { section: 'tasks', icon: 'fas fa-list-check', label: 'My Tasks' },
    { section: 'quotes', icon: 'fas fa-heart', label: 'Get Motivated' },
    { section: 'selfcare', icon: 'fas fa-spa', label: 'Self-Care' },
  ];

  return (
    <section className="section active">
      <div className="hero">
        <div className="hero-content">
          <h1 className="hero-title">
            Welcome to Study BFF! 
            <span className="sparkle ml-2">✨</span>
          </h1>
          <p className="hero-subtitle">
            Your cute companion for productive studying and self-care 💖
          </p>
          
          <div className="daily-affirmation">
            <div className="affirmation-card">
              <h3>✨ Daily Affirmation</h3>
              <p>{currentAffirmation}</p>
            </div>
          </div>
          
          <div className="quick-actions">
            {quickActions.map(action => (
              <button
                key={action.section}
                className="action-btn"
                onClick={() => onNavigate(action.section)}
              >
                <i className={action.icon}></i>
                <span>{action.label}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
