import { Link } from 'react-router-dom';

function NotFound() {
  return (
    <div style={styles.container}>
      <h1 style={styles.title}>404</h1>
      <h2 style={styles.subtitle}>Page Not Found</h2>
      <p style={styles.message}>
        The page you're looking for doesn't exist or has been moved.
      </p>
      <Link to="/" style={styles.button}>
        Go to Home
      </Link>
    </div>
  );
}

const styles = {
  container: {
    textAlign: 'center',
    padding: '4rem 2rem',
  },
  title: {
    fontSize: '6rem',
    color: '#4caf50',
    marginBottom: '1rem',
  },
  subtitle: {
    fontSize: '2rem',
    marginBottom: '1rem',
    color: '#333',
  },
  message: {
    fontSize: '1.2rem',
    color: '#666',
    marginBottom: '2rem',
  },
  button: {
    display: 'inline-block',
    backgroundColor: '#4caf50',
    color: 'white',
    padding: '0.75rem 2rem',
    borderRadius: '8px',
    textDecoration: 'none',
    fontWeight: '600',
  },
};

export default NotFound;