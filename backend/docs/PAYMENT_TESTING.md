# Payment System Testing Guide

## Overview
This guide covers how to test the OPG Marketplace payment system using Stripe's test mode.

## Prerequisites
- Stripe account in test mode
- Test API keys configured in `.env`
- Backend server running
- Sample orders created in the database

## Stripe Test Cards

### Successful Payments
- **Card Number**: `4242 4242 4242 4242`
- **Expiry**: Any future date
- **CVC**: Any 3 digits
- **ZIP**: Any 5 digits

### Failed Payments

#### Card Declined
- **Card Number**: `4000 0000 0000 0002`
- **Result**: Generic decline

#### Insufficient Funds
- **Card Number**: `4000 0000 0000 9995`
- **Result**: Insufficient funds error

#### Expired Card
- **Card Number**: `4000 0000 0000 0069`
- **Result**: Expired card error

#### Incorrect CVC
- **Card Number**: `4000 0000 0000 0127`
- **Result**: Incorrect CVC error

### Special Test Cases

#### Processing Delay
- **Card Number**: `4000 0000 0000 0259`
- **Result**: Payment requires processing time

#### 3D Secure Authentication
- **Card Number**: `4000 0025 0000 3155`
- **Result**: Requires authentication

## API Endpoints

### 1. Create Payment Intent
```bash
POST /api/payments/create-intent
Content-Type: application/json
Authorization: Bearer {token}

{
  "orderId": "ORDER_ID_HERE"
}
```

**Response**:
```json
{
  "success": true,
  "clientSecret": "pi_xxx_secret_xxx",
  "paymentId": "PAYMENT_ID_HERE"
}
```

### 2. Confirm Payment
```bash
POST /api/payments/confirm
Content-Type: application/json
Authorization: Bearer {token}

{
  "paymentIntentId": "pi_xxx"
}
```

**Success Response**:
```json
{
  "success": true,
  "message": "Payment confirmed successfully",
  "payment": {
    "id": "PAYMENT_ID",
    "status": "succeeded",
    "amount": 49.99,
    "receiptUrl": "https://stripe.com/receipt/..."
  }
}
```

**Failure Response**:
```json
{
  "success": false,
  "message": "Your card was declined",
  "status": "failed"
}
```

### 3. Get Payment by Order
```bash
GET /api/payments/order/:orderId
Authorization: Bearer {token}
```

### 4. Get My Payments
```bash
GET /api/payments/my-payments
Authorization: Bearer {token}
```

### 5. Process Refund (Admin/Farmer)
```bash
POST /api/payments/:paymentId/refund
Content-Type: application/json
Authorization: Bearer {token}

{
  "reason": "Customer request",
  "amount": 49.99  // Optional, defaults to full amount
}
```

## Testing Workflow

### 1. Create an Order
```bash
# First, add items to cart
POST /api/cart/add
{
  "productId": "PRODUCT_ID",
  "quantity": 2
}

# Then create an order
POST /api/orders
{
  "shippingAddress": {
    "street": "123 Main St",
    "city": "Zagreb",
    "postalCode": "10000",
    "country": "Croatia"
  },
  "contactInfo": {
    "name": "Test User",
    "email": "test@example.com",
    "phone": "+385123456789"
  },
  "paymentMethod": "stripe"
}
```

### 2. Create Payment Intent
Use the order ID from step 1:
```bash
POST /api/payments/create-intent
{
  "orderId": "ORDER_ID_FROM_STEP_1"
}
```

Save the `clientSecret` for frontend use.

### 3. Simulate Payment (Backend Testing)
In test mode, you can manually update payment status:
```bash
POST /api/payments/confirm
{
  "paymentIntentId": "PAYMENT_INTENT_ID"
}
```

### 4. Verify Payment Status
```bash
GET /api/payments/order/ORDER_ID
```

### 5. Check Order Update
```bash
GET /api/orders/ORDER_ID
```

Verify that:
- `paymentStatus` is "paid"
- `orderStatus` is "confirmed"

## Webhook Testing

