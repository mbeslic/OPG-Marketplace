function Alert({ type = 'info', message, onClose }) {
  const colors = {
    success: { bg: '#d4edda', border: '#c3e6cb', text: '#155724' },
    error: { bg: '#f8d7da', border: '#f5c6cb', text: '#721c24' },
    warning: { bg: '#fff3cd', border: '#ffeaa7', text: '#856404' },
    info: { bg: '#d1ecf1', border: '#bee5eb', text: '#0c5460' },
  };

  const style = {
    ...styles.alert,
    backgroundColor: colors[type].bg,
    borderColor: colors[type].border,
    color: colors[type].text,
  };

  return (
    <div style={style}>
      <span>{message}</span>
      {onClose && (
        <button onClick={onClose} style={styles.closeButton}>
          ×
        </button>
      )}
    </div>
  );
}

const styles = {
  alert: {
    padding: '0.75rem 1rem',
    marginBottom: '1rem',
    border: '1px solid transparent',
    borderRadius: '4px',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  closeButton: {
    background: 'none',
    border: 'none',
    fontSize: '1.5rem',
    cursor: 'pointer',
    padding: '0',
    marginLeft: '1rem',
  },
};

export default Alert;