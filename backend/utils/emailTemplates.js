/**
 * Email Templates
 *
 * HTML email templates for various notifications
 */

// Base email template with consistent styling
const emailBase = (content) => `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>OPG Marketplace</title>
  <style>
    body {
      font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif;
      line-height: 1.6;
      color: #333;
      margin: 0;
      padding: 0;
      background-color: #f4f4f4;
    }
    .container {
      max-width: 600px;
      margin: 20px auto;
      background: #ffffff;
      border-radius: 8px;
      overflow: hidden;
      box-shadow: 0 2px 8px rgba(0,0,0,0.1);
    }
    .header {
      background: linear-gradient(135deg, #4caf50 0%, #2d5016 100%);
      color: #ffffff;
      padding: 30px 20px;
      text-align: center;
    }
    .header h1 {
      margin: 0;
      font-size: 28px;
      font-weight: 600;
    }
    .header p {
      margin: 5px 0 0;
      font-size: 14px;
      opacity: 0.9;
    }
    .content {
      padding: 30px 20px;
    }
    .content h2 {
      color: #2d5016;
      margin-top: 0;
      font-size: 22px;
    }
    .content p {
      margin: 15px 0;
      font-size: 16px;
    }
    .order-info {
      background: #f9f9f9;
      border-left: 4px solid #4caf50;
      padding: 15px;
      margin: 20px 0;
    }
    .order-info p {
      margin: 8px 0;
      font-size: 14px;
    }
    .order-info strong {
      color: #2d5016;
    }
    .items-table {
      width: 100%;
      border-collapse: collapse;
      margin: 20px 0;
    }
    .items-table th {
      background: #f0f0f0;
      padding: 12px;
      text-align: left;
      font-size: 14px;
      color: #2d5016;
      border-bottom: 2px solid #4caf50;
    }
    .items-table td {
      padding: 12px;
      border-bottom: 1px solid #e0e0e0;
      font-size: 14px;
    }
    .items-table tr:last-child td {
      border-bottom: none;
    }
    .total-row {
      font-weight: bold;
      background: #f9f9f9;
    }
    .button {
      display: inline-block;
      padding: 12px 30px;
      background: #4caf50;
      color: #ffffff !important;
      text-decoration: none;
      border-radius: 5px;
      font-weight: 600;
      margin: 20px 0;
      text-align: center;
    }
    .button:hover {
      background: #45a049;
    }
    .status-badge {
      display: inline-block;
      padding: 6px 12px;
      border-radius: 4px;
      font-size: 13px;
      font-weight: 600;
      text-transform: uppercase;
    }
    .status-pending { background: #fff3cd; color: #856404; }
    .status-confirmed { background: #d1ecf1; color: #0c5460; }
    .status-preparing { background: #d4edda; color: #155724; }
    .status-ready { background: #cce5ff; color: #004085; }
    .status-delivered { background: #d4edda; color: #155724; }
    .status-cancelled { background: #f8d7da; color: #721c24; }
    .footer {
      background: #f9f9f9;
      padding: 20px;
      text-align: center;
      font-size: 13px;
      color: #666;
    }
    .footer a {
      color: #4caf50;
      text-decoration: none;
    }
    .divider {
      height: 1px;
      background: #e0e0e0;
      margin: 20px 0;
    }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>🌱 OPG Marketplace</h1>
      <p>Fresh Products from Croatian Family Farms</p>
    </div>
    ${content}
    <div class="footer">
      <p>Thank you for supporting local farmers!</p>
      <p>
        <a href="${process.env.FRONTEND_URL || 'http://localhost:5173'}">Visit Our Website</a> |
        <a href="${process.env.FRONTEND_URL || 'http://localhost:5173'}/contact">Contact Us</a>
      </p>
      <p style="margin-top: 10px; font-size: 12px; color: #999;">
        This email was sent by OPG Marketplace. Please do not reply to this email.
      </p>
    </div>
  </div>
</body>
</html>
`;

