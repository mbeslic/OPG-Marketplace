const { sendEmail } = require('../config/email');
const {
  orderConfirmationEmail,
  orderStatusUpdateEmail,
  paymentConfirmationEmail,
  welcomeEmail,
} = require('../utils/emailTemplates');

/**
 * Email Service
 *
 * High-level service for sending various types of emails
 */

class EmailService {
  /**
   * Send order confirmation email
   */
  static async sendOrderConfirmation(order, user) {
    try {
      const emailContent = orderConfirmationEmail(order, user);

      await sendEmail({
        to: user.email,
        subject: emailContent.subject,
        html: emailContent.html,
        text: emailContent.text,
      });

      console.log(`✓ Order confirmation email sent to ${user.email}`);
      return true;
    } catch (error) {
      console.error('✗ Failed to send order confirmation email:', error.message);
      // Don't throw error - email failure shouldn't break order creation
      return false;
    }
  }

  /**
   * Send order status update email
   */
  static async sendOrderStatusUpdate(order, user, oldStatus, newStatus) {
    try {
      const emailContent = orderStatusUpdateEmail(order, user, oldStatus, newStatus);

      await sendEmail({
        to: user.email,
        subject: emailContent.subject,
        html: emailContent.html,
        text: emailContent.text,
      });

      console.log(`✓ Order status update email sent to ${user.email}`);
      return true;
    } catch (error) {
      console.error('✗ Failed to send order status update email:', error.message);
      return false;
    }
  }

  /**
   * Send payment confirmation email
   */
  static async sendPaymentConfirmation(payment, order, user) {
    try {
      const emailContent = paymentConfirmationEmail(payment, order, user);

      await sendEmail({
        to: user.email,
        subject: emailContent.subject,
        html: emailContent.html,
        text: emailContent.text,
      });

      console.log(`✓ Payment confirmation email sent to ${user.email}`);
      return true;
    } catch (error) {
      console.error('✗ Failed to send payment confirmation email:', error.message);
      return false;
    }
  }

  /**
   * Send welcome email
   */
  static async sendWelcomeEmail(user) {
    try {
      const emailContent = welcomeEmail(user);

      await sendEmail({
        to: user.email,
        subject: emailContent.subject,
        html: emailContent.html,
        text: emailContent.text,
      });

      console.log(`✓ Welcome email sent to ${user.email}`);
      return true;
    } catch (error) {
      console.error('✗ Failed to send welcome email:', error.message);
      return false;
    }
  }

  /**
   * Send custom email
   */
  static async sendCustomEmail(to, subject, html, text) {
    try {
      await sendEmail({
        to,
        subject,
        html,
        text: text || html.replace(/<[^>]*>/g, ''), // Strip HTML tags for text version
      });

      console.log(`✓ Custom email sent to ${to}`);
      return true;
    } catch (error) {
      console.error(`✗ Failed to send custom email to ${to}:`, error.message);
      return false;
    }
  }

  /**
   * Send email to farmer about new order
   */
  static async notifyFarmerNewOrder(order, farmer) {
    try {
      const orderNumber = order._id.toString().slice(-8).toUpperCase();

      const html = `
        <h2>New Order Received!</h2>
        <p>Dear ${farmer.name},</p>
        <p>You have received a new order on OPG Marketplace.</p>
        <p><strong>Order Number:</strong> #${orderNumber}</p>
        <p><strong>Total Amount:</strong> €${order.totalPrice.toFixed(2)}</p>
        <p><strong>Items:</strong> ${order.items.length} item(s)</p>
        <p>
          <a href="${process.env.FRONTEND_URL || 'http://localhost:5173'}/orders/${order._id}"
             style="display:inline-block; padding:10px 20px; background:#4caf50; color:#fff; text-decoration:none; border-radius:5px;">
            View Order Details
          </a>
        </p>
      `;

      const text = `
New Order Received!

Dear ${farmer.name},

You have received a new order on OPG Marketplace.

Order Number: #${orderNumber}
Total Amount: €${order.totalPrice.toFixed(2)}
Items: ${order.items.length} item(s)

View order: ${process.env.FRONTEND_URL || 'http://localhost:5173'}/orders/${order._id}
      `.trim();

      await sendEmail({
        to: farmer.email,
        subject: `New Order #${orderNumber} - OPG Marketplace`,
        html,
        text,
      });

      console.log(`✓ Farmer notification email sent to ${farmer.email}`);
      return true;
    } catch (error) {
      console.error('✗ Failed to send farmer notification email:', error.message);
      return false;
    }
  }
}

module.exports = EmailService;
