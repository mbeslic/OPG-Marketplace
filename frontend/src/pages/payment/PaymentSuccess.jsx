import { useEffect, useState } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import api from '../../utils/api';
import Spinner from '../../components/common/Spinner';

function PaymentSuccess() {
  const { t } = useTranslation();
  const { orderId } = useParams();
  const navigate = useNavigate();

  const [order, setOrder] = useState(null);
  const [payment, setPayment] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchOrderAndPayment();
  }, [orderId]);

  const fetchOrderAndPayment = async () => {
    try {
      // Fetch order
      const orderRes = await api.get(`/api/orders/${orderId}`);
      if (orderRes.data.success) {
        setOrder(orderRes.data.order);
      }

      // Fetch payment
      const paymentRes = await api.get(`/api/payments/order/${orderId}`);
      if (paymentRes.data.success) {
        setPayment(paymentRes.data.payment);
      }
    } catch (err) {
      console.error('Error fetching order/payment:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div style={styles.loadingContainer}>
        <Spinner />
      </div>
    );
  }

  return (
    <div style={styles.container}>
      <div style={styles.successCard}>
        <div style={styles.successIcon}>✓</div>

        <h1 style={styles.title}>{t('payment.success.title')}</h1>
        <p style={styles.subtitle}>{t('payment.success.subtitle')}</p>

        {order && (
          <div style={styles.orderInfo}>
            <div style={styles.infoRow}>
              <span style={styles.label}>{t('payment.success.orderNumber')}:</span>
              <span style={styles.value}>#{order._id.slice(-8).toUpperCase()}</span>
            </div>

            <div style={styles.infoRow}>
              <span style={styles.label}>{t('payment.success.amount')}:</span>
              <span style={styles.valueAmount}>€{order.totalPrice.toFixed(2)}</span>
            </div>

            <div style={styles.infoRow}>
              <span style={styles.label}>{t('payment.success.status')}:</span>
              <span style={styles.valueSuccess}>{t('orders.status.confirmed')}</span>
            </div>

            {payment?.paymentDetails?.receiptUrl && (
              <div style={styles.receiptRow}>
                <a
                  href={payment.paymentDetails.receiptUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={styles.receiptLink}
                >
                  {t('payment.success.viewReceipt')} →
                </a>
              </div>
            )}
          </div>
        )}

        <div style={styles.nextSteps}>
          <h3 style={styles.nextStepsTitle}>{t('payment.success.nextSteps')}</h3>
          <ul style={styles.stepsList}>
            <li>{t('payment.success.step1')}</li>
            <li>{t('payment.success.step2')}</li>
            <li>{t('payment.success.step3')}</li>
          </ul>
        </div>

        <div style={styles.actions}>
          <Link to={`/orders/${orderId}`} style={styles.primaryButton}>
            {t('payment.success.viewOrder')}
          </Link>
          <Link to="/products" style={styles.secondaryButton}>
            {t('payment.success.continueShopping')}
          </Link>
        </div>
      </div>
    </div>
  );
}

const styles = {
  container: {
    maxWidth: '700px',
    margin: '0 auto',
    padding: '2rem',
    minHeight: '60vh',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadingContainer: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: '60vh',
  },
  successCard: {
    backgroundColor: 'white',
    border: '2px solid #4caf50',
    borderRadius: '16px',
    padding: '3rem 2rem',
    textAlign: 'center',
    width: '100%',
  },
  successIcon: {
    width: '80px',
    height: '80px',
    margin: '0 auto 1.5rem',
    backgroundColor: '#4caf50',
    color: 'white',
    borderRadius: '50%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '3rem',
    fontWeight: 'bold',
  },
  title: {
    fontSize: '2rem',
    color: '#2d5016',
    marginBottom: '0.5rem',
  },
  subtitle: {
    fontSize: '1.1rem',
    color: '#666',
    marginBottom: '2rem',
  },
  orderInfo: {
    backgroundColor: '#f9f9f9',
    padding: '1.5rem',
    borderRadius: '8px',
    marginBottom: '2rem',
    textAlign: 'left',
  },
  infoRow: {
    display: 'flex',
    justifyContent: 'space-between',
    marginBottom: '0.75rem',
    paddingBottom: '0.75rem',
    borderBottom: '1px solid #e0e0e0',
  },
  label: {
    color: '#666',
    fontWeight: '500',
  },
  value: {
    color: '#333',
    fontWeight: '600',
  },
  valueAmount: {
    color: '#4caf50',
    fontSize: '1.2rem',
    fontWeight: '700',
  },
  valueSuccess: {
    color: '#4caf50',
    fontWeight: '600',
  },
  receiptRow: {
    marginTop: '1rem',
    paddingTop: '1rem',
    borderTop: '1px solid #e0e0e0',
  },
  receiptLink: {
    color: '#4caf50',
    textDecoration: 'none',
    fontWeight: '600',
    fontSize: '0.95rem',
  },
  nextSteps: {
    textAlign: 'left',
    marginBottom: '2rem',
  },
  nextStepsTitle: {
    fontSize: '1.2rem',
    color: '#2d5016',
    marginBottom: '1rem',
  },
  stepsList: {
    paddingLeft: '1.5rem',
    color: '#666',
    lineHeight: '1.8',
  },
  actions: {
    display: 'flex',
    gap: '1rem',
    flexWrap: 'wrap',
    justifyContent: 'center',
  },
  primaryButton: {
    flex: '1',
    minWidth: '200px',
    padding: '1rem 2rem',
    backgroundColor: '#4caf50',
    color: 'white',
    border: 'none',
    borderRadius: '8px',
    fontSize: '1rem',
    fontWeight: '600',
    textDecoration: 'none',
    display: 'inline-block',
    textAlign: 'center',
    cursor: 'pointer',
  },
  secondaryButton: {
    flex: '1',
    minWidth: '200px',
    padding: '1rem 2rem',
    backgroundColor: 'white',
    color: '#4caf50',
    border: '2px solid #4caf50',
    borderRadius: '8px',
    fontSize: '1rem',
    fontWeight: '600',
    textDecoration: 'none',
    display: 'inline-block',
    textAlign: 'center',
    cursor: 'pointer',
  },
};

export default PaymentSuccess;
