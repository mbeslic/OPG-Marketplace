import { useState } from 'react';
import PropTypes from 'prop-types';
import StarRating from './StarRating';
import { useAuth } from '../../hooks/useAuth';

function ReviewItem({ review, onHelpful, onUnhelpful, onDelete, onEdit, onResponse }) {
  const { user, isAuthenticated } = useAuth();
  const [showResponseForm, setShowResponseForm] = useState(false);
  const [responseText, setResponseText] = useState('');

  const isOwner = isAuthenticated && user?.id === review.user?._id;
  const hasMarkedHelpful = isAuthenticated && review.helpful?.includes(user?.id);

  const getTimeAgo = (date) => {
    const seconds = Math.floor((new Date() - new Date(date)) / 1000);
    const intervals = {
      year: 31536000,
      month: 2592000,
      week: 604800,
      day: 86400,
      hour: 3600,
      minute: 60,
    };

    for (const [unit, secondsInUnit] of Object.entries(intervals)) {
      const interval = Math.floor(seconds / secondsInUnit);
      if (interval >= 1) {
        return `${interval} ${unit}${interval > 1 ? 's' : ''} ago`;
      }
    }
    return 'Just now';
  };

  const handleHelpfulClick = () => {
    if (hasMarkedHelpful) {
      onUnhelpful(review._id);
    } else {
      onHelpful(review._id);
    }
  };

  const handleResponseSubmit = (e) => {
    e.preventDefault();
    if (responseText.trim()) {
      onResponse(review._id, responseText);
      setResponseText('');
      setShowResponseForm(false);
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <div style={styles.userInfo}>
          <div style={styles.avatar}>{review.user?.name?.charAt(0).toUpperCase()}</div>
          <div>
            <div style={styles.userName}>
              {review.user?.name}
              {review.verified && (
                <span style={styles.verifiedBadge} title="Verified Purchase">
                   Verified Purchase
                </span>
              )}
            </div>
            <div style={styles.date}>{getTimeAgo(review.createdAt)}</div>
          </div>
        </div>
        <StarRating rating={review.rating} size="small" />
      </div>

      <div style={styles.content}>
        <h4 style={styles.title}>{review.title}</h4>
        <p style={styles.comment}>{review.comment}</p>
      </div>

      {/* Review Images */}
      {review.images && review.images.length > 0 && (
        <div style={styles.images}>
          {review.images.map((image, index) => (
            <img
              key={index}
              src={image}
              alt={`Review ${index + 1}`}
              style={styles.image}
            />
          ))}
        </div>
      )}

      {/* Farmer Response */}
      {review.response && (
        <div style={styles.response}>
          <div style={styles.responseHeader}>
            <strong>Response from {review.response.respondedBy?.name || 'Farmer'}</strong>
            <span style={styles.responseDate}>
              {getTimeAgo(review.response.respondedAt)}
            </span>
          </div>
          <p style={styles.responseText}>{review.response.text}</p>
        </div>
      )}

      {/* Actions */}
      <div style={styles.actions}>
        <button
          onClick={handleHelpfulClick}
          style={{
            ...styles.helpfulButton,
            ...(hasMarkedHelpful ? styles.helpfulButtonActive : {}),
          }}
          disabled={!isAuthenticated}
        >
          =M Helpful ({review.helpfulCount || 0})
        </button>

        {isOwner && (
          <>
            <button onClick={() => onEdit(review)} style={styles.actionButton}>
              Edit
            </button>
            <button onClick={() => onDelete(review._id)} style={styles.deleteButton}>
              Delete
            </button>
          </>
        )}

        {isAuthenticated && user?.role === 'farmer' && !review.response && (
          <button
            onClick={() => setShowResponseForm(!showResponseForm)}
            style={styles.actionButton}
          >
            Respond
          </button>
        )}
      </div>

      {/* Response Form */}
      {showResponseForm && (
        <form onSubmit={handleResponseSubmit} style={styles.responseForm}>
          <textarea
            value={responseText}
            onChange={(e) => setResponseText(e.target.value)}
            placeholder="Write your response..."
            rows={3}
            style={styles.responseTextarea}
            maxLength={500}
            required
          />
          <div style={styles.responseFormActions}>
            <button
              type="button"
              onClick={() => setShowResponseForm(false)}
              style={styles.cancelButton}
            >
              Cancel
            </button>
            <button type="submit" style={styles.submitButton}>
              Submit Response
            </button>
          </div>
        </form>
      )}
    </div>
  );
}

ReviewItem.propTypes = {
  review: PropTypes.object.isRequired,
  onHelpful: PropTypes.func.isRequired,
  onUnhelpful: PropTypes.func.isRequired,
  onDelete: PropTypes.func.isRequired,
  onEdit: PropTypes.func.isRequired,
  onResponse: PropTypes.func,
};

const styles = {
  container: {
    backgroundColor: 'white',
    padding: '1.5rem',
    borderRadius: '8px',
    border: '1px solid #ddd',
    marginBottom: '1rem',
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: '1rem',
  },
  userInfo: {
    display: 'flex',
    gap: '0.75rem',
    alignItems: 'center',
  },
  avatar: {
    width: '40px',
    height: '40px',
    borderRadius: '50%',
    backgroundColor: '#4caf50',
    color: 'white',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '1.2rem',
    fontWeight: 'bold',
  },
  userName: {
    fontWeight: '600',
    color: '#333',
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
  },
  verifiedBadge: {
    fontSize: '0.75rem',
    color: '#4caf50',
    backgroundColor: '#e8f5e9',
    padding: '0.2rem 0.5rem',
    borderRadius: '4px',
  },
  date: {
    fontSize: '0.85rem',
    color: '#999',
  },
  content: {
    marginBottom: '1rem',
  },
  title: {
    fontSize: '1.1rem',
    fontWeight: '600',
    color: '#333',
    margin: '0 0 0.5rem 0',
  },
  comment: {
    fontSize: '0.95rem',
    color: '#555',
    lineHeight: '1.6',
    margin: 0,
  },
  images: {
    display: 'flex',
    gap: '0.5rem',
    marginBottom: '1rem',
    flexWrap: 'wrap',
  },
  image: {
    width: '100px',
    height: '100px',
    objectFit: 'cover',
    borderRadius: '4px',
    border: '1px solid #ddd',
  },
  response: {
    backgroundColor: '#f9f9f9',
    padding: '1rem',
    borderRadius: '6px',
    marginTop: '1rem',
    marginBottom: '1rem',
    borderLeft: '3px solid #4caf50',
  },
  responseHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    marginBottom: '0.5rem',
    fontSize: '0.9rem',
  },
  responseDate: {
    color: '#999',
    fontSize: '0.85rem',
  },
  responseText: {
    margin: 0,
    fontSize: '0.95rem',
    color: '#555',
  },
  actions: {
    display: 'flex',
    gap: '0.75rem',
    flexWrap: 'wrap',
  },
  helpfulButton: {
    padding: '0.5rem 1rem',
    fontSize: '0.9rem',
    backgroundColor: 'white',
    color: '#666',
    border: '1px solid #ddd',
    borderRadius: '4px',
    cursor: 'pointer',
    fontWeight: '500',
    transition: 'all 0.2s',
  },
  helpfulButtonActive: {
    backgroundColor: '#e8f5e9',
    color: '#4caf50',
    borderColor: '#4caf50',
  },
  actionButton: {
    padding: '0.5rem 1rem',
    fontSize: '0.9rem',
    backgroundColor: 'white',
    color: '#4caf50',
    border: '1px solid #4caf50',
    borderRadius: '4px',
    cursor: 'pointer',
    fontWeight: '500',
  },
  deleteButton: {
    padding: '0.5rem 1rem',
    fontSize: '0.9rem',
    backgroundColor: 'white',
    color: '#f44336',
    border: '1px solid #f44336',
    borderRadius: '4px',
    cursor: 'pointer',
    fontWeight: '500',
  },
  responseForm: {
    marginTop: '1rem',
    padding: '1rem',
    backgroundColor: '#f9f9f9',
    borderRadius: '6px',
  },
  responseTextarea: {
    width: '100%',
    padding: '0.75rem',
    fontSize: '0.95rem',
    border: '1px solid #ddd',
    borderRadius: '4px',
    resize: 'vertical',
    fontFamily: 'inherit',
    marginBottom: '0.75rem',
  },
  responseFormActions: {
    display: 'flex',
    gap: '0.75rem',
    justifyContent: 'flex-end',
  },
  cancelButton: {
    padding: '0.5rem 1rem',
    fontSize: '0.9rem',
    backgroundColor: 'white',
    color: '#666',
    border: '1px solid #ddd',
    borderRadius: '4px',
    cursor: 'pointer',
  },
  submitButton: {
    padding: '0.5rem 1rem',
    fontSize: '0.9rem',
    backgroundColor: '#4caf50',
    color: 'white',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer',
    fontWeight: '500',
  },
};

export default ReviewItem;
