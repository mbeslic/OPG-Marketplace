import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useNotifications } from '../../hooks/useNotifications';
import Spinner from '../../components/common/Spinner';
import Alert from '../../components/common/Alert';

function Notifications() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const {
    notifications,
    unreadCount,
    loading,
    fetchNotifications,
    markAsRead,
    markAllAsRead,
    deleteNotification,
    deleteAllRead,
  } = useNotifications();

  const [filter, setFilter] = useState('all'); // 'all', 'unread', 'read'
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    loadNotifications();
  }, [filter]);

  const loadNotifications = async () => {
    const params = {};
    if (filter === 'unread') {
      params.unreadOnly = 'true';
    }
    await fetchNotifications(params);
  };

  const handleNotificationClick = async (notification) => {
    if (!notification.isRead) {
      await markAsRead(notification._id);
    }

    // Navigate to related page if URL is provided
    if (notification.data?.url) {
      navigate(notification.data.url);
    }
  };

  const handleMarkAllAsRead = async () => {
    const result = await markAllAsRead();
    if (result) {
      setSuccess(t('notifications.allMarkedRead'));
      setTimeout(() => setSuccess(''), 3000);
    } else {
      setError(t('notifications.markReadFailed'));
    }
  };

  const handleDeleteNotification = async (notificationId, e) => {
    e.stopPropagation();
    if (window.confirm(t('notifications.deleteConfirm'))) {
      const result = await deleteNotification(notificationId);
      if (result) {
        setSuccess(t('notifications.deleted'));
        setTimeout(() => setSuccess(''), 3000);
      } else {
        setError(t('notifications.deleteFailed'));
      }
    }
  };

  const handleDeleteAllRead = async () => {
    if (window.confirm(t('notifications.deleteAllConfirm'))) {
      const result = await deleteAllRead();
      if (result) {
        setSuccess(t('notifications.allDeleted'));
        setTimeout(() => setSuccess(''), 3000);
      } else {
        setError(t('notifications.deleteFailed'));
      }
    }
  };

  const getNotificationIcon = (type) => {
    const icons = {
      order_placed: '🛒',
      order_confirmed: '✅',
      order_preparing: '👨‍🍳',
      order_ready: '📦',
      order_delivered: '🚚',
      order_cancelled: '❌',
      new_product: '🆕',
      product_low_stock: '⚠️',
      product_out_of_stock: '🔴',
      general: '📢',
    };
    return icons[type] || '🔔';
  };

  const getPriorityColor = (priority) => {
    const colors = {
      high: '#f44336',
      medium: '#ff9800',
      low: '#4caf50',
    };
    return colors[priority] || '#999';
  };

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
        const unitKey = interval > 1 ? `${unit}s` : unit;
        return `${t('notifications.timeAgo.ago')} ${interval} ${t(`notifications.timeAgo.${unitKey}`)}`;
      }
    }
    return t('notifications.justNow');
  };

  const filteredNotifications = notifications.filter((n) => {
    if (filter === 'unread') return !n.isRead;
    if (filter === 'read') return n.isRead;
    return true;
  });

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <h1 style={styles.title}>{t('notifications.title')}</h1>
        {unreadCount > 0 && (
          <span style={styles.unreadBadge}>{unreadCount} {t('notifications.unread')}</span>
        )}
      </div>

      {success && <Alert type="success" message={success} onClose={() => setSuccess('')} />}
      {error && <Alert type="error" message={error} onClose={() => setError('')} />}

      {/* Filters and Actions */}
      <div style={styles.controls}>
        <div style={styles.filters}>
          <button
            onClick={() => setFilter('all')}
            style={{
              ...styles.filterButton,
              ...(filter === 'all' ? styles.filterButtonActive : {}),
            }}
          >
            {t('notifications.all')}
          </button>
          <button
            onClick={() => setFilter('unread')}
            style={{
              ...styles.filterButton,
              ...(filter === 'unread' ? styles.filterButtonActive : {}),
            }}
          >
            {t('notifications.unreadOnly')} ({unreadCount})
          </button>
          <button
            onClick={() => setFilter('read')}
            style={{
              ...styles.filterButton,
              ...(filter === 'read' ? styles.filterButtonActive : {}),
            }}
          >
            {t('notifications.read')}
          </button>
        </div>

        <div style={styles.actions}>
          {unreadCount > 0 && (
            <button onClick={handleMarkAllAsRead} style={styles.actionButton}>
              {t('notifications.markAllRead')}
            </button>
          )}
          <button onClick={handleDeleteAllRead} style={styles.deleteButton}>
            {t('notifications.deleteAllRead')}
          </button>
        </div>
      </div>

      {/* Notifications List */}
      {loading && notifications.length === 0 ? (
        <Spinner />
      ) : filteredNotifications.length === 0 ? (
        <div style={styles.empty}>
          <p style={styles.emptyIcon}>🔔</p>
          <p style={styles.emptyText}>
            {filter === 'unread'
              ? t('notifications.noUnread')
              : filter === 'read'
              ? t('notifications.noRead')
              : t('notifications.noNotifications')}
          </p>
        </div>
      ) : (
        <div style={styles.list}>
          {filteredNotifications.map((notification) => (
            <div
              key={notification._id}
              onClick={() => handleNotificationClick(notification)}
              style={{
                ...styles.notificationCard,
                ...(notification.isRead ? {} : styles.notificationCardUnread),
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = 'translateY(-2px)';
                e.currentTarget.style.boxShadow = '0 4px 12px rgba(0,0,0,0.15)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.boxShadow = '0 2px 8px rgba(0,0,0,0.1)';
              }}
            >
              <div style={styles.notificationHeader}>
                <div style={styles.notificationIcon}>
                  {getNotificationIcon(notification.type)}
                </div>
                <div style={styles.notificationContent}>
                  <div style={styles.notificationTop}>
                    <h3 style={styles.notificationTitle}>{notification.title}</h3>
                    <div style={styles.notificationMeta}>
                      <span
                        style={{
                          ...styles.priorityDot,
                          backgroundColor: getPriorityColor(notification.priority),
                        }}
                      ></span>
                      {!notification.isRead && (
                        <span style={styles.unreadIndicator}>{t('notifications.new')}</span>
                      )}
                    </div>
                  </div>
                  <p style={styles.notificationMessage}>{notification.message}</p>
                  <div style={styles.notificationFooter}>
                    <span style={styles.time}>{getTimeAgo(notification.createdAt)}</span>
                    <button
                      onClick={(e) => handleDeleteNotification(notification._id, e)}
                      style={styles.deleteIconButton}
                    >
                      🗑️ {t('notifications.delete')}
                    </button>
                  </div>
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
    maxWidth: '900px',
    margin: '0 auto',
    padding: '2rem 1rem',
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '2rem',
  },
  title: {
    fontSize: '2.5rem',
    color: '#2d5016',
    margin: 0,
  },
  unreadBadge: {
    backgroundColor: '#4caf50',
    color: 'white',
    padding: '0.5rem 1rem',
    borderRadius: '20px',
    fontSize: '1rem',
    fontWeight: '600',
  },
  controls: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '2rem',
    flexWrap: 'wrap',
    gap: '1rem',
  },
  filters: {
    display: 'flex',
    gap: '0.5rem',
  },
  filterButton: {
    padding: '0.75rem 1.5rem',
    backgroundColor: 'white',
    border: '2px solid #ddd',
    borderRadius: '8px',
    fontSize: '1rem',
    cursor: 'pointer',
    fontWeight: '600',
    transition: 'all 0.2s',
  },
  filterButtonActive: {
    backgroundColor: '#4caf50',
    color: 'white',
    borderColor: '#4caf50',
  },
  actions: {
    display: 'flex',
    gap: '0.5rem',
  },
  actionButton: {
    padding: '0.75rem 1.5rem',
    backgroundColor: '#4caf50',
    color: 'white',
    border: 'none',
    borderRadius: '8px',
    fontSize: '0.95rem',
    cursor: 'pointer',
    fontWeight: '600',
  },
  deleteButton: {
    padding: '0.75rem 1.5rem',
    backgroundColor: '#f44336',
    color: 'white',
    border: 'none',
    borderRadius: '8px',
    fontSize: '0.95rem',
    cursor: 'pointer',
    fontWeight: '600',
  },
  list: {
    display: 'flex',
    flexDirection: 'column',
    gap: '1rem',
  },
  notificationCard: {
    backgroundColor: 'white',
    borderRadius: '12px',
    padding: '1.5rem',
    boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
    cursor: 'pointer',
    transition: 'all 0.2s',
  },
  notificationCardUnread: {
    backgroundColor: '#e8f5e9',
    border: '2px solid #4caf50',
  },
  notificationHeader: {
    display: 'flex',
    gap: '1rem',
  },
  notificationIcon: {
    fontSize: '2rem',
    flexShrink: 0,
  },
  notificationContent: {
    flex: 1,
    minWidth: 0,
  },
  notificationTop: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: '0.5rem',
  },
  notificationTitle: {
    margin: 0,
    fontSize: '1.2rem',
    color: '#2d5016',
    fontWeight: '600',
  },
  notificationMeta: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
  },
  priorityDot: {
    width: '10px',
    height: '10px',
    borderRadius: '50%',
  },
  unreadIndicator: {
    backgroundColor: '#4caf50',
    color: 'white',
    padding: '0.25rem 0.75rem',
    borderRadius: '12px',
    fontSize: '0.75rem',
    fontWeight: '600',
  },
  notificationMessage: {
    margin: '0 0 1rem 0',
    color: '#555',
    lineHeight: '1.5',
  },
  notificationFooter: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  time: {
    fontSize: '0.85rem',
    color: '#999',
  },
  deleteIconButton: {
    backgroundColor: 'transparent',
    border: 'none',
    color: '#f44336',
    cursor: 'pointer',
    fontSize: '0.9rem',
    fontWeight: '600',
    padding: '0.25rem 0.5rem',
  },
  empty: {
    textAlign: 'center',
    padding: '4rem 2rem',
  },
  emptyIcon: {
    fontSize: '4rem',
    margin: '0 0 1rem 0',
  },
  emptyText: {
    fontSize: '1.2rem',
    color: '#999',
  },
};

export default Notifications;
