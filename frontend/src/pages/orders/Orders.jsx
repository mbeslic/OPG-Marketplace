import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import api from '../../utils/api';
import Spinner from '../../components/common/Spinner';
import Alert from '../../components/common/Alert';

function Orders() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('all'); // all, pending, confirmed, preparing, ready, delivered, cancelled

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      const res = await api.get('/api/orders');
      if (res.data.success) {
        setOrders(res.data.orders);
      }
    } catch (err) {
      setError(err.response?.data?.message || t('orders.loadError'));
      console.error('Error fetching orders:', err);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status) => {
    const colors = {
      pending: '#fff3cd',
      confirmed: '#d1ecf1',
      preparing: '#d1ecf1',
      ready: '#d4edda',
      delivered: '#d4edda',
      cancelled: '#f8d7da',
    };
    return colors[status] || '#f5f5f5';
  };

  const getStatusTextColor = (status) => {
    const colors = {
      pending: '#856404',
      confirmed: '#0c5460',
      preparing: '#0c5460',
      ready: '#155724',
      delivered: '#155724',
      cancelled: '#721c24',
    };
    return colors[status] || '#333';
  };

  const filteredOrders = filter === 'all'
    ? orders
    : orders.filter(order => order.orderStatus === filter);

  if (loading) {
    return <Spinner />;
  }

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <h1 style={styles.title}>{t('orders.title')}</h1>
        <p style={styles.subtitle}>{t('orders.subtitle')}</p>
      </div>

      {error && <Alert type="error" message={error} onClose={() => setError('')} />}

      {/* Filter Tabs */}
      <div style={styles.filterContainer}>
        <button
          onClick={() => setFilter('all')}
          style={{
            ...styles.filterButton,
            ...(filter === 'all' && styles.filterButtonActive),
          }}
        >
          {t('orders.filter.all')} ({orders.length})
        </button>
        <button
          onClick={() => setFilter('pending')}
          style={{
            ...styles.filterButton,
            ...(filter === 'pending' && styles.filterButtonActive),
          }}
        >
          {t('orders.status.pending')} ({orders.filter(o => o.orderStatus === 'pending').length})
        </button>
        <button
          onClick={() => setFilter('confirmed')}
          style={{
            ...styles.filterButton,
            ...(filter === 'confirmed' && styles.filterButtonActive),
          }}
        >
          {t('orders.status.confirmed')} ({orders.filter(o => o.orderStatus === 'confirmed').length})
        </button>
        <button
          onClick={() => setFilter('preparing')}
          style={{
            ...styles.filterButton,
            ...(filter === 'preparing' && styles.filterButtonActive),
          }}
        >
          {t('orders.status.preparing')} ({orders.filter(o => o.orderStatus === 'preparing').length})
        </button>
        <button
          onClick={() => setFilter('delivered')}
          style={{
            ...styles.filterButton,
            ...(filter === 'delivered' && styles.filterButtonActive),
          }}
        >
          {t('orders.status.delivered')} ({orders.filter(o => o.orderStatus === 'delivered').length})
        </button>
      </div>

      {/* Orders List */}
      {filteredOrders.length === 0 ? (
        <div style={styles.emptyState}>
          <h2 style={styles.emptyTitle}>
            {filter === 'all' ? t('orders.noOrders') : t('orders.noFilteredOrders', { status: t(`orders.status.${filter}`) })}
          </h2>
          <p style={styles.emptyText}>
            {filter === 'all'
              ? t('orders.startShopping')
              : t('orders.noFilteredOrdersText', { status: t(`orders.status.${filter}`) })}
          </p>
          {filter === 'all' && (
            <button onClick={() => navigate('/products')} style={styles.shopButton}>
              {t('nav.products')}
            </button>
          )}
        </div>
      ) : (
        <div style={styles.ordersList}>
          {filteredOrders.map((order) => (
            <div
              key={order._id}
              style={styles.orderCard}
              onClick={() => navigate(`/orders/${order._id}`)}
            >
              {/* Order Header */}
              <div style={styles.orderHeader}>
                <div style={styles.orderHeaderLeft}>
                  <h3 style={styles.orderNumber}>
                    {t('orders.orderNumber', { number: order._id.slice(-8).toUpperCase() })}
                  </h3>
                  <p style={styles.orderDate}>
                    {new Date(order.createdAt).toLocaleDateString('en-GB', {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric',
                    })}
                  </p>
                </div>
                <div
                  style={{
                    ...styles.statusBadge,
                    backgroundColor: getStatusColor(order.orderStatus),
                    color: getStatusTextColor(order.orderStatus),
                  }}
                >
                  {t(`orders.status.${order.orderStatus}`)}
                </div>
              </div>

              {/* Order Items Preview */}
              <div style={styles.itemsPreview}>
                {order.items.slice(0, 3).map((item, index) => (
                  <div key={index} style={styles.previewItem}>
                    <span style={styles.previewItemName}>{item.name}</span>
                    <span style={styles.previewItemQty}>
                      × {item.quantity}
                    </span>
                  </div>
                ))}
                {order.items.length > 3 && (
                  <p style={styles.moreItems}>
                    {t('orders.moreItems', { count: order.items.length - 3 })}
                  </p>
                )}
              </div>

              {/* Order Footer */}
              <div style={styles.orderFooter}>
                <div style={styles.orderTotal}>
                  <span style={styles.totalLabel}>{t('orders.total')}:</span>
                  <span style={styles.totalAmount}>
                    €{order.totalPrice.toFixed(2)}
                  </span>
                </div>
                <div style={styles.viewDetails}>
                  {t('orders.viewDetails')} →
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

const styles = {
  container: {
    maxWidth: '1000px',
    margin: '0 auto',
    padding: '2rem',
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
  filterContainer: {
    display: 'flex',
    gap: '0.5rem',
    marginBottom: '2rem',
    flexWrap: 'wrap',
  },
  filterButton: {
    padding: '0.75rem 1.25rem',
    backgroundColor: 'white',
    color: '#666',
    border: '2px solid #e0e0e0',
    borderRadius: '8px',
    fontSize: '0.95rem',
    fontWeight: '600',
    cursor: 'pointer',
    transition: 'all 0.2s',
  },
  filterButtonActive: {
    backgroundColor: '#4caf50',
    color: 'white',
    borderColor: '#4caf50',
  },
  ordersList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '1.5rem',
  },
  orderCard: {
    backgroundColor: 'white',
    border: '2px solid #e8f5e9',
    borderRadius: '12px',
    padding: '1.5rem',
    cursor: 'pointer',
    transition: 'all 0.2s',
    ':hover': {
      boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
      transform: 'translateY(-2px)',
    },
  },
  orderHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: '1rem',
    paddingBottom: '1rem',
    borderBottom: '1px solid #f0f0f0',
  },
  orderHeaderLeft: {
    flex: 1,
  },
  orderNumber: {
    fontSize: '1.2rem',
    color: '#2d5016',
    margin: '0 0 0.25rem 0',
    fontWeight: '600',
  },
  orderDate: {
    fontSize: '0.9rem',
    color: '#666',
    margin: 0,
  },
  statusBadge: {
    padding: '0.5rem 1rem',
    borderRadius: '20px',
    fontSize: '0.9rem',
    fontWeight: '600',
  },
  itemsPreview: {
    marginBottom: '1rem',
  },
  previewItem: {
    display: 'flex',
    justifyContent: 'space-between',
    padding: '0.5rem 0',
    color: '#333',
  },
  previewItemName: {
    fontWeight: '500',
  },
  previewItemQty: {
    color: '#666',
  },
  moreItems: {
    fontSize: '0.9rem',
    color: '#4caf50',
    fontStyle: 'italic',
    margin: '0.5rem 0 0 0',
  },
  orderFooter: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: '1rem',
    borderTop: '1px solid #f0f0f0',
  },
  orderTotal: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
  },
  totalLabel: {
    fontSize: '1rem',
    color: '#666',
  },
  totalAmount: {
    fontSize: '1.3rem',
    fontWeight: '700',
    color: '#2d5016',
  },
  viewDetails: {
    color: '#4caf50',
    fontWeight: '600',
    fontSize: '0.95rem',
  },
  emptyState: {
    textAlign: 'center',
    padding: '4rem 2rem',
    backgroundColor: 'white',
    border: '2px solid #e8f5e9',
    borderRadius: '12px',
  },
  emptyTitle: {
    fontSize: '1.5rem',
    color: '#2d5016',
    marginBottom: '0.5rem',
  },
  emptyText: {
    fontSize: '1.1rem',
    color: '#666',
    marginBottom: '1.5rem',
  },
  shopButton: {
    padding: '1rem 2rem',
    backgroundColor: '#4caf50',
    color: 'white',
    border: 'none',
    borderRadius: '8px',
    fontSize: '1.1rem',
    fontWeight: '600',
    cursor: 'pointer',
  },
};

export default Orders;
