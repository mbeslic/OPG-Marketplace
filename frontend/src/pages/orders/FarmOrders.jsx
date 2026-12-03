import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../../hooks/useAuth';
import api from '../../utils/api';
import Spinner from '../../components/common/Spinner';
import Alert from '../../components/common/Alert';

function FarmOrders() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [filter, setFilter] = useState('all');
  const [farmId, setFarmId] = useState(null);
  const [updatingOrder, setUpdatingOrder] = useState(null);

  useEffect(() => {
    fetchFarmAndOrders();
  }, []);

  const fetchFarmAndOrders = async () => {
    try {
      // First, get the user's farm
      const farmRes = await api.get('/api/farms/my/farms');

      if (farmRes.data.success && farmRes.data.farms && farmRes.data.farms.length > 0) {
        const fetchedFarmId = farmRes.data.farms[0]._id;
        setFarmId(fetchedFarmId);

        // Then fetch orders for that farm
        const ordersRes = await api.get(`/api/orders/farm/${fetchedFarmId}`);
        if (ordersRes.data.success) {
          setOrders(ordersRes.data.orders);
        }
      } else {
        setError(t('farmOrders.mustHaveFarm'));
      }
    } catch (err) {
      setError(err.response?.data?.message || t('farmOrders.loadError'));
      console.error('Error fetching farm orders:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateStatus = async (orderId, newStatus) => {
    setUpdatingOrder(orderId);
    setError('');
    setSuccess('');

    try {
      const res = await api.put(`/api/orders/${orderId}/status`, {
        orderStatus: newStatus,
      });

      if (res.data.success) {
        // Update the order in the local state
        setOrders(orders.map(order =>
          order._id === orderId ? res.data.order : order
        ));
        setSuccess(t('farmOrders.statusUpdated', { status: t(`farmOrders.status${newStatus.charAt(0).toUpperCase() + newStatus.slice(1)}`) }));
        setTimeout(() => setSuccess(''), 3000);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update order status');
      console.error('Error updating order status:', err);
    } finally {
      setUpdatingOrder(null);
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

  const getNextStatuses = (currentStatus) => {
    const statusFlow = {
      pending: ['confirmed', 'cancelled'],
      confirmed: ['preparing', 'cancelled'],
      preparing: ['ready'],
      ready: ['delivered'],
      delivered: [],
      cancelled: [],
    };
    return statusFlow[currentStatus] || [];
  };

  const filteredOrders = filter === 'all'
    ? orders
    : orders.filter(order => order.orderStatus === filter);

  if (loading) {
    return <Spinner />;
  }

  if (!farmId) {
    return (
      <div style={styles.errorContainer}>
        <h2>{t('farmOrders.noFarmTitle')}</h2>
        <p>{t('farmOrders.noFarmText')}</p>
        <button onClick={() => navigate('/farms/create')} style={styles.button}>
          {t('farmOrders.createFarm')}
        </button>
      </div>
    );
  }

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <h1 style={styles.title}>{t('farmOrders.title')}</h1>
        <p style={styles.subtitle}>{t('farmOrders.subtitle')}</p>
      </div>

      {error && <Alert type="error" message={error} onClose={() => setError('')} />}
      {success && <Alert type="success" message={success} onClose={() => setSuccess('')} />}

      {/* Filter Tabs */}
      <div style={styles.filterContainer}>
        <button
          onClick={() => setFilter('all')}
          style={{
            ...styles.filterButton,
            ...(filter === 'all' && styles.filterButtonActive),
          }}
        >
          {t('farmOrders.filterAll')} ({orders.length})
        </button>
        <button
          onClick={() => setFilter('pending')}
          style={{
            ...styles.filterButton,
            ...(filter === 'pending' && styles.filterButtonActive),
          }}
        >
          {t('farmOrders.filterPending')} ({orders.filter(o => o.orderStatus === 'pending').length})
        </button>
        <button
          onClick={() => setFilter('confirmed')}
          style={{
            ...styles.filterButton,
            ...(filter === 'confirmed' && styles.filterButtonActive),
          }}
        >
          {t('farmOrders.filterConfirmed')} ({orders.filter(o => o.orderStatus === 'confirmed').length})
        </button>
        <button
          onClick={() => setFilter('preparing')}
          style={{
            ...styles.filterButton,
            ...(filter === 'preparing' && styles.filterButtonActive),
          }}
        >
          {t('farmOrders.filterPreparing')} ({orders.filter(o => o.orderStatus === 'preparing').length})
        </button>
        <button
          onClick={() => setFilter('ready')}
          style={{
            ...styles.filterButton,
            ...(filter === 'ready' && styles.filterButtonActive),
          }}
        >
          {t('farmOrders.filterReady')} ({orders.filter(o => o.orderStatus === 'ready').length})
        </button>
        <button
          onClick={() => setFilter('delivered')}
          style={{
            ...styles.filterButton,
            ...(filter === 'delivered' && styles.filterButtonActive),
          }}
        >
          {t('farmOrders.filterDelivered')} ({orders.filter(o => o.orderStatus === 'delivered').length})
        </button>
      </div>

      {/* Orders List */}
      {filteredOrders.length === 0 ? (
        <div style={styles.emptyState}>
          <h2 style={styles.emptyTitle}>
            {filter === 'all' ? t('farmOrders.noOrdersYet') : t('farmOrders.noOrdersFilter', { filter: t(`farmOrders.filter${filter.charAt(0).toUpperCase() + filter.slice(1)}`).toLowerCase() })}
          </h2>
          <p style={styles.emptyText}>
            {filter === 'all'
              ? t('farmOrders.noOrdersText')
              : t('farmOrders.noOrdersFilterText', { filter: t(`farmOrders.filter${filter.charAt(0).toUpperCase() + filter.slice(1)}`).toLowerCase() })}
          </p>
        </div>
      ) : (
        <div style={styles.ordersList}>
          {filteredOrders.map((order) => {
            const nextStatuses = getNextStatuses(order.orderStatus);

            return (
              <div key={order._id} style={styles.orderCard}>
                {/* Order Header */}
                <div style={styles.orderHeader}>
                  <div style={styles.orderHeaderLeft}>
                    <h3 style={styles.orderNumber}>
                      {t('farmOrders.orderNumber')} #{order._id.slice(-8).toUpperCase()}
                    </h3>
                    <p style={styles.orderDate}>
                      {new Date(order.createdAt).toLocaleDateString('en-GB', {
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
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
                    {t(`farmOrders.status${order.orderStatus.charAt(0).toUpperCase() + order.orderStatus.slice(1)}`)}
                  </div>
                </div>

                {/* Customer Info */}
                <div style={styles.customerSection}>
                  <h4 style={styles.sectionTitle}>{t('farmOrders.customer')}</h4>
                  <p style={styles.customerName}>{order.user?.name || order.contactInfo.name}</p>
                  <p style={styles.customerContact}>{order.contactInfo.phone}</p>
                  <p style={styles.customerContact}>{order.contactInfo.email}</p>
                </div>

                {/* Shipping Address */}
                <div style={styles.shippingSection}>
                  <h4 style={styles.sectionTitle}>{t('farmOrders.shippingAddress')}</h4>
                  <p style={styles.addressText}>
                    {order.shippingAddress.street}, {order.shippingAddress.city} {order.shippingAddress.postalCode}
                  </p>
                  {order.deliveryDate && (
                    <p style={styles.deliveryDateText}>
                      <strong>{t('farmOrders.preferredDelivery')}:</strong>{' '}
                      {new Date(order.deliveryDate).toLocaleDateString('en-GB')}
                    </p>
                  )}
                </div>

                {/* Order Items */}
                <div style={styles.itemsSection}>
                  <h4 style={styles.sectionTitle}>{t('farmOrders.items')}</h4>
                  <div style={styles.itemsList}>
                    {order.items.map((item, index) => (
                      <div key={index} style={styles.itemRow}>
                        <span style={styles.itemName}>
                          {item.name} × {item.quantity} {item.unit}
                        </span>
                        <span style={styles.itemPrice}>
                          €{(item.price * item.quantity).toFixed(2)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Order Notes */}
                {order.notes && (
                  <div style={styles.notesSection}>
                    <h4 style={styles.sectionTitle}>{t('farmOrders.customerNotes')}</h4>
                    <p style={styles.notesText}>{order.notes}</p>
                  </div>
                )}

                {/* Order Footer */}
                <div style={styles.orderFooter}>
                  <div style={styles.orderTotal}>
                    <span style={styles.totalLabel}>{t('farmOrders.total')}:</span>
                    <span style={styles.totalAmount}>€{order.totalPrice.toFixed(2)}</span>
                  </div>

                  {/* Status Update Buttons */}
                  {nextStatuses.length > 0 && (
                    <div style={styles.statusActions}>
                      {nextStatuses.map((status) => (
                        <button
                          key={status}
                          onClick={() => handleUpdateStatus(order._id, status)}
                          disabled={updatingOrder === order._id}
                          style={{
                            ...styles.statusButton,
                            ...(status === 'cancelled' && styles.statusButtonDanger),
                          }}
                        >
                          {updatingOrder === order._id
                            ? t('farmOrders.updating')
                            : t('farmOrders.markAs', { status: t(`farmOrders.status${status.charAt(0).toUpperCase() + status.slice(1)}`).toLowerCase() })}
                        </button>
                      ))}
                    </div>
                  )}

                  {/* View Details Button */}
                  <button
                    onClick={() => navigate(`/orders/${order._id}`)}
                    style={styles.viewButton}
                  >
                    {t('farmOrders.viewDetails')}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

const styles = {
  container: {
    maxWidth: '1200px',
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
  },
  orderHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: '1.5rem',
    paddingBottom: '1rem',
    borderBottom: '2px solid #e8f5e9',
  },
  orderHeaderLeft: {
    flex: 1,
  },
  orderNumber: {
    fontSize: '1.3rem',
    color: '#2d5016',
    margin: '0 0 0.25rem 0',
    fontWeight: '700',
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
  customerSection: {
    marginBottom: '1.5rem',
    padding: '1rem',
    backgroundColor: '#f9f9f9',
    borderRadius: '8px',
  },
  sectionTitle: {
    fontSize: '1rem',
    color: '#2d5016',
    margin: '0 0 0.75rem 0',
    fontWeight: '600',
  },
  customerName: {
    fontSize: '1.1rem',
    fontWeight: '600',
    color: '#333',
    margin: '0 0 0.25rem 0',
  },
  customerContact: {
    fontSize: '0.9rem',
    color: '#666',
    margin: '0.25rem 0',
  },
  shippingSection: {
    marginBottom: '1.5rem',
    padding: '1rem',
    backgroundColor: '#f9f9f9',
    borderRadius: '8px',
  },
  addressText: {
    fontSize: '0.95rem',
    color: '#333',
    margin: 0,
  },
  deliveryDateText: {
    fontSize: '0.9rem',
    color: '#666',
    marginTop: '0.5rem',
  },
  itemsSection: {
    marginBottom: '1.5rem',
  },
  itemsList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.5rem',
  },
  itemRow: {
    display: 'flex',
    justifyContent: 'space-between',
    padding: '0.75rem',
    backgroundColor: '#f9f9f9',
    borderRadius: '6px',
  },
  itemName: {
    color: '#333',
    fontWeight: '500',
  },
  itemPrice: {
    color: '#4caf50',
    fontWeight: '600',
  },
  notesSection: {
    marginBottom: '1.5rem',
    padding: '1rem',
    backgroundColor: '#fff3cd',
    borderRadius: '8px',
  },
  notesText: {
    fontSize: '0.95rem',
    color: '#333',
    margin: 0,
    fontStyle: 'italic',
  },
  orderFooter: {
    display: 'flex',
    flexDirection: 'column',
    gap: '1rem',
    paddingTop: '1rem',
    borderTop: '2px solid #e8f5e9',
  },
  orderTotal: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  totalLabel: {
    fontSize: '1.1rem',
    color: '#666',
    fontWeight: '600',
  },
  totalAmount: {
    fontSize: '1.5rem',
    fontWeight: '700',
    color: '#2d5016',
  },
  statusActions: {
    display: 'flex',
    gap: '0.75rem',
    flexWrap: 'wrap',
  },
  statusButton: {
    padding: '0.75rem 1.5rem',
    backgroundColor: '#4caf50',
    color: 'white',
    border: 'none',
    borderRadius: '8px',
    fontSize: '0.95rem',
    fontWeight: '600',
    cursor: 'pointer',
    transition: 'background-color 0.2s',
  },
  statusButtonDanger: {
    backgroundColor: '#dc3545',
  },
  viewButton: {
    padding: '0.75rem 1.5rem',
    backgroundColor: 'white',
    color: '#4caf50',
    border: '2px solid #4caf50',
    borderRadius: '8px',
    fontSize: '0.95rem',
    fontWeight: '600',
    cursor: 'pointer',
    alignSelf: 'flex-start',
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
  },
  errorContainer: {
    textAlign: 'center',
    padding: '4rem 2rem',
  },
  button: {
    padding: '1rem 2rem',
    backgroundColor: '#4caf50',
    color: 'white',
    border: 'none',
    borderRadius: '8px',
    fontSize: '1.1rem',
    fontWeight: '600',
    cursor: 'pointer',
    marginTop: '1rem',
  },
};

export default FarmOrders;
