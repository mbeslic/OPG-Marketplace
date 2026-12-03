import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../hooks/useAuth';

function Home() {
  const { t } = useTranslation();
  const { isAuthenticated, user, isCustomer, isFarmer, isAdmin } = useAuth();

  return (
    <div style={styles.container}>
      {/* Hero Section with Enhanced Design */}
      <div style={styles.hero}>
        <div style={styles.heroContent}>
          <h1 style={styles.heroTitle}>{t('home.hero.title')}</h1>
          <p style={styles.heroSubtitle}>{t('home.hero.subtitle')}</p>

          {!isAuthenticated && (
            <div style={styles.heroButtons}>
              <Link to="/register" style={styles.primaryButton}>
                {t('nav.register')}
              </Link>
              <Link to="/products" style={styles.secondaryButton}>
                {t('home.hero.browseProducts')}
              </Link>
            </div>
          )}
        </div>

        {/* Decorative Elements */}
        <div style={styles.heroDecoration}></div>
      </div>

      {/* Personalized Welcome Section */}
      {isAuthenticated && (
        <div style={styles.welcomeSection}>
          <div style={styles.welcomeHeader}>
            <h2 style={styles.welcomeTitle}>
              {t('nav.welcome', { name: user.name })} 👋
            </h2>
            <p style={styles.welcomeSubtitle}>
              {isAdmin
                ? t('home.welcome.adminSubtitle')
                : isCustomer
                ? t('home.welcome.customerSubtitle')
                : t('home.welcome.farmerSubtitle')}
            </p>
          </div>

          {isCustomer && (
            <div style={styles.quickLinks}>
              <Link to="/products" style={{...styles.quickLinkCard, ...styles.quickLinkCard1}}>
                <div style={styles.quickLinkIcon}>🛒</div>
                <h3 style={styles.quickLinkTitle}>{t('nav.products')}</h3>
                <p style={styles.quickLinkDesc}>{t('home.quickLinks.browseProducts')}</p>
                <span style={styles.quickLinkArrow}>→</span>
              </Link>
              <Link to="/farms" style={{...styles.quickLinkCard, ...styles.quickLinkCard2}}>
                <div style={styles.quickLinkIcon}>🌾</div>
                <h3 style={styles.quickLinkTitle}>{t('nav.farms')}</h3>
                <p style={styles.quickLinkDesc}>{t('home.quickLinks.discoverFarms')}</p>
                <span style={styles.quickLinkArrow}>→</span>
              </Link>
              <Link to="/cart" style={{...styles.quickLinkCard, ...styles.quickLinkCard3}}>
                <div style={styles.quickLinkIcon}>🛍️</div>
                <h3 style={styles.quickLinkTitle}>{t('nav.cart')}</h3>
                <p style={styles.quickLinkDesc}>{t('home.quickLinks.viewCart')}</p>
                <span style={styles.quickLinkArrow}>→</span>
              </Link>
            </div>
          )}

          {isFarmer && (
            <div style={styles.quickLinks}>
              <Link to="/my-products" style={{...styles.quickLinkCard, ...styles.quickLinkCard1}}>
                <div style={styles.quickLinkIcon}>🏡</div>
                <h3 style={styles.quickLinkTitle}>{t('nav.myProducts')}</h3>
                <p style={styles.quickLinkDesc}>{t('home.quickLinks.manageProducts')}</p>
                <span style={styles.quickLinkArrow}>→</span>
              </Link>
              <Link to="/products/add" style={{...styles.quickLinkCard, ...styles.quickLinkCard2}}>
                <div style={styles.quickLinkIcon}>➕</div>
                <h3 style={styles.quickLinkTitle}>{t('myProducts.addNew')}</h3>
                <p style={styles.quickLinkDesc}>{t('home.quickLinks.addNewProduct')}</p>
                <span style={styles.quickLinkArrow}>→</span>
              </Link>
              <Link to="/farm-orders" style={{...styles.quickLinkCard, ...styles.quickLinkCard3}}>
                <div style={styles.quickLinkIcon}>📦</div>
                <h3 style={styles.quickLinkTitle}>{t('nav.myOrders')}</h3>
                <p style={styles.quickLinkDesc}>{t('home.quickLinks.viewOrders')}</p>
                <span style={styles.quickLinkArrow}>→</span>
              </Link>
            </div>
          )}

          {isAdmin && (
            <div style={styles.quickLinks}>
              <Link to="/admin" style={{...styles.quickLinkCard, ...styles.quickLinkCard1}}>
                <div style={styles.quickLinkIcon}>⚙️</div>
                <h3 style={styles.quickLinkTitle}>Admin</h3>
                <p style={styles.quickLinkDesc}>{t('home.quickLinks.adminDashboard')}</p>
                <span style={styles.quickLinkArrow}>→</span>
              </Link>
              <Link to="/farms" style={{...styles.quickLinkCard, ...styles.quickLinkCard2}}>
                <div style={styles.quickLinkIcon}>🌾</div>
                <h3 style={styles.quickLinkTitle}>{t('nav.farms')}</h3>
                <p style={styles.quickLinkDesc}>{t('home.quickLinks.manageFarms')}</p>
                <span style={styles.quickLinkArrow}>→</span>
              </Link>
              <Link to="/products" style={{...styles.quickLinkCard, ...styles.quickLinkCard3}}>
                <div style={styles.quickLinkIcon}>📦</div>
                <h3 style={styles.quickLinkTitle}>{t('nav.products')}</h3>
                <p style={styles.quickLinkDesc}>{t('home.quickLinks.manageAllProducts')}</p>
                <span style={styles.quickLinkArrow}>→</span>
              </Link>
            </div>
          )}
        </div>
      )}

      {/* Features Section with Enhanced Cards */}
      <div style={styles.features}>
        <h2 style={styles.featuresTitle}>{t('home.features.title')}</h2>
        <p style={styles.featuresSubtitle}>
          {t('home.features.subtitle')}
        </p>

        <div style={styles.featureGrid}>
          <div style={{...styles.featureCard, ...styles.featureCard1}}>
            <div style={styles.featureIconWrapper}>
              <div style={styles.featureIcon}>🌱</div>
            </div>
            <h3 style={styles.featureTitle}>{t('home.features.fresh.title')}</h3>
            <p style={styles.featureDesc}>{t('home.features.fresh.description')}</p>
          </div>

          <div style={{...styles.featureCard, ...styles.featureCard2}}>
            <div style={styles.featureIconWrapper}>
              <div style={styles.featureIcon}>🤝</div>
            </div>
            <h3 style={styles.featureTitle}>{t('home.features.local.title')}</h3>
            <p style={styles.featureDesc}>{t('home.features.local.description')}</p>
          </div>

          <div style={{...styles.featureCard, ...styles.featureCard3}}>
            <div style={styles.featureIconWrapper}>
              <div style={styles.featureIcon}>✨</div>
            </div>
            <h3 style={styles.featureTitle}>{t('home.features.quality.title')}</h3>
            <p style={styles.featureDesc}>{t('home.features.quality.description')}</p>
          </div>

          <div style={{...styles.featureCard, ...styles.featureCard4}}>
            <div style={styles.featureIconWrapper}>
              <div style={styles.featureIcon}>🚚</div>
            </div>
            <h3 style={styles.featureTitle}>{t('home.features.delivery.title')}</h3>
            <p style={styles.featureDesc}>{t('home.features.delivery.description')}</p>
          </div>
        </div>
      </div>

      {/* Stats Section */}
      <div style={styles.stats}>
        <div style={styles.statItem}>
          <div style={styles.statNumber}>500+</div>
          <div style={styles.statLabel}>{t('home.stats.productsLabel')}</div>
        </div>
        <div style={styles.statItem}>
          <div style={styles.statNumber}>100+</div>
          <div style={styles.statLabel}>{t('home.stats.farmsLabel')}</div>
        </div>
        <div style={styles.statItem}>
          <div style={styles.statNumber}>1000+</div>
          <div style={styles.statLabel}>{t('home.stats.customersLabel')}</div>
        </div>
        <div style={styles.statItem}>
          <div style={styles.statNumber}>100%</div>
          <div style={styles.statLabel}>{t('home.stats.guaranteeLabel')}</div>
        </div>
      </div>

      {/* CTA Section with Improved Design */}
      {!isAuthenticated && (
        <div style={styles.cta}>
          <h2 style={styles.ctaTitle}>{t('home.cta.title')}</h2>
          <p style={styles.ctaSubtitle}>
            {t('home.cta.subtitle')}
          </p>
          <Link to="/register" style={styles.ctaButton}>
            {t('home.cta.button')} →
          </Link>
        </div>
      )}
    </div>
  );
}