// Order confirmation email template
const orderConfirmationEmail = (order, user) => {
  const orderNumber = order._id.toString().slice(-8).toUpperCase();
  const itemsHtml = order.items.map(item => `
    <tr>
      <td>${item.product?.name || 'Product'}</td>
      <td>${item.quantity} ${item.unit || 'x'}</td>
      <td>€${item.price.toFixed(2)}</td>
      <td>€${(item.quantity * item.price).toFixed(2)}</td>
    </tr>
  `).join('');

  const content = `
    <div class="content">
      <h2>Order Confirmation</h2>
      <p>Dear ${user.name},</p>
      <p>Thank you for your order! We've received your order and it's being processed.</p>

      <div class="order-info">
        <p><strong>Order Number:</strong> #${orderNumber}</p>
        <p><strong>Order Date:</strong> ${new Date(order.createdAt).toLocaleDateString('en-US', {
          weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
        })}</p>
        <p><strong>Status:</strong> <span class="status-badge status-${order.orderStatus}">${order.orderStatus}</span></p>
      </div>

      <h3 style="color: #2d5016; margin-top: 30px;">Order Details</h3>
      <table class="items-table">
        <thead>
          <tr>
            <th>Product</th>
            <th>Quantity</th>
            <th>Price</th>
            <th>Total</th>
          </tr>
        </thead>
        <tbody>
          ${itemsHtml}
          <tr class="total-row">
            <td colspan="3">Subtotal</td>
            <td>€${order.itemsPrice.toFixed(2)}</td>
          </tr>
          <tr>
            <td colspan="3">Delivery Fee</td>
            <td>€${order.shippingPrice.toFixed(2)}</td>
          </tr>
          <tr>
            <td colspan="3">VAT (25%)</td>
            <td>€${order.taxPrice.toFixed(2)}</td>
          </tr>
          <tr class="total-row" style="font-size: 16px;">
            <td colspan="3">Total</td>
            <td>€${order.totalPrice.toFixed(2)}</td>
          </tr>
        </tbody>
      </table>

      <h3 style="color: #2d5016;">Delivery Information</h3>
      <div class="order-info">
        <p><strong>Address:</strong> ${order.shippingAddress.address}</p>
        <p><strong>City:</strong> ${order.shippingAddress.city}, ${order.shippingAddress.postalCode}</p>
        <p><strong>Phone:</strong> ${order.shippingAddress.phone}</p>
        <p><strong>Payment Method:</strong> ${order.paymentMethod === 'stripe' ? 'Card Payment' : order.paymentMethod}</p>
      </div>

      <p style="margin-top: 30px;">
        <a href="${process.env.FRONTEND_URL || 'http://localhost:5173'}/orders/${order._id}" class="button">
          View Order Details
        </a>
      </p>

      <div class="divider"></div>

      <h3 style="color: #2d5016;">What's Next?</h3>
      <p>✓ The farmer will receive your order notification</p>
      <p>✓ Your order will be prepared with fresh products</p>
      <p>✓ You'll receive updates as your order status changes</p>
      <p>✓ Track your order status in your account</p>
    </div>
  `;

  return {
    subject: `Order Confirmation - #${orderNumber}`,
    html: emailBase(content),
    text: `
Order Confirmation

Dear ${user.name},

Thank you for your order! We've received your order and it's being processed.

Order Number: #${orderNumber}
Order Date: ${new Date(order.createdAt).toLocaleDateString()}
Status: ${order.orderStatus}

Total Amount: €${order.totalPrice.toFixed(2)}

Delivery Address:
${order.shippingAddress.address}
${order.shippingAddress.city}, ${order.shippingAddress.postalCode}
Phone: ${order.shippingAddress.phone}

View your order: ${process.env.FRONTEND_URL || 'http://localhost:5173'}/orders/${order._id}

Thank you for supporting local farmers!
OPG Marketplace
    `.trim(),
  };
};

