import { useTranslation } from 'react-i18next';

function LanguageSwitcher() {
  const { i18n } = useTranslation();

  const changeLanguage = (lng) => {
    i18n.changeLanguage(lng);
  };

  return (
    <div style={styles.container}>
      <button
        onClick={() => changeLanguage('hr')}
        style={{
          ...styles.button,
          ...(i18n.language === 'hr' ? styles.activeButton : {}),
        }}
        title="Hrvatski"
      >
        HR
      </button>
      <button
        onClick={() => changeLanguage('en')}
        style={{
          ...styles.button,
          ...(i18n.language === 'en' ? styles.activeButton : {}),
        }}
        title="English"
      >
        EN
      </button>
    </div>
  );
}

const styles = {
  container: {
    display: 'flex',
    gap: '0.5rem',
    alignItems: 'center',
  },
  button: {
    padding: '0.5rem 0.75rem',
    backgroundColor: 'transparent',
    color: 'white',
    border: '1px solid rgba(255, 255, 255, 0.3)',
    borderRadius: '4px',
    cursor: 'pointer',
    fontSize: '0.9rem',
    fontWeight: '600',
    transition: 'all 0.2s',
  },
  activeButton: {
    backgroundColor: 'white',
    color: '#2d5016',
    borderColor: 'white',
  },
};

export default LanguageSwitcher;
