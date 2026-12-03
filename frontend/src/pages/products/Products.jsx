import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import api from '../../utils/api';
import ProductCard from '../../components/products/ProductCard';
import SearchBar from '../../components/common/SearchBar';
import AdvancedFilters from '../../components/common/AdvancedFilters';
import { SkeletonGrid } from '../../components/common/SkeletonLoader';
import EmptyState from '../../components/common/EmptyState';
import Alert from '../../components/common/Alert';

function Products() {
  const { t } = useTranslation();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Filter states
  const [searchTerm, setSearchTerm] = useState('');
  const [filters, setFilters] = useState({
    category: '',
    minPrice: '',
    maxPrice: '',
    location: '',
    inStock: false,
  });
  const [sortBy, setSortBy] = useState('');

  useEffect(() => {
    fetchProducts();
  }, [searchTerm, filters, sortBy]);

  const fetchProducts = async () => {
    try {
      setLoading(true);

      // Use new search API if there's a search term
      if (searchTerm) {
        const params = new URLSearchParams();
        params.append('q', searchTerm);
        if (filters.category) params.append('category', filters.category);
        if (filters.minPrice) params.append('minPrice', filters.minPrice);
        if (filters.maxPrice) params.append('maxPrice', filters.maxPrice);
        if (filters.location) params.append('location', filters.location);
        if (filters.inStock) params.append('inStock', 'true');
        if (sortBy) params.append('sortBy', sortBy);

        const res = await api.get(`/api/search/products?${params.toString()}`);
        setProducts(res.data.products);
      } else {
        // Use original products API for browsing
        const params = new URLSearchParams();
        if (filters.category) params.append('category', filters.category);
        if (filters.minPrice) params.append('minPrice', filters.minPrice);
        if (filters.maxPrice) params.append('maxPrice', filters.maxPrice);
        if (filters.inStock) params.append('inStock', 'true');
        if (sortBy) params.append('sort', sortBy || '-createdAt');

        const res = await api.get(`/api/products?${params.toString()}`);
        setProducts(res.data.products);
      }
    } catch (err) {
      setError(t('errors.generic'));
      console.error('Error fetching products:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (term) => {
    setSearchTerm(term);
  };

  const handleFilterChange = (newFilters) => {
    setFilters(newFilters);
  };

  const handleClearFilters = () => {
    setSearchTerm('');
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
    searchTerm ||
    filters.category ||
    filters.minPrice ||
    filters.maxPrice ||
    filters.location ||
    filters.inStock ||
    sortBy;

  return (
    <div>
      <div style={styles.header}>
        <h1 style={styles.title}>{t('products.title')}</h1>
        <p style={styles.subtitle}>
          {t('products.subtitle')}
        </p>
      </div>

      {error && <Alert type="error" message={error} onClose={() => setError('')} />}

      {/* Search */}
      <div style={styles.filterSection}>
        <SearchBar
          onSearch={handleSearch}
          placeholder={t('products.search')}
        />
      </div>

      {/* Advanced Filters */}
      <AdvancedFilters
        onFilterChange={handleFilterChange}
        currentFilters={filters}
      />

      {/* Sort Options */}
      <div style={styles.sortSection}>
        <label style={styles.sortLabel}>{t('reviews.sortBy')}:</label>
        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value)}
          style={styles.select}
        >
          <option value="">{t('products.relevance')}</option>
          <option value="price">{t('products.priceLowToHigh')}</option>
          <option value="-price">{t('products.priceHighToLow')}</option>
          <option value="name">{t('products.nameAZ')}</option>
          <option value="-name">{t('products.nameZA')}</option>
          <option value="-createdAt">{t('products.newestFirst')}</option>
        </select>

        {hasActiveFilters && (
          <button onClick={handleClearFilters} style={styles.clearButton}>
            {t('products.reset')}
          </button>
        )}
      </div>

      {/* Results */}
      {loading && products.length === 0 ? (
        <SkeletonGrid count={6} />
      ) : products.length === 0 ? (
        <EmptyState
          icon="🔍"
          title={hasActiveFilters ? t('products.noProducts') : t('products.noProductsAvailable')}
          message={
            hasActiveFilters
              ? t('products.tryDifferent')
              : t('products.checkBackSoon')
          }
          actionLabel={hasActiveFilters ? t('products.reset') : null}
          onAction={hasActiveFilters ? handleClearFilters : null}
        />
      ) : (
        <>
          <div style={styles.stats}>
            <p>
              {products.length === 1
                ? t('products.showing', { count: products.length })
                : t('products.showing_plural', { count: products.length })}
              {searchTerm && ` ${t('products.for')} "${searchTerm}"`}
            </p>
          </div>

          <div style={styles.grid}>
            {products.map((product) => (
              <ProductCard key={product._id} product={product} />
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
  sortSection: {
    display: 'flex',
    gap: '1rem',
    alignItems: 'center',
    marginBottom: '2rem',
    justifyContent: 'flex-end',
  },
  sortLabel: {
    fontSize: '1rem',
    fontWeight: '600',
    color: '#333',
  },
  filters: {
    display: 'flex',
    gap: '1rem',
    flexWrap: 'wrap',
    justifyContent: 'center',
    width: '100%',
    alignItems: 'center',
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
  priceInput: {
    padding: '0.75rem',
    border: '2px solid #ddd',
    borderRadius: '8px',
    fontSize: '1rem',
    width: '130px',
  },
  checkbox: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
    cursor: 'pointer',
    padding: '0.5rem',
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
  stats: {
    marginBottom: '2rem',
    color: '#666',
    fontSize: '1.1rem',
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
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

export default Products;