// Order status update email template
const orderStatusUpdateEmail = (order, user, oldStatus, newStatus) => {
  const orderNumber = order._id.toString().slice(-8).toUpperCase();

  const statusMessages = {
    pending: {
      title: 'Order Received',
      message: 'Your order has been received and is awaiting confirmation from the farmer.',
    },
    confirmed: {
      title: 'Order Confirmed',
      message: 'Great news! The farmer has confirmed your order and will start preparing it soon.',
    },
    preparing: {
      title: 'Order Being Prepared',
      message: 'Your order is being prepared with fresh products. It will be ready for delivery soon.',
    },
    ready: {
      title: 'Order Ready',
      message: 'Your order is ready! It will be delivered to you shortly.',
    },
    delivered: {
      title: 'Order Delivered',
      message: 'Your order has been delivered. We hope you enjoy your fresh products!',
    },
    cancelled: {
      title: 'Order Cancelled',
      message: 'Your order has been cancelled. If you have any questions, please contact us.',
    },
  };

  const statusInfo = statusMessages[newStatus] || statusMessages.confirmed;

  const content = `
    <div class="content">
      <h2>${statusInfo.title}</h2>
      <p>Dear ${user.name},</p>
      <p>${statusInfo.message}</p>

      <div class="order-info">
        <p><strong>Order Number:</strong> #${orderNumber}</p>
        <p><strong>Previous Status:</strong> <span class="status-badge status-${oldStatus}">${oldStatus}</span></p>
        <p><strong>Current Status:</strong> <span class="status-badge status-${newStatus}">${newStatus}</span></p>
        <p><strong>Updated:</strong> ${new Date().toLocaleDateString('en-US', {
          weekday: 'long', year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit'
        })}</p>
      </div>

      ${newStatus === 'delivered' ? `
        <div style="background: #e8f5e9; border-left: 4px solid #4caf50; padding: 15px; margin: 20px 0;">
          <p style="margin: 0; font-weight: 600; color: #2d5016;">🎉 Enjoy your fresh products!</p>
          <p style="margin: 10px 0 0; font-size: 14px;">We'd love to hear about your experience. Please consider leaving a review!</p>
        </div>
      ` : ''}

      ${newStatus === 'cancelled' ? `
        <div style="background: #fff3cd; border-left: 4px solid #ffc107; padding: 15px; margin: 20px 0;">
          <p style="margin: 0; font-weight: 600; color: #856404;">Order Cancellation</p>
          <p style="margin: 10px 0 0; font-size: 14px;">
            ${order.cancelReason || 'If you have any questions about this cancellation, please contact our support team.'}
          </p>
        </div>
      ` : ''}

      <p style="margin-top: 30px;">
        <a href="${process.env.FRONTEND_URL || 'http://localhost:5173'}/orders/${order._id}" class="button">
          View Order Details
        </a>
      </p>

      <div class="divider"></div>

      <p style="font-size: 14px; color: #666;">
        Total Amount: <strong>€${order.totalPrice.toFixed(2)}</strong><br>
        Delivery Address: ${order.shippingAddress.address}, ${order.shippingAddress.city}
      </p>
    </div>
  `;

  return {
    subject: `Order Update - ${statusInfo.title} (#${orderNumber})`,
    html: emailBase(content),
    text: `
Order Status Update

Dear ${user.name},

${statusInfo.message}

Order Number: #${orderNumber}
Previous Status: ${oldStatus}
Current Status: ${newStatus}
Updated: ${new Date().toLocaleString()}

View your order: ${process.env.FRONTEND_URL || 'http://localhost:5173'}/orders/${order._id}

Thank you for supporting local farmers!
OPG Marketplace
    `.trim(),
  };
};

