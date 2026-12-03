import { useTranslation } from 'react-i18next';

function Footer() {
  const { t } = useTranslation();

  return (
    <footer style={styles.footer}>
      <div style={styles.container}>
        <p>{t('footer.copyright')}</p>
        <div style={styles.links}>
          <a href="/about" style={styles.link}>{t('footer.about')}</a>
          <a href="/contact" style={styles.link}>{t('footer.contact')}</a>
          <a href="/terms" style={styles.link}>{t('footer.terms')}</a>
          <a href="/privacy" style={styles.link}>{t('footer.privacy')}</a>
        </div>
      </div>
    </footer>
  );
}

const styles = {
  footer: {
    backgroundColor: '#388e3c',
    color: 'white',
    padding: '2rem 0',
    marginTop: '4rem',
  },
  container: {
    maxWidth: '1200px',
    margin: '0 auto',
    padding: '0 1rem',
    textAlign: 'center',
  },
  links: {
    display: 'flex',
    justifyContent: 'center',
    gap: '2rem',
    marginTop: '1rem',
  },
  link: {
    color: '#a5d6a7',
    textDecoration: 'none',
    transition: 'color 0.2s ease',
  },
};

export default Footer;