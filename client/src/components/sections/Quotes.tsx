import React, { useState, useEffect } from 'react';
import { useLocalStorage } from '../../hooks/useLocalStorage';
import { useNotification } from '../../hooks/useNotification';
import { QUOTES } from '../../lib/constants';

interface Quote {
  text: string;
  author: string;
  category: string;
}

export default function Quotes() {
  const [currentQuote, setCurrentQuote] = useState<Quote>(QUOTES[0]);
  const [favoriteQuotes, setFavoriteQuotes] = useLocalStorage<Quote[]>('studyBFF_favoriteQuotes', []);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const { showNotification } = useNotification();

  const categories = ['all', 'study', 'motivation', 'self-love', 'friendship', 'dreams'];

  useEffect(() => {
    getNewQuote();
  }, []);

  const getNewQuote = () => {
    const filteredQuotes = QUOTES.filter(quote => {
      const matchesSearch = quote.text.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           quote.author.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesCategory = selectedCategory === 'all' || quote.category === selectedCategory;
      return matchesSearch && matchesCategory;
    });

    if (filteredQuotes.length > 0) {
      const randomIndex = Math.floor(Math.random() * filteredQuotes.length);
      setCurrentQuote(filteredQuotes[randomIndex]);
      showNotification('New quote loaded! ✨', 'success');
    } else {
      showNotification('No quotes found matching your criteria', 'warning');
    }
  };

  const favoriteQuote = () => {
    if (!favoriteQuotes.find(q => q.text === currentQuote.text)) {
      setFavoriteQuotes(prev => [...prev, currentQuote]);
      showNotification('Quote added to favorites! ❤️', 'success');
    } else {
      showNotification('Quote already in favorites!', 'warning');
    }
  };

  const removeFavorite = (quoteToRemove: Quote) => {
    setFavoriteQuotes(prev => prev.filter(q => q.text !== quoteToRemove.text));
    showNotification('Quote removed from favorites', 'warning');
  };

  const shareQuote = async () => {
    const quoteText = `"${currentQuote.text}" - ${currentQuote.author}`;
    
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'Motivational Quote',
          text: quoteText
        });
      } catch (error) {
        console.error('Error sharing:', error);
      }
    } else {
      try {
        await navigator.clipboard.writeText(quoteText);
        showNotification('Quote copied to clipboard! 📋', 'success');
      } catch (error) {
        showNotification('Failed to copy quote', 'error');
      }
    }
  };

  return (
    <section className="section active">
      <div className="section-header">
        <h2>💫 Motivational Quotes</h2>
        <p>Daily inspiration to keep you motivated</p>
      </div>
      
      <div className="tool-card">
        {/* Current Quote Display */}
        <div className="text-center mb-8">
          <div className="p-8 rounded-2xl border backdrop-blur-lg max-w-2xl mx-auto" style={{ 
            background: 'var(--surface-hover)',
            borderColor: 'var(--border)',
            boxShadow: '0 8px 32px var(--shadow)'
          }}>
            <div className="text-2xl mb-4">💫</div>
            <div className="text-xl italic mb-4 leading-relaxed" style={{ color: 'var(--text-primary)' }}>
              "{currentQuote.text}"
            </div>
            <div className="text-lg font-semibold" style={{ color: 'var(--primary-color)' }}>
              - {currentQuote.author}
            </div>
          </div>
          
          <div className="flex justify-center gap-4 mt-6">
            <button className="btn-primary" onClick={getNewQuote}>
              <i className="fas fa-refresh mr-2"></i>
              New Quote
            </button>
            <button className="btn-secondary" onClick={favoriteQuote}>
              <i className="fas fa-heart mr-2"></i>
              Favorite
            </button>
            <button className="btn-secondary" onClick={shareQuote}>
              <i className="fas fa-share mr-2"></i>
              Share
            </button>
          </div>
        </div>
        
        {/* Search and Filter */}
        <div className="flex gap-3 items-center mb-8">
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="flex-1 p-3 border-2 rounded-lg"
            style={{ 
              borderColor: 'var(--border)',
              background: 'var(--surface)',
              color: 'var(--text-primary)'
            }}
            placeholder="Search quotes..."
          />
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="p-3 border-2 rounded-lg"
            style={{ 
              borderColor: 'var(--border)',
              background: 'var(--surface)',
              color: 'var(--text-primary)'
            }}
          >
            {categories.map(category => (
              <option key={category} value={category}>
                {category === 'all' ? 'All Categories' : 
                 category.charAt(0).toUpperCase() + category.slice(1).replace('-', ' ')}
              </option>
            ))}
          </select>
          <button className="btn-primary" onClick={getNewQuote}>
            <i className="fas fa-search"></i>
          </button>
        </div>
        
        {/* Favorite Quotes */}
        <div>
          <h4 className="mb-4 text-xl font-semibold" style={{ color: 'var(--primary-color)' }}>
            ❤️ Favorite Quotes
          </h4>
          
          {favoriteQuotes.length === 0 ? (
            <div className="text-center py-8" style={{ color: 'var(--text-secondary)' }}>
              No favorite quotes yet. Add some by clicking the heart button!
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {favoriteQuotes.map((quote, index) => (
                <div
                  key={index}
                  className="p-4 rounded-lg border relative"
                  style={{ 
                    background: 'var(--surface-hover)',
                    borderColor: 'var(--border)',
                    borderLeft: '4px solid var(--primary-color)'
                  }}
                >
                  <button
                    className="absolute top-2 right-2 w-8 h-8 rounded-full flex items-center justify-center transition-all duration-300 hover:scale-110"
                    style={{ background: 'var(--error)', color: 'white' }}
                    onClick={() => removeFavorite(quote)}
                  >
                    <i className="fas fa-times text-xs"></i>
                  </button>
                  
                  <div className="text-base italic mb-2 pr-8" style={{ color: 'var(--text-primary)' }}>
                    "{quote.text}"
                  </div>
                  <div className="text-sm font-medium" style={{ color: 'var(--text-secondary)' }}>
                    - {quote.author}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
