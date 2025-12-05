import { Navigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import Spinner from './Spinner';

function PrivateRoute({ children, roles }) {
  const { isAuthenticated, user, loading } = useAuth();

  // Show spinner while checking authentication
  if (loading) {
    return <Spinner />;
  }

  // Redirect to login if not authenticated
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  // Check if user has required role
  if (roles && !roles.includes(user.role)) {
    return (
      <div style={styles.container}>
        <h2 style={styles.title}>Access Denied</h2>
        <p style={styles.message}>
          You don't have permission to access this page.
        </p>
        <a href="/" style={styles.link}>Go to Home</a>
      </div>
    );
  }

  return children;
}

const styles = {
  container: {
    textAlign: 'center',
    padding: '4rem 2rem',
  },
  title: {
    fontSize: '2rem',
    color: '#d32f2f',
    marginBottom: '1rem',
  },
  message: {
    fontSize: '1.2rem',
    color: '#666',
    marginBottom: '2rem',
  },
  link: {
    color: '#4caf50',
    textDecoration: 'none',
    fontSize: '1.1rem',
    fontWeight: '600',
  },
};

export default PrivateRoute;