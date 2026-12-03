import { useState } from 'react';
import PropTypes from 'prop-types';
import { useTranslation } from 'react-i18next';
import { CardElement, useStripe, useElements } from '@stripe/react-stripe-js';
import Alert from '../common/Alert';
import Spinner from '../common/Spinner';

const CARD_ELEMENT_OPTIONS = {
  style: {
    base: {
      color: '#32325d',
      fontFamily: '"Helvetica Neue", Helvetica, sans-serif',
      fontSmoothing: 'antialiased',
      fontSize: '16px',
      '::placeholder': {
        color: '#aab7c4',
      },
    },
    invalid: {
      color: '#fa755a',
      iconColor: '#fa755a',
    },
  },
  hidePostalCode: false,
};

function PaymentForm({ clientSecret, orderId, amount, onSuccess, onError }) {
  const { t } = useTranslation();
  const stripe = useStripe();
  const elements = useElements();

  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState('');
  const [cardComplete, setCardComplete] = useState(false);

  const handleCardChange = (event) => {
    setCardComplete(event.complete);
    if (event.error) {
      setError(event.error.message);
    } else {
      setError('');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!stripe || !elements) {
      return;
    }

    if (!cardComplete) {
      setError(t('payment.errors.incompleteCard'));
      return;
    }

    setProcessing(true);
    setError('');

    try {
      // Confirm card payment
      const { error: stripeError, paymentIntent } = await stripe.confirmCardPayment(
        clientSecret,
        {
          payment_method: {
            card: elements.getElement(CardElement),
          },
        }
      );

      if (stripeError) {
        setError(stripeError.message);
        setProcessing(false);
        if (onError) {
          onError(stripeError);
        }
        return;
      }

      // Payment successful
      if (paymentIntent.status === 'succeeded') {
        if (onSuccess) {
          await onSuccess(paymentIntent);
        }
      } else if (paymentIntent.status === 'requires_action') {
        setError(t('payment.errors.requiresAction'));
        setProcessing(false);
      } else {
        setError(t('payment.errors.failed'));
        setProcessing(false);
      }
    } catch (err) {
      console.error('Payment error:', err);
      setError(err.message || t('payment.errors.failed'));
      setProcessing(false);
      if (onError) {
        onError(err);
      }
    }
  };

  return (
    <form onSubmit={handleSubmit} style={styles.form}>
      <div style={styles.formSection}>
        <h3 style={styles.title}>{t('payment.cardDetails')}</h3>

        {error && <Alert type="error" message={error} onClose={() => setError('')} />}

        <div style={styles.cardContainer}>
          <CardElement
            options={CARD_ELEMENT_OPTIONS}
            onChange={handleCardChange}
          />
        </div>

        <div style={styles.secureNote}>
          <span style={styles.lockIcon}>🔒</span>
          <span>{t('payment.securePayment')}</span>
        </div>

        <div style={styles.amountInfo}>
          <div style={styles.amountRow}>
            <span>{t('payment.amount')}:</span>
            <span style={styles.amountValue}>€{amount.toFixed(2)}</span>
          </div>
        </div>

        <button
          type="submit"
          disabled={!stripe || processing || !cardComplete}
          style={{
            ...styles.submitButton,
            ...((!stripe || processing || !cardComplete) && styles.submitButtonDisabled),
          }}
        >
          {processing ? (
            <>
              <Spinner size="small" />
              <span style={styles.processingText}>{t('payment.processing')}</span>
            </>
          ) : (
            t('payment.pay', { amount: `€${amount.toFixed(2)}` })
          )}
        </button>

        <div style={styles.testModeNote}>
          <p style={styles.testModeText}>
            {t('payment.testMode')}
          </p>
          <p style={styles.testCardInfo}>
            {t('payment.testCard')}: 4242 4242 4242 4242
          </p>
        </div>
      </div>
    </form>
  );
}

PaymentForm.propTypes = {
  clientSecret: PropTypes.string.isRequired,
  orderId: PropTypes.string.isRequired,
  amount: PropTypes.number.isRequired,
  onSuccess: PropTypes.func,
  onError: PropTypes.func,
};

const styles = {
  form: {
    width: '100%',
  },
  formSection: {
    backgroundColor: 'white',
    border: '2px solid #e8f5e9',
    borderRadius: '12px',
    padding: '2rem',
  },
  title: {
    fontSize: '1.5rem',
    color: '#2d5016',
    marginBottom: '1.5rem',
  },
  cardContainer: {
    padding: '1rem',
    border: '2px solid #ddd',
    borderRadius: '8px',
    backgroundColor: '#fafafa',
    marginBottom: '1rem',
  },
  secureNote: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
    fontSize: '0.9rem',
    color: '#666',
    marginBottom: '1.5rem',
  },
  lockIcon: {
    fontSize: '1rem',
  },
  amountInfo: {
    backgroundColor: '#f5f5f5',
    padding: '1rem',
    borderRadius: '8px',
    marginBottom: '1.5rem',
  },
  amountRow: {
    display: 'flex',
    justifyContent: 'space-between',
    fontSize: '1.1rem',
    fontWeight: '600',
    color: '#2d5016',
  },
  amountValue: {
    fontSize: '1.3rem',
  },
  submitButton: {
    width: '100%',
    padding: '1rem 2rem',
    backgroundColor: '#4caf50',
    color: 'white',
    border: 'none',
    borderRadius: '8px',
    fontSize: '1.1rem',
    fontWeight: '600',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '0.5rem',
    transition: 'background-color 0.2s',
  },
  submitButtonDisabled: {
    backgroundColor: '#ccc',
    cursor: 'not-allowed',
  },
  processingText: {
    marginLeft: '0.5rem',
  },
  testModeNote: {
    marginTop: '1.5rem',
    padding: '1rem',
    backgroundColor: '#fff9e6',
    border: '1px solid #ffd966',
    borderRadius: '8px',
  },
  testModeText: {
    fontSize: '0.9rem',
    color: '#856404',
    margin: '0 0 0.5rem 0',
    fontWeight: '600',
  },
  testCardInfo: {
    fontSize: '0.85rem',
    color: '#666',
    margin: 0,
    fontFamily: 'monospace',
  },
};

export default PaymentForm;
