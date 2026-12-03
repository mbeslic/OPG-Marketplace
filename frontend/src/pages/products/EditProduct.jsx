import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../../utils/api';
import Alert from '../../components/common/Alert';
import Spinner from '../../components/common/Spinner';
import ImageUpload from '../../components/common/ImageUpload';

function EditProduct() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [currentImages, setCurrentImages] = useState([]);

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
    fetchProduct();
  }, [id]);

  const fetchProduct = async () => {
    try {
      setLoading(true);
      const res = await api.get(`/api/products/${id}`);
      const product = res.data.product;

      setFormData({
        name: product.name,
        description: product.description,
        price: product.price,
        category: product.category,
        unit: product.unit,
        stock: product.stock,
        isAvailable: product.seasonal?.isAvailable ?? true,
        availableMonths: product.seasonal?.availableMonths || [],
      });

      // Set current images
      setCurrentImages(product.images || []);
    } catch (err) {
      setError('Failed to load product details');
      console.error('Error fetching product:', err);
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
    setSuccess('');

    // Validation
    if (!name || !description || !price || stock === '') {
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
        seasonal: {
          isAvailable,
          availableMonths,
        },
      };

      await api.put(`/api/products/${id}`, productData);
      setSuccess('Product updated successfully!');

      // Redirect after 1.5 seconds
      setTimeout(() => {
        navigate('/my-products');
      }, 1500);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update product');
    } finally {
      setSaving(false);
    }
  };

  const handleImageUpload = async (files) => {
    setUploading(true);
    setError('');

    try {
      const formData = new FormData();
      files.forEach((file) => {
        formData.append('productImages', file);
      });

      const res = await api.post(`/api/upload/product/${id}`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      if (res.data.success) {
        setCurrentImages(res.data.product.images);
        setSuccess('Images uploaded successfully!');
        setTimeout(() => setSuccess(''), 3000);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to upload images');
    } finally {
      setUploading(false);
    }
  };

  const handleImageDelete = async (imageUrl) => {
    if (!window.confirm('Are you sure you want to delete this image?')) {
      return;
    }

    setUploading(true);
    setError('');

    try {
      const res = await api.delete(`/api/upload/product/${id}/image`, {
        data: { imageUrl },
      });

      if (res.data.success) {
        setCurrentImages(res.data.product.images);
        setSuccess('Image deleted successfully!');
        setTimeout(() => setSuccess(''), 3000);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete image');
    } finally {
      setUploading(false);
    }
  };

  if (loading) {
    return <Spinner />;
  }

  return (
    <div style={styles.container}>
      <h1 style={styles.title}>Edit Product</h1>
      <p style={styles.subtitle}>Update your product information</p>

      {error && <Alert type="error" message={error} onClose={() => setError('')} />}
      {success && <Alert type="success" message={success} />}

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
              placeholder="Describe your product..."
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

        {/* Image Upload Section */}
        <div style={styles.imageSection}>
          <h3 style={styles.imageSectionTitle}>Product Images</h3>
          <ImageUpload
            label="Upload Additional Images"
            multiple={true}
            maxFiles={5}
            currentImages={currentImages}
            onUpload={handleImageUpload}
            onDelete={handleImageDelete}
            loading={uploading}
            showPreview={true}
          />
        </div>

        <div style={styles.actions}>
          <button type="submit" style={styles.submitButton} disabled={saving}>
            {saving ? 'Saving...' : 'Save Changes'}
          </button>
          <button
            type="button"
            onClick={() => navigate('/my-products')}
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
    marginTop: '2rem',
    padding: '1.5rem',
    backgroundColor: '#f9f9f9',
    borderRadius: '8px',
    border: '2px solid #e8f5e9',
  },
  imageSectionTitle: {
    fontSize: '1.2rem',
    color: '#2d5016',
    marginBottom: '1rem',
    fontWeight: '600',
  },
};

export default EditProduct;