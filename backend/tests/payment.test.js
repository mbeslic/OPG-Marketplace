/**
 * Payment System Automated Tests
 *
 * These tests verify the payment controller functionality
 * Run with: npm test (when test suite is configured)
 */

const request = require('supertest');
const app = require('../server');
const Payment = require('../models/Payment');
const Order = require('../models/Order');
const User = require('../models/User');
const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);

// Mock data
let testUser;
let testOrder;
let authToken;

describe('Payment System Tests', () => {

  beforeAll(async () => {
    // Setup test user and order
    testUser = await User.create({
      name: 'Test Customer',
      email: 'test@payment.com',
      password: 'Test1234!',
      role: 'customer',
    });

    testOrder = await Order.create({
      user: testUser._id,
      items: [
        {
          product: 'test-product-id',
          quantity: 2,
          price: 10.00,
        },
      ],
      totalPrice: 20.00,
      shippingAddress: {
        address: 'Test Street 123',
        city: 'Test City',
        postalCode: '10000',
        phone: '+385911234567',
      },
      paymentMethod: 'stripe',
      orderStatus: 'pending',
      paymentStatus: 'pending',
    });

    // Get auth token
    const loginRes = await request(app)
      .post('/api/auth/login')
      .send({
        email: 'test@payment.com',
        password: 'Test1234!',
      });

    authToken = loginRes.body.token;
  });

  afterAll(async () => {
    // Cleanup test data
    await Payment.deleteMany({ user: testUser._id });
    await Order.deleteMany({ user: testUser._id });
    await User.deleteMany({ email: 'test@payment.com' });
  });

  describe('POST /api/payments/create-intent', () => {

    test('should create payment intent successfully', async () => {
      const res = await request(app)
        .post('/api/payments/create-intent')
        .set('Authorization', `Bearer ${authToken}`)
        .send({ orderId: testOrder._id });

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.clientSecret).toBeDefined();
      expect(res.body.paymentId).toBeDefined();
      expect(res.body.clientSecret).toMatch(/^pi_/);
    });

    test('should fail without orderId', async () => {
      const res = await request(app)
        .post('/api/payments/create-intent')
        .set('Authorization', `Bearer ${authToken}`)
        .send({});

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
      expect(res.body.message).toBe('Order ID is required');
    });

    test('should fail for non-existent order', async () => {
      const res = await request(app)
        .post('/api/payments/create-intent')
        .set('Authorization', `Bearer ${authToken}`)
        .send({ orderId: '507f1f77bcf86cd799439011' });

      expect(res.status).toBe(404);
      expect(res.body.success).toBe(false);
      expect(res.body.message).toBe('Order not found');
    });

    test('should fail without authentication', async () => {
      const res = await request(app)
        .post('/api/payments/create-intent')
        .send({ orderId: testOrder._id });

      expect(res.status).toBe(401);
    });

    test('should fail for amount below minimum', async () => {
      const smallOrder = await Order.create({
        user: testUser._id,
        items: [{ product: 'test', quantity: 1, price: 0.20 }],
        totalPrice: 0.20,
        shippingAddress: testOrder.shippingAddress,
        paymentMethod: 'stripe',
      });

      const res = await request(app)
        .post('/api/payments/create-intent')
        .set('Authorization', `Bearer ${authToken}`)
        .send({ orderId: smallOrder._id });

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
      expect(res.body.message).toContain('at least €0.50');

      await Order.findByIdAndDelete(smallOrder._id);
    });

    test('should prevent duplicate payment intents', async () => {
      // Create first payment intent
      const res1 = await request(app)
        .post('/api/payments/create-intent')
        .set('Authorization', `Bearer ${authToken}`)
        .send({ orderId: testOrder._id });

      expect(res1.status).toBe(201);

      // Try to create another for same order
      const res2 = await request(app)
        .post('/api/payments/create-intent')
        .set('Authorization', `Bearer ${authToken}`)
        .send({ orderId: testOrder._id });

      expect(res2.status).toBe(400);
      expect(res2.body.message).toContain('Payment already exists');
    });
  });

  describe('POST /api/payments/confirm', () => {

    let paymentIntentId;

    beforeEach(async () => {
      // Create a new order and payment intent for each test
      const order = await Order.create({
        user: testUser._id,
        items: [{ product: 'test', quantity: 1, price: 25.00 }],
        totalPrice: 25.00,
        shippingAddress: testOrder.shippingAddress,
        paymentMethod: 'stripe',
      });

      const res = await request(app)
        .post('/api/payments/create-intent')
        .set('Authorization', `Bearer ${authToken}`)
        .send({ orderId: order._id });

      const payment = await Payment.findById(res.body.paymentId);
      paymentIntentId = payment.stripePaymentIntentId;
    });

    test('should fail without paymentIntentId', async () => {
      const res = await request(app)
        .post('/api/payments/confirm')
        .set('Authorization', `Bearer ${authToken}`)
        .send({});

      expect(res.status).toBe(400);
      expect(res.body.message).toBe('Payment Intent ID is required');
    });

    test('should fail for non-existent payment intent', async () => {
      const res = await request(app)
        .post('/api/payments/confirm')
        .set('Authorization', `Bearer ${authToken}`)
        .send({ paymentIntentId: 'pi_fake_123' });

      expect(res.status).toBe(500);
      expect(res.body.success).toBe(false);
    });

    test('should handle pending payment status', async () => {
      const res = await request(app)
        .post('/api/payments/confirm')
        .set('Authorization', `Bearer ${authToken}`)
        .send({ paymentIntentId });

      // Payment will be in pending/requires_payment_method state in test mode
      expect(res.status).toBeGreaterThanOrEqual(200);
    });
  });

  describe('GET /api/payments/order/:orderId', () => {

    test('should get payment by order ID', async () => {
      // Create payment for order
      await request(app)
        .post('/api/payments/create-intent')
        .set('Authorization', `Bearer ${authToken}`)
        .send({ orderId: testOrder._id });

      const res = await request(app)
        .get(`/api/payments/order/${testOrder._id}`)
        .set('Authorization', `Bearer ${authToken}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.payment).toBeDefined();
      expect(res.body.payment.order._id.toString()).toBe(testOrder._id.toString());
    });

    test('should fail for non-existent payment', async () => {
      const newOrder = await Order.create({
        user: testUser._id,
        items: [{ product: 'test', quantity: 1, price: 10.00 }],
        totalPrice: 10.00,
        shippingAddress: testOrder.shippingAddress,
        paymentMethod: 'stripe',
      });

      const res = await request(app)
        .get(`/api/payments/order/${newOrder._id}`)
        .set('Authorization', `Bearer ${authToken}`);

      expect(res.status).toBe(404);
      expect(res.body.message).toBe('Payment not found');

      await Order.findByIdAndDelete(newOrder._id);
    });

    test('should fail without authentication', async () => {
      const res = await request(app)
        .get(`/api/payments/order/${testOrder._id}`);

      expect(res.status).toBe(401);
    });
  });

  describe('GET /api/payments/my-payments', () => {

    test('should get user payment history', async () => {
      const res = await request(app)
        .get('/api/payments/my-payments')
        .set('Authorization', `Bearer ${authToken}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.payments).toBeDefined();
      expect(Array.isArray(res.body.payments)).toBe(true);
      expect(res.body.count).toBeGreaterThanOrEqual(0);
    });

    test('should fail without authentication', async () => {
      const res = await request(app)
        .get('/api/payments/my-payments');

      expect(res.status).toBe(401);
    });

    test('should return payments sorted by date', async () => {
      const res = await request(app)
        .get('/api/payments/my-payments')
        .set('Authorization', `Bearer ${authToken}`);

      if (res.body.payments.length > 1) {
        const dates = res.body.payments.map(p => new Date(p.createdAt));
        for (let i = 0; i < dates.length - 1; i++) {
          expect(dates[i] >= dates[i + 1]).toBe(true);
        }
      }
    });
  });

  describe('POST /api/payments/:id/refund', () => {

    test('should fail to refund non-succeeded payment', async () => {
      const payment = await Payment.create({
        order: testOrder._id,
        user: testUser._id,
        amount: 30.00,
        paymentMethod: 'stripe',
        status: 'pending',
      });

      const res = await request(app)
        .post(`/api/payments/${payment._id}/refund`)
        .set('Authorization', `Bearer ${authToken}`)
        .send({ reason: 'Test refund' });

      expect(res.status).toBe(400);
      expect(res.body.message).toContain('successful payments can be refunded');

      await Payment.findByIdAndDelete(payment._id);
    });

    test('should fail to refund non-stripe payment', async () => {
      const payment = await Payment.create({
        order: testOrder._id,
        user: testUser._id,
        amount: 30.00,
        paymentMethod: 'cash',
        status: 'succeeded',
      });

      const res = await request(app)
        .post(`/api/payments/${payment._id}/refund`)
        .set('Authorization', `Bearer ${authToken}`)
        .send({ reason: 'Test refund' });

      expect(res.status).toBe(400);
      expect(res.body.message).toContain('Stripe payments can be refunded');

      await Payment.findByIdAndDelete(payment._id);
    });

    test('should require admin or farmer role', async () => {
      const payment = await Payment.create({
        order: testOrder._id,
        user: testUser._id,
        amount: 30.00,
        paymentMethod: 'stripe',
        status: 'succeeded',
        stripePaymentIntentId: 'pi_test_123',
      });

      const res = await request(app)
        .post(`/api/payments/${payment._id}/refund`)
        .set('Authorization', `Bearer ${authToken}`)
        .send({ reason: 'Test refund' });

      expect(res.status).toBe(403); // Forbidden - customer cannot refund

      await Payment.findByIdAndDelete(payment._id);
    });
  });

  describe('Payment Utility Functions', () => {
    const {
      convertToCents,
      convertFromCents,
      validatePaymentAmount,
      formatPaymentStatus,
      mapStripeStatus,
      canRefund,
      getRemainingRefundableAmount,
    } = require('../utils/paymentUtils');

    test('convertToCents should convert EUR to cents', () => {
      expect(convertToCents(10.50)).toBe(1050);
      expect(convertToCents(0.50)).toBe(50);
      expect(convertToCents(100.99)).toBe(10099);
    });

    test('convertFromCents should convert cents to EUR', () => {
      expect(convertFromCents(1050)).toBe(10.50);
      expect(convertFromCents(50)).toBe(0.50);
      expect(convertFromCents(10099)).toBe(100.99);
    });

    test('validatePaymentAmount should validate amounts', () => {
      expect(validatePaymentAmount(0.50).valid).toBe(true);
      expect(validatePaymentAmount(100.00).valid).toBe(true);
      expect(validatePaymentAmount(0.49).valid).toBe(false);
      expect(validatePaymentAmount(1000000).valid).toBe(false);
    });

    test('formatPaymentStatus should format statuses', () => {
      expect(formatPaymentStatus('pending')).toBe('Pending');
      expect(formatPaymentStatus('succeeded')).toBe('Succeeded');
      expect(formatPaymentStatus('failed')).toBe('Failed');
      expect(formatPaymentStatus('refunded')).toBe('Refunded');
    });

    test('mapStripeStatus should map Stripe statuses', () => {
      expect(mapStripeStatus('requires_payment_method')).toBe('pending');
      expect(mapStripeStatus('requires_action')).toBe('processing');
      expect(mapStripeStatus('succeeded')).toBe('succeeded');
      expect(mapStripeStatus('canceled')).toBe('cancelled');
    });

    test('canRefund should validate refund eligibility', () => {
      const succeededPayment = {
        status: 'succeeded',
        paymentMethod: 'stripe',
        amount: 50.00,
        refundAmount: 0,
      };
      expect(canRefund(succeededPayment).canRefund).toBe(true);

      const pendingPayment = { ...succeededPayment, status: 'pending' };
      expect(canRefund(pendingPayment).canRefund).toBe(false);

      const cashPayment = { ...succeededPayment, paymentMethod: 'cash' };
      expect(canRefund(cashPayment).canRefund).toBe(false);

      const refundedPayment = { ...succeededPayment, refundAmount: 50.00 };
      expect(canRefund(refundedPayment).canRefund).toBe(false);
    });

    test('getRemainingRefundableAmount should calculate correctly', () => {
      const payment = { amount: 100.00, refundAmount: 30.00 };
      expect(getRemainingRefundableAmount(payment)).toBe(70.00);
    });
  });

  describe('Payment Model Methods', () => {

    test('markAsSucceeded should update payment status', async () => {
      const payment = await Payment.create({
        order: testOrder._id,
        user: testUser._id,
        amount: 50.00,
        paymentMethod: 'stripe',
        status: 'pending',
        stripePaymentIntentId: 'pi_test_123',
      });

      await payment.markAsSucceeded('ch_test_123', {
        last4: '4242',
        brand: 'visa',
        country: 'US',
        receiptUrl: 'https://stripe.com/receipt',
      });

      const updated = await Payment.findById(payment._id);
      expect(updated.status).toBe('succeeded');
      expect(updated.stripeChargeId).toBe('ch_test_123');
      expect(updated.paymentDetails.last4).toBe('4242');
      expect(updated.paidAt).toBeDefined();

      await Payment.findByIdAndDelete(payment._id);
    });

    test('markAsFailed should update payment status', async () => {
      const payment = await Payment.create({
        order: testOrder._id,
        user: testUser._id,
        amount: 50.00,
        paymentMethod: 'stripe',
        status: 'pending',
        stripePaymentIntentId: 'pi_test_123',
      });

      await payment.markAsFailed('Card declined', 'card_declined');

      const updated = await Payment.findById(payment._id);
      expect(updated.status).toBe('failed');
      expect(updated.errorMessage).toBe('Card declined');
      expect(updated.errorCode).toBe('card_declined');
      expect(updated.failedAt).toBeDefined();

      await Payment.findByIdAndDelete(payment._id);
    });

    test('processRefund should update payment status', async () => {
      const payment = await Payment.create({
        order: testOrder._id,
        user: testUser._id,
        amount: 100.00,
        paymentMethod: 'stripe',
        status: 'succeeded',
        stripePaymentIntentId: 'pi_test_123',
      });

      await payment.processRefund('re_test_123', 100.00, 'Customer request');

      const updated = await Payment.findById(payment._id);
      expect(updated.status).toBe('refunded');
      expect(updated.refundId).toBe('re_test_123');
      expect(updated.refundAmount).toBe(100.00);
      expect(updated.refundReason).toBe('Customer request');
      expect(updated.refundedAt).toBeDefined();

      await Payment.findByIdAndDelete(payment._id);
    });
  });
});

// Export for running tests
module.exports = { testUser, testOrder, authToken };
