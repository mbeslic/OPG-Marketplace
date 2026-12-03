# Payment Process Documentation

## Overview

The OPG Marketplace payment system integrates Stripe to provide secure online payment processing for customer orders. This document describes the complete payment architecture, flow, and implementation details.

## Architecture

### Technology Stack

- **Payment Gateway**: Stripe
- **Backend**: Node.js/Express
- **Frontend**: React with Stripe Elements
- **Database**: MongoDB
- **Currency**: EUR (Euro)

### Key Components

1. **Backend**:
   - Payment Controller (`backend/controllers/paymentController.js`)
   - Payment Model (`backend/models/Payment.js`)
   - Payment Routes (`backend/routes/paymentRoutes.js`)
   - Payment Utilities (`backend/utils/paymentUtils.js`)

2. **Frontend**:
   - Payment Form Component (`frontend/src/components/payment/PaymentForm.jsx`)
   - Payment Page (`frontend/src/pages/payment/Payment.jsx`)
   - Payment Success Page (`frontend/src/pages/payment/PaymentSuccess.jsx`)
   - Stripe Configuration (`frontend/src/config/stripe.js`)

3. **Stripe Integration**:
   - Payment Intents API
   - Stripe Elements (CardElement)
   - Webhooks for async status updates

---

## Payment Flow

### 1. Order Creation

```
Customer → Checkout → Create Order → Order ID Generated
```

- Customer completes checkout form with delivery information
- Order created with status: "pending"
- Payment status: "pending"

### 2. Payment Intent Creation

```
Frontend → POST /api/payments/create-intent → Backend → Stripe → Payment Intent
```

**Request**:
```json
POST /api/payments/create-intent
Authorization: Bearer <token>
{
  "orderId": "507f1f77bcf86cd799439011"
}
```

**Backend Process**:
1. Validate order exists and belongs to user
2. Check for existing payment intent (prevent duplicates)
3. Validate payment amount (€0.50 - €999,999.99)
4. Calculate amount in cents (Stripe requirement)
5. Generate payment metadata
6. Create Stripe Payment Intent
7. Create Payment record in database
8. Return clientSecret to frontend

**Response**:
```json
{
  "success": true,
  "clientSecret": "pi_abc123_secret_xyz",
  "paymentId": "507f1f77bcf86cd799439012"
}
```

### 3. Card Collection

```
Frontend → Stripe Elements → Secure Card Input
```

- Stripe Elements (CardElement) handles sensitive card data
- Card information never touches our servers
- PCI DSS compliance handled by Stripe
- Real-time card validation
- Support for 3D Secure

### 4. Payment Confirmation

```
Frontend → Stripe.confirmCardPayment() → Stripe → Payment Result
```

**Frontend Process**:
```javascript
const { error, paymentIntent } = await stripe.confirmCardPayment(
  clientSecret,
  {
    payment_method: {
      card: elements.getElement(CardElement)
    }
  }
);
```

**Possible Statuses**:
- `succeeded`: Payment successful
- `requires_action`: 3D Secure authentication needed
- `processing`: Payment being processed
- `requires_payment_method`: Payment failed, retry needed

### 5. Backend Confirmation

```
Frontend → POST /api/payments/confirm → Backend → Database Update
```

**Request**:
```json
POST /api/payments/confirm
{
  "paymentIntentId": "pi_abc123"
}
```

**Backend Process**:
1. Retrieve payment intent from Stripe
2. Find payment record in database
3. Verify ownership
4. Update payment status based on Stripe status
5. Update order status if payment succeeded
6. Return confirmation to frontend

**Success Response**:
```json
{
  "success": true,
  "message": "Payment confirmed successfully",
  "payment": {
    "id": "507f1f77bcf86cd799439012",
    "status": "succeeded",
    "amount": 50.00,
    "receiptUrl": "https://stripe.com/receipt/..."
  }
}
```

### 6. Webhook Processing (Async)

```
Stripe → POST /api/payments/webhook → Backend → Database Update
```

