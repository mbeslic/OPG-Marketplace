import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import api from '../../utils/api';
import Spinner from '../../components/common/Spinner';
import Alert from '../../components/common/Alert';

function ProductDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchProduct();
  }, [id]);

  const fetchProduct = async () => {
    try {
      setLoading(true);
      const res = await api.get(`/api/products/${id}`);
      setProduct(res.data.product);
    } catch (err) {
      setError('Failed to load product details.');
      console.error('Error fetching product:', err);
    } finally {
      setLoading(false);
    }
  };

  const getCategoryIcon = (category) => {
    const icons = {
      vegetables: '🥕',
      fruits: '🍎',
      dairy: '🧀',
      meat: '🥩',
      eggs: '🥚',
      honey: '🍯',
      preserves: '🫙',
      bakery: '🍞',
      beverages: '🥤',
      herbs: '🌿',
      other: '📦',
    };
    return icons[category] || '📦';
  };

  const getAvailabilityStatus = () => {
    if (product.stock === 0) {
      return { text: 'Out of Stock', color: '#f44336' };
    } else if (product.stock < 10) {
      return { text: `Low Stock (${product.stock} left)`, color: '#ff9800' };
    } else {
      return { text: 'In Stock', color: '#4caf50' };
    }
  };

  if (loading) {
    return <Spinner />;
  }

  if (error || !product) {
    return (
      <div>
        <Alert type="error" message={error || 'Product not found'} />
        <Link to="/products" style={styles.backLink}>← Back to Products</Link>
      </div>
    );
  }

  const availability = getAvailabilityStatus();

  return (
    <div>
      <Link to="/products" style={styles.backLink}>← Back to Products</Link>

      <div style={styles.container}>
        {/* Product Image */}
        <div style={styles.imageSection}>
          {product.images && product.images.length > 0 ? (
            <img
              src={product.images[0]}
              alt={product.name}
              style={styles.image}
            />
          ) : (
            <div style={styles.placeholder}>
              <span style={styles.placeholderIcon}>
                {getCategoryIcon(product.category)}
              </span>
            </div>
          )}
        </div>

        {/* Product Info */}
        <div style={styles.infoSection}>
          <div style={styles.header}>
            <div>
              <span style={styles.category}>
                {getCategoryIcon(product.category)} {product.category}
              </span>
              <h1 style={styles.title}>{product.name}</h1>
            </div>
            <div style={styles.priceBox}>
              <div style={styles.price}>€{product.price.toFixed(2)}</div>
              <div style={styles.unit}>per {product.unit}</div>
            </div>
          </div>

          {/* Availability */}
          <div style={{ ...styles.availability, backgroundColor: availability.color }}>
            {availability.text}
          </div>

          {/* Farm Info */}
          <div style={styles.farmSection}>
            <h2 style={styles.sectionTitle}>From</h2>
            <Link
              to={`/farms/${product.farm._id}`}
              style={styles.farmCard}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = '#f5f5f5';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = 'white';
              }}
            >
              <div>
                <h3 style={styles.farmName}>🏡 {product.farm.name}</h3>
                <p style={styles.farmLocation}>
                  📍 {product.farm.location.city}
                </p>
              </div>
              <span style={styles.viewFarm}>View Farm →</span>
            </Link>
          </div>

          {/* Description */}
          <div style={styles.descriptionSection}>
            <h2 style={styles.sectionTitle}>About This Product</h2>
            <p style={styles.description}>{product.description}</p>
          </div>

          {/* Seasonal Info */}
          {product.seasonal && product.seasonal.availableMonths && product.seasonal.availableMonths.length > 0 && (
            <div style={styles.seasonalSection}>
              <h2 style={styles.sectionTitle}>Seasonal Availability</h2>
              <div style={styles.months}>
                {['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'].map((month, index) => (
                  <span
                    key={index}
                    style={{
                      ...styles.month,
                      ...(product.seasonal.availableMonths.includes(index + 1)
                        ? styles.monthAvailable
                        : styles.monthUnavailable),
                    }}
                  >
                    {month}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Product Details */}
          <div style={styles.detailsSection}>
            <h2 style={styles.sectionTitle}>Product Details</h2>
            <div style={styles.details}>
              <div style={styles.detailRow}>
                <span style={styles.detailLabel}>Category:</span>
                <span style={styles.detailValue}>{product.category}</span>
              </div>
              <div style={styles.detailRow}>
                <span style={styles.detailLabel}>Unit:</span>
                <span style={styles.detailValue}>{product.unit}</span>
              </div>
              <div style={styles.detailRow}>
                <span style={styles.detailLabel}>Price:</span>
                <span style={styles.detailValue}>€{product.price.toFixed(2)} / {product.unit}</span>
              </div>
              <div style={styles.detailRow}>
                <span style={styles.detailLabel}>Stock:</span>
                <span style={styles.detailValue}>{product.stock} {product.unit}</span>
              </div>
            </div>
          </div>

          {/* Contact/Order Section */}
          <div style={styles.contactSection}>
            <h2 style={styles.sectionTitle}>Interested in this product?</h2>
            <p style={styles.contactText}>
              Contact the farm directly to place your order:
            </p>
            <div style={styles.contactInfo}>
              <p>📞 {product.farm.contact.phone}</p>
              {product.farm.contact.email && (
                <p>📧 {product.farm.contact.email}</p>
              )}
            </div>
            <button
              onClick={() => navigate(`/farms/${product.farm._id}`)}
              style={styles.contactButton}
            >
              Visit Farm Page
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

const styles = {
  backLink: {
    display: 'inline-block',
    color: '#4caf50',
    textDecoration: 'none',
    marginBottom: '2rem',
    fontSize: '1.1rem',
  },
  container: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '3rem',
  },
  imageSection: {
    width: '100%',
    height: '500px',
    borderRadius: '12px',
    overflow: 'hidden',
    backgroundColor: '#f5f5f5',
  },
  image: {
    width: '100%',
    height: '100%',
    objectFit: 'cover',
  },
  placeholder: {
    width: '100%',
    height: '100%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#fff3cd',
  },
  placeholderIcon: {
    fontSize: '10rem',
  },
  infoSection: {
    display: 'flex',
    flexDirection: 'column',
    gap: '2rem',
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: '2rem',
  },
  category: {
    display: 'inline-block',
    backgroundColor: '#e8f5e9',
    color: '#2d5016',
    padding: '0.5rem 1rem',
    borderRadius: '20px',
    fontSize: '0.9rem',
    fontWeight: '600',
    textTransform: 'capitalize',
    marginBottom: '1rem',
  },
  title: {
    fontSize: '2.5rem',
    color: '#2d5016',
    margin: 0,
  },
  priceBox: {
    textAlign: 'right',
    minWidth: '150px',
  },
  price: {
    fontSize: '2.5rem',
    fontWeight: '700',
    color: '#4caf50',
  },
  unit: {
    fontSize: '0.9rem',
    color: '#666',
  },
  availability: {
    padding: '1rem',
    borderRadius: '8px',
    color: 'white',
    fontWeight: '600',
    textAlign: 'center',
    fontSize: '1.1rem',
  },
  farmSection: {
    paddingTop: '2rem',
    borderTop: '2px solid #eee',
  },
  sectionTitle: {
    fontSize: '1.5rem',
    color: '#2d5016',
    marginBottom: '1rem',
  },
  farmCard: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '1.5rem',
    backgroundColor: 'white',
    border: '2px solid #e8f5e9',
    borderRadius: '12px',
    textDecoration: 'none',
    color: 'inherit',
    transition: 'background-color 0.2s',
  },
  farmName: {
    fontSize: '1.3rem',
    color: '#2d5016',
    marginBottom: '0.25rem',
  },
  farmLocation: {
    color: '#666',
    fontSize: '0.9rem',
  },
  viewFarm: {
    color: '#4caf50',
    fontWeight: '600',
  },
  descriptionSection: {},
  description: {
    lineHeight: '1.8',
    color: '#555',
    fontSize: '1.1rem',
  },
  seasonalSection: {},
  months: {
    display: 'flex',
    gap: '0.5rem',
    flexWrap: 'wrap',
  },
  month: {
    padding: '0.5rem 0.75rem',
    borderRadius: '6px',
    fontSize: '0.9rem',
    fontWeight: '600',
  },
  monthAvailable: {
    backgroundColor: '#4caf50',
    color: 'white',
  },
  monthUnavailable: {
    backgroundColor: '#f5f5f5',
    color: '#999',
  },
  detailsSection: {},
  details: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.75rem',
  },
  detailRow: {
    display: 'flex',
    justifyContent: 'space-between',
    padding: '0.75rem',
    backgroundColor: '#f9f9f9',
    borderRadius: '6px',
  },
  detailLabel: {
    fontWeight: '600',
    color: '#666',
  },
  detailValue: {
    color: '#333',
  },
  contactSection: {
    padding: '2rem',
    backgroundColor: '#e8f5e9',
    borderRadius: '12px',
    marginTop: '1rem',
  },
  contactText: {
    color: '#555',
    marginBottom: '1rem',
  },
  contactInfo: {
    marginBottom: '1.5rem',
    fontSize: '1.1rem',
    color: '#333',
  },
  contactButton: {
    width: '100%',
    padding: '1rem',
    backgroundColor: '#4caf50',
    color: 'white',
    border: 'none',
    borderRadius: '8px',
    fontSize: '1.1rem',
    fontWeight: '600',
    cursor: 'pointer',
  },
};

// Add media query for mobile
if (window.innerWidth < 768) {
  styles.container.gridTemplateColumns = '1fr';
  styles.imageSection.height = '300px';
}

export default ProductDetail;