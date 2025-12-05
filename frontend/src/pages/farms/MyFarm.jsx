import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import api from '../../utils/api';
import Spinner from '../../components/common/Spinner';
import Alert from '../../components/common/Alert';

function MyFarm() {
  const { user } = useAuth();
  const [farm, setFarm] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    fetchMyFarm();
  }, []);

  const fetchMyFarm = async () => {
    try {
      setLoading(true);
      const res = await api.get('/api/farms/my/farms');
      if (res.data.farms && res.data.farms.length > 0) {
        setFarm(res.data.farms[0]); // Get first farm
      }
    } catch (err) {
      setError('Failed to load your farm.');
      console.error('Error fetching farm:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <Spinner />;
  }

  // No farm yet - show create farm option
  if (!farm) {
    return (
      <div style={styles.container}>
        <div style={styles.noFarm}>
          <h1 style={styles.title}>Welcome, {user.name}! 🌾</h1>
          <p style={styles.subtitle}>You haven't created your farm yet.</p>
          <p style={styles.text}>
            Create your farm profile to start selling your products on OPG Marketplace!
          </p>
          <Link to="/farms/create" style={styles.createButton}>
            Create My Farm
          </Link>
        </div>
      </div>
    );
  }

  // Has farm - show dashboard
  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <div>
          <h1 style={styles.title}>My Farm Dashboard</h1>
          <p style={styles.subtitle}>Manage your farm and products</p>
        </div>
        <Link to={`/farms/edit/${farm._id}`} style={styles.editButton}>
          ✏️ Edit Farm
        </Link>
      </div>

      {error && <Alert type="error" message={error} onClose={() => setError('')} />}
      {success && <Alert type="success" message={success} onClose={() => setSuccess('')} />}

      {/* Farm Overview Card */}
      <div style={styles.farmCard}>
        <div style={styles.farmHeader}>
          <div>
            <h2 style={styles.farmName}>{farm.name}</h2>
            <p style={styles.farmLocation}>
              📍 {farm.location.city}, {farm.location.county}
            </p>
          </div>
          <div style={styles.status}>
            <span style={farm.isActive ? styles.activeStatus : styles.inactiveStatus}>
              {farm.isActive ? '✓ Active' : '⊗ Inactive'}
            </span>
          </div>
        </div>

        <p style={styles.farmDescription}>{farm.description}</p>

        <div style={styles.farmDetails}>
          <div style={styles.detailItem}>
            <strong>📞 Phone:</strong> {farm.contact.phone}
          </div>
          {farm.contact.email && (
            <div style={styles.detailItem}>
              <strong>📧 Email:</strong> {farm.contact.email}
            </div>
          )}
          {farm.contact.website && (
            <div style={styles.detailItem}>
              <strong>🌐 Website:</strong> {farm.contact.website}
            </div>
          )}
        </div>

        <div style={styles.farmActions}>
          <Link to={`/farms/${farm._id}`} style={styles.viewButton}>
            👁️ View Public Page
          </Link>
        </div>
      </div>

      {/* Stats Cards */}
      <div style={styles.statsGrid}>
        <div style={styles.statCard}>
          <div style={styles.statIcon}>📦</div>
          <div style={styles.statValue}>0</div>
          <div style={styles.statLabel}>Total Products</div>
        </div>

        <div style={styles.statCard}>
          <div style={styles.statIcon}>✓</div>
          <div style={styles.statValue}>0</div>
          <div style={styles.statLabel}>In Stock</div>
        </div>

        <div style={styles.statCard}>
          <div style={styles.statIcon}>⚠️</div>
          <div style={styles.statValue}>0</div>
          <div style={styles.statLabel}>Low Stock</div>
        </div>

        <div style={styles.statCard}>
          <div style={styles.statIcon}>🛒</div>
          <div style={styles.statValue}>0</div>
          <div style={styles.statLabel}>Orders (Coming)</div>
        </div>
      </div>

      {/* Quick Actions */}
      <div style={styles.actionsSection}>
        <h2 style={styles.sectionTitle}>Quick Actions</h2>
        <div style={styles.actionsGrid}>
          <Link to="/products/add" style={styles.actionCard}>
            <div style={styles.actionIcon}>➕</div>
            <h3 style={styles.actionTitle}>Add Product</h3>
            <p style={styles.actionText}>List a new product for sale</p>
          </Link>

          <Link to="/my-products" style={styles.actionCard}>
            <div style={styles.actionIcon}>📋</div>
            <h3 style={styles.actionTitle}>My Products</h3>
            <p style={styles.actionText}>View and manage your products</p>
          </Link>

          <Link to={`/farms/edit/${farm._id}`} style={styles.actionCard}>
            <div style={styles.actionIcon}>⚙️</div>
            <h3 style={styles.actionTitle}>Farm Settings</h3>
            <p style={styles.actionText}>Update farm information</p>
          </Link>

          <div style={{ ...styles.actionCard, opacity: 0.6, cursor: 'not-allowed' }}>
            <div style={styles.actionIcon}>📊</div>
            <h3 style={styles.actionTitle}>Analytics</h3>
            <p style={styles.actionText}>Coming soon</p>
          </div>
        </div>
      </div>

      {/* Products Section */}
      <div style={styles.productsSection}>
        <div style={styles.sectionHeader}>
          <h2 style={styles.sectionTitle}>My Products</h2>
          <Link to="/products/add" style={styles.addProductButton}>
            ➕ Add Product
          </Link>
        </div>
        <p style={styles.comingSoon}>Product management coming soon...</p>
      </div>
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
  editButton: {
    backgroundColor: '#4caf50',
    color: 'white',
    padding: '0.75rem 1.5rem',
    borderRadius: '8px',
    textDecoration: 'none',
    fontWeight: '600',
    display: 'inline-block',
  },
  noFarm: {
    textAlign: 'center',
    padding: '4rem 2rem',
    backgroundColor: 'white',
    borderRadius: '12px',
    boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
  },
  text: {
    fontSize: '1.1rem',
    color: '#666',
    marginBottom: '2rem',
  },
  createButton: {
    display: 'inline-block',
    backgroundColor: '#4caf50',
    color: 'white',
    padding: '1rem 2rem',
    borderRadius: '8px',
    textDecoration: 'none',
    fontWeight: '600',
    fontSize: '1.1rem',
  },
  farmCard: {
    backgroundColor: 'white',
    padding: '2rem',
    borderRadius: '12px',
    boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
    marginBottom: '2rem',
  },
  farmHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: '1rem',
  },
  farmName: {
    fontSize: '2rem',
    color: '#2d5016',
    margin: 0,
  },
  farmLocation: {
    color: '#666',
    marginTop: '0.25rem',
  },
  status: {},
  activeStatus: {
    backgroundColor: '#4caf50',
    color: 'white',
    padding: '0.5rem 1rem',
    borderRadius: '20px',
    fontSize: '0.9rem',
    fontWeight: '600',
  },
  inactiveStatus: {
    backgroundColor: '#f44336',
    color: 'white',
    padding: '0.5rem 1rem',
    borderRadius: '20px',
    fontSize: '0.9rem',
    fontWeight: '600',
  },
  farmDescription: {
    color: '#555',
    lineHeight: '1.6',
    marginBottom: '1.5rem',
  },
  farmDetails: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.5rem',
    marginBottom: '1.5rem',
    paddingTop: '1.5rem',
    borderTop: '1px solid #eee',
  },
  detailItem: {
    color: '#555',
  },
  farmActions: {
    paddingTop: '1.5rem',
    borderTop: '1px solid #eee',
  },
  viewButton: {
    display: 'inline-block',
    backgroundColor: '#f5f5f5',
    color: '#333',
    padding: '0.75rem 1.5rem',
    borderRadius: '8px',
    textDecoration: 'none',
    fontWeight: '600',
  },
  statsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
    gap: '1.5rem',
    marginBottom: '2rem',
  },
  statCard: {
    backgroundColor: 'white',
    padding: '2rem',
    borderRadius: '12px',
    boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
    textAlign: 'center',
  },
  statIcon: {
    fontSize: '2.5rem',
    marginBottom: '1rem',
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
  actionsSection: {
    marginBottom: '3rem',
  },
  sectionTitle: {
    fontSize: '1.8rem',
    color: '#2d5016',
    marginBottom: '1.5rem',
  },
  actionsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
    gap: '1.5rem',
  },
  actionCard: {
    backgroundColor: 'white',
    padding: '2rem',
    borderRadius: '12px',
    boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
    textDecoration: 'none',
    color: 'inherit',
    transition: 'transform 0.2s, box-shadow 0.2s',
    cursor: 'pointer',
    display: 'block',
  },
  actionIcon: {
    fontSize: '2.5rem',
    marginBottom: '1rem',
  },
  actionTitle: {
    fontSize: '1.3rem',
    color: '#2d5016',
    marginBottom: '0.5rem',
  },
  actionText: {
    color: '#666',
    fontSize: '0.95rem',
  },
  productsSection: {
    backgroundColor: 'white',
    padding: '2rem',
    borderRadius: '12px',
    boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
  },
  sectionHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '1.5rem',
  },
  addProductButton: {
    backgroundColor: '#4caf50',
    color: 'white',
    padding: '0.75rem 1.5rem',
    borderRadius: '8px',
    textDecoration: 'none',
    fontWeight: '600',
  },
  comingSoon: {
    color: '#999',
    fontStyle: 'italic',
    textAlign: 'center',
    padding: '2rem',
  },
};

export default MyFarm;