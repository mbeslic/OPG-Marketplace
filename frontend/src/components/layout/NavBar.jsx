import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../../hooks/useAuth';
import { useCart } from '../../hooks/useCart';
import GlobalSearch from '../common/GlobalSearch';
import NotificationBell from '../common/NotificationBell';
import LanguageSwitcher from '../common/LanguageSwitcher';

function Navbar() {
  const { t } = useTranslation();
  const location = useLocation();
  const { user, isAuthenticated, logout } = useAuth();
  const { cartCount } = useCart();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const isActive = (path) => location.pathname === path || location.pathname.startsWith(path + '/');

  return (
    <nav style={styles.nav} role="navigation" aria-label="Main navigation">
      <div style={styles.container}>
        <Link to="/" style={styles.logo} aria-label="OPG Tržnica - Početna">
          🌾 OPG Tržnica
        </Link>

        {/* Mobile Menu Toggle */}
        <button
          style={styles.mobileMenuButton}
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={mobileMenuOpen}
          aria-controls="nav-menu"
        >
          {mobileMenuOpen ? '✕' : '☰'}
        </button>

        {/* Global Search */}
        <div style={styles.searchWrapper}>
          <GlobalSearch />
        </div>

        <div
          id="nav-menu"
          role="menubar"
          style={{
            ...styles.links,
            ...(mobileMenuOpen ? styles.linksOpen : {}),
          }}
        >
          <Link
            to="/farms"
            style={{
              ...styles.link,
              ...(isActive('/farms') ? styles.activeLink : {})
            }}
            role="menuitem"
            aria-label="Browse farms"
          >
            {t('nav.farms')}
          </Link>
          <Link
            to="/products"
            style={{
              ...styles.link,
              ...(isActive('/products') ? styles.activeLink : {})
            }}
            role="menuitem"
            aria-label="Browse products"
          >
            {t('nav.products')}
          </Link>

          {/* Language Switcher */}
          <LanguageSwitcher />

          {isAuthenticated ? (
            <>
              {/* Notification Bell - All authenticated users */}
              <NotificationBell />

              {/* Show cart and orders for customers */}
              {user.role === 'customer' && (
                <>
                  <Link
                    to="/cart"
                    style={{
                      ...styles.cartLink,
                      ...(isActive('/cart') ? styles.activeLink : {})
                    }}
                    role="menuitem"
                    aria-label={`Shopping cart${cartCount > 0 ? ` with ${cartCount} items` : ', empty'}`}
                  >
                    🛒 {t('nav.cart')}
                    {cartCount > 0 && (
                      <span style={styles.cartBadge} aria-label={`${cartCount} items in cart`}>
                        {cartCount}
                      </span>
                    )}
                  </Link>
                  <Link
                    to="/orders"
                    style={{
                      ...styles.link,
                      ...(isActive('/orders') ? styles.activeLink : {})
                    }}
                    role="menuitem"
                    aria-label="My orders"
                  >
                    {t('nav.myOrders')}
                  </Link>
                </>
              )}

              <span style={styles.username}>{t('nav.welcome', { name: user.name })}</span>

              {user.role === 'farmer' && (
                <>
                  <Link
                    to="/my-farm"
                    style={{
                      ...styles.link,
                      ...(isActive('/my-farm') ? styles.activeLink : {})
                    }}
                  >
                    {t('nav.myFarm')}
                  </Link>
                  <Link
                    to="/farm-orders"
                    style={{
                      ...styles.link,
                      ...(isActive('/farm-orders') ? styles.activeLink : {})
                    }}
                  >
                    {t('nav.myOrders')}
                  </Link>
                </>
              )}
              {user.role === 'admin' && (
                <Link
                  to="/admin"
                  style={{
                    ...styles.link,
                    ...(isActive('/admin') ? styles.activeLink : {})
                  }}
                >
                  Admin
                </Link>
              )}
              <button onClick={logout} style={styles.button} aria-label="Logout from account">
                {t('nav.logout')}
              </button>
            </>
          ) : (
            <>
              <Link to="/login" style={styles.link} role="menuitem" aria-label="Login to account">
                {t('nav.login')}
              </Link>
              <Link to="/register" style={styles.button} role="menuitem" aria-label="Register new account">
                {t('nav.register')}
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}

const styles = {
  nav: {
    backgroundColor: '#4caf50',
    padding: '1rem 0',
    boxShadow: '0 4px 8px rgba(0,0,0,0.15)',
    position: 'sticky',
    top: 0,
    zIndex: 1000,
  },
  container: {
    maxWidth: '1400px',
    margin: '0 auto',
    padding: '0 1rem',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: '1rem',
    flexWrap: 'wrap',
    position: 'relative',
  },
  logo: {
    color: 'white',
    fontSize: 'clamp(1.2rem, 3vw, 1.5rem)',
    fontWeight: 'bold',
    textDecoration: 'none',
    whiteSpace: 'nowrap',
  },
  mobileMenuButton: {
    display: 'none',
    backgroundColor: 'transparent',
    border: '2px solid white',
    color: 'white',
    fontSize: '1.5rem',
    padding: '0.5rem 0.75rem',
    cursor: 'pointer',
    borderRadius: '8px',
    lineHeight: 1,
  },
  searchWrapper: {
    flex: '1 1 auto',
    minWidth: '200px',
    maxWidth: '500px',
  },
  links: {
    display: 'flex',
    gap: '1.5rem',
    alignItems: 'center',
    flexWrap: 'wrap',
  },
  linksOpen: {
    display: 'flex',
  },
  link: {
    color: 'white',
    textDecoration: 'none',
    fontSize: '1rem',
    whiteSpace: 'nowrap',
    transition: 'all 0.2s ease',
    padding: '0.5rem 0.75rem',
    borderRadius: '8px',
  },
  activeLink: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    fontWeight: '600',
    boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)',
  },
  cartLink: {
    color: 'white',
    textDecoration: 'none',
    fontSize: '1.1rem',
    position: 'relative',
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
    whiteSpace: 'nowrap',
    padding: '0.6rem 1rem',
    borderRadius: '8px',
    transition: 'all 0.2s ease',
    fontWeight: '500',
  },
  cartBadge: {
    backgroundColor: '#f44336',
    color: 'white',
    borderRadius: '50%',
    padding: '0.2rem 0.55rem',
    fontSize: '0.8rem',
    fontWeight: '700',
    minWidth: '22px',
    textAlign: 'center',
  },
  username: {
    color: '#c8e6c9',
    fontSize: '0.9rem',
    whiteSpace: 'nowrap',
    maxWidth: '150px',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
  },
  button: {
    backgroundColor: '#81c784',
    color: 'white',
    border: 'none',
    padding: '0.6rem 1.2rem',
    borderRadius: '8px',
    cursor: 'pointer',
    textDecoration: 'none',
    fontSize: '1rem',
    fontWeight: '600',
    whiteSpace: 'nowrap',
    transition: 'all 0.2s ease',
  },
};

export default Navbar;