import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

function About() {
  const { t } = useTranslation();

  return (
    <div style={styles.container}>
        {/* Hero Section */}
        <div style={styles.hero}>
          <h1 style={styles.heroTitle}>{t('about.title')}</h1>
          <p style={styles.heroSubtitle}>{t('about.subtitle')}</p>
        </div>

        {/* Mission Section */}
        <section style={styles.section}>
          <div style={styles.sectionContent}>
            <div style={styles.iconWrapper}>
              <span style={styles.icon}>🎯</span>
            </div>
            <h2 style={styles.sectionTitle}>{t('about.mission.title')}</h2>
            <p style={styles.sectionText}>{t('about.mission.description')}</p>
          </div>
        </section>

        {/* Story Section */}
        <section style={{...styles.section, ...styles.altSection}}>
          <div style={styles.sectionContent}>
            <div style={styles.iconWrapper}>
              <span style={styles.icon}>📖</span>
            </div>
            <h2 style={styles.sectionTitle}>{t('about.story.title')}</h2>
            <p style={styles.sectionText}>{t('about.story.description')}</p>
          </div>
        </section>

        {/* Values Section */}
        <section style={styles.section}>
          <h2 style={styles.centerTitle}>{t('about.values.title')}</h2>
          <div style={styles.valuesGrid}>
            <div style={styles.valueCard}>
              <div style={styles.valueIcon}>✨</div>
              <h3 style={styles.valueTitle}>{t('about.values.quality.title')}</h3>
              <p style={styles.valueText}>{t('about.values.quality.description')}</p>
            </div>
            <div style={styles.valueCard}>
              <div style={styles.valueIcon}>🌱</div>
              <h3 style={styles.valueTitle}>{t('about.values.sustainability.title')}</h3>
              <p style={styles.valueText}>{t('about.values.sustainability.description')}</p>
            </div>
            <div style={styles.valueCard}>
              <div style={styles.valueIcon}>🤝</div>
              <h3 style={styles.valueTitle}>{t('about.values.community.title')}</h3>
              <p style={styles.valueText}>{t('about.values.community.description')}</p>
            </div>
            <div style={styles.valueCard}>
              <div style={styles.valueIcon}>🔍</div>
              <h3 style={styles.valueTitle}>{t('about.values.transparency.title')}</h3>
              <p style={styles.valueText}>{t('about.values.transparency.description')}</p>
            </div>
          </div>
        </section>

        {/* Team Section */}
        <section style={{...styles.section, ...styles.altSection}}>
          <div style={styles.sectionContent}>
            <div style={styles.iconWrapper}>
              <span style={styles.icon}>👥</span>
            </div>
            <h2 style={styles.sectionTitle}>{t('about.team.title')}</h2>
            <p style={styles.sectionText}>{t('about.team.description')}</p>
          </div>
        </section>

        {/* CTA Section */}
        <section style={styles.ctaSection}>
          <h2 style={styles.ctaTitle}>{t('about.join.title')}</h2>
          <p style={styles.ctaText}>{t('about.join.description')}</p>
          <div style={styles.ctaButtons}>
            <Link to="/register" style={styles.primaryButton}>
              {t('about.join.farmerButton')}
            </Link>
            <Link to="/products" style={styles.secondaryButton}>
              {t('about.join.customerButton')}
            </Link>
          </div>
        </section>
      </div>
  );
}

const styles = {
  container: {
    maxWidth: '1200px',
    margin: '0 auto',
    padding: '0 1rem',
  },
  hero: {
    textAlign: 'center',
    padding: '4rem 2rem',
    background: 'linear-gradient(135deg, #2d5016 0%, #4caf50 100%)',
    borderRadius: '20px',
    color: 'white',
    marginBottom: '3rem',
  },
  heroTitle: {
    fontSize: 'clamp(2rem, 5vw, 3.5rem)',
    marginBottom: '1rem',
    fontWeight: '800',
  },
  heroSubtitle: {
    fontSize: 'clamp(1rem, 2.5vw, 1.5rem)',
    opacity: 0.95,
    maxWidth: '700px',
    margin: '0 auto',
  },
  section: {
    padding: '3rem 0',
  },
  altSection: {
    backgroundColor: '#f9fafb',
    borderRadius: '20px',
    padding: '3rem 2rem',
    marginBottom: '3rem',
  },
  sectionContent: {
    maxWidth: '800px',
    margin: '0 auto',
    textAlign: 'center',
  },
  iconWrapper: {
    marginBottom: '1.5rem',
  },
  icon: {
    fontSize: '4rem',
  },
  sectionTitle: {
    fontSize: 'clamp(1.8rem, 4vw, 2.5rem)',
    marginBottom: '1.5rem',
    color: '#2d5016',
    fontWeight: '700',
  },
  sectionText: {
    fontSize: '1.1rem',
    lineHeight: '1.8',
    color: '#555',
  },
  centerTitle: {
    fontSize: 'clamp(1.8rem, 4vw, 2.5rem)',
    marginBottom: '3rem',
    color: '#2d5016',
    fontWeight: '700',
    textAlign: 'center',
  },
  valuesGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
    gap: '2rem',
    marginTop: '2rem',
  },
  valueCard: {
    backgroundColor: 'white',
    padding: '2rem',
    borderRadius: '16px',
    boxShadow: '0 4px 15px rgba(0,0,0,0.08)',
    textAlign: 'center',
    border: '2px solid #e8f5e9',
    transition: 'transform 0.3s ease, box-shadow 0.3s ease',
  },
  valueIcon: {
    fontSize: '3rem',
    marginBottom: '1rem',
  },
  valueTitle: {
    fontSize: '1.3rem',
    marginBottom: '0.75rem',
    color: '#2d5016',
    fontWeight: '600',
  },
  valueText: {
    color: '#666',
    lineHeight: '1.6',
    fontSize: '0.95rem',
  },
  ctaSection: {
    textAlign: 'center',
    padding: '4rem 2rem',
    background: 'linear-gradient(135deg, #f5f5f5 0%, #e8f5e9 100%)',
    borderRadius: '20px',
    margin: '3rem 0',
  },
  ctaTitle: {
    fontSize: 'clamp(1.8rem, 4vw, 2.5rem)',
    marginBottom: '1rem',
    color: '#2d5016',
    fontWeight: '700',
  },
  ctaText: {
    fontSize: '1.1rem',
    color: '#666',
    marginBottom: '2rem',
    maxWidth: '700px',
    margin: '0 auto 2rem',
    lineHeight: '1.6',
  },
  ctaButtons: {
    display: 'flex',
    gap: '1rem',
    justifyContent: 'center',
    flexWrap: 'wrap',
  },
  primaryButton: {
    display: 'inline-block',
    backgroundColor: '#4caf50',
    color: 'white',
    padding: '1rem 2.5rem',
    borderRadius: '50px',
    textDecoration: 'none',
    fontWeight: '700',
    fontSize: '1.1rem',
    boxShadow: '0 6px 25px rgba(76, 175, 80, 0.4)',
    transition: 'all 0.3s ease',
  },
  secondaryButton: {
    display: 'inline-block',
    backgroundColor: 'white',
    color: '#4caf50',
    padding: '1rem 2.5rem',
    borderRadius: '50px',
    textDecoration: 'none',
    fontWeight: '700',
    fontSize: '1.1rem',
    border: '2px solid #4caf50',
    transition: 'all 0.3s ease',
  },
};

export default About;
