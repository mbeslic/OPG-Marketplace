import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Elements } from '@stripe/react-stripe-js';
import getStripe from '../../config/stripe';
import PaymentForm from '../../components/payment/PaymentForm';
import api from '../../utils/api';
import Spinner from '../../components/common/Spinner';
import Alert from '../../components/common/Alert';

function Payment() {
  const { t } = useTranslation();
  const { orderId } = useParams();
  const navigate = useNavigate();

  const [order, setOrder] = useState(null);
  const [clientSecret, setClientSecret] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchOrderAndCreatePayment();
  }, [orderId]);

  const fetchOrderAndCreatePayment = async () => {
    try {
      // Fetch order details
      const orderRes = await api.get(`/api/orders/${orderId}`);

      if (!orderRes.data.success) {
        setError('Order not found');
        setLoading(false);
        return;
      }

      const orderData = orderRes.data.order;
      setOrder(orderData);

      // Check if payment is needed
      if (orderData.paymentStatus === 'paid') {
        navigate(`/orders/${orderId}`);
        return;
      }

      // Create payment intent
      const paymentRes = await api.post('/api/payments/create-intent', {
        orderId,
      });

      if (paymentRes.data.success) {
        setClientSecret(paymentRes.data.clientSecret);
      } else {
        setError(paymentRes.data.message || 'Failed to initialize payment');
      }
    } catch (err) {
      console.error('Error initializing payment:', err);
      setError(err.response?.data?.message || 'Failed to initialize payment');
    } finally {
      setLoading(false);
    }
  };

  const handlePaymentSuccess = async (paymentIntent) => {
    try {
      // Confirm payment with backend
      const res = await api.post('/api/payments/confirm', {
        paymentIntentId: paymentIntent.id,
      });

      if (res.data.success) {
        // Navigate to success page
        navigate(`/payment/success/${orderId}`);
      } else {
        setError(res.data.message || 'Payment confirmation failed');
      }
    } catch (err) {
      console.error('Error confirming payment:', err);
      setError(err.response?.data?.message || 'Payment confirmation failed');
    }
  };

  const handlePaymentError = (error) => {
    console.error('Payment error:', error);
    setError(error.message || 'Payment failed');
  };

  if (loading) {
    return (
      <div style={styles.loadingContainer}>
        <Spinner />
        <p>{t('payment.loading')}</p>
      </div>
    );
  }

  if (error && !clientSecret) {
    return (
      <div style={styles.container}>
        <Alert type="error" message={error} />
        <button onClick={() => navigate('/orders')} style={styles.backButton}>
          {t('common.backToOrders')}
        </button>
      </div>
    );
  }

  if (!order || !clientSecret) {
    return (
      <div style={styles.container}>
        <Alert type="error" message={t('payment.notFound')} />
      </div>
    );
  }

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <h1 style={styles.title}>{t('payment.title')}</h1>
        <p style={styles.subtitle}>
          {t('payment.orderNumber', { number: order._id.slice(-8).toUpperCase() })}
        </p>
      </div>

      {error && <Alert type="error" message={error} onClose={() => setError('')} />}

      <div style={styles.content}>
        {/* Payment Form */}
        <div style={styles.paymentSection}>
          <Elements stripe={getStripe()}>
            <PaymentForm
              clientSecret={clientSecret}
              orderId={orderId}
              amount={order.totalPrice}
              onSuccess={handlePaymentSuccess}
              onError={handlePaymentError}
            />
          </Elements>
        </div>

        {/* Order Summary */}
        <div style={styles.summarySection}>
          <h2 style={styles.summaryTitle}>{t('checkout.orderSummary')}</h2>

          <div style={styles.summaryItems}>
            {order.items.map((item, index) => (
              <div key={index} style={styles.summaryItem}>
                <div>
                  <p style={styles.itemName}>{item.name}</p>
                  <p style={styles.itemDetails}>
                    {item.quantity} × €{item.price.toFixed(2)}
                  </p>
                </div>
                <p style={styles.itemTotal}>
                  €{(item.quantity * item.price).toFixed(2)}
                </p>
              </div>
            ))}
          </div>

          <div style={styles.divider} />

          <div style={styles.totalRow}>
            <span>{t('orders.total')}:</span>
            <span style={styles.totalAmount}>€{order.totalPrice.toFixed(2)}</span>
          </div>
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
  loadingContainer: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: '60vh',
    gap: '1rem',
  },
  header: {
    marginBottom: '2rem',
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
  content: {
    display: 'grid',
    gridTemplateColumns: '2fr 1fr',
    gap: '2rem',
  },
  paymentSection: {
    minWidth: 0,
  },
  summarySection: {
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
  divider: {
    height: '2px',
    backgroundColor: '#e8f5e9',
    margin: '1rem 0',
  },
  totalRow: {
    display: 'flex',
    justifyContent: 'space-between',
    fontSize: '1.3rem',
    fontWeight: '700',
    color: '#2d5016',
  },
  totalAmount: {
    color: '#4caf50',
  },
  backButton: {
    padding: '1rem 2rem',
    backgroundColor: '#4caf50',
    color: 'white',
    border: 'none',
    borderRadius: '8px',
    fontSize: '1rem',
    fontWeight: '600',
    cursor: 'pointer',
    marginTop: '1rem',
  },
};

// Mobile responsive
if (window.innerWidth < 768) {
  styles.content.gridTemplateColumns = '1fr';
}

export default Payment;
