import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../../utils/api';
import Spinner from '../../components/common/Spinner';
import Alert from '../../components/common/Alert';

function FarmDetail() {
  const { id } = useParams();
  const [farm, setFarm] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchFarm();
  }, [id]);

  const fetchFarm = async () => {
    try {
      setLoading(true);
      const res = await api.get(`/api/farms/${id}`);
      setFarm(res.data.farm);
    } catch (err) {
      setError('Failed to load farm details.');
      console.error('Error fetching farm:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <Spinner />;
  }

  if (error || !farm) {
    return (
      <div>
        <Alert type="error" message={error || 'Farm not found'} />
        <Link to="/farms" style={styles.backLink}>← Back to Farms</Link>
      </div>
    );
  }

  return (
    <div>
      <Link to="/farms" style={styles.backLink}>← Back to Farms</Link>

      <div style={styles.container}>
        {/* Farm Image */}
        <div style={styles.imageSection}>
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

        {/* Farm Info */}
        <div style={styles.infoSection}>
          <div style={styles.header}>
            <h1 style={styles.title}>{farm.name}</h1>
            {farm.certifications && farm.certifications.length > 0 && (
              <span style={styles.certified}>✓ Certified</span>
            )}
          </div>

          <div style={styles.meta}>
            <p style={styles.metaItem}>
              <strong>📍 Location:</strong> {farm.location.address}, {farm.location.city}
              {farm.location.county && `, ${farm.location.county}`}
            </p>
            <p style={styles.metaItem}>
              <strong>👤 Owner:</strong> {farm.owner?.name}
            </p>
            <p style={styles.metaItem}>
              <strong>📞 Phone:</strong> {farm.contact.phone}
            </p>
            {farm.contact.email && (
              <p style={styles.metaItem}>
                <strong>📧 Email:</strong> {farm.contact.email}
              </p>
            )}
            {farm.contact.website && (
              <p style={styles.metaItem}>
                <strong>🌐 Website:</strong>{' '}
                <a href={farm.contact.website} target="_blank" rel="noopener noreferrer">
                  {farm.contact.website}
                </a>
              </p>
            )}
          </div>

          <div style={styles.description}>
            <h2 style={styles.sectionTitle}>About This Farm</h2>
            <p style={styles.descriptionText}>{farm.description}</p>
          </div>

          {farm.certifications && farm.certifications.length > 0 && (
            <div style={styles.certifications}>
              <h2 style={styles.sectionTitle}>Certifications</h2>
              {farm.certifications.map((cert, index) => (
                <div key={index} style={styles.certification}>
                  <strong>{cert.name}</strong>
                  {cert.issuer && <span> - {cert.issuer}</span>}
                  {cert.year && <span> ({cert.year})</span>}
                </div>
              ))}
            </div>
          )}

          <div style={styles.products}>
            <h2 style={styles.sectionTitle}>Products from this Farm</h2>
            <p style={styles.comingSoon}>Coming soon: Product listings</p>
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
    gridTemplateColumns: '1fr',
    gap: '2rem',
  },
  imageSection: {
    width: '100%',
    height: '400px',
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
    backgroundColor: '#e8f5e9',
  },
  placeholderIcon: {
    fontSize: '8rem',
  },
  infoSection: {
    backgroundColor: 'white',
    padding: '2rem',
    borderRadius: '12px',
    boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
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
  certified: {
    backgroundColor: '#4caf50',
    color: 'white',
    padding: '0.5rem 1rem',
    borderRadius: '20px',
    fontSize: '0.9rem',
    fontWeight: '600',
  },
  meta: {
    marginBottom: '2rem',
    paddingBottom: '2rem',
    borderBottom: '1px solid #eee',
  },
  metaItem: {
    marginBottom: '0.75rem',
    color: '#555',
    fontSize: '1.1rem',
  },
  description: {
    marginBottom: '2rem',
  },
  sectionTitle: {
    fontSize: '1.5rem',
    color: '#2d5016',
    marginBottom: '1rem',
  },
  descriptionText: {
    lineHeight: '1.8',
    color: '#555',
    fontSize: '1.1rem',
  },
  certifications: {
    marginBottom: '2rem',
  },
  certification: {
    padding: '1rem',
    backgroundColor: '#f5f5f5',
    borderRadius: '8px',
    marginBottom: '0.5rem',
  },
  products: {
    marginTop: '2rem',
    paddingTop: '2rem',
    borderTop: '1px solid #eee',
  },
  comingSoon: {
    color: '#999',
    fontStyle: 'italic',
  },
};

export default FarmDetail;