import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../../hooks/useAuth';
import { useCart } from '../../hooks/useCart';
import api from '../../utils/api';
import Spinner from '../../components/common/Spinner';
import Alert from '../../components/common/Alert';

function Checkout() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { cart, loading: cartLoading } = useCart();

  const [formData, setFormData] = useState({
    // Contact Info (pre-filled from user)
    name: user?.name || '',
    email: user?.email || '',
    phone: user?.phone || '',

    // Shipping Address (pre-filled from user if exists)
    street: user?.address?.street || '',
    city: user?.address?.city || '',
    postalCode: user?.address?.postalCode || '',
    country: user?.address?.country || 'Croatia',

    // Additional
    paymentMethod: 'cash',
    notes: '',
    deliveryDate: '',
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    // Validation
    if (!formData.name || !formData.email || !formData.phone) {
      setError(t('validation.required'));
      return;
    }

    if (!formData.street || !formData.city || !formData.postalCode) {
      setError(t('validation.required'));
      return;
    }

    setLoading(true);

    try {
      const orderData = {
        shippingAddress: {
          street: formData.street,
          city: formData.city,
          postalCode: formData.postalCode,
          country: formData.country,
        },
        contactInfo: {
          name: formData.name,
          email: formData.email,
          phone: formData.phone,
        },
        paymentMethod: formData.paymentMethod,
        notes: formData.notes,
        deliveryDate: formData.deliveryDate || undefined,
      };

      const res = await api.post('/api/orders', orderData);

      if (res.data.success) {
        // Navigate to order confirmation with order ID
        navigate(`/orders/${res.data.order._id}/confirmation`);
      }
    } catch (err) {
      setError(err.response?.data?.message || t('checkout.orderError'));
      console.error('Error placing order:', err);
    } finally {
      setLoading(false);
    }
  };

  if (cartLoading) {
    return <Spinner />;
  }

  if (!cart || cart.items.length === 0) {
    return (
      <div style={styles.emptyCart}>
        <h2>{t('cart.empty')}</h2>
        <p>Add some products before checking out</p>
        <button onClick={() => navigate('/products')} style={styles.button}>
          {t('nav.products')}
        </button>
      </div>
    );
  }

  return (
    <div style={styles.container}>
      <h1 style={styles.title}>{t('checkout.title')}</h1>

      {error && <Alert type="error" message={error} onClose={() => setError('')} />}

      <div style={styles.content}>
        {/* Checkout Form */}
        <form onSubmit={handleSubmit} style={styles.form}>
          {/* Contact Information */}
          <section style={styles.section}>
            <h2 style={styles.sectionTitle}>{t('checkout.deliveryInfo')}</h2>

            <div style={styles.formGroup}>
              <label style={styles.label}>{t('auth.register.name')} *</label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                required
                style={styles.input}
              />
            </div>

            <div style={styles.formRow}>
              <div style={styles.formGroup}>
                <label style={styles.label}>{t('auth.register.email')} *</label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  required
                  style={styles.input}
                />
              </div>

              <div style={styles.formGroup}>
                <label style={styles.label}>{t('checkout.phone')} *</label>
                <input
                  type="tel"
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  required
                  style={styles.input}
                />
              </div>
            </div>
          </section>

          {/* Shipping Address */}
          <section style={styles.section}>
            <h2 style={styles.sectionTitle}>{t('checkout.deliveryInfo')}</h2>

            <div style={styles.formGroup}>
              <label style={styles.label}>{t('checkout.address')} *</label>
              <input
                type="text"
                name="street"
                value={formData.street}
                onChange={handleChange}
                required
                style={styles.input}
              />
            </div>

            <div style={styles.formRow}>
              <div style={styles.formGroup}>
                <label style={styles.label}>{t('checkout.city')} *</label>
                <input
                  type="text"
                  name="city"
                  value={formData.city}
                  onChange={handleChange}
                  required
                  style={styles.input}
                />
              </div>

              <div style={styles.formGroup}>
                <label style={styles.label}>{t('checkout.postalCode')} *</label>
                <input
                  type="text"
                  name="postalCode"
                  value={formData.postalCode}
                  onChange={handleChange}
                  required
                  style={styles.input}
                />
              </div>
            </div>

            <div style={styles.formGroup}>
              <label style={styles.label}>Country *</label>
              <input
                type="text"
                name="country"
                value={formData.country}
                onChange={handleChange}
                required
                style={styles.input}
              />
            </div>
          </section>

          {/* Payment & Delivery */}
          <section style={styles.section}>
            <h2 style={styles.sectionTitle}>{t('checkout.paymentMethod')}</h2>

            <div style={styles.formGroup}>
              <label style={styles.label}>{t('checkout.paymentMethod')} *</label>
              <select
                name="paymentMethod"
                value={formData.paymentMethod}
                onChange={handleChange}
                style={styles.select}
              >
                <option value="cash">{t('checkout.cashOnDelivery')}</option>
                <option value="card">{t('checkout.cardOnDelivery')}</option>
                <option value="bank_transfer">Bank Transfer</option>
              </select>
            </div>

            <div style={styles.formGroup}>
              <label style={styles.label}>Preferred Delivery Date (Optional)</label>
              <input
                type="date"
                name="deliveryDate"
                value={formData.deliveryDate}
                onChange={handleChange}
                min={new Date().toISOString().split('T')[0]}
                style={styles.input}
              />
            </div>

            <div style={styles.formGroup}>
              <label style={styles.label}>Order Notes (Optional)</label>
              <textarea
                name="notes"
                value={formData.notes}
                onChange={handleChange}
                rows="4"
                placeholder="Any special instructions for the farm..."
                style={{...styles.input, resize: 'vertical'}}
              />
            </div>
          </section>

          <button
            type="submit"
            disabled={loading}
            style={{...styles.submitButton, ...(loading && styles.submitButtonDisabled)}}
          >
            {loading ? `${t('checkout.processing')}...` : t('checkout.placeOrder')}
          </button>
        </form>

        {/* Order Summary */}
        <div style={styles.summary}>
          <h2 style={styles.summaryTitle}>{t('checkout.orderSummary')}</h2>

          <div style={styles.summaryItems}>
            {cart.items.map((item) => (
              <div key={item._id} style={styles.summaryItem}>
                <div style={styles.itemInfo}>
                  <p style={styles.itemName}>{item.product.name}</p>
                  <p style={styles.itemDetails}>
                    {item.quantity} × €{item.priceAtAdd.toFixed(2)}
                  </p>
                </div>
                <p style={styles.itemTotal}>
                  €{(item.quantity * item.priceAtAdd).toFixed(2)}
                </p>
              </div>
            ))}
          </div>

          <div style={styles.summaryDivider} />

          <div style={styles.summaryRow}>
            <span>Subtotal:</span>
            <span>€{cart.totalPrice.toFixed(2)}</span>
          </div>

          <div style={styles.summaryRow}>
            <span>Shipping:</span>
            <span>Calculated by farm</span>
          </div>

          <div style={styles.summaryDivider} />

          <div style={{...styles.summaryRow, ...styles.totalRow}}>
            <span>Total:</span>
            <span>€{cart.totalPrice.toFixed(2)}</span>
          </div>

          <p style={styles.note}>
            * Final total may include shipping costs determined by each farm
          </p>
        </div>
      </div>
    </div>
  );
}

