// Empty state component for better UX when no data is available

function EmptyState({
  icon = '📦',
  title = 'No items found',
  message = 'There are no items to display at the moment.',
  actionLabel,
  onAction
}) {
  return (
    <div style={styles.container}>
      <div style={styles.iconWrapper}>
        <span style={styles.icon}>{icon}</span>
      </div>
      <h3 style={styles.title}>{title}</h3>
      <p style={styles.message}>{message}</p>
      {actionLabel && onAction && (
        <button onClick={onAction} style={styles.button}>
          {actionLabel}
        </button>
      )}
    </div>
  );
}

const styles = {
  container: {
    textAlign: 'center',
    padding: '5rem 2rem',
    backgroundColor: 'white',
    borderRadius: '20px',
    boxShadow: '0 4px 12px rgba(0,0,0,0.06)',
    margin: '2rem 0',
  },
  iconWrapper: {
    marginBottom: '2rem',
  },
  icon: {
    fontSize: '6rem',
    opacity: 0.4,
    filter: 'grayscale(20%)',
  },
  title: {
    fontSize: 'clamp(1.5rem, 3vw, 2rem)',
    color: '#2d5016',
    marginBottom: '1rem',
    fontWeight: '700',
  },
  message: {
    fontSize: '1.1rem',
    color: '#666',
    lineHeight: '1.6',
    maxWidth: '500px',
    margin: '0 auto 2rem',
  },
  button: {
    backgroundColor: '#4caf50',
    color: 'white',
    border: 'none',
    padding: '1rem 2rem',
    borderRadius: '12px',
    fontSize: '1.05rem',
    fontWeight: '600',
    cursor: 'pointer',
    transition: 'all 0.3s ease',
    boxShadow: '0 4px 12px rgba(76, 175, 80, 0.3)',
  },
};

export default EmptyState;
