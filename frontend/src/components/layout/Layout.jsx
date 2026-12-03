import Navbar from './Navbar';
import Footer from './Footer';
import SkipToMainContent from '../common/SkipToMainContent';

function Layout({ children }) {
  return (
    <div style={styles.app}>
      <SkipToMainContent />
      <Navbar />
      <main
        id="main-content"
        role="main"
        aria-label="Main content"
        style={styles.main}
        tabIndex="-1"
      >
        {children}
      </main>
      <Footer />
    </div>
  );
}

const styles = {
  app: {
    minHeight: '100vh',
    display: 'flex',
    flexDirection: 'column',
  },
  main: {
    flex: 1,
    maxWidth: '1200px',
    width: '100%',
    margin: '0 auto',
    padding: '2rem 1rem',
  },
};

export default Layout;