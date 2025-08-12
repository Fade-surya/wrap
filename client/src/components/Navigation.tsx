import React, { useState } from 'react';
import { useLocation } from 'wouter';
import { useTheme } from './ThemeProvider';

export default function Navigation() {
  const [location, setLocation] = useLocation();
  const { theme, toggleTheme } = useTheme();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navItems = [
    { href: '#home', label: 'Home', section: 'home' },
    { href: '#timetable', label: 'Timetable', section: 'timetable' },
    { href: '#pomodoro', label: 'Pomodoro', section: 'pomodoro' },
    { href: '#tasks', label: 'Tasks', section: 'tasks' },
    { href: '#quotes', label: 'Quotes', section: 'quotes' },
    { href: '#selfcare', label: 'Self-Care', section: 'selfcare' },
    { href: '#analytics', label: 'Analytics', section: 'analytics' },
  ];

  const handleNavClick = (section: string) => {
    const event = new CustomEvent('navigate', { detail: { section } });
    window.dispatchEvent(event);
    setMobileMenuOpen(false);
  };

  return (
    <>
      {/* Theme Toggle */}
      <button 
        className="theme-toggle"
        onClick={toggleTheme}
        aria-label="Toggle theme"
      >
        <i className={`fas ${theme === 'light' ? 'fa-moon' : 'fa-sun'}`}></i>
      </button>

      {/* Navigation */}
      <nav className="navbar">
        <div className="nav-container">
          <div className="nav-logo">
            <span style={{ fontSize: '2rem' }}>🌸</span>
            <span className="logo-text">Study BFF</span>
          </div>
          
          <div className={`nav-menu ${mobileMenuOpen ? 'active' : ''}`}>
            {navItems.map(item => (
              <button
                key={item.section}
                className="nav-link"
                onClick={() => handleNavClick(item.section)}
              >
                {item.label}
              </button>
            ))}
          </div>
          
          <div 
            className={`hamburger ${mobileMenuOpen ? 'active' : ''}`}
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          >
            <span></span>
            <span></span>
            <span></span>
          </div>
        </div>
      </nav>
    </>
  );
}
