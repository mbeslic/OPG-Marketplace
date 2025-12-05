import { useState } from 'react';

function SearchBar({ onSearch, placeholder = 'Search...' }) {
  const [searchTerm, setSearchTerm] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    onSearch(searchTerm);
  };

  const handleClear = () => {
    setSearchTerm('');
    onSearch('');
  };

  return (
    <form onSubmit={handleSubmit} style={styles.form}>
      <input
        type="text"
        value={searchTerm}
        onChange={(e) => setSearchTerm(e.target.value)}
        placeholder={placeholder}
        style={styles.input}
      />
      {searchTerm && (
        <button
          type="button"
          onClick={handleClear}
          style={styles.clearButton}
          title="Clear search"
        >
          ×
        </button>
      )}
      <button type="submit" style={styles.button}>
        🔍 Search
      </button>
    </form>
  );
}

const styles = {
  form: {
    display: 'flex',
    gap: '0.5rem',
    width: '100%',
    maxWidth: '600px',
    position: 'relative',
  },
  input: {
    flex: 1,
    padding: '0.75rem 2.5rem 0.75rem 1rem',
    border: '2px solid #ddd',
    borderRadius: '8px',
    fontSize: '1rem',
    outline: 'none',
  },
  clearButton: {
    position: 'absolute',
    right: '120px',
    top: '50%',
    transform: 'translateY(-50%)',
    background: 'none',
    border: 'none',
    fontSize: '1.5rem',
    cursor: 'pointer',
    color: '#999',
    padding: '0 0.5rem',
  },
  button: {
    backgroundColor: '#4caf50',
    color: 'white',
    border: 'none',
    padding: '0.75rem 1.5rem',
    borderRadius: '8px',
    fontSize: '1rem',
    fontWeight: '600',
    cursor: 'pointer',
    whiteSpace: 'nowrap',
  },
};

export default SearchBar;