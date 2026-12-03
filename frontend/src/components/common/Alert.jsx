function Alert({ type = 'info', message, onClose, title }) {
  const configs = {
    success: {
      bg: '#d4edda',
      border: '#4caf50',
      text: '#155724',
      icon: '✓',
      iconBg: '#4caf50',
    },
    error: {
      bg: '#f8d7da',
      border: '#f44336',
      text: '#721c24',
      icon: '✕',
      iconBg: '#f44336',
    },
    warning: {
      bg: '#fff3cd',
      border: '#ff9800',
      text: '#856404',
      icon: '⚠',
      iconBg: '#ff9800',
    },
    info: {
      bg: '#d1ecf1',
      border: '#2196f3',
      text: '#0c5460',
      icon: 'ℹ',
      iconBg: '#2196f3',
    },
  };

  const config = configs[type];

  const alertStyle = {
    ...styles.alert,
    backgroundColor: config.bg,
    borderColor: config.border,
    color: config.text,
  };

  const iconStyle = {
    ...styles.icon,
    backgroundColor: config.iconBg,
  };

  return (
    <div style={alertStyle}>
      <div style={styles.iconWrapper}>
        <div style={iconStyle}>{config.icon}</div>
      </div>
      <div style={styles.content}>
        {title && <div style={styles.title}>{title}</div>}
        <div style={styles.message}>{message}</div>
      </div>
      {onClose && (
        <button onClick={onClose} style={styles.closeButton} aria-label="Close">
          ✕
        </button>
      )}
    </div>
  );
}

const styles = {
  alert: {
    padding: '1.25rem 1.5rem',
    marginBottom: '1.5rem',
    border: '2px solid',
    borderRadius: '12px',
    display: 'flex',
    alignItems: 'flex-start',
    gap: '1rem',
    boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
    animation: 'slideIn 0.3s ease-out',
  },
  iconWrapper: {
    flexShrink: 0,
  },
  icon: {
    width: '2.5rem',
    height: '2.5rem',
    borderRadius: '50%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    color: 'white',
    fontWeight: 'bold',
    fontSize: '1.25rem',
  },
  content: {
    flex: 1,
    paddingTop: '0.25rem',
  },
  title: {
    fontWeight: '700',
    fontSize: '1.1rem',
    marginBottom: '0.25rem',
  },
  message: {
    fontSize: '1rem',
    lineHeight: '1.5',
  },
  closeButton: {
    background: 'none',
    border: 'none',
    fontSize: '1.5rem',
    cursor: 'pointer',
    padding: '0',
    marginLeft: '0.5rem',
    color: 'inherit',
    opacity: 0.6,
    transition: 'opacity 0.2s ease',
    flexShrink: 0,
  },
};

export default Alert;