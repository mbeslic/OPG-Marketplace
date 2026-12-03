/**
 * Email Testing Script
 *
 * Run with: node scripts/test-email.js
 *
 * This script tests the email functionality
 */

require('dotenv').config();
const { verifyEmailConfig, sendTestEmail } = require('../config/email');
const EmailService = require('../services/emailService');

console.log('='.repeat(60));
console.log('Email System Test');
console.log('='.repeat(60));
console.log();

// Test email configuration
const testEmail = async () => {
  try {
    // 1. Verify email configuration
    console.log('1. Verifying email configuration...');
    const isConfigured = await verifyEmailConfig();

    if (!isConfigured) {
      console.error('\n❌ Email configuration failed!');
      console.error('\nPlease configure email settings in .env file:');
      console.error('  - EMAIL_SERVICE (gmail, sendgrid, mailgun, or smtp)');
      console.error('  - EMAIL_USER (your email address)');
      console.error('  - EMAIL_PASSWORD (app password for Gmail or API key)');
      console.error('  - EMAIL_FROM (sender email)');
      console.error('\nFor Gmail: https://support.google.com/accounts/answer/185833');
      process.exit(1);
    }

    console.log();

    // 2. Test basic email sending
    console.log('2. Testing basic email...');
    const testEmailAddress = process.env.EMAIL_USER || 'test@example.com';

    const basicEmailSent = await sendTestEmail(testEmailAddress);

    if (basicEmailSent) {
      console.log(`✓ Test email sent to ${testEmailAddress}`);
    } else {
      console.error(`✗ Failed to send test email`);
    }

    console.log();

    // 3. Test order confirmation email template
    console.log('3. Testing order confirmation email template...');

    const mockUser = {
      name: 'Test Customer',
      email: testEmailAddress,
    };

    const mockOrder = {
      _id: '507f1f77bcf86cd799439011',
      createdAt: new Date(),
      orderStatus: 'pending',
      items: [
        {
          product: { name: 'Fresh Tomatoes' },
          quantity: 2,
          price: 3.50,
          unit: 'kg',
        },
        {
          product: { name: 'Organic Eggs' },
          quantity: 1,
          price: 4.00,
          unit: 'dozen',
        },
      ],
      itemsPrice: 11.00,
      shippingPrice: 2.00,
      taxPrice: 3.25,
      totalPrice: 16.25,
      shippingAddress: {
        address: 'Test Street 123',
        city: 'Zagreb',
        postalCode: '10000',
        phone: '+385911234567',
      },
      paymentMethod: 'stripe',
    };

    const orderEmailSent = await EmailService.sendOrderConfirmation(mockOrder, mockUser);

    if (orderEmailSent) {
      console.log('✓ Order confirmation email sent');
    } else {
      console.error('✗ Failed to send order confirmation email');
    }

    console.log();

    // 4. Test order status update email template
    console.log('4. Testing order status update email template...');

    const statusEmailSent = await EmailService.sendOrderStatusUpdate(
      mockOrder,
      mockUser,
      'pending',
      'confirmed'
    );

    if (statusEmailSent) {
      console.log('✓ Order status update email sent');
    } else {
      console.error('✗ Failed to send status update email');
    }

    console.log();

    // 5. Test payment confirmation email template
    console.log('5. Testing payment confirmation email template...');

    const mockPayment = {
      _id: '507f1f77bcf86cd799439012',
      amount: 16.25,
      paidAt: new Date(),
      stripeChargeId: 'ch_test_123456',
      paymentDetails: {
        last4: '4242',
        brand: 'visa',
        receiptUrl: 'https://stripe.com/receipt/test',
      },
    };

    const paymentEmailSent = await EmailService.sendPaymentConfirmation(
      mockPayment,
      mockOrder,
      mockUser
    );

    if (paymentEmailSent) {
      console.log('✓ Payment confirmation email sent');
    } else {
      console.error('✗ Failed to send payment confirmation email');
    }

    console.log();

    // 6. Test welcome email template
    console.log('6. Testing welcome email template...');

    const welcomeEmailSent = await EmailService.sendWelcomeEmail(mockUser);

    if (welcomeEmailSent) {
      console.log('✓ Welcome email sent');
    } else {
      console.error('✗ Failed to send welcome email');
    }

    console.log();

    // Summary
    console.log('='.repeat(60));
    console.log('Test Summary');
    console.log('='.repeat(60));
    console.log();

    const results = {
      'Email Configuration': isConfigured,
      'Basic Email': basicEmailSent,
      'Order Confirmation': orderEmailSent,
      'Status Update': statusEmailSent,
      'Payment Confirmation': paymentEmailSent,
      'Welcome Email': welcomeEmailSent,
    };

    let passed = 0;
    let failed = 0;

    for (const [test, result] of Object.entries(results)) {
      if (result) {
        console.log(`✓ ${test}: PASSED`);
        passed++;
      } else {
        console.log(`✗ ${test}: FAILED`);
        failed++;
      }
    }

    console.log();
    console.log(`Total: ${passed + failed} tests`);
    console.log(`Passed: ${passed}`);
    console.log(`Failed: ${failed}`);
    console.log();

    if (failed > 0) {
      console.log('❌ Some tests failed');
      process.exit(1);
    } else {
      console.log('✅ All tests passed!');
      console.log();
      console.log(`Check your inbox at ${testEmailAddress} for test emails`);
      process.exit(0);
    }
  } catch (error) {
    console.error('\n❌ Error during email testing:', error.message);
    console.error(error.stack);
    process.exit(1);
  }
};

// Run tests
testEmail();
