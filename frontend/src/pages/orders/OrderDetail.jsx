import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import api from '../../utils/api';
import Spinner from '../../components/common/Spinner';
import Alert from '../../components/common/Alert';

function OrderDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [cancelLoading, setCancelLoading] = useState(false);
  const [cancelReason, setCancelReason] = useState('');
  const [showCancelModal, setShowCancelModal] = useState(false);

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

  const handleCancelOrder = async () => {
    if (!cancelReason.trim()) {
      setError('Please provide a reason for cancellation');
      return;
    }

    setCancelLoading(true);
    setError('');

    try {
      const res = await api.put(`/api/orders/${id}/cancel`, { cancelReason });
      if (res.data.success) {
        setOrder(res.data.order);
        setShowCancelModal(false);
        setCancelReason('');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to cancel order');
      console.error('Error cancelling order:', err);
    } finally {
      setCancelLoading(false);
    }
  };

  const getStatusColor = (status) => {
    const colors = {
      pending: '#fff3cd',
      confirmed: '#d1ecf1',
      preparing: '#d1ecf1',
      ready: '#d4edda',
      delivered: '#d4edda',
      cancelled: '#f8d7da',
    };
    return colors[status] || '#f5f5f5';
  };

  const getStatusTextColor = (status) => {
    const colors = {
      pending: '#856404',
      confirmed: '#0c5460',
      preparing: '#0c5460',
      ready: '#155724',
      delivered: '#155724',
      cancelled: '#721c24',
    };
    return colors[status] || '#333';
  };

  const getStatusSteps = () => {
    const steps = [
      { key: 'pending', label: 'Order Placed' },
      { key: 'confirmed', label: 'Confirmed' },
      { key: 'preparing', label: 'Preparing' },
      { key: 'ready', label: 'Ready' },
      { key: 'delivered', label: 'Delivered' },
    ];

    if (order.orderStatus === 'cancelled') {
      return [
        { key: 'pending', label: 'Order Placed', completed: true },
        { key: 'cancelled', label: 'Cancelled', completed: true, active: true },
      ];
    }

    const currentIndex = steps.findIndex(step => step.key === order.orderStatus);

    return steps.map((step, index) => ({
      ...step,
      completed: index <= currentIndex,
      active: index === currentIndex,
    }));
  };

  if (loading) {
    return <Spinner />;
  }

  if (error && !order) {
    return (
      <div style={styles.errorContainer}>
        <Alert type="error" message={error} />
        <button onClick={() => navigate('/orders')} style={styles.button}>
          Back to Orders
        </button>
      </div>
    );
  }

  if (!order) {
    return (
      <div style={styles.errorContainer}>
        <h2>Order not found</h2>
        <button onClick={() => navigate('/orders')} style={styles.button}>
          Back to Orders
        </button>
      </div>
    );
  }

  const statusSteps = getStatusSteps();
  const canCancel = ['pending', 'confirmed'].includes(order.orderStatus);

  return (
    <div style={styles.container}>
      {/* Header */}
      <div style={styles.header}>
        <button onClick={() => navigate('/orders')} style={styles.backButton}>
          ← Back to Orders
        </button>
        <div style={styles.headerContent}>
          <h1 style={styles.title}>Order #{order._id.slice(-8).toUpperCase()}</h1>
          <p style={styles.orderDate}>
            Placed on {new Date(order.createdAt).toLocaleDateString('en-GB', {
              year: 'numeric',
              month: 'long',
              day: 'numeric',
              hour: '2-digit',
              minute: '2-digit',
            })}
          </p>
        </div>
      </div>

      {error && <Alert type="error" message={error} onClose={() => setError('')} />}

      {/* Order Tracking */}
      <div style={styles.trackingCard}>
        <h2 style={styles.cardTitle}>Order Tracking</h2>
        <div style={styles.trackingTimeline}>
          {statusSteps.map((step, index) => (
            <div key={step.key} style={styles.timelineItem}>
              <div style={styles.timelineContent}>
                <div
                  style={{
                    ...styles.timelineIcon,
                    ...(step.completed && styles.timelineIconCompleted),
                    ...(step.active && styles.timelineIconActive),
                  }}
                >
                  {step.completed ? '✓' : index + 1}
                </div>
                <div style={styles.timelineLabel}>
                  <p style={{
                    ...styles.timelineText,
                    ...(step.active && styles.timelineTextActive),
                  }}>
                    {step.label}
                  </p>
                  {step.active && (
                    <p style={styles.timelineSubtext}>Current status</p>
                  )}
                </div>
              </div>
              {index < statusSteps.length - 1 && (
                <div
                  style={{
                    ...styles.timelineConnector,
                    ...(step.completed && styles.timelineConnectorCompleted),
                  }}
                />
              )}
            </div>
          ))}
        </div>

        {order.orderStatus === 'cancelled' && order.cancelReason && (
          <div style={styles.cancelReasonBox}>
            <strong>Cancellation Reason:</strong> {order.cancelReason}
          </div>
        )}
      </div>

      {/* Order Items */}
      <div style={styles.card}>
        <h2 style={styles.cardTitle}>Order Items</h2>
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

      {/* Two Column Layout */}
      <div style={styles.twoColumnLayout}>
        {/* Shipping & Contact */}
        <div style={styles.card}>
          <h2 style={styles.cardTitle}>Shipping Address</h2>
          <div style={styles.addressBox}>
            <p style={styles.addressLine}>{order.contactInfo.name}</p>
            <p style={styles.addressLine}>{order.shippingAddress.street}</p>
            <p style={styles.addressLine}>
              {order.shippingAddress.postalCode} {order.shippingAddress.city}
            </p>
            <p style={styles.addressLine}>{order.shippingAddress.country}</p>
          </div>

          <h3 style={styles.subCardTitle}>Contact Information</h3>
          <div style={styles.contactBox}>
            <p style={styles.contactLine}>
              <strong>Phone:</strong> {order.contactInfo.phone}
            </p>
            <p style={styles.contactLine}>
              <strong>Email:</strong> {order.contactInfo.email}
            </p>
          </div>
        </div>

        {/* Payment & Summary */}
        <div style={styles.card}>
          <h2 style={styles.cardTitle}>Payment Information</h2>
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

          {order.deliveryDate && (
            <>
              <h3 style={styles.subCardTitle}>Preferred Delivery Date</h3>
              <p style={styles.deliveryDate}>
                {new Date(order.deliveryDate).toLocaleDateString('en-GB', {
                  weekday: 'long',
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric',
                })}
              </p>
            </>
          )}

          <h3 style={styles.subCardTitle}>Order Summary</h3>
          <div style={styles.summaryBox}>
            <div style={styles.summaryRow}>
              <span>Subtotal:</span>
              <span>€{order.totalPrice.toFixed(2)}</span>
            </div>
            <div style={styles.summaryRow}>
              <span>Shipping:</span>
              <span>
                {order.shippingCost > 0
                  ? `€${order.shippingCost.toFixed(2)}`
                  : 'TBD'}
              </span>
            </div>
            <div style={styles.divider} />
            <div style={{...styles.summaryRow, ...styles.totalRow}}>
              <span>Total:</span>
              <span>€{(order.totalPrice + order.shippingCost).toFixed(2)}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Order Notes */}
      {order.notes && (
        <div style={styles.card}>
          <h2 style={styles.cardTitle}>Order Notes</h2>
          <p style={styles.notes}>{order.notes}</p>
        </div>
      )}

      {/* Cancel Order Button */}
      {canCancel && (
        <div style={styles.actionSection}>
          <button
            onClick={() => setShowCancelModal(true)}
            style={styles.cancelButton}
          >
            Cancel Order
          </button>
        </div>
      )}

      {/* Cancel Modal */}
      {showCancelModal && (
        <div style={styles.modalOverlay} onClick={() => setShowCancelModal(false)}>
          <div style={styles.modal} onClick={(e) => e.stopPropagation()}>
            <h2 style={styles.modalTitle}>Cancel Order</h2>
            <p style={styles.modalText}>
              Are you sure you want to cancel this order? This action cannot be undone.
            </p>
            <div style={styles.formGroup}>
              <label style={styles.label}>Reason for cancellation *</label>
              <textarea
                value={cancelReason}
                onChange={(e) => setCancelReason(e.target.value)}
                placeholder="Please provide a reason for cancelling this order..."
                rows="4"
                style={styles.textarea}
              />
            </div>
            <div style={styles.modalActions}>
              <button
                onClick={() => setShowCancelModal(false)}
                style={styles.modalCancelButton}
                disabled={cancelLoading}
              >
                Keep Order
              </button>
              <button
                onClick={handleCancelOrder}
                style={styles.modalConfirmButton}
                disabled={cancelLoading}
              >
                {cancelLoading ? 'Cancelling...' : 'Cancel Order'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

const styles = {
  container: {
    maxWidth: '1000px',
    margin: '0 auto',
    padding: '2rem',
  },
  header: {
    marginBottom: '2rem',
  },
  backButton: {
    padding: '0.5rem 1rem',
    backgroundColor: 'white',
    color: '#4caf50',
    border: '2px solid #4caf50',
    borderRadius: '8px',
    fontSize: '1rem',
    fontWeight: '600',
    cursor: 'pointer',
    marginBottom: '1rem',
  },
  headerContent: {
    marginTop: '1rem',
  },
  title: {
    fontSize: '2rem',
    color: '#2d5016',
    marginBottom: '0.5rem',
  },
  orderDate: {
    fontSize: '1rem',
    color: '#666',
    margin: 0,
  },
  trackingCard: {
    backgroundColor: 'white',
    border: '2px solid #e8f5e9',
    borderRadius: '12px',
    padding: '2rem',
    marginBottom: '2rem',
  },
  card: {
    backgroundColor: 'white',
    border: '2px solid #e8f5e9',
    borderRadius: '12px',
    padding: '1.5rem',
    marginBottom: '2rem',
  },
  cardTitle: {
    fontSize: '1.3rem',
    color: '#2d5016',
    marginBottom: '1.5rem',
    fontWeight: '600',
  },
  subCardTitle: {
    fontSize: '1.1rem',
    color: '#2d5016',
    marginTop: '1.5rem',
    marginBottom: '1rem',
    fontWeight: '600',
  },
  trackingTimeline: {
    display: 'flex',
    justifyContent: 'space-between',
    position: 'relative',
  },
  timelineItem: {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    position: 'relative',
  },
  timelineContent: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    zIndex: 1,
  },
  timelineIcon: {
    width: '50px',
    height: '50px',
    borderRadius: '50%',
    backgroundColor: '#f0f0f0',
    color: '#999',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '1.2rem',
    fontWeight: '700',
    border: '3px solid #f0f0f0',
  },
  timelineIconCompleted: {
    backgroundColor: '#4caf50',
    color: 'white',
    borderColor: '#4caf50',
  },
  timelineIconActive: {
    backgroundColor: '#fff3cd',
    color: '#856404',
    borderColor: '#ffc107',
  },
  timelineLabel: {
    marginTop: '0.75rem',
    textAlign: 'center',
  },
  timelineText: {
    fontSize: '0.9rem',
    color: '#666',
    margin: '0 0 0.25rem 0',
    fontWeight: '500',
  },
  timelineTextActive: {
    color: '#2d5016',
    fontWeight: '700',
  },
  timelineSubtext: {
    fontSize: '0.75rem',
    color: '#4caf50',
    margin: 0,
    fontStyle: 'italic',
  },
  timelineConnector: {
    position: 'absolute',
    top: '25px',
    left: '50%',
    right: '-50%',
    height: '3px',
    backgroundColor: '#f0f0f0',
    zIndex: 0,
  },
  timelineConnectorCompleted: {
    backgroundColor: '#4caf50',
  },
  cancelReasonBox: {
    marginTop: '1.5rem',
    padding: '1rem',
    backgroundColor: '#f8d7da',
    color: '#721c24',
    borderRadius: '8px',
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
  twoColumnLayout: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '2rem',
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
  summaryBox: {
    padding: '1rem',
    backgroundColor: '#f9f9f9',
    borderRadius: '8px',
  },
  summaryRow: {
    display: 'flex',
    justifyContent: 'space-between',
    marginBottom: '0.5rem',
    color: '#333',
  },
  divider: {
    height: '2px',
    backgroundColor: '#e0e0e0',
    margin: '0.75rem 0',
  },
  totalRow: {
    fontSize: '1.2rem',
    fontWeight: '700',
    color: '#2d5016',
    marginTop: '0.5rem',
  },
  notes: {
    padding: '1rem',
    backgroundColor: '#f9f9f9',
    borderRadius: '8px',
    margin: 0,
    color: '#333',
    fontStyle: 'italic',
  },
  actionSection: {
    textAlign: 'center',
    marginTop: '2rem',
  },
  cancelButton: {
    padding: '1rem 2rem',
    backgroundColor: '#dc3545',
    color: 'white',
    border: 'none',
    borderRadius: '8px',
    fontSize: '1rem',
    fontWeight: '600',
    cursor: 'pointer',
  },
  modalOverlay: {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1000,
  },
  modal: {
    backgroundColor: 'white',
    borderRadius: '12px',
    padding: '2rem',
    maxWidth: '500px',
    width: '90%',
  },
  modalTitle: {
    fontSize: '1.5rem',
    color: '#2d5016',
    marginBottom: '1rem',
  },
  modalText: {
    color: '#666',
    marginBottom: '1.5rem',
  },
  formGroup: {
    marginBottom: '1.5rem',
  },
  label: {
    display: 'block',
    marginBottom: '0.5rem',
    fontWeight: '600',
    color: '#333',
  },
  textarea: {
    width: '100%',
    padding: '0.75rem',
    border: '2px solid #ddd',
    borderRadius: '8px',
    fontSize: '1rem',
    resize: 'vertical',
  },
  modalActions: {
    display: 'flex',
    gap: '1rem',
    justifyContent: 'flex-end',
  },
  modalCancelButton: {
    padding: '0.75rem 1.5rem',
    backgroundColor: 'white',
    color: '#333',
    border: '2px solid #ddd',
    borderRadius: '8px',
    fontSize: '1rem',
    fontWeight: '600',
    cursor: 'pointer',
  },
  modalConfirmButton: {
    padding: '0.75rem 1.5rem',
    backgroundColor: '#dc3545',
    color: 'white',
    border: 'none',
    borderRadius: '8px',
    fontSize: '1rem',
    fontWeight: '600',
    cursor: 'pointer',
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

// Mobile responsive
if (window.innerWidth < 768) {
  styles.twoColumnLayout.gridTemplateColumns = '1fr';
  styles.trackingTimeline.flexDirection = 'column';
  styles.timelineConnector.display = 'none';
}

export default OrderDetail;
