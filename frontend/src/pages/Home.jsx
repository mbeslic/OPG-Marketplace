import { Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

function Home() {
  const { isAuthenticated, user, isCustomer, isFarmer } = useAuth();

  return (
    <div>
      {/* Hero Section */}
      <div style={styles.hero}>
        <h1 style={styles.heroTitle}>Welcome to OPG Marketplace</h1>
        <p style={styles.heroSubtitle}>
          Connect with Croatian family farms and buy fresh, local products directly from producers!
        </p>
        
        {!isAuthenticated && (
          <div style={styles.heroButtons}>
            <Link to="/register" style={styles.primaryButton}>
              Get Started
            </Link>
            <Link to="/farms" style={styles.secondaryButton}>
              Browse Farms
            </Link>
          </div>
        )}
      </div>

      {/* Personalized Content */}
      {isAuthenticated && (
        <div style={styles.welcomeSection}>
          <h2 style={styles.welcomeTitle}>Welcome back, {user.name}! 👋</h2>
          
          {isCustomer && (
            <div style={styles.quickLinks}>
              <Link to="/products" style={styles.card}>
                <h3>🛒 Browse Products</h3>
                <p>Discover fresh products from local farms</p>
              </Link>
              <Link to="/farms" style={styles.card}>
                <h3>🌾 Explore Farms</h3>
                <p>Find your favorite Croatian OPGs</p>
              </Link>
            </div>
          )}

          {isFarmer && (
            <div style={styles.quickLinks}>
              <Link to="/my-farm" style={styles.card}>
                <h3>🏡 My Farm</h3>
                <p>Manage your farm and products</p>
              </Link>
              <Link to="/products/add" style={styles.card}>
                <h3>➕ Add Product</h3>
                <p>List a new product for sale</p>
              </Link>
            </div>
          )}
        </div>
      )}

      {/* Features Section */}
      <div style={styles.features}>
        <h2 style={styles.featuresTitle}>Why Choose OPG Marketplace?</h2>
        
        <div style={styles.featureGrid}>
          <div style={styles.feature}>
            <div style={styles.featureIcon}>🌱</div>
            <h3>Fresh & Local</h3>
            <p>Products directly from Croatian family farms</p>
          </div>

          <div style={styles.feature}>
            <div style={styles.featureIcon}>🤝</div>
            <h3>Support Local</h3>
            <p>Help Croatian farmers and their families</p>
          </div>

          <div style={styles.feature}>
            <div style={styles.featureIcon}>✨</div>
            <h3>Quality Guaranteed</h3>
            <p>Fresh, organic, and traditional products</p>
          </div>

          <div style={styles.feature}>
            <div style={styles.featureIcon}>🚚</div>
            <h3>Easy Ordering</h3>
            <p>Simple online ordering and delivery</p>
          </div>
        </div>
      </div>

      {/* CTA Section */}
      {!isAuthenticated && (
        <div style={styles.cta}>
          <h2>Ready to get started?</h2>
          <p>Join OPG Marketplace today and discover the best local products!</p>
          <Link to="/register" style={styles.ctaButton}>
            Create Free Account
          </Link>
        </div>
      )}
    </div>
  );
}

const styles = {
  hero: {
    textAlign: 'center',
    padding: '4rem 2rem',
    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    color: 'white',
    borderRadius: '12px',
    marginBottom: '3rem',
  },
  heroTitle: {
    fontSize: '3rem',
    marginBottom: '1rem',
    fontWeight: 'bold',
  },
  heroSubtitle: {
    fontSize: '1.3rem',
    marginBottom: '2rem',
    opacity: 0.9,
  },
  heroButtons: {
    display: 'flex',
    gap: '1rem',
    justifyContent: 'center',
    flexWrap: 'wrap',
  },
  primaryButton: {
    backgroundColor: 'white',
    color: '#667eea',
    padding: '1rem 2rem',
    borderRadius: '8px',
    textDecoration: 'none',
    fontWeight: '600',
    fontSize: '1.1rem',
  },
  secondaryButton: {
    backgroundColor: 'transparent',
    color: 'white',
    padding: '1rem 2rem',
    borderRadius: '8px',
    textDecoration: 'none',
    fontWeight: '600',
    fontSize: '1.1rem',
    border: '2px solid white',
  },
  welcomeSection: {
    marginBottom: '3rem',
  },
  welcomeTitle: {
    fontSize: '2rem',
    marginBottom: '2rem',
    color: '#2d5016',
  },
  quickLinks: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
    gap: '1.5rem',
  },
  card: {
    backgroundColor: 'white',
    padding: '2rem',
    borderRadius: '8px',
    boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
    textDecoration: 'none',
    color: 'inherit',
    transition: 'transform 0.2s, box-shadow 0.2s',
    cursor: 'pointer',
  },
  features: {
    marginTop: '4rem',
    textAlign: 'center',
  },
  featuresTitle: {
    fontSize: '2.5rem',
    marginBottom: '3rem',
    color: '#2d5016',
  },
  featureGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
    gap: '2rem',
  },
  feature: {
    padding: '2rem',
  },
  featureIcon: {
    fontSize: '3rem',
    marginBottom: '1rem',
  },
  cta: {
    textAlign: 'center',
    padding: '4rem 2rem',
    backgroundColor: '#f5f5f5',
    borderRadius: '12px',
    marginTop: '4rem',
  },
  ctaButton: {
    display: 'inline-block',
    backgroundColor: '#4caf50',
    color: 'white',
    padding: '1rem 2rem',
    borderRadius: '8px',
    textDecoration: 'none',
    fontWeight: '600',
    fontSize: '1.1rem',
    marginTop: '1rem',
  },
};

export default Home;