// Payment confirmation email template
const paymentConfirmationEmail = (payment, order, user) => {
  const orderNumber = order._id.toString().slice(-8).toUpperCase();

  const content = `
    <div class="content">
      <h2>✓ Payment Confirmed</h2>
      <p>Dear ${user.name},</p>
      <p>Your payment has been successfully processed!</p>

      <div class="order-info">
        <p><strong>Order Number:</strong> #${orderNumber}</p>
        <p><strong>Payment Amount:</strong> €${payment.amount.toFixed(2)}</p>
        <p><strong>Payment Method:</strong> ${payment.paymentDetails?.brand?.toUpperCase() || 'Card'} ending in ${payment.paymentDetails?.last4 || '****'}</p>
        <p><strong>Transaction ID:</strong> ${payment.stripeChargeId || payment._id}</p>
        <p><strong>Date:</strong> ${new Date(payment.paidAt).toLocaleDateString('en-US', {
          weekday: 'long', year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit'
        })}</p>
      </div>

      ${payment.paymentDetails?.receiptUrl ? `
        <p style="margin-top: 20px;">
          <a href="${payment.paymentDetails.receiptUrl}" class="button" style="background: #2196f3;">
            View Receipt
          </a>
        </p>
      ` : ''}

      <p style="margin-top: 30px;">
        <a href="${process.env.FRONTEND_URL || 'http://localhost:5173'}/orders/${order._id}" class="button">
          View Order Details
        </a>
      </p>

      <div class="divider"></div>

      <p style="font-size: 13px; color: #666;">
        A receipt has been sent to your email. Please keep it for your records.
      </p>
    </div>
  `;

  return {
    subject: `Payment Confirmed - €${payment.amount.toFixed(2)} (#${orderNumber})`,
    html: emailBase(content),
    text: `
Payment Confirmation

Dear ${user.name},

Your payment has been successfully processed!

Order Number: #${orderNumber}
Amount Paid: €${payment.amount.toFixed(2)}
Payment Method: ${payment.paymentDetails?.brand || 'Card'} ending in ${payment.paymentDetails?.last4 || '****'}
Transaction ID: ${payment.stripeChargeId || payment._id}
Date: ${new Date(payment.paidAt).toLocaleString()}

View your order: ${process.env.FRONTEND_URL || 'http://localhost:5173'}/orders/${order._id}

Thank you for your payment!
OPG Marketplace
    `.trim(),
  };
};

// Welcome email template
const welcomeEmail = (user) => {
  const content = `
    <div class="content">
      <h2>Welcome to OPG Marketplace! 🎉</h2>
      <p>Dear ${user.name},</p>
      <p>Thank you for joining OPG Marketplace! We're excited to connect you with fresh, local products from Croatian family farms.</p>

      <div style="background: #e8f5e9; border-radius: 8px; padding: 20px; margin: 25px 0;">
        <h3 style="color: #2d5016; margin-top: 0;">Get Started</h3>
        <p style="margin: 10px 0;">✓ Browse fresh products from local farmers</p>
        <p style="margin: 10px 0;">✓ Add items to your cart and place orders</p>
        <p style="margin: 10px 0;">✓ Track your orders in real-time</p>
        <p style="margin: 10px 0;">✓ Support local agriculture and sustainable farming</p>
      </div>

      <p style="margin-top: 30px;">
        <a href="${process.env.FRONTEND_URL || 'http://localhost:5173'}/products" class="button">
          Start Shopping
        </a>
      </p>

      <div class="divider"></div>

      <p style="font-size: 14px; color: #666;">
        If you have any questions, feel free to contact our support team.
      </p>
    </div>
  `;

  return {
    subject: 'Welcome to OPG Marketplace!',
    html: emailBase(content),
    text: `
Welcome to OPG Marketplace!

Dear ${user.name},

Thank you for joining OPG Marketplace! We're excited to connect you with fresh, local products from Croatian family farms.

Get Started:
✓ Browse fresh products from local farmers
✓ Add items to your cart and place orders
✓ Track your orders in real-time
✓ Support local agriculture and sustainable farming

Start Shopping: ${process.env.FRONTEND_URL || 'http://localhost:5173'}/products

Thank you for supporting local farmers!
OPG Marketplace
    `.trim(),
  };
};

module.exports = {
  orderConfirmationEmail,
  orderStatusUpdateEmail,
  paymentConfirmationEmail,
  welcomeEmail,
};
