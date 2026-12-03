import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import api from '../../utils/api';

function AdvancedFilters({ onFilterChange, currentFilters = {} }) {
  const { t } = useTranslation();
  const [filterOptions, setFilterOptions] = useState({
    categories: [],
    priceRange: { minPrice: 0, maxPrice: 0 },
    cities: [],
    counties: [],
  });
  const [isExpanded, setIsExpanded] = useState(false);

  useEffect(() => {
    fetchFilterOptions();
  }, []);

  const fetchFilterOptions = async () => {
    try {
      const res = await api.get('/api/search/filters');
      if (res.data.success) {
        setFilterOptions(res.data.filters);
      }
    } catch (err) {
      console.error('Error fetching filter options:', err);
    }
  };

  const handleChange = (key, value) => {
    onFilterChange({ ...currentFilters, [key]: value });
  };

  const handleClear = () => {
    onFilterChange({
      category: '',
      minPrice: '',
      maxPrice: '',
      location: '',
      inStock: false,
    });
  };

  const hasActiveFilters = Object.values(currentFilters).some(
    (value) => value !== '' && value !== false
  );

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <button
          onClick={() => setIsExpanded(!isExpanded)}
          style={styles.toggleButton}
        >
          {isExpanded ? '▼' : '▶'} {t('products.advancedFilters')}
          {hasActiveFilters && <span style={styles.activeBadge}>{t('products.active')}</span>}
        </button>
        {hasActiveFilters && (
          <button onClick={handleClear} style={styles.clearButton}>
            {t('products.clearAll')}
          </button>
        )}
      </div>

      {isExpanded && (
        <div style={styles.filtersGrid}>
          {/* Category Filter */}
          <div style={styles.filterGroup}>
            <label style={styles.label}>{t('products.category')}</label>
            <select
              value={currentFilters.category || ''}
              onChange={(e) => handleChange('category', e.target.value)}
              style={styles.select}
            >
              <option value="">{t('products.allCategories')}</option>
              {filterOptions.categories.map((cat) => (
                <option key={cat} value={cat}>
                  {t(`home.categories.${cat}`)}
                </option>
              ))}
            </select>
          </div>

          {/* Price Range */}
          <div style={styles.filterGroup}>
            <label style={styles.label}>{t('products.priceRange')}</label>
            <div style={styles.priceInputs}>
              <input
                type="number"
                placeholder={t('products.minPrice')}
                value={currentFilters.minPrice || ''}
                onChange={(e) => handleChange('minPrice', e.target.value)}
                style={styles.input}
                min="0"
                step="0.5"
              />
              <span style={styles.separator}>-</span>
              <input
                type="number"
                placeholder={t('products.maxPrice')}
                value={currentFilters.maxPrice || ''}
                onChange={(e) => handleChange('maxPrice', e.target.value)}
                style={styles.input}
                min="0"
                step="0.5"
              />
            </div>
            {filterOptions.priceRange.maxPrice > 0 && (
              <small style={styles.hint}>
                {t('products.range')}: €{filterOptions.priceRange.minPrice.toFixed(2)} - €
                {filterOptions.priceRange.maxPrice.toFixed(2)}
              </small>
            )}
          </div>

          {/* Location Filter */}
          <div style={styles.filterGroup}>
            <label style={styles.label}>{t('products.location')}</label>
            <select
              value={currentFilters.location || ''}
              onChange={(e) => handleChange('location', e.target.value)}
              style={styles.select}
            >
              <option value="">{t('products.allLocations')}</option>
              <optgroup label={t('products.cities')}>
                {filterOptions.cities.map((city) => (
                  <option key={city} value={city}>
                    {city}
                  </option>
                ))}
              </optgroup>
              {filterOptions.counties.length > 0 && (
                <optgroup label={t('products.counties')}>
                  {filterOptions.counties.map((county) => (
                    <option key={county} value={county}>
                      {county}
                    </option>
                  ))}
                </optgroup>
              )}
            </select>
          </div>

          {/* Stock Filter */}
          <div style={styles.filterGroup}>
            <label style={styles.label}>&nbsp;</label>
            <label style={styles.checkboxLabel}>
              <input
                type="checkbox"
                checked={currentFilters.inStock || false}
                onChange={(e) => handleChange('inStock', e.target.checked)}
                style={styles.checkbox}
              />
              <span>{t('products.inStockOnly')}</span>
            </label>
          </div>
        </div>
      )}
    </div>
  );
}

const styles = {
  container: {
    backgroundColor: '#f9f9f9',
    borderRadius: '8px',
    padding: '1rem',
    marginBottom: '2rem',
    border: '2px solid #e0e0e0',
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  toggleButton: {
    backgroundColor: 'transparent',
    border: 'none',
    fontSize: '1.1rem',
    fontWeight: '600',
    color: '#2d5016',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
    padding: '0.5rem',
  },
  activeBadge: {
    backgroundColor: '#4caf50',
    color: 'white',
    fontSize: '0.75rem',
    padding: '0.25rem 0.5rem',
    borderRadius: '12px',
    fontWeight: '700',
  },
  clearButton: {
    backgroundColor: '#f44336',
    color: 'white',
    border: 'none',
    padding: '0.5rem 1rem',
    borderRadius: '6px',
    fontSize: '0.9rem',
    cursor: 'pointer',
    fontWeight: '600',
  },
  filtersGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
    gap: '1.5rem',
    marginTop: '1.5rem',
    paddingTop: '1.5rem',
    borderTop: '2px solid #e0e0e0',
  },
  filterGroup: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.5rem',
  },
  label: {
    fontSize: '0.95rem',
    fontWeight: '600',
    color: '#333',
  },
  select: {
    padding: '0.75rem',
    border: '2px solid #ddd',
    borderRadius: '8px',
    fontSize: '1rem',
    backgroundColor: 'white',
    cursor: 'pointer',
  },
  input: {
    padding: '0.75rem',
    border: '2px solid #ddd',
    borderRadius: '8px',
    fontSize: '1rem',
    flex: 1,
    minWidth: '80px',
    backgroundColor: 'white',
  },
  priceInputs: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
    width: '100%',
  },
  separator: {
    color: '#666',
    fontWeight: '600',
  },
  hint: {
    fontSize: '0.8rem',
    color: '#666',
    fontStyle: 'italic',
  },
  checkboxLabel: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
    cursor: 'pointer',
    fontSize: '1rem',
    padding: '0.75rem 0.75rem 0.75rem 0',
    justifyContent: 'flex-start',
  },
  checkbox: {
    width: '18px',
    height: '18px',
    cursor: 'pointer',
  },
};

export default AdvancedFilters;
