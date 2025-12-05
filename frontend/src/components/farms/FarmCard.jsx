import { Link } from 'react-router-dom';

function FarmCard({ farm }) {
  return (
    <Link
      to={`/farms/${farm._id}`}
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
      {/* Rest of the component stays the same */}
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

// styles object stays the same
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
    backgroundColor: '#e8f5e9',
  },
  placeholderIcon: {
    fontSize: '4rem',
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
  location: {
    color: '#666',
    marginBottom: '1rem',
    fontSize: '0.9rem',
  },
  description: {
    color: '#555',
    lineHeight: '1.5',
    marginBottom: '1rem',
  },
  footer: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: '1rem',
    borderTop: '1px solid #eee',
  },
  owner: {
    color: '#666',
    fontSize: '0.9rem',
  },
  certified: {
    backgroundColor: '#4caf50',
    color: 'white',
    padding: '0.25rem 0.75rem',
    borderRadius: '12px',
    fontSize: '0.8rem',
    fontWeight: '600',
  },
};

export default FarmCard;