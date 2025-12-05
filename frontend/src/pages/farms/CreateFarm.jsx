import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../utils/api';
import Alert from '../../components/common/Alert';
import Spinner from '../../components/common/Spinner';

function CreateFarm() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    address: '',
    city: '',
    county: '',
    postalCode: '',
    phone: '',
    email: '',
    website: '',
  });

  const {
    name,
    description,
    address,
    city,
    county,
    postalCode,
    phone,
    email,
    website,
  } = formData;

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    // Validation
    if (!name || !description || !address || !city || !phone) {
      setError('Please fill in all required fields');
      return;
    }

    setLoading(true);

    try {
      const farmData = {
        name,
        description,
        location: {
          address,
          city,
          county,
          postalCode,
          country: 'Croatia',
        },
        contact: {
          phone,
          email,
          website,
        },
      };

      await api.post('/api/farms', farmData);
      navigate('/my-farm');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create farm');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <Spinner />;
  }

  return (
    <div style={styles.container}>
      <h1 style={styles.title}>Create Your Farm</h1>
      <p style={styles.subtitle}>
        Set up your farm profile to start selling products
      </p>

      {error && <Alert type="error" message={error} onClose={() => setError('')} />}

      <form onSubmit={handleSubmit} style={styles.form}>
        {/* Basic Info */}
        <div style={styles.section}>
          <h2 style={styles.sectionTitle}>Basic Information</h2>

          <div style={styles.formGroup}>
            <label style={styles.label}>Farm Name *</label>
            <input
              type="text"
              name="name"
              value={name}
              onChange={handleChange}
              placeholder="e.g., Organic Farm Horvat"
              style={styles.input}
              required
            />
          </div>

          <div style={styles.formGroup}>
            <label style={styles.label}>Description *</label>
            <textarea
              name="description"
              value={description}
              onChange={handleChange}
              placeholder="Tell customers about your farm, what you produce, and your farming methods..."
              style={{ ...styles.input, ...styles.textarea }}
              rows="5"
              required
            />
            <small style={styles.hint}>
              {description.length}/2000 characters
            </small>
          </div>
        </div>

        {/* Location */}
        <div style={styles.section}>
          <h2 style={styles.sectionTitle}>Location</h2>

          <div style={styles.formGroup}>
            <label style={styles.label}>Address *</label>
            <input
              type="text"
              name="address"
              value={address}
              onChange={handleChange}
              placeholder="e.g., Vinogradska 123"
              style={styles.input}
              required
            />
          </div>

          <div style={styles.formRow}>
            <div style={styles.formGroup}>
              <label style={styles.label}>City *</label>
              <input
                type="text"
                name="city"
                value={city}
                onChange={handleChange}
                placeholder="e.g., Zagreb"
                style={styles.input}
                required
              />
            </div>

            <div style={styles.formGroup}>
              <label style={styles.label}>County</label>
              <input
                type="text"
                name="county"
                value={county}
                onChange={handleChange}
                placeholder="e.g., Grad Zagreb"
                style={styles.input}
              />
            </div>
          </div>

          <div style={styles.formGroup}>
            <label style={styles.label}>Postal Code</label>
            <input
              type="text"
              name="postalCode"
              value={postalCode}
              onChange={handleChange}
              placeholder="e.g., 10000"
              style={styles.input}
            />
          </div>
        </div>

        {/* Contact */}
        <div style={styles.section}>
          <h2 style={styles.sectionTitle}>Contact Information</h2>

          <div style={styles.formGroup}>
            <label style={styles.label}>Phone *</label>
            <input
              type="tel"
              name="phone"
              value={phone}
              onChange={handleChange}
              placeholder="+385 91 234 5678"
              style={styles.input}
              required
            />
          </div>

          <div style={styles.formGroup}>
            <label style={styles.label}>Email</label>
            <input
              type="email"
              name="email"
              value={email}
              onChange={handleChange}
              placeholder="farm@example.com"
              style={styles.input}
            />
          </div>

          <div style={styles.formGroup}>
            <label style={styles.label}>Website</label>
            <input
              type="url"
              name="website"
              value={website}
              onChange={handleChange}
              placeholder="https://www.yourfarm.com"
              style={styles.input}
            />
          </div>
        </div>

        <div style={styles.actions}>
          <button type="submit" style={styles.submitButton} disabled={loading}>
            {loading ? 'Creating...' : 'Create Farm'}
          </button>
          <button
            type="button"
            onClick={() => navigate('/my-farm')}
            style={styles.cancelButton}
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}

const styles = {
  container: {
    maxWidth: '800px',
    margin: '0 auto',
  },
  title: {
    fontSize: '2.5rem',
    color: '#2d5016',
    marginBottom: '0.5rem',
  },
  subtitle: {
    fontSize: '1.1rem',
    color: '#666',
    marginBottom: '2rem',
  },
  form: {
    backgroundColor: 'white',
    padding: '2rem',
    borderRadius: '12px',
    boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
  },
  section: {
    marginBottom: '2rem',
    paddingBottom: '2rem',
    borderBottom: '2px solid #eee',
  },
  sectionTitle: {
    fontSize: '1.5rem',
    color: '#2d5016',
    marginBottom: '1.5rem',
  },
  formGroup: {
    marginBottom: '1.5rem',
  },
  formRow: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '1rem',
  },
  label: {
    display: 'block',
    marginBottom: '0.5rem',
    color: '#333',
    fontWeight: '600',
  },
  input: {
    width: '100%',
    padding: '0.75rem',
    border: '2px solid #ddd',
    borderRadius: '8px',
    fontSize: '1rem',
    boxSizing: 'border-box',
  },
  textarea: {
    resize: 'vertical',
    minHeight: '120px',
  },
  hint: {
    color: '#999',
    fontSize: '0.85rem',
    marginTop: '0.25rem',
    display: 'block',
  },
  actions: {
    display: 'flex',
    gap: '1rem',
    justifyContent: 'flex-end',
  },
  submitButton: {
    backgroundColor: '#4caf50',
    color: 'white',
    border: 'none',
    padding: '1rem 2rem',
    borderRadius: '8px',
    fontSize: '1.1rem',
    fontWeight: '600',
    cursor: 'pointer',
  },
  cancelButton: {
    backgroundColor: '#f5f5f5',
    color: '#666',
    border: 'none',
    padding: '1rem 2rem',
    borderRadius: '8px',
    fontSize: '1.1rem',
    fontWeight: '600',
    cursor: 'pointer',
  },
};

export default CreateFarm;