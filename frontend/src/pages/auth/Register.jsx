import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../../hooks/useAuth';
import Alert from '../../components/common/Alert';
import Spinner from '../../components/common/Spinner';

function Register() {
  const { t } = useTranslation();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    role: 'customer',
    phone: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const { register } = useAuth();
  const navigate = useNavigate();

  const { name, email, password, confirmPassword, role, phone } = formData;

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleFocus = (e) => {
    e.target.style.borderColor = '#4caf50';
    e.target.style.backgroundColor = 'white';
    e.target.style.boxShadow = '0 0 0 3px rgba(76, 175, 80, 0.1)';
  };

  const handleBlur = (e) => {
    e.target.style.borderColor = '#e0e0e0';
    e.target.style.backgroundColor = '#fafafa';
    e.target.style.boxShadow = 'none';
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    // Validation
    if (!name || !email || !password) {
      setError(t('validation.required'));
      return;
    }

    if (password.length < 6) {
      setError(t('validation.minLength', { min: 6 }));
      return;
    }

    if (password !== confirmPassword) {
      setError(t('validation.passwordMatch'));
      return;
    }

    setLoading(true);

    const result = await register({ name, email, password, role, phone });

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
        <h2 style={styles.title}>{t('auth.register.title')}</h2>
        <p style={styles.subtitle}>Join the OPG Marketplace community</p>

        {error && <Alert type="error" message={error} onClose={() => setError('')} />}

        <form onSubmit={handleSubmit} style={styles.form}>
          <div style={styles.formGroup}>
            <label style={styles.label}>{t('auth.register.name')} *</label>
            <input
              type="text"
              name="name"
              value={name}
              onChange={handleChange}
              placeholder={t('auth.register.name')}
              style={styles.input}
              onFocus={handleFocus}
              onBlur={handleBlur}
              required
            />
          </div>

          <div style={styles.formGroup}>
            <label style={styles.label}>{t('auth.register.email')} *</label>
            <input
              type="email"
              name="email"
              value={email}
              onChange={handleChange}
              placeholder={t('auth.register.email')}
              style={styles.input}
              onFocus={handleFocus}
              onBlur={handleBlur}
              required
            />
          </div>

          <div style={styles.formGroup}>
            <label style={styles.label}>Phone</label>
            <input
              type="tel"
              name="phone"
              value={phone}
              onChange={handleChange}
              placeholder="+385 91 234 5678"
              style={styles.input}
              onFocus={handleFocus}
              onBlur={handleBlur}
            />
          </div>

          <div style={styles.formGroup}>
            <label style={styles.label}>{t('auth.register.role')} *</label>
            <select
              name="role"
              value={role}
              onChange={handleChange}
              style={styles.input}
              onFocus={handleFocus}
              onBlur={handleBlur}
              required
            >
              <option value="customer">{t('auth.register.customer')}</option>
              <option value="farmer">{t('auth.register.farmer')}</option>
            </select>
          </div>

          <div style={styles.formGroup}>
            <label style={styles.label}>{t('auth.register.password')} *</label>
            <input
              type="password"
              name="password"
              value={password}
              onChange={handleChange}
              placeholder={t('validation.minLength', { min: 6 })}
              style={styles.input}
              onFocus={handleFocus}
              onBlur={handleBlur}
              required
            />
          </div>

          <div style={styles.formGroup}>
            <label style={styles.label}>{t('auth.register.confirmPassword')} *</label>
            <input
              type="password"
              name="confirmPassword"
              value={confirmPassword}
              onChange={handleChange}
              placeholder={t('auth.register.confirmPassword')}
              style={styles.input}
              onFocus={handleFocus}
              onBlur={handleBlur}
              required
            />
          </div>

          <button type="submit" style={styles.button} disabled={loading}>
            {loading ? `${t('common.loading')}...` : t('auth.register.submit')}
          </button>
        </form>

        <p style={styles.footer}>
          {t('auth.register.hasAccount')} <Link to="/login" style={styles.link}>{t('auth.register.login')}</Link>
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
    maxWidth: '560px',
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

export default Register;