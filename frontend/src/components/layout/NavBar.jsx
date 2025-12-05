import { Link } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';

function Navbar() {
  const { user, isAuthenticated, logout } = useAuth();

  return (
    <nav style={styles.nav}>
      <div style={styles.container}>
        <Link to="/" style={styles.logo}>
          🌾 OPG Marketplace
        </Link>

        <div style={styles.links}>
          <Link to="/farms" style={styles.link}>
            Farms
          </Link>
          <Link to="/products" style={styles.link}>
            Products
          </Link>

          {isAuthenticated ? (
            <>
              <span style={styles.username}>Hello, {user.name}</span>
              {user.role === 'farmer' && (
                <Link to="/my-farm" style={styles.link}>
                  My Farm
                </Link>
              )}
              {user.role === 'admin' && (
                <Link to="/admin" style={styles.link}>
                  Admin
                </Link>
              )}
              <button onClick={logout} style={styles.button}>
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" style={styles.link}>
                Login
              </Link>
              <Link to="/register" style={styles.button}>
                Register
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
    backgroundColor: '#2d5016',
    padding: '1rem 0',
    boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
  },
  container: {
    maxWidth: '1200px',
    margin: '0 auto',
    padding: '0 1rem',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  logo: {
    color: 'white',
    fontSize: '1.5rem',
    fontWeight: 'bold',
    textDecoration: 'none',
  },
  links: {
    display: 'flex',
    gap: '1.5rem',
    alignItems: 'center',
  },
  link: {
    color: 'white',
    textDecoration: 'none',
    fontSize: '1rem',
  },
  username: {
    color: '#c8e6c9',
    fontSize: '0.9rem',
  },
  button: {
    backgroundColor: '#4caf50',
    color: 'white',
    border: 'none',
    padding: '0.5rem 1rem',
    borderRadius: '4px',
    cursor: 'pointer',
    textDecoration: 'none',
    fontSize: '1rem',
  },
};

export default Navbar;