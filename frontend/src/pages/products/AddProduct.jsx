import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../utils/api';
import Alert from '../../components/common/Alert';
import Spinner from '../../components/common/Spinner';
import ImageUpload from '../../components/common/ImageUpload';

function AddProduct() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const [farm, setFarm] = useState(null);
  const [createdProductId, setCreatedProductId] = useState(null);

  const [formData, setFormData] = useState({
    name: '',
    description: '',
    price: '',
    category: 'vegetables',
    unit: 'kg',
    stock: '',
    isAvailable: true,
    availableMonths: [],
  });

  const {
    name,
    description,
    price,
    category,
    unit,
    stock,
    isAvailable,
    availableMonths,
  } = formData;

  const categories = [
    'vegetables',
    'fruits',
    'dairy',
    'meat',
    'eggs',
    'honey',
    'preserves',
    'bakery',
    'beverages',
    'herbs',
    'other',
  ];

  const units = ['kg', 'g', 'l', 'ml', 'piece', 'package'];

  const months = [
    { value: 1, label: 'January' },
    { value: 2, label: 'February' },
    { value: 3, label: 'March' },
    { value: 4, label: 'April' },
    { value: 5, label: 'May' },
    { value: 6, label: 'June' },
    { value: 7, label: 'July' },
    { value: 8, label: 'August' },
    { value: 9, label: 'September' },
    { value: 10, label: 'October' },
    { value: 11, label: 'November' },
    { value: 12, label: 'December' },
  ];

  useEffect(() => {
    fetchFarm();
  }, []);

  const fetchFarm = async () => {
    try {
      setLoading(true);
      const res = await api.get('/api/farms/my/farms');
      
      if (!res.data.farms || res.data.farms.length === 0) {
        setError('You need to create a farm before adding products');
        setTimeout(() => navigate('/farms/create'), 2000);
        return;
      }

      setFarm(res.data.farms[0]);
    } catch (err) {
      setError('Failed to load your farm');
      console.error('Error fetching farm:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData({
      ...formData,
      [name]: type === 'checkbox' ? checked : value,
    });
  };

  const handleMonthToggle = (monthValue) => {
    if (availableMonths.includes(monthValue)) {
      setFormData({
        ...formData,
        availableMonths: availableMonths.filter((m) => m !== monthValue),
      });
    } else {
      setFormData({
        ...formData,
        availableMonths: [...availableMonths, monthValue],
      });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    // Validation
    if (!name || !description || !price || !stock) {
      setError('Please fill in all required fields');
      return;
    }

    if (parseFloat(price) <= 0) {
      setError('Price must be greater than 0');
      return;
    }

    if (parseInt(stock) < 0) {
      setError('Stock cannot be negative');
      return;
    }

    setSaving(true);

    try {
      const productData = {
        name,
        description,
        price: parseFloat(price),
        category,
        unit,
        stock: parseInt(stock),
        farm: farm._id,
        seasonal: {
          isAvailable,
          availableMonths,
        },
      };

      const res = await api.post('/api/products', productData);

      if (res.data.success && res.data.product) {
        setCreatedProductId(res.data.product._id);
        // Don't navigate yet - let user upload images first
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create product');
    } finally {
      setSaving(false);
    }
  };

  const handleImageUpload = async (files) => {
    if (!createdProductId) {
      setError('Please create the product first before uploading images');
      return;
    }

    setUploading(true);
    setError('');

    try {
      const formData = new FormData();
      files.forEach((file) => {
        formData.append('productImages', file);
      });

      await api.post(`/api/upload/product/${createdProductId}`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      // Images uploaded successfully
      alert('Images uploaded successfully!');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to upload images');
    } finally {
      setUploading(false);
    }
  };

  const handleFinish = () => {
    navigate('/my-products');
  };

  if (loading) {
    return <Spinner />;
  }

  if (!farm) {
    return (
      <div style={styles.container}>
        <Alert type="error" message={error} />
      </div>
    );
  }

  return (
    <div style={styles.container}>
      <h1 style={styles.title}>Add New Product</h1>
      <p style={styles.subtitle}>
        Add a product to <strong>{farm.name}</strong>
      </p>

      {error && <Alert type="error" message={error} onClose={() => setError('')} />}

      <form onSubmit={handleSubmit} style={styles.form}>
        {/* Basic Info */}
        <div style={styles.section}>
          <h2 style={styles.sectionTitle}>Basic Information</h2>

          <div style={styles.formGroup}>
            <label style={styles.label}>Product Name *</label>
            <input
              type="text"
              name="name"
              value={name}
              onChange={handleChange}
              placeholder="e.g., Organic Tomatoes"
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
              placeholder="Describe your product, how it's grown, quality, etc..."
              style={{ ...styles.input, ...styles.textarea }}
              rows="4"
              required
            />
            <small style={styles.hint}>
              {description.length}/1000 characters
            </small>
          </div>

          <div style={styles.formRow}>
            <div style={styles.formGroup}>
              <label style={styles.label}>Category *</label>
              <select
                name="category"
                value={category}
                onChange={handleChange}
                style={styles.input}
                required
              >
                {categories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat.charAt(0).toUpperCase() + cat.slice(1)}
                  </option>
                ))}
              </select>
            </div>

            <div style={styles.formGroup}>
              <label style={styles.label}>Unit *</label>
              <select
                name="unit"
                value={unit}
                onChange={handleChange}
                style={styles.input}
                required
              >
                {units.map((u) => (
                  <option key={u} value={u}>
                    {u}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Pricing & Stock */}
        <div style={styles.section}>
          <h2 style={styles.sectionTitle}>Pricing & Stock</h2>

          <div style={styles.formRow}>
            <div style={styles.formGroup}>
              <label style={styles.label}>Price (€) *</label>
              <input
                type="number"
                name="price"
                value={price}
                onChange={handleChange}
                placeholder="0.00"
                step="0.01"
                min="0"
                style={styles.input}
                required
              />
              <small style={styles.hint}>Price per {unit}</small>
            </div>

            <div style={styles.formGroup}>
              <label style={styles.label}>Stock Quantity *</label>
              <input
                type="number"
                name="stock"
                value={stock}
                onChange={handleChange}
                placeholder="0"
                min="0"
                style={styles.input}
                required
              />
              <small style={styles.hint}>Available {unit}(s)</small>
            </div>
          </div>
        </div>

        {/* Seasonal Availability */}
        <div style={styles.section}>
          <h2 style={styles.sectionTitle}>Seasonal Availability</h2>

          <div style={styles.formGroup}>
            <label style={styles.checkbox}>
              <input
                type="checkbox"
                name="isAvailable"
                checked={isAvailable}
                onChange={handleChange}
              />
              <span style={styles.checkboxLabel}>
                Product is currently available
              </span>
            </label>
          </div>

          <div style={styles.formGroup}>
            <label style={styles.label}>Available Months (Optional)</label>
            <p style={styles.hint}>
              Select the months when this product is typically available
            </p>
            <div style={styles.monthsGrid}>
              {months.map((month) => (
                <button
                  key={month.value}
                  type="button"
                  onClick={() => handleMonthToggle(month.value)}
                  style={{
                    ...styles.monthButton,
                    ...(availableMonths.includes(month.value)
                      ? styles.monthButtonActive
                      : styles.monthButtonInactive),
                  }}
                >
                  {month.label.slice(0, 3)}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div style={styles.actions}>
          <button type="submit" style={styles.submitButton} disabled={saving || createdProductId}>
            {saving ? 'Adding Product...' : createdProductId ? 'Product Created ✓' : 'Add Product'}
          </button>
          <button
            type="button"
            onClick={() => navigate('/my-farm')}
            style={styles.cancelButton}
            disabled={saving}
          >
            Cancel
          </button>
        </div>
      </form>

      {/* Image Upload Section - Show after product is created */}
      {createdProductId && (
        <div style={styles.imageSection}>
          <h2 style={styles.imageSectionTitle}>Upload Product Images (Optional)</h2>
          <p style={styles.imageSectionSubtitle}>
            Add up to 5 images to showcase your product
          </p>
          <ImageUpload
            label="Product Images"
            multiple={true}
            maxFiles={5}
            onUpload={handleImageUpload}
            loading={uploading}
            showPreview={true}
          />
          <div style={styles.finishActions}>
            <button
              onClick={handleFinish}
              style={styles.finishButton}
              disabled={uploading}
            >
              {uploading ? 'Uploading...' : 'Finish & View Products'}
            </button>
          </div>
        </div>
      )}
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
    minHeight: '100px',
  },
  hint: {
    color: '#999',
    fontSize: '0.85rem',
    marginTop: '0.25rem',
    display: 'block',
  },
  checkbox: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
    cursor: 'pointer',
  },
  checkboxLabel: {
    fontSize: '1rem',
    color: '#333',
    userSelect: 'none',
  },
  monthsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(80px, 1fr))',
    gap: '0.5rem',
    marginTop: '1rem',
  },
  monthButton: {
    padding: '0.75rem',
    border: '2px solid',
    borderRadius: '8px',
    fontSize: '0.9rem',
    fontWeight: '600',
    cursor: 'pointer',
    transition: 'all 0.2s',
  },
  monthButtonActive: {
    backgroundColor: '#4caf50',
    borderColor: '#4caf50',
    color: 'white',
  },
  monthButtonInactive: {
    backgroundColor: 'white',
    borderColor: '#ddd',
    color: '#666',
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
  imageSection: {
    marginTop: '3rem',
    padding: '2rem',
    backgroundColor: '#f9f9f9',
    borderRadius: '12px',
    border: '2px solid #e8f5e9',
  },
  imageSectionTitle: {
    fontSize: '1.5rem',
    color: '#2d5016',
    marginBottom: '0.5rem',
  },
  imageSectionSubtitle: {
    fontSize: '1rem',
    color: '#666',
    marginBottom: '1.5rem',
  },
  finishActions: {
    marginTop: '2rem',
    display: 'flex',
    justifyContent: 'center',
  },
  finishButton: {
    backgroundColor: '#4caf50',
    color: 'white',
    border: 'none',
    padding: '1rem 2rem',
    borderRadius: '8px',
    fontSize: '1.1rem',
    fontWeight: '600',
    cursor: 'pointer',
  },
};

export default AddProduct;