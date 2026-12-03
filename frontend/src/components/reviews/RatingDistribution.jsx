import PropTypes from 'prop-types';
import StarRating from './StarRating';

function RatingDistribution({ distribution = {}, totalReviews = 0, averageRating = 0, onFilterByRating }) {
  const ratings = [5, 4, 3, 2, 1];

  const getPercentage = (count) => {
    if (totalReviews === 0) return 0;
    return ((count / totalReviews) * 100).toFixed(1);
  };

  return (
    <div style={styles.container}>
      <div style={styles.summary}>
        <div style={styles.averageSection}>
          <div style={styles.averageNumber}>{averageRating.toFixed(1)}</div>
          <StarRating rating={averageRating} size="medium" />
          <div style={styles.totalReviews}>
            {totalReviews} {totalReviews === 1 ? 'review' : 'reviews'}
          </div>
        </div>
      </div>

      <div style={styles.distribution}>
        {ratings.map((rating) => {
          const count = distribution[rating] || 0;
          const percentage = getPercentage(count);

          return (
            <div
              key={rating}
              style={styles.distributionRow}
              onClick={() => onFilterByRating && onFilterByRating(rating)}
            >
              <div style={styles.ratingLabel}>
                {rating} <span style={styles.star}></span>
              </div>
              <div style={styles.barContainer}>
                <div
                  style={{
                    ...styles.bar,
                    width: `${percentage}%`,
                  }}
                ></div>
              </div>
              <div style={styles.count}>{count}</div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

RatingDistribution.propTypes = {
  distribution: PropTypes.object,
  totalReviews: PropTypes.number,
  averageRating: PropTypes.number,
  onFilterByRating: PropTypes.func,
};

const styles = {
  container: {
    padding: '1.5rem',
    backgroundColor: '#f9f9f9',
    borderRadius: '8px',
    border: '1px solid #ddd',
  },
  summary: {
    marginBottom: '1.5rem',
    textAlign: 'center',
  },
  averageSection: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '0.5rem',
  },
  averageNumber: {
    fontSize: '3rem',
    fontWeight: 'bold',
    color: '#2d5016',
  },
  totalReviews: {
    fontSize: '0.9rem',
    color: '#666',
  },
  distribution: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.5rem',
  },
  distributionRow: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.75rem',
    cursor: 'pointer',
    padding: '0.25rem',
    borderRadius: '4px',
    transition: 'background-color 0.2s',
  },
  ratingLabel: {
    minWidth: '3rem',
    fontSize: '0.9rem',
    color: '#666',
    display: 'flex',
    alignItems: 'center',
    gap: '0.25rem',
  },
  star: {
    color: '#ffc107',
  },
  barContainer: {
    flex: 1,
    height: '8px',
    backgroundColor: '#e0e0e0',
    borderRadius: '4px',
    overflow: 'hidden',
  },
  bar: {
    height: '100%',
    backgroundColor: '#ffc107',
    transition: 'width 0.3s ease',
  },
  count: {
    minWidth: '2rem',
    textAlign: 'right',
    fontSize: '0.9rem',
    color: '#666',
  },
};

export default RatingDistribution;
