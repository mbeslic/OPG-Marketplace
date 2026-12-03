import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import api from '../../utils/api';
import FarmCard from '../../components/farms/FarmCard';
import SearchBar from '../../components/common/SearchBar';
import Spinner from '../../components/common/Spinner';
import Alert from '../../components/common/Alert';

function Farms() {
  const { t } = useTranslation();
  const [farms, setFarms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  // Filter states
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCity, setSelectedCity] = useState('');
  const [selectedCounty, setSelectedCounty] = useState('');
  const [sortBy, setSortBy] = useState('-createdAt');

  // Get unique cities and counties for filters
  const cities = [...new Set(farms.map(f => f.location.city))].sort();
  const counties = [...new Set(farms.map(f => f.location.county).filter(Boolean))].sort();

  useEffect(() => {
    fetchFarms();
  }, [searchTerm, selectedCity, selectedCounty, sortBy]);

  const fetchFarms = async () => {
    try {
      setLoading(true);
      
      // Build query parameters
      const params = new URLSearchParams();
      if (searchTerm) params.append('search', searchTerm);
      if (selectedCity) params.append('city', selectedCity);
      if (selectedCounty) params.append('county', selectedCounty);
      if (sortBy) params.append('sort', sortBy);

      const res = await api.get(`/api/farms?${params.toString()}`);
      setFarms(res.data.farms);
    } catch (err) {
      setError(t('farms.loadError'));
      console.error('Error fetching farms:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (term) => {
    setSearchTerm(term);
  };

  const handleClearFilters = () => {
    setSearchTerm('');
    setSelectedCity('');
    setSelectedCounty('');
    setSortBy('-createdAt');
  };

  const hasActiveFilters = searchTerm || selectedCity || selectedCounty || sortBy !== '-createdAt';

  if (loading && farms.length === 0) {
    return <Spinner />;
  }

  return (
    <div>
      <div style={styles.header}>
        <h1 style={styles.title}>{t('farms.title')}</h1>
        <p style={styles.subtitle}>
          {t('farms.subtitle')}
        </p>
      </div>

      {error && <Alert type="error" message={error} onClose={() => setError('')} />}

      {/* Search and Filters */}
      <div style={styles.filterSection}>
        <SearchBar
          onSearch={handleSearch}
          placeholder={t('farms.searchPlaceholder')}
        />

        <div style={styles.filters}>
          <select
            value={selectedCity}
            onChange={(e) => setSelectedCity(e.target.value)}
            style={styles.select}
          >
            <option value="">{t('farms.allCities')}</option>
            {cities.map(city => (
              <option key={city} value={city}>{city}</option>
            ))}
          </select>

          <select
            value={selectedCounty}
            onChange={(e) => setSelectedCounty(e.target.value)}
            style={styles.select}
          >
            <option value="">{t('farms.allCounties')}</option>
            {counties.map(county => (
              <option key={county} value={county}>{county}</option>
            ))}
          </select>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            style={styles.select}
          >
            <option value="-createdAt">{t('farms.sortNewest')}</option>
            <option value="createdAt">{t('farms.sortOldest')}</option>
            <option value="name">{t('farms.sortNameAZ')}</option>
            <option value="-name">{t('farms.sortNameZA')}</option>
          </select>

          {hasActiveFilters && (
            <button onClick={handleClearFilters} style={styles.clearButton}>
              {t('farms.clearFilters')}
            </button>
          )}
        </div>
      </div>

      {/* Results */}
      {loading ? (
        <Spinner />
      ) : farms.length === 0 ? (
        <div style={styles.empty}>
          <p style={styles.emptyText}>{t('farms.noFarmsFound')}</p>
          {hasActiveFilters ? (
            <p style={styles.emptySubtext}>{t('farms.adjustFilters')}</p>
          ) : (
            <p style={styles.emptySubtext}>{t('farms.checkBackSoon')}</p>
          )}
        </div>
      ) : (
        <>
          <div style={styles.stats}>
            <p>
              {farms.length === 1
                ? t('farms.showing', { count: farms.length })
                : t('farms.showing_plural', { count: farms.length })}
              {searchTerm && ` ${t('farms.for')} "${searchTerm}"`}
            </p>
          </div>

          <div style={styles.grid}>
            {farms.map((farm) => (
              <FarmCard key={farm._id} farm={farm} />
            ))}
          </div>
        </>
      )}
    </div>
  );
}

const styles = {
  header: {
    textAlign: 'center',
    marginBottom: '3rem',
  },
  title: {
    fontSize: '2.5rem',
    color: '#2d5016',
    marginBottom: '0.5rem',
  },
  subtitle: {
    fontSize: '1.2rem',
    color: '#666',
  },
  filterSection: {
    marginBottom: '2rem',
    display: 'flex',
    flexDirection: 'column',
    gap: '1rem',
    alignItems: 'center',
  },
  filters: {
    display: 'flex',
    gap: '1rem',
    flexWrap: 'wrap',
    justifyContent: 'center',
    width: '100%',
  },
  select: {
    padding: '0.75rem',
    border: '2px solid #ddd',
    borderRadius: '8px',
    fontSize: '1rem',
    backgroundColor: 'white',
    cursor: 'pointer',
    minWidth: '150px',
  },
  clearButton: {
    padding: '0.75rem 1.5rem',
    backgroundColor: '#f44336',
    color: 'white',
    border: 'none',
    borderRadius: '8px',
    fontSize: '1rem',
    cursor: 'pointer',
    fontWeight: '600',
  },
  stats: {
    marginBottom: '2rem',
    color: '#666',
    fontSize: '1.1rem',
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
    gap: '2rem',
  },
  empty: {
    textAlign: 'center',
    padding: '4rem 2rem',
  },
  emptyText: {
    fontSize: '1.5rem',
    color: '#666',
    marginBottom: '0.5rem',
  },
  emptySubtext: {
    fontSize: '1rem',
    color: '#999',
  },
};

export default Farms;