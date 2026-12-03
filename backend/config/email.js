const nodemailer = require('nodemailer');

/**
 * Email Configuration
 *
 * Supports multiple email providers:
 * - Gmail (for development/testing)
 * - SendGrid (recommended for production)
 * - Mailgun (alternative for production)
 * - Custom SMTP
 */

// Create reusable transporter
let transporter;

const createTransporter = () => {
  const emailService = process.env.EMAIL_SERVICE || 'gmail';

  switch (emailService.toLowerCase()) {
    case 'gmail':
      // Gmail configuration (for development/testing)
      // Enable "Less secure app access" or use App Password
      transporter = nodemailer.createTransport({
        service: 'gmail',
        auth: {
          user: process.env.EMAIL_USER,
          pass: process.env.EMAIL_PASSWORD,
        },
      });
      break;

    case 'sendgrid':
      // SendGrid configuration (recommended for production)
      transporter = nodemailer.createTransporter({
        host: 'smtp.sendgrid.net',
        port: 587,
        secure: false,
        auth: {
          user: 'apikey',
          pass: process.env.SENDGRID_API_KEY,
        },
      });
      break;

    case 'mailgun':
      // Mailgun configuration (alternative for production)
      transporter = nodemailer.createTransporter({
        host: 'smtp.mailgun.org',
        port: 587,
        secure: false,
        auth: {
          user: process.env.MAILGUN_USERNAME,
          pass: process.env.MAILGUN_PASSWORD,
        },
      });
      break;

    case 'smtp':
      // Custom SMTP configuration
      transporter = nodemailer.createTransport({
        host: process.env.SMTP_HOST,
        port: process.env.SMTP_PORT || 587,
        secure: process.env.SMTP_SECURE === 'true',
        auth: {
          user: process.env.SMTP_USER,
          pass: process.env.SMTP_PASSWORD,
        },
      });
      break;

    default:
      console.warn(`Unknown email service: ${emailService}. Using Gmail as fallback.`);
      transporter = nodemailer.createTransporter({
        service: 'gmail',
        auth: {
          user: process.env.EMAIL_USER,
          pass: process.env.EMAIL_PASSWORD,
        },
      });
  }

  return transporter;
};

// Initialize transporter
const getTransporter = () => {
  if (!transporter) {
    transporter = createTransporter();
  }
  return transporter;
};

// Email sending function with error handling and retries
const sendEmail = async (options, retries = 3) => {
  const transporter = getTransporter();

  const mailOptions = {
    from: options.from || `${process.env.EMAIL_FROM_NAME || 'OPG Marketplace'} <${process.env.EMAIL_FROM || process.env.EMAIL_USER}>`,
    to: options.to,
    subject: options.subject,
    text: options.text,
    html: options.html,
    attachments: options.attachments,
  };

  let lastError;

  for (let attempt = 1; attempt <= retries; attempt++) {
    try {
      const info = await transporter.sendMail(mailOptions);
      console.log(`✓ Email sent to ${options.to}: ${info.messageId}`);
      return info;
    } catch (error) {
      lastError = error;
      console.error(`✗ Email send attempt ${attempt}/${retries} failed:`, error.message);

      if (attempt < retries) {
        // Wait before retry (exponential backoff)
        const waitTime = Math.pow(2, attempt) * 1000;
        await new Promise(resolve => setTimeout(resolve, waitTime));
      }
    }
  }

  throw new Error(`Failed to send email after ${retries} attempts: ${lastError.message}`);
};

// Verify email configuration
const verifyEmailConfig = async () => {
  try {
    const transporter = getTransporter();
    await transporter.verify();
    console.log('✓ Email service is ready');
    return true;
  } catch (error) {
    console.error('✗ Email service verification failed:', error.message);
    console.error('  Please check your email configuration in .env file');
    return false;
  }
};

// Send test email
const sendTestEmail = async (to) => {
  try {
    await sendEmail({
      to,
      subject: 'OPG Marketplace - Test Email',
      text: 'This is a test email from OPG Marketplace. If you receive this, your email configuration is working correctly!',
      html: '<p>This is a test email from <strong>OPG Marketplace</strong>.</p><p>If you receive this, your email configuration is working correctly!</p>',
    });
    console.log(`✓ Test email sent to ${to}`);
    return true;
  } catch (error) {
    console.error(`✗ Failed to send test email to ${to}:`, error.message);
    return false;
  }
};

module.exports = {
  sendEmail,
  verifyEmailConfig,
  sendTestEmail,
  getTransporter,
};