const styles = {
  container: {
    maxWidth: '1400px',
    margin: '0 auto',
    padding: '0',
  },
  hero: {
    position: 'relative',
    textAlign: 'center',
    padding: '5rem 2rem',
    background: 'linear-gradient(135deg, #2d5016 0%, #4caf50 50%, #81c784 100%)',
    color: 'white',
    borderRadius: '20px',
    marginBottom: '4rem',
    overflow: 'hidden',
    boxShadow: '0 10px 40px rgba(0,0,0,0.15)',
  },
  heroContent: {
    position: 'relative',
    zIndex: 2,
  },
  heroDecoration: {
    position: 'absolute',
    top: '-50%',
    right: '-10%',
    width: '600px',
    height: '600px',
    background: 'radial-gradient(circle, rgba(255,255,255,0.1) 0%, transparent 70%)',
    borderRadius: '50%',
    zIndex: 1,
  },
  heroTitle: {
    fontSize: 'clamp(2rem, 5vw, 3.5rem)',
    marginBottom: '1.5rem',
    fontWeight: '800',
    textShadow: '2px 2px 4px rgba(0,0,0,0.2)',
    lineHeight: '1.2',
  },
  heroSubtitle: {
    fontSize: 'clamp(1rem, 2.5vw, 1.5rem)',
    marginBottom: '2.5rem',
    opacity: 0.95,
    maxWidth: '700px',
    margin: '0 auto 2.5rem',
    lineHeight: '1.6',
  },
  heroButtons: {
    display: 'flex',
    gap: '1rem',
    justifyContent: 'center',
    flexWrap: 'wrap',
    marginTop: '2rem',
  },
  primaryButton: {
    backgroundColor: 'white',
    color: '#2d5016',
    padding: '1rem 2.5rem',
    borderRadius: '50px',
    textDecoration: 'none',
    fontWeight: '700',
    fontSize: '1.1rem',
    boxShadow: '0 4px 15px rgba(0,0,0,0.2)',
    transition: 'all 0.3s ease',
    border: 'none',
  },
  secondaryButton: {
    backgroundColor: 'rgba(255,255,255,0.15)',
    backdropFilter: 'blur(10px)',
    color: 'white',
    padding: '1rem 2.5rem',
    borderRadius: '50px',
    textDecoration: 'none',
    fontWeight: '700',
    fontSize: '1.1rem',
    border: '2px solid white',
    transition: 'all 0.3s ease',
  },
  welcomeSection: {
    marginBottom: '4rem',
  },
  welcomeHeader: {
    textAlign: 'center',
    marginBottom: '3rem',
  },
  welcomeTitle: {
    fontSize: 'clamp(1.8rem, 4vw, 2.5rem)',
    marginBottom: '0.5rem',
    color: '#2d5016',
    fontWeight: '700',
  },
  welcomeSubtitle: {
    fontSize: '1.1rem',
    color: '#666',
  },
  quickLinks: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
    gap: '2rem',
    marginTop: '2rem',
  },
  quickLinkCard: {
    position: 'relative',
    backgroundColor: 'white',
    padding: '2.5rem',
    borderRadius: '16px',
    boxShadow: '0 4px 20px rgba(0,0,0,0.08)',
    textDecoration: 'none',
    color: 'inherit',
    transition: 'all 0.3s ease',
    cursor: 'pointer',
    border: '2px solid transparent',
    overflow: 'hidden',
  },
  quickLinkCard1: {
    borderColor: '#e8f5e9',
  },
  quickLinkCard2: {
    borderColor: '#fff3e0',
  },
  quickLinkCard3: {
    borderColor: '#e3f2fd',
  },
  quickLinkIcon: {
    fontSize: '3rem',
    marginBottom: '1rem',
  },
  quickLinkTitle: {
    fontSize: '1.4rem',
    marginBottom: '0.5rem',
    color: '#2d5016',
    fontWeight: '600',
  },
  quickLinkDesc: {
    color: '#666',
    fontSize: '0.95rem',
    marginBottom: '1rem',
  },
  quickLinkArrow: {
    position: 'absolute',
    bottom: '1.5rem',
    right: '2rem',
    fontSize: '1.5rem',
    color: '#4caf50',
    transition: 'transform 0.3s ease',
  },
  features: {
    marginTop: '5rem',
    textAlign: 'center',
    padding: '4rem 2rem',
    backgroundColor: '#f9fafb',
    borderRadius: '20px',
  },
  featuresTitle: {
    fontSize: 'clamp(2rem, 4vw, 3rem)',
    marginBottom: '1rem',
    color: '#2d5016',
    fontWeight: '800',
  },
  featuresSubtitle: {
    fontSize: '1.2rem',
    color: '#666',
    marginBottom: '3rem',
    maxWidth: '600px',
    margin: '0 auto 3rem',
  },
  featureGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
    gap: '2rem',
    marginTop: '3rem',
  },
  featureCard: {
    backgroundColor: 'white',
    padding: '2.5rem 2rem',
    borderRadius: '16px',
    boxShadow: '0 4px 15px rgba(0,0,0,0.06)',
    transition: 'all 0.3s ease',
    border: '2px solid',
  },
  featureCard1: {
    borderColor: '#e8f5e9',
  },
  featureCard2: {
    borderColor: '#fff3e0',
  },
  featureCard3: {
    borderColor: '#fce4ec',
  },
  featureCard4: {
    borderColor: '#e3f2fd',
  },
  featureIconWrapper: {
    display: 'inline-block',
    marginBottom: '1.5rem',
  },
  featureIcon: {
    fontSize: '3.5rem',
  },
  featureTitle: {
    fontSize: '1.3rem',
    marginBottom: '1rem',
    color: '#2d5016',
    fontWeight: '600',
  },
  featureDesc: {
    color: '#666',
    lineHeight: '1.6',
  },
  stats: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
    gap: '2rem',
    margin: '5rem 0',
    padding: '3rem 2rem',
    background: 'linear-gradient(135deg, #2d5016 0%, #4caf50 100%)',
    borderRadius: '20px',
    color: 'white',
  },
  statItem: {
    textAlign: 'center',
  },
  statNumber: {
    fontSize: 'clamp(2.5rem, 5vw, 4rem)',
    fontWeight: '800',
    marginBottom: '0.5rem',
    textShadow: '2px 2px 4px rgba(0,0,0,0.2)',
  },
  statLabel: {
    fontSize: '1.1rem',
    opacity: 0.9,
    fontWeight: '500',
  },
  cta: {
    textAlign: 'center',
    padding: '5rem 2rem',
    background: 'linear-gradient(135deg, #f5f5f5 0%, #e8f5e9 100%)',
    borderRadius: '20px',
    marginTop: '5rem',
  },
  ctaTitle: {
    fontSize: 'clamp(2rem, 4vw, 3rem)',
    marginBottom: '1rem',
    color: '#2d5016',
    fontWeight: '800',
  },
  ctaSubtitle: {
    fontSize: '1.2rem',
    color: '#666',
    marginBottom: '2rem',
    maxWidth: '600px',
    margin: '0 auto 2rem',
  },
  ctaButton: {
    display: 'inline-block',
    backgroundColor: '#4caf50',
    color: 'white',
    padding: '1.2rem 3rem',
    borderRadius: '50px',
    textDecoration: 'none',
    fontWeight: '700',
    fontSize: '1.2rem',
    marginTop: '1rem',
    boxShadow: '0 6px 25px rgba(76, 175, 80, 0.4)',
    transition: 'all 0.3s ease',
  },
};

export default Home;
