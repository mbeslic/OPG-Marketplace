import { useState, useEffect, useRef } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useNotifications } from '../../hooks/useNotifications';

function NotificationBell() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const location = useLocation();
  const { unreadCount, notifications, fetchNotifications, markAsRead } = useNotifications();
  const [showDropdown, setShowDropdown] = useState(false);
  const [recentNotifications, setRecentNotifications] = useState([]);
  const dropdownRef = useRef(null);

  const isActive = location.pathname === '/notifications' || location.pathname.startsWith('/notifications/');

  useEffect(() => {
    if (showDropdown) {
      loadRecentNotifications();
    }
  }, [showDropdown]);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setShowDropdown(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const loadRecentNotifications = async () => {
    const data = await fetchNotifications({ limit: 5, page: 1 });
    if (data && data.notifications) {
      setRecentNotifications(data.notifications);
    }
  };

  const handleNotificationClick = async (notification) => {
    if (!notification.isRead) {
      await markAsRead(notification._id);
    }

    setShowDropdown(false);

    // Navigate to related page if URL is provided
    if (notification.data?.url) {
      navigate(notification.data.url);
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

  return (
    <div ref={dropdownRef} style={styles.container}>
      <button
        onClick={() => setShowDropdown(!showDropdown)}
        style={{
          ...styles.bellButton,
          ...(isActive ? styles.bellButtonActive : {})
        }}
      >
        🔔
        {unreadCount > 0 && (
          <span style={styles.badge}>
            {unreadCount > 99 ? '99+' : unreadCount}
          </span>
        )}
      </button>

      {showDropdown && (
        <div style={styles.dropdown}>
          <div style={styles.header}>
            <h3 style={styles.title}>{t('notifications.title')}</h3>
            {unreadCount > 0 && (
              <span style={styles.unreadText}>{unreadCount} {t('notifications.unread')}</span>
            )}
          </div>

          <div style={styles.notificationsList}>
            {recentNotifications.length === 0 ? (
              <div style={styles.empty}>
                <p style={styles.emptyText}>{t('notifications.noNotifications')}</p>
              </div>
            ) : (
              recentNotifications.map((notification) => (
                <div
                  key={notification._id}
                  onClick={() => handleNotificationClick(notification)}
                  style={{
                    ...styles.notificationItem,
                    ...(notification.isRead ? {} : styles.notificationItemUnread),
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.backgroundColor = '#f5f5f5';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor = notification.isRead
                      ? 'white'
                      : '#e8f5e9';
                  }}
                >
                  <span style={styles.icon}>
                    {getNotificationIcon(notification.type)}
                  </span>
                  <div style={styles.content}>
                    <p style={styles.notificationTitle}>{notification.title}</p>
                    <p style={styles.notificationMessage}>
                      {notification.message.length > 80
                        ? notification.message.substring(0, 80) + '...'
                        : notification.message}
                    </p>
                    <p style={styles.time}>{getTimeAgo(notification.createdAt)}</p>
                  </div>
                  {!notification.isRead && <span style={styles.unreadDot}></span>}
                </div>
              ))
            )}
          </div>

          <Link to="/notifications" style={styles.viewAll} onClick={() => setShowDropdown(false)}>
            {t('notifications.viewAll')}
          </Link>
        </div>
      )}
    </div>
  );
}

const styles = {
  container: {
    position: 'relative',
  },
  bellButton: {
    position: 'relative',
    backgroundColor: 'transparent',
    border: 'none',
    fontSize: '1.5rem',
    cursor: 'pointer',
    padding: '0.5rem 0.75rem',
    color: 'white',
    borderRadius: '8px',
    transition: 'all 0.2s ease',
  },
  bellButtonActive: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)',
  },
  badge: {
    position: 'absolute',
    top: '0',
    right: '0',
    backgroundColor: '#f44336',
    color: 'white',
    borderRadius: '50%',
    padding: '0.15rem 0.4rem',
    fontSize: '0.7rem',
    fontWeight: '700',
    minWidth: '18px',
    textAlign: 'center',
  },
  dropdown: {
    position: 'absolute',
    top: '100%',
    right: '0',
    marginTop: '0.5rem',
    width: '400px',
    maxWidth: '90vw',
    backgroundColor: 'white',
    border: '2px solid #ddd',
    borderRadius: '8px',
    boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
    zIndex: 1000,
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '1rem',
    borderBottom: '2px solid #eee',
  },
  title: {
    margin: 0,
    fontSize: '1.2rem',
    color: '#2d5016',
    fontWeight: '600',
  },
  unreadText: {
    fontSize: '0.85rem',
    color: '#4caf50',
    fontWeight: '600',
  },
  notificationsList: {
    maxHeight: '400px',
    overflowY: 'auto',
  },
  empty: {
    padding: '2rem',
    textAlign: 'center',
  },
  emptyText: {
    color: '#999',
    margin: 0,
  },
  notificationItem: {
    display: 'flex',
    gap: '0.75rem',
    padding: '1rem',
    borderBottom: '1px solid #eee',
    cursor: 'pointer',
    transition: 'background-color 0.2s',
    position: 'relative',
  },
  notificationItemUnread: {
    backgroundColor: '#e8f5e9',
  },
  icon: {
    fontSize: '1.5rem',
    flexShrink: 0,
  },
  content: {
    flex: 1,
    minWidth: 0,
  },
  notificationTitle: {
    margin: '0 0 0.25rem 0',
    fontSize: '0.95rem',
    fontWeight: '600',
    color: '#333',
  },
  notificationMessage: {
    margin: '0 0 0.25rem 0',
    fontSize: '0.85rem',
    color: '#666',
    lineHeight: '1.4',
  },
  time: {
    margin: 0,
    fontSize: '0.75rem',
    color: '#999',
  },
  unreadDot: {
    width: '8px',
    height: '8px',
    backgroundColor: '#4caf50',
    borderRadius: '50%',
    position: 'absolute',
    top: '1rem',
    right: '1rem',
  },
  viewAll: {
    display: 'block',
    padding: '1rem',
    textAlign: 'center',
    color: '#4caf50',
    textDecoration: 'none',
    fontWeight: '600',
    borderTop: '2px solid #eee',
    transition: 'background-color 0.2s',
  },
};

export default NotificationBell;
