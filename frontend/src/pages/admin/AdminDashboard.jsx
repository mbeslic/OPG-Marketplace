import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../utils/api';
import Spinner from '../../components/common/Spinner';
import Alert from '../../components/common/Alert';

function AdminDashboard() {
  const navigate = useNavigate();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const res = await api.get('/api/admin/stats');
      if (res.data.success) {
        setStats(res.data.stats);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load statistics');
      console.error('Error fetching stats:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <Spinner />;
  }

  if (error) {
    return (
      <div style={styles.container}>
        <Alert type="error" message={error} />
      </div>
    );
  }

  const { overview, usersByRole, ordersByStatus, recentOrders, topProducts } = stats;

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <h1 style={styles.title}>Admin Dashboard</h1>
        <p style={styles.subtitle}>Platform overview and statistics</p>
      </div>

      {/* Overview Cards */}
      <div style={styles.overviewGrid}>
        <div style={styles.statCard}>
          <div style={styles.statIcon}>👥</div>
          <div style={styles.statContent}>
            <p style={styles.statLabel}>Total Users</p>
            <p style={styles.statValue}>{overview.users}</p>
            <div style={styles.statBreakdown}>
              <span>Customers: {usersByRole.customer || 0}</span>
              <span>Farmers: {usersByRole.farmer || 0}</span>
            </div>
          </div>
        </div>

        <div style={styles.statCard}>
          <div style={styles.statIcon}>🏪</div>
          <div style={styles.statContent}>
            <p style={styles.statLabel}>Total Farms</p>
            <p style={styles.statValue}>{overview.farms}</p>
            <button
              onClick={() => navigate('/admin/farms')}
              style={styles.viewButton}
            >
              Manage
            </button>
          </div>
        </div>

        <div style={styles.statCard}>
          <div style={styles.statIcon}>🥬</div>
          <div style={styles.statContent}>
            <p style={styles.statLabel}>Total Products</p>
            <p style={styles.statValue}>{overview.products}</p>
            <button
              onClick={() => navigate('/admin/products')}
              style={styles.viewButton}
            >
              Manage
            </button>
          </div>
        </div>

        <div style={styles.statCard}>
          <div style={styles.statIcon}>📦</div>
          <div style={styles.statContent}>
            <p style={styles.statLabel}>Total Orders</p>
            <p style={styles.statValue}>{overview.orders}</p>
            <div style={styles.statBreakdown}>
              <span>Pending: {ordersByStatus.pending?.count || 0}</span>
              <span>Delivered: {ordersByStatus.delivered?.count || 0}</span>
            </div>
          </div>
        </div>

        <div style={{...styles.statCard, ...styles.revenueCard}}>
          <div style={styles.statIcon}>💰</div>
          <div style={styles.statContent}>
            <p style={styles.statLabel}>Total Revenue</p>
            <p style={styles.statValue}>€{overview.revenue.toFixed(2)}</p>
            <p style={styles.statSubtext}>From all completed orders</p>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div style={styles.section}>
        <h2 style={styles.sectionTitle}>Quick Actions</h2>
        <div style={styles.actionsGrid}>
          <button
            onClick={() => navigate('/admin/users')}
            style={styles.actionButton}
          >
            <span style={styles.actionIcon}>👥</span>
            <span>Manage Users</span>
          </button>
          <button
            onClick={() => navigate('/admin/farms')}
            style={styles.actionButton}
          >
            <span style={styles.actionIcon}>🏪</span>
            <span>Manage Farms</span>
          </button>
          <button
            onClick={() => navigate('/admin/products')}
            style={styles.actionButton}
          >
            <span style={styles.actionIcon}>🥬</span>
            <span>Manage Products</span>
          </button>
          <button
            onClick={() => navigate('/orders')}
            style={styles.actionButton}
          >
            <span style={styles.actionIcon}>📦</span>
            <span>View Orders</span>
          </button>
        </div>
      </div>

      {/* Recent Orders */}
      <div style={styles.section}>
        <h2 style={styles.sectionTitle}>Recent Orders</h2>
        <div style={styles.tableContainer}>
          <table style={styles.table}>
            <thead>
              <tr style={styles.tableHeader}>
                <th style={styles.th}>Order ID</th>
                <th style={styles.th}>Customer</th>
                <th style={styles.th}>Status</th>
                <th style={styles.th}>Total</th>
                <th style={styles.th}>Date</th>
                <th style={styles.th}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {recentOrders.map((order) => (
                <tr key={order._id} style={styles.tableRow}>
                  <td style={styles.td}>#{order._id.slice(-8).toUpperCase()}</td>
                  <td style={styles.td}>{order.user?.name || 'N/A'}</td>
                  <td style={styles.td}>
                    <span
                      style={{
                        ...styles.statusBadge,
                        backgroundColor: getStatusColor(order.orderStatus),
                      }}
                    >
                      {order.orderStatus}
                    </span>
                  </td>
                  <td style={styles.td}>€{order.totalPrice.toFixed(2)}</td>
                  <td style={styles.td}>
                    {new Date(order.createdAt).toLocaleDateString()}
                  </td>
                  <td style={styles.td}>
                    <button
                      onClick={() => navigate(`/orders/${order._id}`)}
                      style={styles.smallButton}
                    >
                      View
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Top Products */}
      <div style={styles.section}>
        <h2 style={styles.sectionTitle}>Top Products</h2>
        <div style={styles.tableContainer}>
          <table style={styles.table}>
            <thead>
              <tr style={styles.tableHeader}>
                <th style={styles.th}>Product Name</th>
                <th style={styles.th}>Orders</th>
                <th style={styles.th}>Quantity Sold</th>
                <th style={styles.th}>Revenue</th>
              </tr>
            </thead>
            <tbody>
              {topProducts.map((product) => (
                <tr key={product._id} style={styles.tableRow}>
                  <td style={styles.td}>{product.name}</td>
                  <td style={styles.td}>{product.totalOrders}</td>
                  <td style={styles.td}>{product.totalQuantity}</td>
                  <td style={styles.td}>€{product.totalRevenue.toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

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

const styles = {
  container: {
    maxWidth: '1400px',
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
  overviewGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
    gap: '1.5rem',
    marginBottom: '3rem',
  },
  statCard: {
    backgroundColor: 'white',
    border: '2px solid #e8f5e9',
    borderRadius: '12px',
    padding: '1.5rem',
    display: 'flex',
    alignItems: 'center',
    gap: '1rem',
  },
  revenueCard: {
    gridColumn: 'span 2',
    backgroundColor: '#e8f5e9',
  },
  statIcon: {
    fontSize: '3rem',
  },
  statContent: {
    flex: 1,
  },
  statLabel: {
    fontSize: '0.9rem',
    color: '#666',
    margin: '0 0 0.5rem 0',
    fontWeight: '500',
  },
  statValue: {
    fontSize: '2rem',
    fontWeight: '700',
    color: '#2d5016',
    margin: 0,
  },
  statBreakdown: {
    display: 'flex',
    gap: '1rem',
    marginTop: '0.5rem',
    fontSize: '0.85rem',
    color: '#666',
  },
  statSubtext: {
    fontSize: '0.85rem',
    color: '#666',
    marginTop: '0.25rem',
  },
  viewButton: {
    marginTop: '0.5rem',
    padding: '0.5rem 1rem',
    backgroundColor: '#4caf50',
    color: 'white',
    border: 'none',
    borderRadius: '6px',
    fontSize: '0.9rem',
    fontWeight: '600',
    cursor: 'pointer',
  },
  section: {
    marginBottom: '3rem',
  },
  sectionTitle: {
    fontSize: '1.5rem',
    color: '#2d5016',
    marginBottom: '1.5rem',
    fontWeight: '600',
  },
  actionsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
    gap: '1rem',
  },
  actionButton: {
    padding: '1.5rem',
    backgroundColor: 'white',
    border: '2px solid #e8f5e9',
    borderRadius: '12px',
    fontSize: '1rem',
    fontWeight: '600',
    color: '#2d5016',
    cursor: 'pointer',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '0.5rem',
    transition: 'all 0.2s',
  },
  actionIcon: {
    fontSize: '2rem',
  },
  tableContainer: {
    backgroundColor: 'white',
    border: '2px solid #e8f5e9',
    borderRadius: '12px',
    overflow: 'hidden',
  },
  table: {
    width: '100%',
    borderCollapse: 'collapse',
  },
  tableHeader: {
    backgroundColor: '#f5f5f5',
  },
  th: {
    padding: '1rem',
    textAlign: 'left',
    fontWeight: '600',
    color: '#2d5016',
    borderBottom: '2px solid #e8f5e9',
  },
  tableRow: {
    borderBottom: '1px solid #f0f0f0',
  },
  td: {
    padding: '1rem',
    color: '#333',
  },
  statusBadge: {
    padding: '0.25rem 0.75rem',
    borderRadius: '12px',
    fontSize: '0.85rem',
    fontWeight: '600',
    display: 'inline-block',
  },
  smallButton: {
    padding: '0.5rem 1rem',
    backgroundColor: '#4caf50',
    color: 'white',
    border: 'none',
    borderRadius: '6px',
    fontSize: '0.85rem',
    fontWeight: '600',
    cursor: 'pointer',
  },
};

export default AdminDashboard;