Stripe sends webhooks for events:
- `payment_intent.succeeded`
- `payment_intent.payment_failed`
- `charge.refunded`

**Webhook Verification**:
```javascript
const sig = req.headers['stripe-signature'];
const event = stripe.webhooks.constructEvent(
  req.body,
  sig,
  process.env.STRIPE_WEBHOOK_SECRET
);
```

**Benefits**:
- Backup confirmation mechanism
- Handles async payment methods
- Ensures database consistency
- Independent of frontend

---

## Payment States

### Payment Lifecycle

```
pending → processing → succeeded
        ↓              ↓
      failed      refunded
```

### State Definitions

| State | Description | Can Transition To |
|-------|-------------|-------------------|
| `pending` | Payment intent created, awaiting payment | `processing`, `failed` |
| `processing` | Payment submitted, being processed | `succeeded`, `failed` |
| `succeeded` | Payment completed successfully | `refunded` |
| `failed` | Payment attempt failed | `pending` (retry) |
| `cancelled` | Payment cancelled by user | - |
| `refunded` | Payment refunded to customer | - |

### Order Status Mapping

| Payment Status | Order Status | Payment Status (Order) |
|----------------|--------------|------------------------|
| `pending` | `pending` | `pending` |
| `processing` | `pending` | `pending` |
| `succeeded` | `confirmed` | `paid` |
| `failed` | `pending` | `pending` |
| `refunded` | `cancelled` | `refunded` |

---

## Database Schema

### Payment Model

```javascript
{
  order: ObjectId,              // Reference to Order
  user: ObjectId,               // Reference to User
  amount: Number,               // Payment amount in EUR
  currency: String,             // "EUR"
  paymentMethod: String,        // "stripe", "cash", etc.
  status: String,               // "pending", "succeeded", etc.

  // Stripe specific
  stripePaymentIntentId: String,
  stripeChargeId: String,

  // Payment details
  paymentDetails: {
    last4: String,              // Last 4 digits of card
    brand: String,              // "visa", "mastercard", etc.
    country: String,            // Card country
    receiptUrl: String,         // Stripe receipt URL
    fingerprint: String,        // Card fingerprint
    funding: String             // "credit", "debit", etc.
  },

  // Timestamps
  paidAt: Date,
  processedAt: Date,
  failedAt: Date,
  refundedAt: Date,

  // Error tracking
  errorMessage: String,
  errorCode: String,

  // Refund information
  refundId: String,
  refundAmount: Number,
  refundReason: String,

  // Metadata
  metadata: Object,

  createdAt: Date,
  updatedAt: Date
}
```

---

## Security Measures

### 1. PCI Compliance

- **No card data stored**: All card information handled by Stripe Elements
- **Tokenization**: Card data converted to secure tokens
- **HTTPS only**: All communication encrypted
- **PCI SAQ A**: Lowest compliance burden

### 2. Authentication & Authorization

```javascript
// Protected routes
router.post('/create-intent', protect, createPaymentIntent);
router.post('/confirm', protect, confirmPayment);

// Ownership verification
if (order.user._id.toString() !== req.user._id.toString()) {
  return res.status(403).json({ message: 'Not authorized' });
}
```

### 3. Webhook Signature Verification

```javascript
const event = stripe.webhooks.constructEvent(
  req.body,
  signature,
  process.env.STRIPE_WEBHOOK_SECRET
);
```

Prevents:
- Webhook spoofing
- Replay attacks
- Unauthorized status changes

### 4. Amount Validation

```javascript
// Minimum: €0.50
// Maximum: €999,999.99
validatePaymentAmount(amount);
```

Prevents:
- Zero-value payments
- Negative amounts
- Unreasonable amounts

### 5. Duplicate Prevention

```javascript
const existingPayment = await Payment.findOne({
  order: orderId,
  status: { $in: ['succeeded', 'processing'] }
});

if (existingPayment) {
  return res.status(400).json({
    message: 'Payment already exists for this order'
  });
}
```

