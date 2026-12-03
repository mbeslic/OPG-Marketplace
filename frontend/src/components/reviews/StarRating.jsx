import { useState } from 'react';
import PropTypes from 'prop-types';

function StarRating({ rating = 0, onRatingChange, interactive = false, size = 'medium', showCount = false, reviewCount = 0 }) {
  const [hoveredRating, setHoveredRating] = useState(0);

  const sizes = {
    small: '1rem',
    medium: '1.5rem',
    large: '2rem',
  };

  const handleClick = (value) => {
    if (interactive && onRatingChange) {
      onRatingChange(value);
    }
  };

  const handleMouseEnter = (value) => {
    if (interactive) {
      setHoveredRating(value);
    }
  };

  const handleMouseLeave = () => {
    if (interactive) {
      setHoveredRating(0);
    }
  };

  const displayRating = hoveredRating || rating;

  const renderStar = (index) => {
    const filled = index <= displayRating;
    const halfFilled = index - 0.5 <= displayRating && index > displayRating;

    return (
      <span
        key={index}
        onClick={() => handleClick(index)}
        onMouseEnter={() => handleMouseEnter(index)}
        onMouseLeave={handleMouseLeave}
        style={{
          ...styles.star,
          fontSize: sizes[size],
          cursor: interactive ? 'pointer' : 'default',
          color: filled ? '#ffc107' : halfFilled ? '#ffc107' : '#ddd',
        }}
      >
        {filled ? '' : halfFilled ? '' : ''}
      </span>
    );
  };

  return (
    <div style={styles.container}>
      <div style={styles.stars}>
        {[1, 2, 3, 4, 5].map((index) => renderStar(index))}
      </div>
      {showCount && reviewCount > 0 && (
        <span style={styles.count}>
          {rating.toFixed(1)} ({reviewCount} {reviewCount === 1 ? 'review' : 'reviews'})
        </span>
      )}
    </div>
  );
}

StarRating.propTypes = {
  rating: PropTypes.number,
  onRatingChange: PropTypes.func,
  interactive: PropTypes.bool,
  size: PropTypes.oneOf(['small', 'medium', 'large']),
  showCount: PropTypes.bool,
  reviewCount: PropTypes.number,
};

const styles = {
  container: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
  },
  stars: {
    display: 'flex',
    gap: '0.1rem',
  },
  star: {
    transition: 'color 0.2s',
    userSelect: 'none',
  },
  count: {
    fontSize: '0.9rem',
    color: '#666',
  },
};

export default StarRating;
