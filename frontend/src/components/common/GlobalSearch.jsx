import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import api from '../../utils/api';

function GlobalSearch() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [suggestions, setSuggestions] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [loading, setLoading] = useState(false);
  const [isButtonHovered, setIsButtonHovered] = useState(false);
  const searchRef = useRef(null);

  useEffect(() => {
    // Fetch suggestions when query changes
    if (query.length >= 2) {
      fetchSuggestions();
    } else {
      setSuggestions([]);
    }
  }, [query]);

  useEffect(() => {
    // Close suggestions when clicking outside
    const handleClickOutside = (e) => {
      if (searchRef.current && !searchRef.current.contains(e.target)) {
        setShowSuggestions(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const fetchSuggestions = async () => {
    try {
      setLoading(true);
      const res = await api.get(`/api/search/suggestions?q=${query}&limit=5`);
      setSuggestions(res.data.suggestions);
      setShowSuggestions(true);
    } catch (err) {
      console.error('Error fetching suggestions:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    if (query.trim()) {
      navigate(`/search?q=${encodeURIComponent(query)}`);
      setShowSuggestions(false);
      setQuery('');
    }
  };

  const handleSuggestionClick = (suggestion) => {
    if (suggestion.type === 'product') {
      navigate(`/products/${suggestion.id}`);
    } else if (suggestion.type === 'farm') {
      navigate(`/farms/${suggestion.id}`);
    }
    setShowSuggestions(false);
    setQuery('');
  };

  return (
    <div ref={searchRef} style={styles.container}>
      <form onSubmit={handleSearch} style={styles.form}>
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => query.length >= 2 && setShowSuggestions(true)}
          placeholder={t('search.placeholder')}
          style={styles.input}
        />
        <button
          type="submit"
          style={{
            ...styles.button,
            ...(isButtonHovered ? styles.buttonHover : {})
          }}
          onMouseEnter={() => setIsButtonHovered(true)}
          onMouseLeave={() => setIsButtonHovered(false)}
        >
          🔍
        </button>
      </form>

      {/* Suggestions Dropdown */}
      {showSuggestions && suggestions.length > 0 && (
        <div style={styles.suggestionsDropdown}>
          {suggestions.map((suggestion, index) => (
            <div
              key={index}
              onClick={() => handleSuggestionClick(suggestion)}
              style={styles.suggestionItem}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = '#f5f5f5';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = 'white';
              }}
            >
              <span style={styles.suggestionIcon}>
                {suggestion.type === 'product' ? '📦' : '🏡'}
              </span>
              <div style={styles.suggestionContent}>
                <div style={styles.suggestionText}>{suggestion.text}</div>
                <div style={styles.suggestionMeta}>
                  {suggestion.type === 'product'
                    ? suggestion.category
                    : suggestion.location}
                </div>
              </div>
              <span style={styles.suggestionType}>
                {suggestion.type}
              </span>
            </div>
          ))}
          <div
            style={styles.viewAllButton}
            onClick={() => {
              navigate(`/search?q=${encodeURIComponent(query)}`);
              setShowSuggestions(false);
              setQuery('');
            }}
          >
            {t('search.viewAllResults', { query })}
          </div>
        </div>
      )}

      {showSuggestions && query.length >= 2 && suggestions.length === 0 && !loading && (
        <div style={styles.suggestionsDropdown}>
          <div style={styles.noSuggestions}>{t('search.noSuggestions')}</div>
        </div>
      )}
    </div>
  );
}

const styles = {
  container: {
    position: 'relative',
    flex: 1,
    maxWidth: '500px',
  },
  form: {
    display: 'flex',
    gap: '0.5rem',
    width: '100%',
  },
  input: {
    flex: 1,
    padding: '0.75rem 1rem',
    border: '2px solid #ddd',
    borderRadius: '8px',
    fontSize: '1rem',
    outline: 'none',
    transition: 'border-color 0.2s',
  },
  button: {
    padding: '0.75rem 1.5rem',
    backgroundColor: '#ffffff',
    color: '#4caf50',
    border: '2px solid #4caf50',
    borderRadius: '8px',
    fontSize: '1.2rem',
    cursor: 'pointer',
    transition: 'all 0.3s ease',
    fontWeight: '600',
    boxShadow: '0 2px 8px rgba(76, 175, 80, 0.2)',
  },
  buttonHover: {
    backgroundColor: '#4caf50',
    color: '#ffffff',
    transform: 'translateY(-2px)',
    boxShadow: '0 4px 12px rgba(76, 175, 80, 0.4)',
  },
  suggestionsDropdown: {
    position: 'absolute',
    top: '100%',
    left: 0,
    right: 0,
    marginTop: '0.5rem',
    backgroundColor: 'white',
    border: '2px solid #ddd',
    borderRadius: '8px',
    boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
    maxHeight: '400px',
    overflowY: 'auto',
    zIndex: 1000,
  },
  suggestionItem: {
    display: 'flex',
    alignItems: 'center',
    gap: '1rem',
    padding: '1rem',
    cursor: 'pointer',
    borderBottom: '1px solid #eee',
    transition: 'background-color 0.2s',
  },
  suggestionIcon: {
    fontSize: '1.5rem',
  },
  suggestionContent: {
    flex: 1,
  },
  suggestionText: {
    fontSize: '1rem',
    fontWeight: '600',
    color: '#333',
    marginBottom: '0.25rem',
  },
  suggestionMeta: {
    fontSize: '0.85rem',
    color: '#666',
    textTransform: 'capitalize',
  },
  suggestionType: {
    fontSize: '0.8rem',
    color: '#999',
    textTransform: 'uppercase',
    fontWeight: '600',
  },
  viewAllButton: {
    padding: '1rem',
    textAlign: 'center',
    color: '#4caf50',
    fontWeight: '600',
    cursor: 'pointer',
    borderTop: '2px solid #e0e0e0',
  },
  noSuggestions: {
    padding: '1rem',
    textAlign: 'center',
    color: '#999',
  },
};

export default GlobalSearch;
