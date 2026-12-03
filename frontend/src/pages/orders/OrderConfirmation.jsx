import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../../utils/api';
import Spinner from '../../components/common/Spinner';
import Alert from '../../components/common/Alert';

function OrderConfirmation() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchOrder();
  }, [id]);

  const fetchOrder = async () => {
    try {
      const res = await api.get(`/api/orders/${id}`);
      if (res.data.success) {
        setOrder(res.data.order);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load order');
      console.error('Error fetching order:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <Spinner />;
  }

  if (error) {
    return (
      <div style={styles.errorContainer}>
        <Alert type="error" message={error} />
        <button onClick={() => navigate('/products')} style={styles.button}>
          Continue Shopping
        </button>
      </div>
    );
  }

  if (!order) {
    return (
      <div style={styles.errorContainer}>
        <h2>Order not found</h2>
        <button onClick={() => navigate('/products')} style={styles.button}>
          Continue Shopping
        </button>
      </div>
    );
  }

  return (
    <div style={styles.container}>
      {/* Success Header */}
      <div style={styles.successHeader}>
        <div style={styles.checkmark}>✓</div>
        <h1 style={styles.title}>Order Placed Successfully!</h1>
        <p style={styles.subtitle}>
          Thank you for your order. We've sent a confirmation email to{' '}
          <strong>{order.contactInfo.email}</strong>
        </p>
      </div>

      {/* Order Details Card */}
      <div style={styles.card}>
        <div style={styles.cardHeader}>
          <h2 style={styles.cardTitle}>Order Details</h2>
          <div style={styles.orderNumber}>Order #{order._id.slice(-8).toUpperCase()}</div>
        </div>

        <div style={styles.cardBody}>
          {/* Order Status */}
          <div style={styles.section}>
            <h3 style={styles.sectionTitle}>Status</h3>
            <div style={styles.statusBadge}>
              {order.orderStatus.charAt(0).toUpperCase() + order.orderStatus.slice(1)}
            </div>
          </div>

          {/* Order Items */}
          <div style={styles.section}>
            <h3 style={styles.sectionTitle}>Items Ordered</h3>
            <div style={styles.itemsList}>
              {order.items.map((item) => (
                <div key={item._id} style={styles.item}>
                  <div style={styles.itemInfo}>
                    <p style={styles.itemName}>{item.name}</p>
                    <p style={styles.itemDetails}>
                      {item.quantity} × €{item.price.toFixed(2)} / {item.unit}
                    </p>
                  </div>
                  <p style={styles.itemTotal}>
                    €{(item.quantity * item.price).toFixed(2)}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Shipping Address */}
          <div style={styles.section}>
            <h3 style={styles.sectionTitle}>Shipping Address</h3>
            <div style={styles.addressBox}>
              <p style={styles.addressLine}>{order.contactInfo.name}</p>
              <p style={styles.addressLine}>{order.shippingAddress.street}</p>
              <p style={styles.addressLine}>
                {order.shippingAddress.postalCode} {order.shippingAddress.city}
              </p>
              <p style={styles.addressLine}>{order.shippingAddress.country}</p>
            </div>
          </div>

          {/* Contact Information */}
          <div style={styles.section}>
            <h3 style={styles.sectionTitle}>Contact Information</h3>
            <div style={styles.contactBox}>
              <p style={styles.contactLine}>
                <strong>Phone:</strong> {order.contactInfo.phone}
              </p>
              <p style={styles.contactLine}>
                <strong>Email:</strong> {order.contactInfo.email}
              </p>
            </div>
          </div>

          {/* Payment Information */}
          <div style={styles.section}>
            <h3 style={styles.sectionTitle}>Payment</h3>
            <div style={styles.paymentBox}>
              <p style={styles.paymentLine}>
                <strong>Method:</strong>{' '}
                {order.paymentMethod === 'cash'
                  ? 'Cash on Delivery'
                  : order.paymentMethod === 'card'
                  ? 'Credit/Debit Card'
                  : 'Bank Transfer'}
              </p>
              <p style={styles.paymentLine}>
                <strong>Status:</strong>{' '}
                <span style={styles.paymentStatus}>
                  {order.paymentStatus.charAt(0).toUpperCase() + order.paymentStatus.slice(1)}
                </span>
              </p>
            </div>
          </div>

          {/* Delivery Date */}
          {order.deliveryDate && (
            <div style={styles.section}>
              <h3 style={styles.sectionTitle}>Preferred Delivery Date</h3>
              <p style={styles.deliveryDate}>
                {new Date(order.deliveryDate).toLocaleDateString('en-GB', {
                  weekday: 'long',
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric',
                })}
              </p>
            </div>
          )}

          {/* Order Notes */}
          {order.notes && (
            <div style={styles.section}>
              <h3 style={styles.sectionTitle}>Order Notes</h3>
              <p style={styles.notes}>{order.notes}</p>
            </div>
          )}

          {/* Order Total */}
          <div style={styles.totalSection}>
            <div style={styles.totalRow}>
              <span>Subtotal:</span>
              <span>€{order.totalPrice.toFixed(2)}</span>
            </div>
            <div style={styles.totalRow}>
              <span>Shipping:</span>
              <span>
                {order.shippingCost > 0
                  ? `€${order.shippingCost.toFixed(2)}`
                  : 'To be determined'}
              </span>
            </div>
            <div style={styles.divider} />
            <div style={{...styles.totalRow, ...styles.grandTotal}}>
              <span>Total:</span>
              <span>€{(order.totalPrice + order.shippingCost).toFixed(2)}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div style={styles.actions}>
        <button onClick={() => navigate('/products')} style={styles.primaryButton}>
          Continue Shopping
        </button>
        <button onClick={() => navigate('/orders')} style={styles.secondaryButton}>
          View My Orders
        </button>
      </div>

      {/* Additional Info */}
      <div style={styles.infoBox}>
        <p style={styles.infoText}>
          The farm will contact you shortly to confirm your order and provide shipping details.
        </p>
        <p style={styles.infoText}>
          You can track your order status in the "My Orders" section.
        </p>
      </div>
    </div>
  );
}

const styles = {
  container: {
    maxWidth: '800px',
    margin: '0 auto',
    padding: '2rem',
  },
  successHeader: {
    textAlign: 'center',
    marginBottom: '3rem',
    padding: '2rem',
    backgroundColor: '#e8f5e9',
    borderRadius: '12px',
  },
  checkmark: {
    fontSize: '4rem',
    color: '#4caf50',
    fontWeight: 'bold',
    marginBottom: '1rem',
  },
  title: {
    fontSize: '2rem',
    color: '#2d5016',
    marginBottom: '0.5rem',
  },
  subtitle: {
    fontSize: '1.1rem',
    color: '#666',
    margin: 0,
  },
  card: {
    backgroundColor: 'white',
    border: '2px solid #e8f5e9',
    borderRadius: '12px',
    marginBottom: '2rem',
    overflow: 'hidden',
  },
  cardHeader: {
    backgroundColor: '#f5f5f5',
    padding: '1.5rem',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottom: '2px solid #e8f5e9',
  },
  cardTitle: {
    fontSize: '1.5rem',
    color: '#2d5016',
    margin: 0,
  },
  orderNumber: {
    fontSize: '1rem',
    color: '#666',
    fontWeight: '600',
  },
  cardBody: {
    padding: '2rem',
  },
  section: {
    marginBottom: '2rem',
    paddingBottom: '2rem',
    borderBottom: '1px solid #f0f0f0',
  },
  sectionTitle: {
    fontSize: '1.2rem',
    color: '#2d5016',
    marginBottom: '1rem',
    fontWeight: '600',
  },
  statusBadge: {
    display: 'inline-block',
    padding: '0.5rem 1rem',
    backgroundColor: '#fff3cd',
    color: '#856404',
    borderRadius: '20px',
    fontWeight: '600',
  },
  itemsList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '1rem',
  },
  item: {
    display: 'flex',
    justifyContent: 'space-between',
    padding: '1rem',
    backgroundColor: '#f9f9f9',
    borderRadius: '8px',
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
    fontSize: '1.1rem',
    margin: 0,
  },
  addressBox: {
    padding: '1rem',
    backgroundColor: '#f9f9f9',
    borderRadius: '8px',
  },
  addressLine: {
    margin: '0.25rem 0',
    color: '#333',
  },
  contactBox: {
    padding: '1rem',
    backgroundColor: '#f9f9f9',
    borderRadius: '8px',
  },
  contactLine: {
    margin: '0.5rem 0',
    color: '#333',
  },
  paymentBox: {
    padding: '1rem',
    backgroundColor: '#f9f9f9',
    borderRadius: '8px',
  },
  paymentLine: {
    margin: '0.5rem 0',
    color: '#333',
  },
  paymentStatus: {
    color: '#856404',
    fontWeight: '600',
  },
  deliveryDate: {
    padding: '1rem',
    backgroundColor: '#f9f9f9',
    borderRadius: '8px',
    margin: 0,
    color: '#333',
  },
  notes: {
    padding: '1rem',
    backgroundColor: '#f9f9f9',
    borderRadius: '8px',
    margin: 0,
    color: '#333',
    fontStyle: 'italic',
  },
  totalSection: {
    marginTop: '2rem',
    padding: '1.5rem',
    backgroundColor: '#f9f9f9',
    borderRadius: '8px',
  },
  totalRow: {
    display: 'flex',
    justifyContent: 'space-between',
    marginBottom: '0.75rem',
    fontSize: '1rem',
    color: '#333',
  },
  divider: {
    height: '2px',
    backgroundColor: '#e0e0e0',
    margin: '1rem 0',
  },
  grandTotal: {
    fontSize: '1.5rem',
    fontWeight: '700',
    color: '#2d5016',
    marginTop: '1rem',
  },
  actions: {
    display: 'flex',
    gap: '1rem',
    justifyContent: 'center',
    marginBottom: '2rem',
  },
  primaryButton: {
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
  secondaryButton: {
    padding: '1rem 2rem',
    backgroundColor: 'white',
    color: '#4caf50',
    border: '2px solid #4caf50',
    borderRadius: '8px',
    fontSize: '1.1rem',
    fontWeight: '600',
    cursor: 'pointer',
    transition: 'all 0.2s',
  },
  infoBox: {
    padding: '1.5rem',
    backgroundColor: '#e3f2fd',
    borderRadius: '8px',
    textAlign: 'center',
  },
  infoText: {
    margin: '0.5rem 0',
    color: '#1565c0',
    fontSize: '0.95rem',
  },
  errorContainer: {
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

export default OrderConfirmation;
