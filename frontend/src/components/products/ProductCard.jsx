import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { getImageUrl } from '../../utils/imageUrl';
import StarRating from '../reviews/StarRating';

function ProductCard({ product }) {
  const { t } = useTranslation();

  const handleMouseEnter = (e) => {
    e.currentTarget.style.transform = 'translateY(-8px)';
    e.currentTarget.style.boxShadow = '0 12px 32px rgba(0,0,0,0.15)';
    e.currentTarget.style.borderColor = '#e8f5e9';

    // Zoom image on hover
    const img = e.currentTarget.querySelector('img');
    if (img) {
      img.style.transform = 'scale(1.1)';
    }
  };

  const handleMouseLeave = (e) => {
    e.currentTarget.style.transform = 'translateY(0)';
    e.currentTarget.style.boxShadow = '0 4px 12px rgba(0,0,0,0.08)';
    e.currentTarget.style.borderColor = 'transparent';

    // Reset image zoom
    const img = e.currentTarget.querySelector('img');
    if (img) {
      img.style.transform = 'scale(1)';
    }
  };

  return (
    <Link
      to={`/products/${product._id}`}
      style={styles.card}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      <div style={styles.imageContainer}>
        {product.images && product.images.length > 0 ? (
          <img
            src={getImageUrl(product.images[0])}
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
          <div style={styles.outOfStock}>{t('products.outOfStock')}</div>
        )}
        {product.stock > 0 && product.stock < 10 && (
          <div style={styles.lowStock}>{t('products.lowStock')}</div>
        )}
      </div>

      <div style={styles.content}>
        <h3 style={styles.title}>{product.name}</h3>

        <p style={styles.farm}>
          🏡 {product.farm?.name || 'Unknown Farm'}
        </p>

        {/* Rating Display */}
        {product.averageRating > 0 && (
          <div style={styles.rating}>
            <StarRating
              rating={product.averageRating}
              reviewCount={product.reviewCount}
              showCount={true}
              size="small"
            />
          </div>
        )}

        <p style={styles.description}>
          {product.description.length > 100
            ? product.description.substring(0, 100) + '...'
            : product.description}
        </p>

        <div style={styles.footer}>
          <div style={styles.price}>
            <span style={styles.priceAmount}>€{product.price.toFixed(2)}</span>
            <span style={styles.priceUnit}>/ {t(`units.${product.unit}`)}</span>
          </div>

          <div style={styles.category}>
            {t(`home.categories.${product.category}`)}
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
    borderRadius: '16px',
    boxShadow: '0 4px 12px rgba(0,0,0,0.08)',
    overflow: 'hidden',
    textDecoration: 'none',
    color: 'inherit',
    transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
    cursor: 'pointer',
    display: 'block',
    border: '2px solid transparent',
    height: '100%',
    display: 'flex',
    flexDirection: 'column',
  },
  imageContainer: {
    width: '100%',
    height: '240px',
    overflow: 'hidden',
    backgroundColor: '#f8f9fa',
    position: 'relative',
  },
  image: {
    width: '100%',
    height: '100%',
    objectFit: 'cover',
    transition: 'transform 0.3s ease',
  },
  placeholder: {
    width: '100%',
    height: '100%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    background: 'linear-gradient(135deg, #fff3cd 0%, #ffe8a1 100%)',
  },
  placeholderIcon: {
    fontSize: '5rem',
    opacity: 0.8,
  },
  outOfStock: {
    position: 'absolute',
    top: '12px',
    right: '12px',
    backgroundColor: '#f44336',
    color: 'white',
    padding: '0.6rem 1.2rem',
    borderRadius: '24px',
    fontSize: '0.85rem',
    fontWeight: '700',
    boxShadow: '0 2px 8px rgba(244, 67, 54, 0.4)',
    textTransform: 'uppercase',
    letterSpacing: '0.5px',
  },
  lowStock: {
    position: 'absolute',
    top: '12px',
    right: '12px',
    backgroundColor: '#ff9800',
    color: 'white',
    padding: '0.6rem 1.2rem',
    borderRadius: '24px',
    fontSize: '0.85rem',
    fontWeight: '700',
    boxShadow: '0 2px 8px rgba(255, 152, 0, 0.4)',
    textTransform: 'uppercase',
    letterSpacing: '0.5px',
  },
  content: {
    padding: '1.75rem',
    display: 'flex',
    flexDirection: 'column',
    flexGrow: 1,
  },
  title: {
    fontSize: '1.4rem',
    marginBottom: '0.75rem',
    color: '#2d5016',
    fontWeight: '700',
    lineHeight: '1.3',
    display: '-webkit-box',
    WebkitLineClamp: 2,
    WebkitBoxOrient: 'vertical',
    overflow: 'hidden',
  },
  farm: {
    color: '#666',
    marginBottom: '1rem',
    fontSize: '0.95rem',
    display: 'flex',
    alignItems: 'center',
    gap: '0.35rem',
    fontWeight: '500',
  },
  rating: {
    marginBottom: '0.85rem',
  },
  description: {
    color: '#555',
    lineHeight: '1.6',
    marginBottom: '1.25rem',
    fontSize: '0.95rem',
    flexGrow: 1,
    display: '-webkit-box',
    WebkitLineClamp: 3,
    WebkitBoxOrient: 'vertical',
    overflow: 'hidden',
  },
  footer: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: '1.25rem',
    borderTop: '2px solid #f0f0f0',
    marginTop: 'auto',
    gap: '1rem',
    flexWrap: 'wrap',
  },
  price: {
    display: 'flex',
    alignItems: 'baseline',
    gap: '0.35rem',
    flexWrap: 'nowrap',
    minWidth: '0',
    flex: '1 1 auto',
  },
  priceAmount: {
    fontSize: '1.75rem',
    fontWeight: '800',
    color: '#4caf50',
    letterSpacing: '-0.5px',
    whiteSpace: 'nowrap',
  },
  priceUnit: {
    fontSize: '0.9rem',
    color: '#666',
    fontWeight: '500',
    whiteSpace: 'nowrap',
  },
  category: {
    backgroundColor: '#e8f5e9',
    color: '#2d5016',
    padding: '0.5rem 0.9rem',
    borderRadius: '16px',
    fontSize: '0.8rem',
    fontWeight: '700',
    textTransform: 'capitalize',
    border: '1px solid #c8e6c9',
    letterSpacing: '0.3px',
    whiteSpace: 'nowrap',
    textAlign: 'center',
    flex: '0 0 auto',
  },
};

export default ProductCard;