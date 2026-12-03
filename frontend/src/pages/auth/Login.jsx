import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../../hooks/useAuth';
import Alert from '../../components/common/Alert';
import Spinner from '../../components/common/Spinner';

function Login() {
  const { t } = useTranslation();
  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const { login } = useAuth();
  const navigate = useNavigate();

  const { email, password } = formData;

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    // Validation
    if (!email || !password) {
      setError(t('validation.required'));
      return;
    }

    setLoading(true);

    const result = await login(email, password);

    setLoading(false);

    if (result.success) {
      navigate('/');
    } else {
      setError(result.message);
    }
  };

  if (loading) {
    return <Spinner />;
  }

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <h2 style={styles.title}>{t('auth.login.title')}</h2>
        <p style={styles.subtitle}>Welcome back to OPG Marketplace</p>

        {error && <Alert type="error" message={error} onClose={() => setError('')} />}

        <form onSubmit={handleSubmit} style={styles.form}>
          <div style={styles.formGroup}>
            <label style={styles.label}>{t('auth.login.email')}</label>
            <input
              type="email"
              name="email"
              value={email}
              onChange={handleChange}
              placeholder={t('auth.login.email')}
              style={styles.input}
              onFocus={(e) => {
                e.target.style.borderColor = '#4caf50';
                e.target.style.backgroundColor = 'white';
                e.target.style.boxShadow = '0 0 0 3px rgba(76, 175, 80, 0.1)';
              }}
              onBlur={(e) => {
                e.target.style.borderColor = '#e0e0e0';
                e.target.style.backgroundColor = '#fafafa';
                e.target.style.boxShadow = 'none';
              }}
              required
            />
          </div>

          <div style={styles.formGroup}>
            <label style={styles.label}>{t('auth.login.password')}</label>
            <input
              type="password"
              name="password"
              value={password}
              onChange={handleChange}
              placeholder={t('auth.login.password')}
              style={styles.input}
              onFocus={(e) => {
                e.target.style.borderColor = '#4caf50';
                e.target.style.backgroundColor = 'white';
                e.target.style.boxShadow = '0 0 0 3px rgba(76, 175, 80, 0.1)';
              }}
              onBlur={(e) => {
                e.target.style.borderColor = '#e0e0e0';
                e.target.style.backgroundColor = '#fafafa';
                e.target.style.boxShadow = 'none';
              }}
              required
            />
          </div>

          <button type="submit" style={styles.button} disabled={loading}>
            {loading ? `${t('common.loading')}...` : t('auth.login.submit')}
          </button>
        </form>

        <p style={styles.footer}>
          {t('auth.login.noAccount')} <Link to="/register" style={styles.link}>{t('auth.login.register')}</Link>
        </p>
      </div>
    </div>
  );
}

const styles = {
  container: {
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    minHeight: '60vh',
    padding: '2rem 1rem',
  },
  card: {
    backgroundColor: 'white',
    padding: '3rem 2.5rem',
    borderRadius: '20px',
    boxShadow: '0 8px 32px rgba(0,0,0,0.1)',
    width: '100%',
    maxWidth: '480px',
    border: '1px solid #f0f0f0',
  },
  title: {
    fontSize: 'clamp(1.75rem, 4vw, 2.5rem)',
    marginBottom: '0.75rem',
    color: '#2d5016',
    textAlign: 'center',
    fontWeight: '800',
  },
  subtitle: {
    color: '#666',
    textAlign: 'center',
    marginBottom: '2.5rem',
    fontSize: '1.05rem',
  },
  form: {
    display: 'flex',
    flexDirection: 'column',
  },
  formGroup: {
    marginBottom: '1.75rem',
  },
  label: {
    display: 'block',
    marginBottom: '0.75rem',
    color: '#2d5016',
    fontWeight: '600',
    fontSize: '0.95rem',
    letterSpacing: '0.3px',
  },
  input: {
    width: '100%',
    padding: '1rem 1.25rem',
    border: '2px solid #e0e0e0',
    borderRadius: '12px',
    fontSize: '1rem',
    boxSizing: 'border-box',
    transition: 'all 0.2s ease',
    backgroundColor: '#fafafa',
  },
  button: {
    backgroundColor: '#4caf50',
    color: 'white',
    border: 'none',
    padding: '1.1rem 2rem',
    borderRadius: '12px',
    fontSize: '1.1rem',
    fontWeight: '700',
    cursor: 'pointer',
    marginTop: '1.5rem',
    transition: 'all 0.3s ease',
    boxShadow: '0 4px 16px rgba(76, 175, 80, 0.3)',
    letterSpacing: '0.5px',
    textTransform: 'uppercase',
  },
  footer: {
    textAlign: 'center',
    marginTop: '2rem',
    color: '#666',
    fontSize: '1rem',
  },
  link: {
    color: '#4caf50',
    textDecoration: 'none',
    fontWeight: '600',
    transition: 'color 0.2s ease',
  },
};

export default Login;