### Setup Stripe CLI
```bash
# Install Stripe CLI
# See: https://stripe.com/docs/stripe-cli

# Login to Stripe
stripe login

# Forward webhooks to local server
stripe listen --forward-to localhost:5000/api/payments/webhook
```

### Test Webhook Events
```bash
# Trigger payment success
stripe trigger payment_intent.succeeded

# Trigger payment failure
stripe trigger payment_intent.payment_failed

# Trigger refund
stripe trigger charge.refunded
```

## Refund Testing

### 1. Create Successful Payment
Follow steps 1-3 above with success test card

### 2. Process Refund
```bash
POST /api/payments/PAYMENT_ID/refund
{
  "reason": "Product defect",
  "amount": 25.00  // Partial refund
}
```

### 3. Verify Refund
```bash
GET /api/payments/PAYMENT_ID
```

Check:
- `status` is "refunded"
- `refundAmount` matches requested amount
- `refundedAt` timestamp is set

### 4. Check Order Status
```bash
GET /api/orders/ORDER_ID
```

Verify:
- `paymentStatus` is "refunded"
- `orderStatus` is "cancelled"

## Error Scenarios

### 1. Duplicate Payment Attempt
Try creating payment intent for same order twice:
```bash
POST /api/payments/create-intent
{
  "orderId": "SAME_ORDER_ID"
}
```

Expected: 400 error "Payment already exists for this order"

### 2. Unauthorized Access
Try to confirm payment for another user's order

Expected: 403 error "Not authorized"

### 3. Invalid Amount
Create order with amount < €0.50 or > €999,999.99

Expected: 400 error with amount validation message

### 4. Missing Payment Intent ID
```bash
POST /api/payments/confirm
{}
```

Expected: 400 error "Payment Intent ID is required"

## Monitoring & Debugging

### Check Payment Logs
```bash
# View payment creation logs
grep "payment intent" logs/app.log

# View webhook events
grep "webhook" logs/app.log
```

### Stripe Dashboard
1. Visit https://dashboard.stripe.com/test/payments
2. View all test payments
3. Check payment details
4. View events and webhooks

### Database Verification
```javascript
// MongoDB query to check payment status
db.payments.find({ order: ObjectId("ORDER_ID") })

// Check order payment status
db.orders.find({ _id: ObjectId("ORDER_ID") }, { paymentStatus: 1, orderStatus: 1 })
```

## Common Issues

### Issue: Client Secret Not Working
**Solution**: Client secret expires after 24 hours. Create new payment intent.

### Issue: Webhook Not Receiving Events
**Solution**:
1. Check Stripe CLI is running
2. Verify webhook endpoint URL
3. Check STRIPE_WEBHOOK_SECRET in `.env`

### Issue: Payment Stuck in Processing
**Solution**:
1. Check Stripe dashboard for payment status
2. Manually trigger webhook event
3. Call confirm endpoint again

### Issue: Refund Fails
**Solution**:
1. Ensure payment status is "succeeded"
2. Check refund amount doesn't exceed original amount
3. Verify payment method is "stripe"

## Production Checklist

Before going live:
- [ ] Replace test keys with live keys in `.env`
- [ ] Set up production webhook endpoint
- [ ] Configure webhook secret in Stripe dashboard
- [ ] Test with real bank account (small amount)
- [ ] Enable 3D Secure for EU compliance
- [ ] Set up email receipts
- [ ] Configure business name and branding in Stripe
- [ ] Test refund process
- [ ] Set up monitoring and alerts
- [ ] Review and test all error scenarios

## Security Notes

1. **Never expose secret keys** - Keep STRIPE_SECRET_KEY server-side only
2. **Validate webhook signatures** - Always verify webhook events
3. **Verify amounts** - Check order total matches payment amount
4. **Prevent duplicate payments** - Check for existing payments before creating new ones
5. **Secure user authorization** - Verify user owns the order before processing payment

## Support

- Stripe Documentation: https://stripe.com/docs
- Stripe API Reference: https://stripe.com/docs/api
- Stripe Test Cards: https://stripe.com/docs/testing
- Stripe CLI: https://stripe.com/docs/stripe-cli
