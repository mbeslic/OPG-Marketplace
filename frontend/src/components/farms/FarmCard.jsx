import { Link } from 'react-router-dom';

function FarmCard({ farm }) {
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
      to={`/farms/${farm._id}`}
      style={styles.card}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      <div style={styles.imageContainer}>
        {farm.images && farm.images.length > 0 ? (
          <img
            src={farm.images[0]}
            alt={farm.name}
            style={styles.image}
          />
        ) : (
          <div style={styles.placeholder}>
            <span style={styles.placeholderIcon}>🌾</span>
          </div>
        )}
      </div>

      <div style={styles.content}>
        <h3 style={styles.title}>{farm.name}</h3>
        
        <p style={styles.location}>
          📍 {farm.location.city}, {farm.location.county}
        </p>

        <p style={styles.description}>
          {farm.description.length > 120
            ? farm.description.substring(0, 120) + '...'
            : farm.description}
        </p>

        <div style={styles.footer}>
          <span style={styles.owner}>
            👤 {farm.owner?.name || 'Unknown'}
          </span>
          {farm.certifications && farm.certifications.length > 0 && (
            <span style={styles.certified}>
              ✓ Certified
            </span>
          )}
        </div>
      </div>
    </Link>
  );
}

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
    background: 'linear-gradient(135deg, #e8f5e9 0%, #c8e6c9 100%)',
  },
  placeholderIcon: {
    fontSize: '5rem',
    opacity: 0.8,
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
  location: {
    color: '#666',
    marginBottom: '1rem',
    fontSize: '0.95rem',
    display: 'flex',
    alignItems: 'center',
    gap: '0.35rem',
    fontWeight: '500',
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
  },
  owner: {
    color: '#666',
    fontSize: '0.95rem',
    fontWeight: '500',
  },
  certified: {
    backgroundColor: '#4caf50',
    color: 'white',
    padding: '0.4rem 1rem',
    borderRadius: '16px',
    fontSize: '0.85rem',
    fontWeight: '700',
    boxShadow: '0 2px 8px rgba(76, 175, 80, 0.3)',
    letterSpacing: '0.3px',
  },
};

export default FarmCard;