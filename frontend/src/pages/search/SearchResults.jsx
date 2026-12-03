import { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import api from '../../utils/api';
import ProductCard from '../../components/products/ProductCard';
import Spinner from '../../components/common/Spinner';
import Alert from '../../components/common/Alert';

function SearchResults() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [results, setResults] = useState({
    products: [],
    farms: [],
  });
  const [filters, setFilters] = useState({
    category: '',
    minPrice: '',
    maxPrice: '',
    location: '',
    inStock: false,
  });
  const [sortBy, setSortBy] = useState('');
  const [activeTab, setActiveTab] = useState('products'); // 'products' or 'farms'

  const query = searchParams.get('q') || '';

  useEffect(() => {
    if (query) {
      performSearch();
    }
  }, [query, filters, sortBy]);

  const performSearch = async () => {
    try {
      setLoading(true);
      setError('');

      if (activeTab === 'products') {
        // Search products
        const params = new URLSearchParams();
        params.append('q', query);
        if (filters.category) params.append('category', filters.category);
        if (filters.minPrice) params.append('minPrice', filters.minPrice);
        if (filters.maxPrice) params.append('maxPrice', filters.maxPrice);
        if (filters.location) params.append('location', filters.location);
        if (filters.inStock) params.append('inStock', 'true');
        if (sortBy) params.append('sortBy', sortBy);

        const res = await api.get(`/api/search/products?${params.toString()}`);
        setResults({ ...results, products: res.data.products });
      } else {
        // Search farms
        const params = new URLSearchParams();
        params.append('q', query);
        if (filters.location) params.append('city', filters.location);

        const res = await api.get(`/api/search/farms?${params.toString()}`);
        setResults({ ...results, farms: res.data.farms });
      }
    } catch (err) {
      setError('Failed to perform search. Please try again.');
      console.error('Search error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (key, value) => {
    setFilters({ ...filters, [key]: value });
  };

  const handleClearFilters = () => {
    setFilters({
      category: '',
      minPrice: '',
      maxPrice: '',
      location: '',
      inStock: false,
    });
    setSortBy('');
  };

  const hasActiveFilters =
    filters.category ||
    filters.minPrice ||
    filters.maxPrice ||
    filters.location ||
    filters.inStock ||
    sortBy;

  if (!query) {
    return (
      <div style={styles.container}>
        <div style={styles.empty}>
          <h2 style={styles.emptyTitle}>No Search Query</h2>
          <p style={styles.emptyText}>
            Please enter a search term to find products and farms.
          </p>
          <Link to="/products" style={styles.browseButton}>
            Browse All Products
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <h1 style={styles.title}>Search Results</h1>
        <p style={styles.subtitle}>
          Showing results for "<strong>{query}</strong>"
        </p>
      </div>

      {error && <Alert type="error" message={error} onClose={() => setError('')} />}

      {/* Tabs */}
      <div style={styles.tabs}>
        <button
          onClick={() => setActiveTab('products')}
          style={{
            ...styles.tab,
            ...(activeTab === 'products' ? styles.tabActive : {}),
          }}
        >
          Products
          {results.products.length > 0 && (
            <span style={styles.tabCount}>({results.products.length})</span>
          )}
        </button>
        <button
          onClick={() => setActiveTab('farms')}
          style={{
            ...styles.tab,
            ...(activeTab === 'farms' ? styles.tabActive : {}),
          }}
        >
          Farms
          {results.farms.length > 0 && (
            <span style={styles.tabCount}>({results.farms.length})</span>
          )}
        </button>
      </div>

      {/* Filters */}
      {activeTab === 'products' && (
        <div style={styles.filtersSection}>
          <div style={styles.filters}>
            <input
              type="text"
              placeholder="Filter by category..."
              value={filters.category}
              onChange={(e) => handleFilterChange('category', e.target.value)}
              style={styles.input}
            />
            <input
              type="number"
              placeholder="Min Price (€)"
              value={filters.minPrice}
              onChange={(e) => handleFilterChange('minPrice', e.target.value)}
              style={styles.input}
              min="0"
              step="0.5"
            />
            <input
              type="number"
              placeholder="Max Price (€)"
              value={filters.maxPrice}
              onChange={(e) => handleFilterChange('maxPrice', e.target.value)}
              style={styles.input}
              min="0"
              step="0.5"
            />
            <input
              type="text"
              placeholder="Location..."
              value={filters.location}
              onChange={(e) => handleFilterChange('location', e.target.value)}
              style={styles.input}
            />
            <label style={styles.checkbox}>
              <input
                type="checkbox"
                checked={filters.inStock}
                onChange={(e) => handleFilterChange('inStock', e.target.checked)}
              />
              <span style={styles.checkboxLabel}>In Stock Only</span>
            </label>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              style={styles.select}
            >
              <option value="">Relevance</option>
              <option value="price">Price: Low to High</option>
              <option value="-price">Price: High to Low</option>
              <option value="name">Name (A-Z)</option>
              <option value="-name">Name (Z-A)</option>
            </select>
            {hasActiveFilters && (
              <button onClick={handleClearFilters} style={styles.clearButton}>
                Clear Filters
              </button>
            )}
          </div>
        </div>
      )}

      {/* Results */}
      {loading ? (
        <Spinner />
      ) : (
        <>
          {activeTab === 'products' && (
            <div>
              {results.products.length === 0 ? (
                <div style={styles.empty}>
                  <p style={styles.emptyText}>No products found for "{query}"</p>
                  <p style={styles.emptySubtext}>
                    Try different keywords or clear filters
                  </p>
                </div>
              ) : (
                <div style={styles.grid}>
                  {results.products.map((product) => (
                    <ProductCard key={product._id} product={product} />
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === 'farms' && (
            <div>
              {results.farms.length === 0 ? (
                <div style={styles.empty}>
                  <p style={styles.emptyText}>No farms found for "{query}"</p>
                  <p style={styles.emptySubtext}>Try different keywords</p>
                </div>
              ) : (
                <div style={styles.farmsGrid}>
                  {results.farms.map((farm) => (
                    <Link
                      key={farm._id}
                      to={`/farms/${farm._id}`}
                      style={styles.farmCard}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.boxShadow =
                          '0 4px 16px rgba(0,0,0,0.15)';
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.boxShadow =
                          '0 2px 8px rgba(0,0,0,0.1)';
                      }}
                    >
                      <div style={styles.farmHeader}>
                        <h3 style={styles.farmName}>🏡 {farm.name}</h3>
                        {farm.productCount > 0 && (
                          <span style={styles.productCount}>
                            {farm.productCount} products
                          </span>
                        )}
                      </div>
                      <p style={styles.farmLocation}>
                        📍 {farm.location.city}
                        {farm.location.county && `, ${farm.location.county}`}
                      </p>
                      <p style={styles.farmDescription}>
                        {farm.description.substring(0, 150)}
                        {farm.description.length > 150 && '...'}
                      </p>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
}

const styles = {
  container: {
    maxWidth: '1200px',
    margin: '0 auto',
  },
  header: {
    textAlign: 'center',
    marginBottom: '2rem',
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
  tabs: {
    display: 'flex',
    gap: '1rem',
    marginBottom: '2rem',
    borderBottom: '2px solid #e0e0e0',
  },
  tab: {
    padding: '1rem 2rem',
    backgroundColor: 'transparent',
    border: 'none',
    borderBottom: '3px solid transparent',
    fontSize: '1.1rem',
    fontWeight: '600',
    color: '#666',
    cursor: 'pointer',
    transition: 'all 0.2s',
  },
  tabActive: {
    color: '#4caf50',
    borderBottomColor: '#4caf50',
  },
  tabCount: {
    marginLeft: '0.5rem',
    fontSize: '0.9rem',
    color: '#999',
  },
  filtersSection: {
    marginBottom: '2rem',
    padding: '1.5rem',
    backgroundColor: '#f9f9f9',
    borderRadius: '8px',
  },
  filters: {
    display: 'flex',
    gap: '1rem',
    flexWrap: 'wrap',
    alignItems: 'center',
  },
  input: {
    padding: '0.75rem',
    border: '2px solid #ddd',
    borderRadius: '8px',
    fontSize: '1rem',
    minWidth: '150px',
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
  checkbox: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
    cursor: 'pointer',
  },
  checkboxLabel: {
    fontSize: '1rem',
    userSelect: 'none',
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
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
    gap: '2rem',
  },
  farmsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(350px, 1fr))',
    gap: '1.5rem',
  },
  farmCard: {
    backgroundColor: 'white',
    padding: '1.5rem',
    borderRadius: '12px',
    boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
    textDecoration: 'none',
    color: 'inherit',
    transition: 'box-shadow 0.2s',
    cursor: 'pointer',
  },
  farmHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '0.5rem',
  },
  farmName: {
    fontSize: '1.5rem',
    color: '#2d5016',
    fontWeight: '600',
    margin: 0,
  },
  productCount: {
    fontSize: '0.9rem',
    color: '#4caf50',
    fontWeight: '600',
  },
  farmLocation: {
    color: '#666',
    marginBottom: '1rem',
    fontSize: '0.95rem',
  },
  farmDescription: {
    color: '#555',
    lineHeight: '1.5',
  },
  empty: {
    textAlign: 'center',
    padding: '4rem 2rem',
  },
  emptyTitle: {
    fontSize: '2rem',
    color: '#2d5016',
    marginBottom: '1rem',
  },
  emptyText: {
    fontSize: '1.2rem',
    color: '#666',
    marginBottom: '0.5rem',
  },
  emptySubtext: {
    fontSize: '1rem',
    color: '#999',
    marginBottom: '2rem',
  },
  browseButton: {
    display: 'inline-block',
    padding: '1rem 2rem',
    backgroundColor: '#4caf50',
    color: 'white',
    textDecoration: 'none',
    borderRadius: '8px',
    fontSize: '1.1rem',
    fontWeight: '600',
  },
};

export default SearchResults;
