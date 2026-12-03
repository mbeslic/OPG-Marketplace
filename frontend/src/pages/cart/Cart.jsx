import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useCart } from '../../hooks/useCart';
import Spinner from '../../components/common/Spinner';
import Alert from '../../components/common/Alert';

function Cart() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { cart, loading, cartCount, updateQuantity, removeFromCart, clearCart } = useCart();

  const handleUpdateQuantity = async (itemId, newQuantity) => {
    const result = await updateQuantity(itemId, newQuantity);
    if (!result.success) {
      alert(result.message);
    }
  };

  const handleRemoveItem = async (itemId) => {
    if (window.confirm(t('cart.removeConfirm'))) {
      await removeFromCart(itemId);
    }
  };

  const handleClearCart = async () => {
    if (window.confirm(t('cart.clearConfirm'))) {
      await clearCart();
    }
  };

  if (loading) {
    return <Spinner />;
  }

  if (!cart || cartCount === 0) {
    return (
      <div style={styles.emptyCart}>
        <div style={styles.emptyIcon}>🛒</div>
        <h2 style={styles.emptyTitle}>{t('cart.empty')}</h2>
        <p style={styles.emptyText}>{t('cart.emptyText')}</p>
        <Link to="/products" style={styles.shopButton}>
          {t('nav.products')}
        </Link>
      </div>
    );
  }

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <h1 style={styles.title}>{t('cart.title')} ({cartCount} {t('cart.item')}s)</h1>
        <button onClick={handleClearCart} style={styles.clearButton}>
          {t('cart.clear')}
        </button>
      </div>

      <div style={styles.content}>
        {/* Cart Items */}
        <div style={styles.itemsSection}>
          {cart.items.map((item) => (
            <div key={item._id} style={styles.cartItem}>
              <div style={styles.itemInfo}>
                <Link to={`/products/${item.product._id}`} style={styles.itemName}>
                  {item.product.name}
                </Link>
                <p style={styles.farmName}>
                  {t('cart.from')}: {item.product.farm.name}
                </p>
                <p style={styles.itemPrice}>
                  €{item.priceAtAdd.toFixed(2)} / {item.product.unit}
                </p>
              </div>

              <div style={styles.itemActions}>
                <div style={styles.quantityControls}>
                  <button
                    onClick={() => handleUpdateQuantity(item._id, item.quantity - 1)}
                    style={styles.quantityButton}
                    disabled={item.quantity <= 1}
                  >
                    −
                  </button>
                  <span style={styles.quantity}>{item.quantity}</span>
                  <button
                    onClick={() => handleUpdateQuantity(item._id, item.quantity + 1)}
                    style={styles.quantityButton}
                    disabled={item.quantity >= item.product.stock}
                  >
                    +
                  </button>
                </div>

                <div style={styles.itemTotal}>
                  €{(item.priceAtAdd * item.quantity).toFixed(2)}
                </div>

                <button
                  onClick={() => handleRemoveItem(item._id)}
                  style={styles.removeButton}
                >
                  🗑️ {t('cart.remove')}
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Cart Summary */}
        <div style={styles.summarySection}>
          <h2 style={styles.summaryTitle}>{t('checkout.orderSummary')}</h2>

          <div style={styles.summaryRow}>
            <span>{t('cart.subtotal')}:</span>
            <span>€{cart.totalPrice.toFixed(2)}</span>
          </div>

          <div style={styles.summaryRow}>
            <span>{t('cart.delivery')}:</span>
            <span>{t('cart.deliveryCalculated')}</span>
          </div>

          <div style={styles.summaryDivider} />

          <div style={{...styles.summaryRow, ...styles.totalRow}}>
            <span>{t('cart.grandTotal')}:</span>
            <span>€{cart.totalPrice.toFixed(2)}</span>
          </div>

          <button
            onClick={() => navigate('/checkout')}
            style={styles.checkoutButton}
          >
            {t('cart.proceedCheckout')}
          </button>

          <Link to="/products" style={styles.continueShoppingLink}>
            ← {t('cart.continueShopping')}
          </Link>
        </div>
      </div>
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
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '2rem',
  },
  title: {
    fontSize: '2rem',
    color: '#2d5016',
    margin: 0,
  },
  clearButton: {
    padding: '0.5rem 1rem',
    backgroundColor: '#f44336',
    color: 'white',
    border: 'none',
    borderRadius: '6px',
    cursor: 'pointer',
    fontSize: '0.9rem',
  },
  content: {
    display: 'grid',
    gridTemplateColumns: '2fr 1fr',
    gap: '2rem',
  },
  itemsSection: {
    display: 'flex',
    flexDirection: 'column',
    gap: '1rem',
  },
  cartItem: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '1.5rem',
    backgroundColor: 'white',
    border: '2px solid #e8f5e9',
    borderRadius: '12px',
  },
  itemInfo: {
    flex: 1,
  },
  itemName: {
    fontSize: '1.2rem',
    fontWeight: '600',
    color: '#2d5016',
    textDecoration: 'none',
    display: 'block',
    marginBottom: '0.5rem',
  },
  farmName: {
    color: '#666',
    fontSize: '0.9rem',
    margin: '0.25rem 0',
  },
  itemPrice: {
    color: '#4caf50',
    fontWeight: '600',
    margin: '0.25rem 0',
  },
  itemActions: {
    display: 'flex',
    alignItems: 'center',
    gap: '2rem',
  },
  quantityControls: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
  },
  quantityButton: {
    width: '32px',
    height: '32px',
    border: '2px solid #4caf50',
    borderRadius: '6px',
    backgroundColor: 'white',
    color: '#4caf50',
    fontSize: '1.2rem',
    fontWeight: '700',
    cursor: 'pointer',
  },
  quantity: {
    minWidth: '40px',
    textAlign: 'center',
    fontSize: '1.1rem',
    fontWeight: '600',
  },
  itemTotal: {
    fontSize: '1.3rem',
    fontWeight: '700',
    color: '#2d5016',
    minWidth: '100px',
    textAlign: 'right',
  },
  removeButton: {
    padding: '0.5rem 1rem',
    backgroundColor: '#ff9800',
    color: 'white',
    border: 'none',
    borderRadius: '6px',
    cursor: 'pointer',
    fontSize: '0.9rem',
  },
  summarySection: {
    backgroundColor: 'white',
    border: '2px solid #e8f5e9',
    borderRadius: '12px',
    padding: '1.5rem',
    height: 'fit-content',
  },
  summaryTitle: {
    fontSize: '1.5rem',
    color: '#2d5016',
    marginBottom: '1.5rem',
  },
  summaryRow: {
    display: 'flex',
    justifyContent: 'space-between',
    marginBottom: '1rem',
    fontSize: '1rem',
    color: '#333',
  },
  summaryDivider: {
    height: '2px',
    backgroundColor: '#e8f5e9',
    margin: '1rem 0',
  },
  totalRow: {
    fontSize: '1.3rem',
    fontWeight: '700',
    color: '#2d5016',
    marginTop: '1rem',
  },
  checkoutButton: {
    width: '100%',
    padding: '1rem',
    backgroundColor: '#4caf50',
    color: 'white',
    border: 'none',
    borderRadius: '8px',
    fontSize: '1.1rem',
    fontWeight: '600',
    cursor: 'pointer',
    marginTop: '1.5rem',
  },
  continueShoppingLink: {
    display: 'block',
    textAlign: 'center',
    marginTop: '1rem',
    color: '#4caf50',
    textDecoration: 'none',
    fontSize: '0.9rem',
  },
  emptyCart: {
    textAlign: 'center',
    padding: '4rem 2rem',
  },
  emptyIcon: {
    fontSize: '5rem',
    marginBottom: '1rem',
  },
  emptyTitle: {
    fontSize: '2rem',
    color: '#2d5016',
    marginBottom: '1rem',
  },
  emptyText: {
    fontSize: '1.1rem',
    color: '#666',
    marginBottom: '2rem',
  },
  shopButton: {
    display: 'inline-block',
    padding: '1rem 2rem',
    backgroundColor: '#4caf50',
    color: 'white',
    textDecoration: 'none',
    borderRadius: '8px',
    fontSize: '1.1rem',
    fontWeight: '600',
  },
};

// Mobile responsive
if (window.innerWidth < 768) {
  styles.content.gridTemplateColumns = '1fr';
  styles.cartItem.flexDirection = 'column';
  styles.cartItem.alignItems = 'flex-start';
  styles.itemActions.width = '100%';
  styles.itemActions.justifyContent = 'space-between';
  styles.itemActions.marginTop = '1rem';
}

export default Cart;
