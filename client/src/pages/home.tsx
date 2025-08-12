import React, { useState, useEffect } from 'react';
import Hero from '../components/sections/Hero';
import Timetable from '../components/sections/Timetable';
import Pomodoro from '../components/sections/Pomodoro';
import Tasks from '../components/sections/Tasks';
import Quotes from '../components/sections/Quotes';
import SelfCare from '../components/sections/SelfCare';
import Analytics from '../components/sections/Analytics';
import BackgroundVideoTheme from '../components/BackgroundVideoTheme';
import KinderJoyButton from '../components/KinderJoyButton';
import AIAssistant from '../components/AIAssistant';

export default function Home() {
  const [activeSection, setActiveSection] = useState('home');

  useEffect(() => {
    const handleNavigate = (event: CustomEvent) => {
      setActiveSection(event.detail.section);
    };

    window.addEventListener('navigate', handleNavigate as EventListener);
    return () => window.removeEventListener('navigate', handleNavigate as EventListener);
  }, []);

  const renderSection = () => {
    switch (activeSection) {
      case 'home':
        return <Hero onNavigate={setActiveSection} />;
      case 'timetable':
        return <Timetable />;
      case 'pomodoro':
        return <Pomodoro />;
      case 'tasks':
        return <Tasks />;
      case 'quotes':
        return <Quotes />;
      case 'selfcare':
        return <SelfCare />;
      case 'analytics':
        return <Analytics />;
      default:
        return <Hero onNavigate={setActiveSection} />;
    }
  };

  return (
    <div className="main-container">
      {/* Background Video Theme */}
      <BackgroundVideoTheme />
      
      {renderSection()}
      
      {/* Kinder Joy Button */}
      <KinderJoyButton />
      
      {/* AI Assistant */}
      <AIAssistant />
      
      {/* Floating Action Button */}
      <div className="fixed bottom-6 right-6 z-50">
        <button 
          className="w-15 h-15 rounded-full flex items-center justify-center text-white text-xl shadow-lg transition-all duration-300 hover:scale-110"
          style={{ 
            background: 'var(--primary-color)',
            boxShadow: '0 8px 24px var(--shadow)'
          }}
          title="Quick Actions"
        >
          <i className="fas fa-magic"></i>
        </button>
      </div>
    </div>
  );
}
