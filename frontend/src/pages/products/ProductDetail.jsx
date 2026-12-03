import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../../hooks/useAuth';
import { useCart } from '../../hooks/useCart';
import { useReviews } from '../../hooks/useReviews';
import api from '../../utils/api';
import Spinner from '../../components/common/Spinner';
import Alert from '../../components/common/Alert';
import Breadcrumbs from '../../components/common/Breadcrumbs';
import BackButton from '../../components/common/BackButton';
import { getImageUrl, getCategoryPlaceholder } from '../../utils/imageUrl';
import StarRating from '../../components/reviews/StarRating';
import ReviewList from '../../components/reviews/ReviewList';
import ReviewForm from '../../components/reviews/ReviewForm';

function ProductDetail() {
  const { t } = useTranslation();
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();
  const { addToCart } = useCart();
  const {
    createReview,
    updateReview,
    deleteReview,
    markHelpful,
    unmarkHelpful,
    addResponse,
    canReview,
  } = useReviews();

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [addingToCart, setAddingToCart] = useState(false);

  // Review states
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [editingReview, setEditingReview] = useState(null);
  const [canWriteReview, setCanWriteReview] = useState({ canReview: false, reason: null, order: null });
  const [reviewKey, setReviewKey] = useState(0);

  useEffect(() => {
    fetchProduct();
    checkReviewEligibility();
  }, [id]);

  const fetchProduct = async () => {
    try {
      setLoading(true);
      const res = await api.get(`/api/products/${id}`);
      setProduct(res.data.product);
    } catch (err) {
      setError(t('productDetail.loadError'));
      console.error('Error fetching product:', err);
    } finally {
      setLoading(false);
    }
  };

  const checkReviewEligibility = async () => {
    if (isAuthenticated && user?.role === 'customer') {
      const result = await canReview(id);
      setCanWriteReview(result);
    }
  };

  const handleSubmitReview = async (reviewData) => {
    try {
      if (editingReview) {
        await updateReview(editingReview._id, reviewData);
        setSuccess(t('productDetail.reviewUpdated'));
      } else {
        await createReview(reviewData);
        setSuccess(t('productDetail.reviewSubmitted'));
      }
      setShowReviewForm(false);
      setEditingReview(null);
      setReviewKey(prev => prev + 1);
      checkReviewEligibility();
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      console.error('Error submitting review:', err);
    }
  };

  const handleEditReview = (review) => {
    setEditingReview(review);
    setShowReviewForm(true);
  };

  const handleDeleteReview = async (reviewId) => {
    if (window.confirm(t('productDetail.reviewDeleteConfirm'))) {
      try {
        await deleteReview(reviewId);
        setSuccess(t('productDetail.reviewDeleted'));
        setReviewKey(prev => prev + 1);
        checkReviewEligibility();
        setTimeout(() => setSuccess(''), 3000);
      } catch (err) {
        setError(t('productDetail.reviewDeleteError'));
      }
    }
  };

  const handleHelpful = async (reviewId) => {
    try {
      await markHelpful(reviewId);
      setReviewKey(prev => prev + 1);
    } catch (err) {
      console.error('Error marking helpful:', err);
    }
  };

  const handleUnhelpful = async (reviewId) => {
    try {
      await unmarkHelpful(reviewId);
      setReviewKey(prev => prev + 1);
    } catch (err) {
      console.error('Error unmarking helpful:', err);
    }
  };

  const handleAddResponse = async (reviewId, text) => {
    try {
      await addResponse(reviewId, text);
      setSuccess(t('productDetail.responseAdded'));
      setReviewKey(prev => prev + 1);
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(t('productDetail.responseError'));
    }
  };

  const getCategoryIcon = (category) => {
    const icons = {
      vegetables: '🥕',
      fruits: '🍎',
      dairy: '🧀',
      meat: '🥩',
      eggs: '🥚',
      honey: '🍯',
      preserves: '🫙',
      bakery: '🍞',
      beverages: '🥤',
      herbs: '🌿',
      other: '📦',
    };
    return icons[category] || '📦';
  };

  const getAvailabilityStatus = () => {
    if (product.stock === 0) {
      return { text: t('productDetail.outOfStock'), color: '#f44336' };
    } else if (product.stock < 10) {
      return { text: t('productDetail.lowStock', { count: product.stock }), color: '#ff9800' };
    } else {
      return { text: t('productDetail.inStock'), color: '#4caf50' };
    }
  };

  const handleAddToCart = async () => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }

    setAddingToCart(true);
    const result = await addToCart(product._id, quantity);

    if (result.success) {
      setSuccess(t('productDetail.addedToCart', { quantity, unit: product.unit }));
      setTimeout(() => setSuccess(''), 3000);
    } else {
      setError(result.message);
    }

    setAddingToCart(false);
  };

  if (loading) {
    return <Spinner />;
  }

  if (error || !product) {
    return (
      <div>
        <BackButton to="/products" label={`← ${t('productDetail.backToProducts')}`} />
        <Alert type="error" message={error || t('productDetail.notFound')} />
      </div>
    );
  }

  const availability = getAvailabilityStatus();

  const breadcrumbItems = [
    { label: t('nav.home'), path: '/' },
    { label: t('nav.products'), path: '/products' },
    { label: product.name, path: `/products/${product._id}` },
  ];

  return (
    <div>
      <Breadcrumbs items={breadcrumbItems} />
      <BackButton to="/products" label={`← ${t('productDetail.backToProducts')}`} />

      {success && <Alert type="success" message={success} onClose={() => setSuccess('')} />}

      <div style={styles.container}>
        {/* Product Image */}
        <div style={styles.imageSection}>
          {product.images && product.images.length > 0 ? (
            <img
              src={getImageUrl(product.images[0])}
              alt={product.name}
              style={styles.image}
            />
          ) : (
            <div style={styles.placeholder}>
              <span style={styles.placeholderIcon}>
                {getCategoryIcon(product.category)}
              </span>
            </div>
          )}
        </div>

        {/* Product Info */}
        <div style={styles.infoSection}>
          <div style={styles.header}>
            <div>
              <span style={styles.category}>
                {getCategoryIcon(product.category)} {product.category}
              </span>
              <h1 style={styles.title}>{product.name}</h1>
            </div>
            <div style={styles.priceBox}>
              <div style={styles.price}>€{product.price.toFixed(2)}</div>
              <div style={styles.unit}>{t('productDetail.perUnit', { unit: t(`units.${product.unit}`) })}</div>
            </div>
          </div>

          {/* Availability */}
          <div style={{ ...styles.availability, backgroundColor: availability.color }}>
            {availability.text}
          </div>

          {/* Farm Info */}
          <div style={styles.farmSection}>
            <h2 style={styles.sectionTitle}>{t('productDetail.from')}</h2>
            <Link
              to={`/farms/${product.farm._id}`}
              style={styles.farmCard}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = '#f5f5f5';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = 'white';
              }}
            >
              <div>
                <h3 style={styles.farmName}>🏡 {product.farm.name}</h3>
                <p style={styles.farmLocation}>
                  📍 {product.farm.location.city}
                </p>
              </div>
              <span style={styles.viewFarm}>{t('productDetail.viewFarm')} →</span>
            </Link>
          </div>

          {/* Description */}
          <div style={styles.descriptionSection}>
            <h2 style={styles.sectionTitle}>{t('productDetail.aboutProduct')}</h2>
            <p style={styles.description}>{product.description}</p>
          </div>

          {/* Seasonal Info */}
          {product.seasonal && product.seasonal.availableMonths && product.seasonal.availableMonths.length > 0 && (
            <div style={styles.seasonalSection}>
              <h2 style={styles.sectionTitle}>{t('productDetail.seasonalAvailability')}</h2>
              <div style={styles.months}>
                {['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'].map((month, index) => (
                  <span
                    key={index}
                    style={{
                      ...styles.month,
                      ...(product.seasonal.availableMonths.includes(index + 1)
                        ? styles.monthAvailable
                        : styles.monthUnavailable),
                    }}
                  >
                    {month}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Product Details */}
          <div style={styles.detailsSection}>
            <h2 style={styles.sectionTitle}>{t('productDetail.productDetails')}</h2>
            <div style={styles.details}>
              <div style={styles.detailRow}>
                <span style={styles.detailLabel}>{t('productDetail.categoryLabel')}:</span>
                <span style={styles.detailValue}>{t(`home.categories.${product.category}`)}</span>
              </div>
              <div style={styles.detailRow}>
                <span style={styles.detailLabel}>{t('productDetail.unitLabel')}:</span>
                <span style={styles.detailValue}>{t(`units.${product.unit}`)}</span>
              </div>
              <div style={styles.detailRow}>
                <span style={styles.detailLabel}>{t('productDetail.priceLabel')}:</span>
                <span style={styles.detailValue}>€{product.price.toFixed(2)} / {t(`units.${product.unit}`)}</span>
              </div>
              <div style={styles.detailRow}>
                <span style={styles.detailLabel}>{t('productDetail.stockLabel')}:</span>
                <span style={styles.detailValue}>{product.stock} {t(`units.${product.unit}`)}</span>
              </div>
            </div>
          </div>

          {/* Contact/Order Section */}
          <div style={styles.contactSection}>
            {isAuthenticated && user.role === 'customer' && product.stock > 0 ? (
              <>
                <h2 style={styles.sectionTitle}>{t('productDetail.addToCartTitle')}</h2>
                <div style={styles.quantitySection}>
                  <label style={styles.label}>{t('productDetail.quantityLabel')}:</label>
                  <div style={styles.quantityControls}>
                    <button
                      onClick={() => setQuantity(Math.max(1, quantity - 1))}
                      style={styles.quantityButton}
                      disabled={quantity <= 1}
                    >
                      −
                    </button>
                    <input
                      type="number"
                      value={quantity}
                      onChange={(e) => setQuantity(Math.max(1, Math.min(product.stock, parseInt(e.target.value) || 1)))}
                      min="1"
                      max={product.stock}
                      style={styles.quantityInput}
                    />
                    <button
                      onClick={() => setQuantity(Math.min(product.stock, quantity + 1))}
                      style={styles.quantityButton}
                      disabled={quantity >= product.stock}
                    >
                      +
                    </button>
                  </div>
                </div>
                <button
                  onClick={handleAddToCart}
                  style={styles.addToCartButton}
                  disabled={addingToCart}
                >
                  {addingToCart ? t('productDetail.addingToCart') : `🛒 ${t('productDetail.addToCartButton', { total: (product.price * quantity).toFixed(2) })}`}
                </button>
              </>
            ) : (
              <>
                <h2 style={styles.sectionTitle}>{t('productDetail.interestedTitle')}</h2>
                <p style={styles.contactText}>
                  {!isAuthenticated ? t('productDetail.loginToShop') : product.stock === 0 ? t('productDetail.outOfStockMessage') : t('productDetail.contactFarm')}
                </p>
                {product.farm.contact && (
                  <div style={styles.contactInfo}>
                    <p>📞 {product.farm.contact.phone}</p>
                    {product.farm.contact.email && (
                      <p>📧 {product.farm.contact.email}</p>
                    )}
                  </div>
                )}
                <button
                  onClick={() => !isAuthenticated ? navigate('/login') : navigate(`/farms/${product.farm._id}`)}
                  style={styles.contactButton}
                >
                  {!isAuthenticated ? t('productDetail.loginButton') : t('productDetail.visitFarmButton')}
                </button>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Reviews Section */}
      <div style={styles.reviewsSection}>
        {/* Rating Summary */}
        {product.reviewCount > 0 && (
          <div style={styles.ratingSummary}>
            <StarRating
              rating={product.averageRating}
              reviewCount={product.reviewCount}
              showCount={true}
              size="large"
            />
          </div>
        )}

        {/* Write Review Button */}
        {isAuthenticated && user?.role === 'customer' && canWriteReview.canReview && !showReviewForm && (
          <button
            onClick={() => setShowReviewForm(true)}
            style={styles.writeReviewButton}
          >
            ✍️ {t('productDetail.writeReviewButton')}
          </button>
        )}

        {/* Review Form */}
        {showReviewForm && (
          <ReviewForm
            productId={id}
            orderId={canWriteReview.order}
            onSubmit={handleSubmitReview}
            onCancel={() => {
              setShowReviewForm(false);
              setEditingReview(null);
            }}
            initialData={editingReview}
          />
        )}

        {/* Review List */}
        <ReviewList
          key={reviewKey}
          productId={id}
          onHelpful={handleHelpful}
          onUnhelpful={handleUnhelpful}
          onDelete={handleDeleteReview}
          onEdit={handleEditReview}
          onResponse={handleAddResponse}
        />
      </div>
    </div>
  );
}

const styles = {
  backLink: {
    display: 'inline-block',
    color: '#4caf50',
    textDecoration: 'none',
    marginBottom: '2rem',
    fontSize: '1.1rem',
  },
  container: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '3rem',
  },
  imageSection: {
    width: '100%',
    height: '500px',
    borderRadius: '12px',
    overflow: 'hidden',
    backgroundColor: '#f5f5f5',
  },
  image: {
    width: '100%',
    height: '100%',
    objectFit: 'cover',
  },
  placeholder: {
    width: '100%',
    height: '100%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#fff3cd',
  },
  placeholderIcon: {
    fontSize: '10rem',
  },
  infoSection: {
    display: 'flex',
    flexDirection: 'column',
    gap: '2rem',
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: '2rem',
  },
  category: {
    display: 'inline-block',
    backgroundColor: '#e8f5e9',
    color: '#2d5016',
    padding: '0.5rem 1rem',
    borderRadius: '20px',
    fontSize: '0.9rem',
    fontWeight: '600',
    textTransform: 'capitalize',
    marginBottom: '1rem',
  },
  title: {
    fontSize: '2.5rem',
    color: '#2d5016',
    margin: 0,
  },
  priceBox: {
    textAlign: 'right',
    minWidth: '150px',
  },
  price: {
    fontSize: '2.5rem',
    fontWeight: '700',
    color: '#4caf50',
  },
  unit: {
    fontSize: '0.9rem',
    color: '#666',
  },
  availability: {
    padding: '1rem',
    borderRadius: '8px',
    color: 'white',
    fontWeight: '600',
    textAlign: 'center',
    fontSize: '1.1rem',
  },
  farmSection: {
    paddingTop: '2rem',
    borderTop: '2px solid #eee',
  },
  sectionTitle: {
    fontSize: '1.5rem',
    color: '#2d5016',
    marginBottom: '1rem',
  },
  farmCard: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '1.5rem',
    backgroundColor: 'white',
    border: '2px solid #e8f5e9',
    borderRadius: '12px',
    textDecoration: 'none',
    color: 'inherit',
    transition: 'background-color 0.2s',
  },
  farmName: {
    fontSize: '1.3rem',
    color: '#2d5016',
    marginBottom: '0.25rem',
  },
  farmLocation: {
    color: '#666',
    fontSize: '0.9rem',
  },
  viewFarm: {
    color: '#4caf50',
    fontWeight: '600',
  },
  descriptionSection: {},
  description: {
    lineHeight: '1.8',
    color: '#555',
    fontSize: '1.1rem',
  },
  seasonalSection: {},
  months: {
    display: 'flex',
    gap: '0.5rem',
    flexWrap: 'wrap',
  },
  month: {
    padding: '0.5rem 0.75rem',
    borderRadius: '6px',
    fontSize: '0.9rem',
    fontWeight: '600',
  },
  monthAvailable: {
    backgroundColor: '#4caf50',
    color: 'white',
  },
  monthUnavailable: {
    backgroundColor: '#f5f5f5',
    color: '#999',
  },
  detailsSection: {},
  details: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.75rem',
  },
  detailRow: {
    display: 'flex',
    justifyContent: 'space-between',
    padding: '0.75rem',
    backgroundColor: '#f9f9f9',
    borderRadius: '6px',
  },
  detailLabel: {
    fontWeight: '600',
    color: '#666',
  },
  detailValue: {
    color: '#333',
  },
  contactSection: {
    padding: '2rem',
    backgroundColor: '#e8f5e9',
    borderRadius: '12px',
    marginTop: '1rem',
  },
  contactText: {
    color: '#555',
    marginBottom: '1rem',
  },
  contactInfo: {
    marginBottom: '1.5rem',
    fontSize: '1.1rem',
    color: '#333',
  },
  contactButton: {
    width: '100%',
    padding: '1rem',
    backgroundColor: '#4caf50',
    color: 'white',
    border: 'none',
    borderRadius: '8px',
    fontSize: '1.1rem',
    fontWeight: '600',
    cursor: 'pointer',
  },
  quantitySection: {
    marginBottom: '1.5rem',
  },
  label: {
    display: 'block',
    marginBottom: '0.5rem',
    fontWeight: '600',
    color: '#333',
  },
  quantityControls: {
    display: 'flex',
    alignItems: 'center',
    gap: '1rem',
  },
  quantityButton: {
    width: '40px',
    height: '40px',
    border: '2px solid #4caf50',
    borderRadius: '8px',
    backgroundColor: 'white',
    color: '#4caf50',
    fontSize: '1.5rem',
    fontWeight: '700',
    cursor: 'pointer',
    transition: 'all 0.2s',
  },
  quantityInput: {
    width: '80px',
    padding: '0.75rem',
    border: '2px solid #ddd',
    borderRadius: '8px',
    fontSize: '1.1rem',
    textAlign: 'center',
    fontWeight: '600',
  },
  addToCartButton: {
    width: '100%',
    padding: '1rem',
    backgroundColor: '#4caf50',
    color: 'white',
    border: 'none',
    borderRadius: '8px',
    fontSize: '1.1rem',
    fontWeight: '600',
    cursor: 'pointer',
    transition: 'background-color 0.2s',
  },
  reviewsSection: {
    marginTop: '4rem',
    paddingTop: '2rem',
    borderTop: '3px solid #e8f5e9',
  },
  ratingSummary: {
    marginBottom: '2rem',
    padding: '1.5rem',
    backgroundColor: '#f9f9f9',
    borderRadius: '8px',
    display: 'flex',
    justifyContent: 'center',
  },
  writeReviewButton: {
    padding: '1rem 2rem',
    backgroundColor: '#4caf50',
    color: 'white',
    border: 'none',
    borderRadius: '8px',
    fontSize: '1.1rem',
    fontWeight: '600',
    cursor: 'pointer',
    marginBottom: '2rem',
    transition: 'background-color 0.2s',
  },
};

// Add media query for mobile
if (window.innerWidth < 768) {
  styles.container.gridTemplateColumns = '1fr';
  styles.imageSection.height = '300px';
}

export default ProductDetail;