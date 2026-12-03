import { useNavigate } from 'react-router-dom';

// Reusable back button component
function BackButton({ to, label = '← Back' }) {
  const navigate = useNavigate();

  const handleClick = () => {
    if (to) {
      navigate(to);
    } else {
      navigate(-1);
    }
  };

  return (
    <button onClick={handleClick} style={styles.button}>
      {label}
    </button>
  );
}

const styles = {
  button: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '0.5rem',
    color: '#4caf50',
    textDecoration: 'none',
    marginBottom: '1.5rem',
    fontSize: '1rem',
    fontWeight: '600',
    transition: 'all 0.2s ease',
    padding: '0.75rem 1.25rem',
    borderRadius: '10px',
    backgroundColor: '#f8f9fa',
    border: '2px solid #e8f5e9',
    cursor: 'pointer',
  },
};

export default BackButton;
