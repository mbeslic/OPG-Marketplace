import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../utils/api';
import Spinner from '../../components/common/Spinner';
import Alert from '../../components/common/Alert';

function MyProducts() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [filter, setFilter] = useState('all'); // all, inStock, lowStock, outOfStock

  useEffect(() => {
    fetchMyProducts();
  }, []);

  const fetchMyProducts = async () => {
    try {
      setLoading(true);
      const res = await api.get('/api/products/my/products');
      setProducts(res.data.products);
    } catch (err) {
      setError('Failed to load your products');
      console.error('Error fetching products:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (productId, productName) => {
    if (!window.confirm(`Are you sure you want to delete "${productName}"?`)) {
      return;
    }

    try {
      await api.delete(`/api/products/${productId}`);
      setSuccess('Product deleted successfully');
      setProducts(products.filter((p) => p._id !== productId));
    } catch (err) {
      setError('Failed to delete product');
    }
  };

  const getFilteredProducts = () => {
    switch (filter) {
      case 'inStock':
        return products.filter((p) => p.stock > 10);
      case 'lowStock':
        return products.filter((p) => p.stock > 0 && p.stock <= 10);
      case 'outOfStock':
        return products.filter((p) => p.stock === 0);
      default:
        return products;
    }
  };

  const filteredProducts = getFilteredProducts();

  const stats = {
    total: products.length,
    inStock: products.filter((p) => p.stock > 10).length,
    lowStock: products.filter((p) => p.stock > 0 && p.stock <= 10).length,
    outOfStock: products.filter((p) => p.stock === 0).length,
  };

  if (loading) {
    return <Spinner />;
  }

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <div>
          <h1 style={styles.title}>My Products</h1>
          <p style={styles.subtitle}>Manage your product listings</p>
        </div>
        <Link to="/products/add" style={styles.addButton}>
          ➕ Add Product
        </Link>
      </div>

      {error && <Alert type="error" message={error} onClose={() => setError('')} />}
      {success && <Alert type="success" message={success} onClose={() => setSuccess('')} />}

      {/* Stats */}
      <div style={styles.statsGrid}>
        <div style={styles.statCard}>
          <div style={styles.statValue}>{stats.total}</div>
          <div style={styles.statLabel}>Total Products</div>
        </div>
        <div style={styles.statCard}>
          <div style={{ ...styles.statValue, color: '#4caf50' }}>{stats.inStock}</div>
          <div style={styles.statLabel}>In Stock</div>
        </div>
        <div style={styles.statCard}>
          <div style={{ ...styles.statValue, color: '#ff9800' }}>{stats.lowStock}</div>
          <div style={styles.statLabel}>Low Stock</div>
        </div>
        <div style={styles.statCard}>
          <div style={{ ...styles.statValue, color: '#f44336' }}>{stats.outOfStock}</div>
          <div style={styles.statLabel}>Out of Stock</div>
        </div>
      </div>

      {/* Filters */}
      <div style={styles.filters}>
        <button
          onClick={() => setFilter('all')}
          style={{
            ...styles.filterButton,
            ...(filter === 'all' ? styles.filterButtonActive : {}),
          }}
        >
          All ({stats.total})
        </button>
        <button
          onClick={() => setFilter('inStock')}
          style={{
            ...styles.filterButton,
            ...(filter === 'inStock' ? styles.filterButtonActive : {}),
          }}
        >
          In Stock ({stats.inStock})
        </button>
        <button
          onClick={() => setFilter('lowStock')}
          style={{
            ...styles.filterButton,
            ...(filter === 'lowStock' ? styles.filterButtonActive : {}),
          }}
        >
          Low Stock ({stats.lowStock})
        </button>
        <button
          onClick={() => setFilter('outOfStock')}
          style={{
            ...styles.filterButton,
            ...(filter === 'outOfStock' ? styles.filterButtonActive : {}),
          }}
        >
          Out of Stock ({stats.outOfStock})
        </button>
      </div>

      {/* Products List */}
      {filteredProducts.length === 0 ? (
        <div style={styles.empty}>
          <p style={styles.emptyText}>
            {filter === 'all'
              ? 'No products yet'
              : `No ${filter.replace(/([A-Z])/g, ' $1').toLowerCase()} products`}
          </p>
          {filter === 'all' && (
            <Link to="/products/add" style={styles.addFirstButton}>
              Add Your First Product
            </Link>
          )}
        </div>
      ) : (
        <div style={styles.productsGrid}>
          {filteredProducts.map((product) => (
            <div key={product._id} style={styles.productCard}>
              <div style={styles.productHeader}>
                <h3 style={styles.productName}>{product.name}</h3>
                {product.stock === 0 && (
                  <span style={styles.badgeOutOfStock}>Out of Stock</span>
                )}
                {product.stock > 0 && product.stock <= 10 && (
                  <span style={styles.badgeLowStock}>Low Stock</span>
                )}
              </div>

              <div style={styles.productInfo}>
                <p style={styles.productCategory}>
                  Category: <strong>{product.category}</strong>
                </p>
                <p style={styles.productPrice}>
                  €{product.price.toFixed(2)} / {product.unit}
                </p>
                <p style={styles.productStock}>
                  Stock: <strong>{product.stock} {product.unit}</strong>
                </p>
              </div>

              <div style={styles.productActions}>
                <Link
                  to={`/products/${product._id}`}
                  style={styles.viewButton}
                  target="_blank"
                >
                  👁️ View
                </Link>
                <Link
                  to={`/products/edit/${product._id}`}
                  style={styles.editButton}
                >
                  ✏️ Edit
                </Link>
                <button
                  onClick={() => handleDelete(product._id, product.name)}
                  style={styles.deleteButton}
                >
                  🗑️ Delete
                </button>
              </div>
            </div>
          ))}
        </div>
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
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '2rem',
    flexWrap: 'wrap',
    gap: '1rem',
  },
  title: {
    fontSize: '2.5rem',
    color: '#2d5016',
    margin: 0,
  },
  subtitle: {
    fontSize: '1.1rem',
    color: '#666',
    marginTop: '0.25rem',
  },
  addButton: {
    backgroundColor: '#4caf50',
    color: 'white',
    padding: '0.75rem 1.5rem',
    borderRadius: '8px',
    textDecoration: 'none',
    fontWeight: '600',
    display: 'inline-block',
  },
  statsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
    gap: '1.5rem',
    marginBottom: '2rem',
  },
  statCard: {
    backgroundColor: 'white',
    padding: '1.5rem',
    borderRadius: '12px',
    boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
    textAlign: 'center',
  },
  statValue: {
    fontSize: '2.5rem',
    fontWeight: '700',
    color: '#2d5016',
    marginBottom: '0.5rem',
  },
  statLabel: {
    color: '#666',
    fontSize: '0.9rem',
  },
  filters: {
    display: 'flex',
    gap: '1rem',
    marginBottom: '2rem',
    flexWrap: 'wrap',
  },
  filterButton: {
    padding: '0.75rem 1.5rem',
    border: '2px solid #ddd',
    borderRadius: '8px',
    backgroundColor: 'white',
    color: '#666',
    fontSize: '1rem',
    fontWeight: '600',
    cursor: 'pointer',
    transition: 'all 0.2s',
  },
  filterButtonActive: {
    backgroundColor: '#4caf50',
    borderColor: '#4caf50',
    color: 'white',
  },
  empty: {
    textAlign: 'center',
    padding: '4rem 2rem',
    backgroundColor: 'white',
    borderRadius: '12px',
    boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
  },
  emptyText: {
    fontSize: '1.5rem',
    color: '#666',
    marginBottom: '1.5rem',
  },
  addFirstButton: {
    display: 'inline-block',
    backgroundColor: '#4caf50',
    color: 'white',
    padding: '1rem 2rem',
    borderRadius: '8px',
    textDecoration: 'none',
    fontWeight: '600',
    fontSize: '1.1rem',
  },
  productsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
    gap: '1.5rem',
  },
  productCard: {
    backgroundColor: 'white',
    padding: '1.5rem',
    borderRadius: '12px',
    boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
  },
  productHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: '1rem',
    gap: '1rem',
  },
  productName: {
    fontSize: '1.3rem',
    color: '#2d5016',
    margin: 0,
    flex: 1,
  },
  badgeOutOfStock: {
    backgroundColor: '#f44336',
    color: 'white',
    padding: '0.25rem 0.75rem',
    borderRadius: '12px',
    fontSize: '0.8rem',
    fontWeight: '600',
    whiteSpace: 'nowrap',
  },
  badgeLowStock: {
    backgroundColor: '#ff9800',
    color: 'white',
    padding: '0.25rem 0.75rem',
    borderRadius: '12px',
    fontSize: '0.8rem',
    fontWeight: '600',
    whiteSpace: 'nowrap',
  },
  productInfo: {
    marginBottom: '1rem',
    paddingBottom: '1rem',
    borderBottom: '1px solid #eee',
  },
  productCategory: {
    color: '#666',
    marginBottom: '0.5rem',
    textTransform: 'capitalize',
  },
  productPrice: {
    fontSize: '1.3rem',
    color: '#4caf50',
    fontWeight: '700',
    marginBottom: '0.5rem',
  },
  productStock: {
    color: '#666',
  },
  productActions: {
    display: 'flex',
    gap: '0.5rem',
  },
  viewButton: {
    flex: 1,
    padding: '0.75rem',
    backgroundColor: '#f5f5f5',
    color: '#333',
    border: 'none',
    borderRadius: '8px',
    fontSize: '0.9rem',
    fontWeight: '600',
    cursor: 'pointer',
    textDecoration: 'none',
    textAlign: 'center',
    display: 'block',
  },
  editButton: {
    flex: 1,
    padding: '0.75rem',
    backgroundColor: '#2196f3',
    color: 'white',
    border: 'none',
    borderRadius: '8px',
    fontSize: '0.9rem',
    fontWeight: '600',
    cursor: 'pointer',
    textDecoration: 'none',
    textAlign: 'center',
    display: 'block',
  },
  deleteButton: {
    flex: 1,
    padding: '0.75rem',
    backgroundColor: '#f44336',
    color: 'white',
    border: 'none',
    borderRadius: '8px',
    fontSize: '0.9rem',
    fontWeight: '600',
    cursor: 'pointer',
  },
};

export default MyProducts;