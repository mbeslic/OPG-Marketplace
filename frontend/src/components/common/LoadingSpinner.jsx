// Reusable loading spinner component for lazy loading and async operations

function LoadingSpinner({ size = 'medium', message = 'Loading...', fullScreen = false }) {
  const sizeMap = {
    small: { spinner: 30, border: 3, font: '0.9rem' },
    medium: { spinner: 50, border: 4, font: '1.1rem' },
    large: { spinner: 70, border: 5, font: '1.3rem' },
  };

  const dimensions = sizeMap[size] || sizeMap.medium;

  const containerStyle = fullScreen
    ? styles.fullScreenContainer
    : styles.container;

  return (
    <div style={containerStyle}>
      <div
        style={{
          ...styles.spinner,
          width: dimensions.spinner,
          height: dimensions.spinner,
          borderWidth: dimensions.border,
        }}
      />
      {message && (
        <p style={{ ...styles.message, fontSize: dimensions.font }}>
          {message}
        </p>
      )}
    </div>
  );
}

const styles = {
  container: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '3rem',
    minHeight: '200px',
  },
  fullScreenContainer: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: '60vh',
  },
  spinner: {
    border: '4px solid #f3f3f3',
    borderTop: '4px solid #4caf50',
    borderRadius: '50%',
    animation: 'spin 1s linear infinite',
  },
  message: {
    marginTop: '1.5rem',
    color: '#4caf50',
    fontWeight: '600',
  },
};

// Add keyframe animation for spinner
if (typeof document !== 'undefined') {
  const styleSheet = document.styleSheets[0];
  const keyframes = `
    @keyframes spin {
      0% { transform: rotate(0deg); }
      100% { transform: rotate(360deg); }
    }
  `;

  try {
    styleSheet.insertRule(keyframes, styleSheet.cssRules.length);
  } catch (e) {
    // Keyframe might already exist
  }
}

export default LoadingSpinner;
