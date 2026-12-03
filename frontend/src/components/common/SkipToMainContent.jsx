/**
 * Skip to Main Content Component
 *
 * Accessibility feature that allows keyboard users to skip navigation
 * and jump directly to the main content
 */

const SkipToMainContent = () => {
  const handleClick = (e) => {
    e.preventDefault();
    const main = document.querySelector('main') || document.querySelector('[role="main"]');
    if (main) {
      main.focus();
      main.scrollIntoView();
    }
  };

  return (
    <a
      href="#main-content"
      onClick={handleClick}
      style={{
        position: 'absolute',
        left: '-9999px',
        zIndex: 999,
        padding: '1rem',
        backgroundColor: '#4caf50',
        color: 'white',
        textDecoration: 'none',
        borderRadius: '4px',
      }}
      onFocus={(e) => {
        e.target.style.left = '10px';
        e.target.style.top = '10px';
      }}
      onBlur={(e) => {
        e.target.style.left = '-9999px';
      }}
    >
      Skip to main content
    </a>
  );
};

export default SkipToMainContent;
