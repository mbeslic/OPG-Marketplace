import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import api from '../../utils/api';
import { SkeletonDetailPage } from '../../components/common/SkeletonLoader';
import Breadcrumbs from '../../components/common/Breadcrumbs';
import BackButton from '../../components/common/BackButton';
import Alert from '../../components/common/Alert';
import ProductCard from '../../components/products/ProductCard';

function FarmDetail() {
  const { t } = useTranslation();
  const { id } = useParams();
  const [farm, setFarm] = useState(null);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [productsLoading, setProductsLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchFarm();
    fetchFarmProducts();
  }, [id]);

  const fetchFarm = async () => {
    try {
      setLoading(true);
      const res = await api.get(`/api/farms/${id}`);
      setFarm(res.data.farm);
    } catch (err) {
      setError(t('farmDetail.loadError'));
      console.error('Error fetching farm:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchFarmProducts = async () => {
    try {
      setProductsLoading(true);
      const res = await api.get(`/api/products?farm=${id}`);
      if (res.data.success) {
        setProducts(res.data.products);
      }
    } catch (err) {
      console.error('Error fetching farm products:', err);
    } finally {
      setProductsLoading(false);
    }
  };

  if (loading) {
    return <SkeletonDetailPage />;
  }

  if (error || !farm) {
    return (
      <div>
        <BackButton to="/farms" label={`← ${t('farmDetail.backToFarms')}`} />
        <Alert type="error" message={error || t('farmDetail.loadError')} />
      </div>
    );
  }

  const breadcrumbItems = [
    { label: t('nav.home'), path: '/' },
    { label: t('nav.farms'), path: '/farms' },
    { label: farm.name, path: `/farms/${farm._id}` },
  ];

  return (
    <div>
      <Breadcrumbs items={breadcrumbItems} />
      <BackButton to="/farms" label={`← ${t('farmDetail.backToFarms')}`} />

      <div style={styles.container}>
        {/* Farm Image */}
        <div style={styles.imageSection}>
          {farm.images && farm.images.length > 0 ? (
            <img
              src={farm.images[0]}
              alt={farm.name}
              style={styles.image}
            />
          ) : (
            <div style={styles.placeholder}>
              <span style={styles.placeholderIcon}>🌾</span>
            </div>
          )}
        </div>

        {/* Farm Info */}
        <div style={styles.infoSection}>
          <div style={styles.header}>
            <h1 style={styles.title}>{farm.name}</h1>
            {farm.certifications && farm.certifications.length > 0 && (
              <span style={styles.certified}>✓ {t('farmDetail.certified')}</span>
            )}
          </div>

          <div style={styles.meta}>
            <p style={styles.metaItem}>
              <strong>📍 {t('farmDetail.location')}:</strong> {farm.location.address}, {farm.location.city}
              {farm.location.county && `, ${farm.location.county}`}
            </p>
            <p style={styles.metaItem}>
              <strong>👤 {t('farmDetail.owner')}:</strong> {farm.owner?.name}
            </p>
            <p style={styles.metaItem}>
              <strong>📞 {t('farmDetail.phone')}:</strong> {farm.contact.phone}
            </p>
            {farm.contact.email && (
              <p style={styles.metaItem}>
                <strong>📧 {t('farmDetail.email')}:</strong> {farm.contact.email}
              </p>
            )}
            {farm.contact.website && (
              <p style={styles.metaItem}>
                <strong>🌐 {t('farmDetail.website')}:</strong>{' '}
                <a href={farm.contact.website} target="_blank" rel="noopener noreferrer">
                  {farm.contact.website}
                </a>
              </p>
            )}
          </div>

          <div style={styles.description}>
            <h2 style={styles.sectionTitle}>{t('farmDetail.aboutTitle')}</h2>
            <p style={styles.descriptionText}>{farm.description}</p>
          </div>

          {farm.certifications && farm.certifications.length > 0 && (
            <div style={styles.certifications}>
              <h2 style={styles.sectionTitle}>{t('farmDetail.certificationsTitle')}</h2>
              {farm.certifications.map((cert, index) => (
                <div key={index} style={styles.certification}>
                  <strong>{cert.name}</strong>
                  {cert.issuer && <span> - {cert.issuer}</span>}
                  {cert.year && <span> ({cert.year})</span>}
                </div>
              ))}
            </div>
          )}

          <div style={styles.products}>
            <h2 style={styles.sectionTitle}>{t('farmDetail.productsTitle')}</h2>
            {productsLoading ? (
              <p style={styles.loadingText}>{t('farmDetail.loadingProducts')}</p>
            ) : products.length > 0 ? (
              <div style={styles.productsGrid}>
                {products.map((product) => (
                  <ProductCard key={product._id} product={product} />
                ))}
              </div>
            ) : (
              <p style={styles.noProducts}>{t('farmDetail.noProducts')}</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

const styles = {
  backLink: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '0.5rem',
    color: '#4caf50',
    textDecoration: 'none',
    marginBottom: '2rem',
    fontSize: '1.1rem',
    fontWeight: '600',
    transition: 'all 0.2s ease',
    padding: '0.75rem 1.5rem',
    borderRadius: '8px',
    backgroundColor: '#f8f9fa',
  },
  container: {
    display: 'grid',
    gridTemplateColumns: '1fr',
    gap: '2rem',
  },
  imageSection: {
    width: '100%',
    height: '480px',
    borderRadius: '20px',
    overflow: 'hidden',
    backgroundColor: '#f8f9fa',
    boxShadow: '0 8px 24px rgba(0,0,0,0.12)',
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
    background: 'linear-gradient(135deg, #e8f5e9 0%, #c8e6c9 100%)',
  },
  placeholderIcon: {
    fontSize: '10rem',
    opacity: 0.6,
  },
  infoSection: {
    backgroundColor: 'white',
    padding: '3rem',
    borderRadius: '20px',
    boxShadow: '0 8px 24px rgba(0,0,0,0.08)',
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: '2.5rem',
    flexWrap: 'wrap',
    gap: '1.5rem',
  },
  title: {
    fontSize: 'clamp(2rem, 5vw, 3rem)',
    color: '#2d5016',
    margin: 0,
    fontWeight: '800',
    lineHeight: '1.2',
  },
  certified: {
    backgroundColor: '#4caf50',
    color: 'white',
    padding: '0.75rem 1.5rem',
    borderRadius: '24px',
    fontSize: '1rem',
    fontWeight: '700',
    boxShadow: '0 4px 12px rgba(76, 175, 80, 0.3)',
    letterSpacing: '0.5px',
    textTransform: 'uppercase',
  },
  meta: {
    marginBottom: '2.5rem',
    paddingBottom: '2.5rem',
    borderBottom: '2px solid #f0f0f0',
    display: 'grid',
    gap: '1rem',
  },
  metaItem: {
    marginBottom: 0,
    color: '#555',
    fontSize: '1.05rem',
    padding: '0.75rem 0',
    lineHeight: '1.6',
  },
  description: {
    marginBottom: '2.5rem',
    padding: '2rem',
    backgroundColor: '#f8f9fa',
    borderRadius: '16px',
    border: '2px solid #e8f5e9',
  },
  sectionTitle: {
    fontSize: '1.75rem',
    color: '#2d5016',
    marginBottom: '1.25rem',
    fontWeight: '700',
  },
  descriptionText: {
    lineHeight: '1.8',
    color: '#555',
    fontSize: '1.1rem',
  },
  certifications: {
    marginBottom: '2.5rem',
  },
  certification: {
    padding: '1.5rem',
    backgroundColor: '#fff',
    border: '2px solid #e8f5e9',
    borderRadius: '12px',
    marginBottom: '1rem',
    transition: 'all 0.2s ease',
  },
  products: {
    marginTop: '2.5rem',
    paddingTop: '2.5rem',
    borderTop: '2px solid #f0f0f0',
  },
  productsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
    gap: '1.5rem',
    marginTop: '1.5rem',
  },
  loadingText: {
    color: '#666',
    fontSize: '1.05rem',
    padding: '2rem',
    textAlign: 'center',
    backgroundColor: '#f8f9fa',
    borderRadius: '12px',
  },
  noProducts: {
    color: '#999',
    fontStyle: 'italic',
    fontSize: '1.05rem',
    padding: '2rem',
    textAlign: 'center',
    backgroundColor: '#f8f9fa',
    borderRadius: '12px',
  },
};

export default FarmDetail;