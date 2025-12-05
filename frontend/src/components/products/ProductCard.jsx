import { Link } from 'react-router-dom';

function ProductCard({ product }) {
  return (
    <Link
      to={`/products/${product._id}`}
      style={styles.card}
      onMouseEnter={(e) => {
        e.currentTarget.style.transform = 'translateY(-4px)';
        e.currentTarget.style.boxShadow = '0 4px 16px rgba(0,0,0,0.15)';
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.transform = 'translateY(0)';
        e.currentTarget.style.boxShadow = '0 2px 8px rgba(0,0,0,0.1)';
      }}
    >
      <div style={styles.imageContainer}>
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
        {product.stock === 0 && (
          <div style={styles.outOfStock}>Out of Stock</div>
        )}
        {product.stock > 0 && product.stock < 10 && (
          <div style={styles.lowStock}>Low Stock</div>
        )}
      </div>

      <div style={styles.content}>
        <h3 style={styles.title}>{product.name}</h3>

        <p style={styles.farm}>
          🏡 {product.farm?.name || 'Unknown Farm'}
        </p>

        <p style={styles.description}>
          {product.description.length > 100
            ? product.description.substring(0, 100) + '...'
            : product.description}
        </p>

        <div style={styles.footer}>
          <div style={styles.price}>
            <span style={styles.priceAmount}>€{product.price.toFixed(2)}</span>
            <span style={styles.priceUnit}>/ {product.unit}</span>
          </div>

          <div style={styles.category}>
            {product.category}
          </div>
        </div>
      </div>
    </Link>
  );
}

// Helper function for category icons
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

const styles = {
  card: {
    backgroundColor: 'white',
    borderRadius: '12px',
    boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
    overflow: 'hidden',
    textDecoration: 'none',
    color: 'inherit',
    transition: 'transform 0.2s, box-shadow 0.2s',
    cursor: 'pointer',
    display: 'block',
  },
  imageContainer: {
    width: '100%',
    height: '200px',
    overflow: 'hidden',
    backgroundColor: '#f5f5f5',
    position: 'relative',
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
    fontSize: '4rem',
  },
  outOfStock: {
    position: 'absolute',
    top: '10px',
    right: '10px',
    backgroundColor: '#f44336',
    color: 'white',
    padding: '0.5rem 1rem',
    borderRadius: '20px',
    fontSize: '0.9rem',
    fontWeight: '600',
  },
  lowStock: {
    position: 'absolute',
    top: '10px',
    right: '10px',
    backgroundColor: '#ff9800',
    color: 'white',
    padding: '0.5rem 1rem',
    borderRadius: '20px',
    fontSize: '0.9rem',
    fontWeight: '600',
  },
  content: {
    padding: '1.5rem',
  },
  title: {
    fontSize: '1.5rem',
    marginBottom: '0.5rem',
    color: '#2d5016',
    fontWeight: '600',
  },
  farm: {
    color: '#666',
    marginBottom: '1rem',
    fontSize: '0.9rem',
  },
  description: {
    color: '#555',
    lineHeight: '1.5',
    marginBottom: '1rem',
    fontSize: '0.95rem',
  },
  footer: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: '1rem',
    borderTop: '1px solid #eee',
  },
  price: {
    display: 'flex',
    alignItems: 'baseline',
    gap: '0.25rem',
  },
  priceAmount: {
    fontSize: '1.5rem',
    fontWeight: '700',
    color: '#4caf50',
  },
  priceUnit: {
    fontSize: '0.9rem',
    color: '#666',
  },
  category: {
    backgroundColor: '#e8f5e9',
    color: '#2d5016',
    padding: '0.25rem 0.75rem',
    borderRadius: '12px',
    fontSize: '0.8rem',
    fontWeight: '600',
    textTransform: 'capitalize',
  },
};

export default ProductCard;