### 6. Idempotency

- Payment intents can be safely retried
- Duplicate requests return same payment intent
- No double-charging

---

## Error Handling

### Error Categories

1. **Validation Errors**:
   - Missing required fields
   - Invalid amounts
   - Incomplete card details

2. **Authorization Errors**:
   - Unauthorized access
   - Wrong user attempting payment
   - Invalid permissions for refund

3. **Payment Errors**:
   - Card declined
   - Insufficient funds
   - Expired card
   - Invalid CVC

4. **System Errors**:
   - Network failures
   - Stripe API errors
   - Database errors

### Error Response Format

```json
{
  "success": false,
  "message": "User-friendly error message",
  "error": "Technical error details (dev mode only)",
  "code": "error_code"
}
```

### User-Friendly Error Messages

```javascript
const errorMessages = {
  'card_declined': 'Your card was declined. Please try a different payment method.',
  'insufficient_funds': 'Insufficient funds. Please try a different payment method.',
  'expired_card': 'Your card has expired.',
  'incorrect_cvc': 'Incorrect security code.',
  'processing_error': 'An error occurred processing your card. Please try again.'
};
```

---

## Refund Process

### Who Can Refund

- **Admin**: Can refund any payment
- **Farmer**: Can refund own farm's orders
- **Customer**: Cannot refund (must request from farmer/admin)

### Full Refund

```bash
POST /api/payments/:paymentId/refund
Authorization: Bearer <admin_token>

{
  "reason": "Customer request"
}
```

**Process**:
1. Verify payment exists and succeeded
2. Verify payment method is Stripe
3. Create refund in Stripe
4. Update payment record
5. Update order status to "cancelled"
6. Notify customer (if notifications enabled)

### Partial Refund

```bash
POST /api/payments/:paymentId/refund

{
  "amount": 20.00,
  "reason": "Partial order cancellation"
}
```

**Validation**:
- Amount must be > 0
- Amount cannot exceed original payment
- Amount cannot exceed remaining refundable amount

### Refund Restrictions

- Only `succeeded` payments can be refunded
- Only `stripe` payment method supports automatic refunds
- Cannot refund more than original amount
- Cannot refund already fully-refunded payment

---

## Testing

### Test Cards

| Purpose | Card Number | Description |
|---------|-------------|-------------|
| Success | 4242 4242 4242 4242 | Always succeeds |
| Decline | 4000 0000 0000 0002 | Always declined |
| Insufficient Funds | 4000 0000 0000 9995 | Insufficient funds error |
| Expired | 4000 0000 0000 0069 | Expired card error |
| Processing | 4000 0000 0000 0259 | Requires processing time |
| 3D Secure | 4000 0025 0000 3155 | Requires authentication |

### Test Environment

```bash
# Backend
STRIPE_SECRET_KEY=sk_test_...
STRIPE_PUBLISHABLE_KEY=pk_test_...

# Frontend
VITE_STRIPE_PUBLISHABLE_KEY=pk_test_...
```

### Webhook Testing

**Option 1: Stripe CLI**
```bash
stripe listen --forward-to localhost:5000/api/payments/webhook
```

**Option 2: ngrok**
```bash
ngrok http 5000
# Configure webhook URL in Stripe Dashboard
```

---

## API Reference

### Create Payment Intent

```
POST /api/payments/create-intent
Authorization: Bearer <token>
Content-Type: application/json

Request:
{
  "orderId": "string"
}

Response:
{
  "success": true,
  "clientSecret": "string",
  "paymentId": "string"
}
```

### Confirm Payment

```
POST /api/payments/confirm
Authorization: Bearer <token>

Request:
{
  "paymentIntentId": "string"
}

Response:
{
  "success": true,
  "message": "string",
  "payment": {
    "id": "string",
    "status": "string",
    "amount": number,
    "receiptUrl": "string"
  }
}
```

### Get Payment by Order

