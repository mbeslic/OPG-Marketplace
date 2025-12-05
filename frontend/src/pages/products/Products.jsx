import { useState, useEffect } from 'react';
import api from '../../utils/api';
import ProductCard from '../../components/products/ProductCard';
import SearchBar from '../../components/common/SearchBar';
import Spinner from '../../components/common/Spinner';
import Alert from '../../components/common/Alert';

function Products() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Filter states
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [inStockOnly, setInStockOnly] = useState(false);
  const [sortBy, setSortBy] = useState('-createdAt');

  useEffect(() => {
    fetchCategories();
  }, []);

  useEffect(() => {
    fetchProducts();
  }, [searchTerm, selectedCategory, minPrice, maxPrice, inStockOnly, sortBy]);

  const fetchCategories = async () => {
    try {
      const res = await api.get('/api/products/categories/list');
      setCategories(res.data.categories);
    } catch (err) {
      console.error('Error fetching categories:', err);
    }
  };

  const fetchProducts = async () => {
    try {
      setLoading(true);

      // Build query parameters
      const params = new URLSearchParams();
      if (searchTerm) params.append('search', searchTerm);
      if (selectedCategory) params.append('category', selectedCategory);
      if (minPrice) params.append('minPrice', minPrice);
      if (maxPrice) params.append('maxPrice', maxPrice);
      if (inStockOnly) params.append('inStock', 'true');
      if (sortBy) params.append('sort', sortBy);

      const res = await api.get(`/api/products?${params.toString()}`);
      setProducts(res.data.products);
    } catch (err) {
      setError('Failed to load products. Please try again later.');
      console.error('Error fetching products:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (term) => {
    setSearchTerm(term);
  };

  const handleClearFilters = () => {
    setSearchTerm('');
    setSelectedCategory('');
    setMinPrice('');
    setMaxPrice('');
    setInStockOnly(false);
    setSortBy('-createdAt');
  };

  const hasActiveFilters =
    searchTerm ||
    selectedCategory ||
    minPrice ||
    maxPrice ||
    inStockOnly ||
    sortBy !== '-createdAt';

  if (loading && products.length === 0) {
    return <Spinner />;
  }

  return (
    <div>
      <div style={styles.header}>
        <h1 style={styles.title}>Fresh Local Products</h1>
        <p style={styles.subtitle}>
          Browse products from Croatian family farms
        </p>
      </div>

      {error && <Alert type="error" message={error} onClose={() => setError('')} />}

      {/* Search and Filters */}
      <div style={styles.filterSection}>
        <SearchBar
          onSearch={handleSearch}
          placeholder="Search products by name or description..."
        />

        <div style={styles.filters}>
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            style={styles.select}
          >
            <option value="">All Categories</option>
            {categories.map((cat) => (
              <option key={cat.name} value={cat.name}>
                {cat.name.charAt(0).toUpperCase() + cat.name.slice(1)} ({cat.count})
              </option>
            ))}
          </select>

          <input
            type="number"
            placeholder="Min Price (€)"
            value={minPrice}
            onChange={(e) => setMinPrice(e.target.value)}
            style={styles.priceInput}
            min="0"
            step="0.5"
          />

          <input
            type="number"
            placeholder="Max Price (€)"
            value={maxPrice}
            onChange={(e) => setMaxPrice(e.target.value)}
            style={styles.priceInput}
            min="0"
            step="0.5"
          />

          <label style={styles.checkbox}>
            <input
              type="checkbox"
              checked={inStockOnly}
              onChange={(e) => setInStockOnly(e.target.checked)}
            />
            <span style={styles.checkboxLabel}>In Stock Only</span>
          </label>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            style={styles.select}
          >
            <option value="-createdAt">Newest First</option>
            <option value="createdAt">Oldest First</option>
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

      {/* Results */}
      {loading ? (
        <Spinner />
      ) : products.length === 0 ? (
        <div style={styles.empty}>
          <p style={styles.emptyText}>No products found.</p>
          {hasActiveFilters ? (
            <p style={styles.emptySubtext}>Try adjusting your filters</p>
          ) : (
            <p style={styles.emptySubtext}>Check back soon for new products!</p>
          )}
        </div>
      ) : (
        <>
          <div style={styles.stats}>
            <p>
              Showing {products.length} product{products.length !== 1 ? 's' : ''}
              {searchTerm && ` for "${searchTerm}"`}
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