import { useState } from 'react';
import PropTypes from 'prop-types';
import { useTranslation } from 'react-i18next';
import StarRating from './StarRating';
import Alert from '../common/Alert';

function ReviewForm({ productId, orderId, onSubmit, onCancel, initialData = null }) {
  const { t } = useTranslation();
  const [formData, setFormData] = useState({
    rating: initialData?.rating || 0,
    title: initialData?.title || '',
    comment: initialData?.comment || '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    // Validation
    if (formData.rating === 0) {
      setError(t('reviews.errors.selectRating'));
      return;
    }

    if (!formData.title.trim()) {
      setError(t('reviews.errors.titleRequired'));
      return;
    }

    if (!formData.comment.trim()) {
      setError(t('reviews.errors.commentRequired'));
      return;
    }

    if (formData.comment.length < 10) {
      setError(t('reviews.errors.commentTooShort'));
      return;
    }

    setLoading(true);

    try {
      await onSubmit({
        product: productId,
        order: orderId,
        ...formData,
      });
    } catch (err) {
      setError(err.response?.data?.message || t('reviews.errors.submitFailed'));
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} style={styles.form}>
      <h3 style={styles.title}>{initialData ? t('reviews.editReview') : t('reviews.writeReview')}</h3>

      {error && <Alert type="error" message={error} onClose={() => setError('')} />}

      {/* Rating */}
      <div style={styles.field}>
        <label style={styles.label}>
          {t('reviews.yourRating')} <span style={styles.required}>*</span>
        </label>
        <StarRating
          rating={formData.rating}
          onRatingChange={(rating) => setFormData({ ...formData, rating })}
          interactive={true}
          size="large"
        />
      </div>

      {/* Title */}
      <div style={styles.field}>
        <label style={styles.label}>
          {t('reviews.title')} <span style={styles.required}>*</span>
        </label>
        <input
          type="text"
          value={formData.title}
          onChange={(e) => setFormData({ ...formData, title: e.target.value })}
          placeholder={t('reviews.titlePlaceholder')}
          maxLength={100}
          style={styles.input}
          required
        />
        <div style={styles.charCount}>{formData.title.length}/100</div>
      </div>

      {/* Comment */}
      <div style={styles.field}>
        <label style={styles.label}>
          {t('reviews.comment')} <span style={styles.required}>*</span>
        </label>
        <textarea
          value={formData.comment}
          onChange={(e) => setFormData({ ...formData, comment: e.target.value })}
          placeholder={t('reviews.commentPlaceholder')}
          maxLength={1000}
          rows={6}
          style={styles.textarea}
          required
        />
        <div style={styles.charCount}>{formData.comment.length}/1000</div>
      </div>

      {/* Buttons */}
      <div style={styles.buttons}>
        <button
          type="button"
          onClick={onCancel}
          style={styles.cancelButton}
          disabled={loading}
        >
          {t('common.cancel')}
        </button>
        <button
          type="submit"
          style={styles.submitButton}
          disabled={loading}
        >
          {loading ? t('reviews.submitting') : initialData ? t('reviews.updateReview') : t('reviews.submitReview')}
        </button>
      </div>
    </form>
  );
}

ReviewForm.propTypes = {
  productId: PropTypes.string.isRequired,
  orderId: PropTypes.string.isRequired,
  onSubmit: PropTypes.func.isRequired,
  onCancel: PropTypes.func.isRequired,
  initialData: PropTypes.object,
};

const styles = {
  form: {
    backgroundColor: 'white',
    padding: '2rem',
    borderRadius: '8px',
    border: '2px solid #4caf50',
    marginBottom: '2rem',
  },
  title: {
    fontSize: '1.5rem',
    color: '#2d5016',
    marginBottom: '1.5rem',
  },
  field: {
    marginBottom: '1.5rem',
  },
  label: {
    display: 'block',
    marginBottom: '0.5rem',
    fontWeight: '600',
    color: '#333',
  },
  required: {
    color: '#f44336',
  },
  input: {
    width: '100%',
    padding: '0.75rem',
    fontSize: '1rem',
    border: '2px solid #ddd',
    borderRadius: '4px',
    outline: 'none',
    transition: 'border-color 0.2s',
  },
  textarea: {
    width: '100%',
    padding: '0.75rem',
    fontSize: '1rem',
    border: '2px solid #ddd',
    borderRadius: '4px',
    outline: 'none',
    resize: 'vertical',
    fontFamily: 'inherit',
    transition: 'border-color 0.2s',
  },
  charCount: {
    textAlign: 'right',
    fontSize: '0.85rem',
    color: '#999',
    marginTop: '0.25rem',
  },
  buttons: {
    display: 'flex',
    gap: '1rem',
    justifyContent: 'flex-end',
  },
  cancelButton: {
    padding: '0.75rem 1.5rem',
    fontSize: '1rem',
    backgroundColor: '#f5f5f5',
    color: '#333',
    border: '2px solid #ddd',
    borderRadius: '4px',
    cursor: 'pointer',
    fontWeight: '600',
    transition: 'background-color 0.2s',
  },
  submitButton: {
    padding: '0.75rem 1.5rem',
    fontSize: '1rem',
    backgroundColor: '#4caf50',
    color: 'white',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer',
    fontWeight: '600',
    transition: 'background-color 0.2s',
  },
};

export default ReviewForm;