```
GET /api/payments/order/:orderId
Authorization: Bearer <token>

Response:
{
  "success": true,
  "payment": { ... }
}
```

### Get Payment History

```
GET /api/payments/my-payments
Authorization: Bearer <token>

Response:
{
  "success": true,
  "count": number,
  "payments": [ ... ]
}
```

### Process Refund

```
POST /api/payments/:id/refund
Authorization: Bearer <admin_token>

Request:
{
  "amount": number (optional, defaults to full),
  "reason": "string"
}

Response:
{
  "success": true,
  "message": "string",
  "payment": { ... },
  "refund": { ... }
}
```

### Webhook Endpoint

```
POST /api/payments/webhook
Content-Type: application/json
Stripe-Signature: <signature>

Events Handled:
- payment_intent.succeeded
- payment_intent.payment_failed
- charge.refunded
```

---

## Monitoring & Logging

### Payment Events Logged

- Payment intent creation
- Payment confirmation
- Payment failures (with error codes)
- Refund processing
- Webhook events received

### Stripe Dashboard

View in Stripe Dashboard:
- All transactions (test and live)
- Payment details
- Customer information
- Refund history
- Dispute management
- Analytics

### Database Queries

```javascript
// Failed payments in last 24 hours
Payment.find({
  status: 'failed',
  failedAt: { $gte: new Date(Date.now() - 24 * 60 * 60 * 1000) }
});

// Successful payments by date range
Payment.find({
  status: 'succeeded',
  paidAt: { $gte: startDate, $lte: endDate }
});

// Refund statistics
Payment.aggregate([
  { $match: { status: 'refunded' } },
  { $group: { _id: null, total: { $sum: '$refundAmount' } } }
]);
```

---

## Production Checklist

Before going live:

- [ ] Replace test Stripe keys with live keys
- [ ] Remove test mode indicators from frontend
- [ ] Configure production webhook URL
- [ ] Set up webhook signature verification
- [ ] Enable Stripe Radar (fraud detection)
- [ ] Configure email receipts
- [ ] Set up monitoring and alerts
- [ ] Test in production environment
- [ ] Verify HTTPS everywhere
- [ ] Enable audit logging
- [ ] Configure backup payment method
- [ ] Set up customer support for payment issues
- [ ] Verify tax calculations
- [ ] Test refund process
- [ ] Configure dispute handling
- [ ] Review Stripe fees and pricing
- [ ] Enable 3D Secure (SCA compliance)

---

## Troubleshooting

### Common Issues

**Issue**: Payment intent creation fails
- **Solution**: Check order exists and belongs to user
- Verify Stripe API keys configured
- Check amount validation (min €0.50)

**Issue**: Card declined
- **Solution**: Normal behavior for declined cards
- Provide clear error message
- Allow user to retry with different card

**Issue**: Webhook not received
- **Solution**: Verify webhook URL accessible
- Check webhook secret configured
- Use Stripe CLI for local testing
- Verify signature verification

**Issue**: Duplicate payments
- **Solution**: Check duplicate prevention logic
- Verify payment intent reused for retries
- Check database for existing payments

**Issue**: Refund fails
- **Solution**: Verify payment succeeded
- Check payment method is Stripe
- Verify refund amount valid
- Check Stripe account has funds

---

## Support & Resources

- **Stripe Documentation**: https://stripe.com/docs
- **Stripe API Reference**: https://stripe.com/docs/api
- **Stripe Testing**: https://stripe.com/docs/testing
- **Payment Intents**: https://stripe.com/docs/payments/payment-intents
- **Webhooks**: https://stripe.com/docs/webhooks
- **3D Secure**: https://stripe.com/docs/strong-customer-authentication

---

## Version History

| Version | Date | Changes |
|---------|------|---------|
| 1.0.0 | 2024-12-08 | Initial payment system implementation |

---

## Contact

For payment system issues or questions:
- **Technical Issues**: Check logs and Stripe dashboard
- **Business Questions**: Contact admin
- **Stripe Support**: https://support.stripe.com