const styles = {
  container: {
    maxWidth: '1200px',
    margin: '0 auto',
    padding: '2rem',
  },
  title: {
    fontSize: '2rem',
    color: '#2d5016',
    marginBottom: '2rem',
  },
  content: {
    display: 'grid',
    gridTemplateColumns: '2fr 1fr',
    gap: '2rem',
  },
  form: {
    display: 'flex',
    flexDirection: 'column',
    gap: '2rem',
  },
  section: {
    backgroundColor: 'white',
    border: '2px solid #e8f5e9',
    borderRadius: '12px',
    padding: '1.5rem',
  },
  sectionTitle: {
    fontSize: '1.3rem',
    color: '#2d5016',
    marginBottom: '1.5rem',
  },
  formGroup: {
    marginBottom: '1rem',
  },
  formRow: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '1rem',
  },
  label: {
    display: 'block',
    marginBottom: '0.5rem',
    fontWeight: '600',
    color: '#333',
  },
  input: {
    width: '100%',
    padding: '0.75rem',
    border: '2px solid #ddd',
    borderRadius: '8px',
    fontSize: '1rem',
  },
  select: {
    width: '100%',
    padding: '0.75rem',
    border: '2px solid #ddd',
    borderRadius: '8px',
    fontSize: '1rem',
  },
  submitButton: {
    padding: '1rem 2rem',
    backgroundColor: '#4caf50',
    color: 'white',
    border: 'none',
    borderRadius: '8px',
    fontSize: '1.1rem',
    fontWeight: '600',
    cursor: 'pointer',
    transition: 'background-color 0.2s',
  },
  submitButtonDisabled: {
    backgroundColor: '#ccc',
    cursor: 'not-allowed',
  },
  summary: {
    backgroundColor: 'white',
    border: '2px solid #e8f5e9',
    borderRadius: '12px',
    padding: '1.5rem',
    height: 'fit-content',
    position: 'sticky',
    top: '2rem',
  },
  summaryTitle: {
    fontSize: '1.3rem',
    color: '#2d5016',
    marginBottom: '1.5rem',
  },
  summaryItems: {
    marginBottom: '1rem',
  },
  summaryItem: {
    display: 'flex',
    justifyContent: 'space-between',
    marginBottom: '1rem',
    paddingBottom: '1rem',
    borderBottom: '1px solid #f0f0f0',
  },
  itemInfo: {
    flex: 1,
  },
  itemName: {
    fontWeight: '600',
    color: '#333',
    margin: '0 0 0.25rem 0',
  },
  itemDetails: {
    fontSize: '0.9rem',
    color: '#666',
    margin: 0,
  },
  itemTotal: {
    fontWeight: '600',
    color: '#4caf50',
    margin: 0,
  },
  summaryDivider: {
    height: '2px',
    backgroundColor: '#e8f5e9',
    margin: '1rem 0',
  },
  summaryRow: {
    display: 'flex',
    justifyContent: 'space-between',
    marginBottom: '0.75rem',
    fontSize: '1rem',
    color: '#333',
  },
  totalRow: {
    fontSize: '1.3rem',
    fontWeight: '700',
    color: '#2d5016',
    marginTop: '1rem',
  },
  note: {
    fontSize: '0.85rem',
    color: '#666',
    fontStyle: 'italic',
    marginTop: '1rem',
  },
  emptyCart: {
    textAlign: 'center',
    padding: '4rem 2rem',
  },
  button: {
    padding: '1rem 2rem',
    backgroundColor: '#4caf50',
    color: 'white',
    border: 'none',
    borderRadius: '8px',
    fontSize: '1.1rem',
    fontWeight: '600',
    cursor: 'pointer',
    marginTop: '1rem',
  },
};

// Mobile responsive
if (window.innerWidth < 768) {
  styles.content.gridTemplateColumns = '1fr';
  styles.formRow.gridTemplateColumns = '1fr';
}

export default Checkout;
