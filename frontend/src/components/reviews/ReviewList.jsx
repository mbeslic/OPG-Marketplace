import { useState, useEffect } from 'react';
import PropTypes from 'prop-types';
import { useTranslation } from 'react-i18next';
import ReviewItem from './ReviewItem';
import RatingDistribution from './RatingDistribution';
import Spinner from '../common/Spinner';
import api from '../../utils/api';

function ReviewList({ productId, onHelpful, onUnhelpful, onDelete, onEdit, onResponse }) {
  const { t } = useTranslation();
  const [reviews, setReviews] = useState([]);
  const [stats, setStats] = useState({ averageRating: 0, totalReviews: 0 });
  const [distribution, setDistribution] = useState({});
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState({
    rating: null,
    verified: null,
    sortBy: 'createdAt',
    order: 'desc',
  });
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  useEffect(() => {
    fetchReviews();
    fetchStats();
  }, [productId, filter, page]);

  const fetchReviews = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams({
        page,
        limit: 10,
        sortBy: filter.sortBy,
        order: filter.order,
      });

      if (filter.rating) params.append('rating', filter.rating);
      if (filter.verified) params.append('verified', filter.verified);

      const res = await api.get(`/api/reviews/product/${productId}?${params.toString()}`);

      if (res.data.success) {
        setReviews(res.data.reviews);
        setTotalPages(res.data.pages);
        if (res.data.stats) {
          setStats({
            averageRating: res.data.stats.averageRating || 0,
            totalReviews: res.data.stats.totalReviews || 0,
          });
        }
      }
    } catch (error) {
      console.error('Error fetching reviews:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchStats = async () => {
    try {
      const res = await api.get(`/api/reviews/product/${productId}/stats`);
      if (res.data.success) {
        setStats({
          averageRating: res.data.stats.averageRating || 0,
          totalReviews: res.data.stats.totalReviews || 0,
        });
        setDistribution(res.data.stats.distribution || {});
      }
    } catch (error) {
      console.error('Error fetching stats:', error);
    }
  };

  const handleFilterByRating = (rating) => {
    setFilter({ ...filter, rating: filter.rating === rating ? null : rating });
    setPage(1);
  };

  const handleSortChange = (e) => {
    const [sortBy, order] = e.target.value.split('-');
    setFilter({ ...filter, sortBy, order });
    setPage(1);
  };

  return (
    <div style={styles.container}>
      <h2 style={styles.title}>{t('reviews.customerReviews')}</h2>

      <div style={styles.topSection}>
        {/* Rating Distribution */}
        <div style={styles.distributionSection}>
          <RatingDistribution
            distribution={distribution}
            totalReviews={stats.totalReviews}
            averageRating={stats.averageRating}
            onFilterByRating={handleFilterByRating}
          />
        </div>

        {/* Filters */}
        <div style={styles.filtersSection}>
          <div style={styles.filterGroup}>
            <label style={styles.filterLabel}>{t('reviews.sortBy')}:</label>
            <select
              value={`${filter.sortBy}-${filter.order}`}
              onChange={handleSortChange}
              style={styles.select}
            >
              <option value="createdAt-desc">{t('reviews.sort.recent')}</option>
              <option value="createdAt-asc">{t('reviews.sort.oldest')}</option>
              <option value="rating-desc">{t('reviews.sort.highestRating')}</option>
              <option value="rating-asc">{t('reviews.sort.lowestRating')}</option>
              <option value="helpfulCount-desc">{t('reviews.sort.mostHelpful')}</option>
            </select>
          </div>

          <div style={styles.filterGroup}>
            <label style={styles.filterLabel}>{t('reviews.filter')}:</label>
            <select
              value={filter.verified || ''}
              onChange={(e) => {
                setFilter({ ...filter, verified: e.target.value || null });
                setPage(1);
              }}
              style={styles.select}
            >
              <option value="">{t('reviews.allReviews')}</option>
              <option value="true">{t('reviews.verifiedOnly')}</option>
            </select>
          </div>

          {filter.rating && (
            <button
              onClick={() => setFilter({ ...filter, rating: null })}
              style={styles.clearFilter}
            >
              {t('reviews.clearFilter', { rating: filter.rating })} 
            </button>
          )}
        </div>
      </div>

      {/* Reviews List */}
      {loading ? (
        <Spinner />
      ) : reviews.length === 0 ? (
        <div style={styles.empty}>
          <p style={styles.emptyIcon}>💭</p>
          <p style={styles.emptyText}>
            {filter.rating
              ? t('reviews.noRatingReviews', { rating: filter.rating })
              : t('reviews.noReviews')}
          </p>
        </div>
      ) : (
        <>
          <div style={styles.reviewsList}>
            {reviews.map((review) => (
              <ReviewItem
                key={review._id}
                review={review}
                onHelpful={onHelpful}
                onUnhelpful={onUnhelpful}
                onDelete={onDelete}
                onEdit={onEdit}
                onResponse={onResponse}
              />
            ))}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div style={styles.pagination}>
              <button
                onClick={() => setPage(page - 1)}
                disabled={page === 1}
                style={{
                  ...styles.pageButton,
                  ...(page === 1 ? styles.pageButtonDisabled : {}),
                }}
              >
                {t('common.previous')}
              </button>
              <span style={styles.pageInfo}>
                {t('common.page')} {page} {t('common.of')} {totalPages}
              </span>
              <button
                onClick={() => setPage(page + 1)}
                disabled={page === totalPages}
                style={{
                  ...styles.pageButton,
                  ...(page === totalPages ? styles.pageButtonDisabled : {}),
                }}
              >
                {t('common.next')}
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}

ReviewList.propTypes = {
  productId: PropTypes.string.isRequired,
  onHelpful: PropTypes.func.isRequired,
  onUnhelpful: PropTypes.func.isRequired,
  onDelete: PropTypes.func.isRequired,
  onEdit: PropTypes.func.isRequired,
  onResponse: PropTypes.func,
};

const styles = {
  container: {
    marginTop: '2rem',
  },
  title: {
    fontSize: '2rem',
    color: '#2d5016',
    marginBottom: '1.5rem',
  },
  topSection: {
    display: 'grid',
    gridTemplateColumns: '350px 1fr',
    gap: '2rem',
    marginBottom: '2rem',
  },
  distributionSection: {
    minWidth: '300px',
  },
  filtersSection: {
    display: 'flex',
    flexDirection: 'column',
    gap: '1rem',
  },
  filterGroup: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.5rem',
  },
  filterLabel: {
    fontSize: '0.95rem',
    fontWeight: '600',
    color: '#333',
  },
  select: {
    padding: '0.75rem',
    fontSize: '1rem',
    border: '2px solid #ddd',
    borderRadius: '4px',
    backgroundColor: 'white',
    cursor: 'pointer',
  },
  clearFilter: {
    padding: '0.75rem',
    backgroundColor: '#f44336',
    color: 'white',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer',
    fontSize: '0.95rem',
    fontWeight: '600',
  },
  reviewsList: {
    marginTop: '2rem',
  },
  empty: {
    textAlign: 'center',
    padding: '4rem 2rem',
    backgroundColor: '#f9f9f9',
    borderRadius: '8px',
    marginTop: '2rem',
  },
  emptyIcon: {
    fontSize: '4rem',
    margin: '0 0 1rem 0',
  },
  emptyText: {
    fontSize: '1.2rem',
    color: '#999',
    margin: 0,
  },
  pagination: {
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    gap: '1rem',
    marginTop: '2rem',
    padding: '1rem',
  },
  pageButton: {
    padding: '0.75rem 1.5rem',
    backgroundColor: '#4caf50',
    color: 'white',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer',
    fontSize: '1rem',
    fontWeight: '600',
  },
  pageButtonDisabled: {
    backgroundColor: '#ccc',
    cursor: 'not-allowed',
  },
  pageInfo: {
    fontSize: '1rem',
    color: '#666',
  },
};

export default ReviewList;
