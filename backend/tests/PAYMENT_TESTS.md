# Payment System Test Suite

This document contains comprehensive test cases for the OPG Marketplace payment system.

## Test Environment Setup

### Prerequisites
- Backend server running on http://localhost:5000
- Frontend server running on http://localhost:5173
- Valid Stripe test API keys configured in `.env`
- Test user accounts (customer and farmer)

### Test Stripe Cards

```
Success: 4242 4242 4242 4242
Decline: 4000 0000 0000 0002
Insufficient Funds: 4000 0000 0000 9995
Expired Card: 4000 0000 0000 0069
Processing: 4000 0000 0000 0259
Requires 3D Secure: 4000 0025 0000 3155
```

---

## Hour 1: Test Successful Payments

### Test Case 1.1: Complete Payment Flow (Happy Path)

**Objective**: Verify end-to-end successful payment processing

**Steps**:
1. Login as customer
2. Add products to cart (total > €0.50)
3. Proceed to checkout
4. Fill delivery information
5. Place order
6. Navigate to payment page
7. Enter test card: 4242 4242 4242 4242
8. Enter expiry: 12/34
9. Enter CVC: 123
10. Submit payment

**Expected Results**:
- ✅ Payment intent created successfully
- ✅ Card details accepted by Stripe
- ✅ Payment status: succeeded
- ✅ Order status updated to "confirmed"
- ✅ Order paymentStatus updated to "paid"
- ✅ Redirect to success page
- ✅ Success page shows correct order details
- ✅ Receipt URL available (if applicable)

**API Verification**:
```bash
# Check payment record
GET /api/payments/order/:orderId
Expected: status = "succeeded", stripeChargeId present

# Check order status
GET /api/orders/:orderId
Expected: paymentStatus = "paid", orderStatus = "confirmed"
```

---

### Test Case 1.2: Payment with Minimum Amount

**Objective**: Verify payment works with minimum allowed amount (€0.50)

**Steps**:
1. Create order with total = €0.50
2. Proceed to payment
3. Complete payment with test card

**Expected Results**:
- ✅ Payment accepted
- ✅ Amount validation passes
- ✅ Payment succeeds

---

### Test Case 1.3: Payment Intent Caching

**Objective**: Verify existing payment intent is not recreated

**Steps**:
1. Navigate to payment page for order
2. Note the clientSecret
3. Refresh the page
4. Check if same payment intent is used

**Expected Results**:
- ✅ No duplicate payment intents created
- ✅ Same clientSecret returned
- ✅ Or new intent created only if previous failed

---

### Test Case 1.4: Payment Confirmation Email

**Objective**: Verify order confirmation is sent after payment

**Steps**:
1. Complete successful payment
2. Check email inbox (or logs)

**Expected Results**:
- ✅ Email sent to customer
- ✅ Email contains order number
- ✅ Email contains payment amount
- ✅ Email contains order items

---

### Test Case 1.5: Receipt Generation

**Objective**: Verify Stripe receipt is accessible

**Steps**:
1. Complete payment
2. Check payment details for receiptUrl
3. Click receipt link

**Expected Results**:
- ✅ Receipt URL present in payment details
- ✅ Receipt accessible via URL
- ✅ Receipt shows correct amount and card details

---

## Hour 2: Test Failed Payments

### Test Case 2.1: Declined Card

**Objective**: Verify proper handling of declined card

**Steps**:
1. Navigate to payment page
2. Enter test card: 4000 0000 0000 0002
3. Enter valid expiry and CVC
4. Submit payment

**Expected Results**:
- ✅ Payment fails gracefully
- ✅ Error message displayed: "Your card was declined"
- ✅ Payment status: failed
- ✅ Order status remains "pending"
- ✅ User can retry with different card
- ✅ Payment record marked as failed

**API Verification**:
```bash
GET /api/payments/order/:orderId
Expected: status = "failed", errorMessage present
```

---

### Test Case 2.2: Insufficient Funds

**Objective**: Verify handling of insufficient funds error

**Steps**:
1. Navigate to payment page
2. Enter test card: 4000 0000 0000 9995
3. Submit payment

**Expected Results**:
- ✅ Error message: "Insufficient funds. Please try a different payment method."
- ✅ Payment status: failed
- ✅ Helpful error message displayed

---

### Test Case 2.3: Expired Card

**Objective**: Verify expired card validation

**Steps**:
1. Navigate to payment page
2. Enter test card: 4000 0000 0000 0069
3. Submit payment

**Expected Results**:
- ✅ Error message: "Your card has expired"
- ✅ Payment rejected
- ✅ User prompted to use different card

---

### Test Case 2.4: Invalid CVC

**Objective**: Verify CVC validation

**Steps**:
1. Enter valid card number
2. Enter invalid CVC (e.g., "000")
3. Submit payment

**Expected Results**:
- ✅ Error message: "Invalid security code" or "Incorrect security code"
- ✅ Payment not processed
- ✅ User can correct CVC

---

### Test Case 2.5: Incomplete Card Details

**Objective**: Verify form validation for incomplete card

**Steps**:
1. Enter partial card number
2. Try to submit

**Expected Results**:
- ✅ Submit button disabled
- ✅ Error message: "Please complete your card details"
- ✅ Payment not attempted

---

### Test Case 2.6: Network Error During Payment

**Objective**: Verify handling of network failures

**Steps**:
1. Start payment process
2. Simulate network disconnect (browser dev tools)
3. Submit payment

**Expected Results**:
- ✅ Error message displayed
- ✅ Payment status remains pending
- ✅ User can retry when network restored
- ✅ No duplicate charges

---

### Test Case 2.7: Amount Below Minimum

**Objective**: Verify minimum amount validation

**Steps**:
1. Create order with total < €0.50
2. Try to create payment intent

**Expected Results**:
- ✅ Payment intent creation fails
- ✅ Error message: "Amount must be at least €0.50"
- ✅ User informed of minimum amount

---

### Test Case 2.8: Amount Above Maximum

**Objective**: Verify maximum amount validation

**Steps**:
1. Create order with total > €999,999.99
2. Try to create payment intent

**Expected Results**:
- ✅ Payment intent creation fails
- ✅ Error message: "Amount cannot exceed €999,999.99"
- ✅ User informed of limit

---

## Hour 3: Test Payment Cancellation

### Test Case 3.1: Navigate Away Before Payment

**Objective**: Verify abandoned payment handling

**Steps**:
1. Navigate to payment page
2. Don't complete payment
3. Close tab or navigate away
4. Check payment and order status

**Expected Results**:
- ✅ Payment intent remains in "pending" state
- ✅ Order status remains "pending"
- ✅ No charge to customer
- ✅ User can return and complete payment later

---

### Test Case 3.2: Multiple Payment Attempts

**Objective**: Verify handling of retry attempts

**Steps**:
1. Attempt payment with declined card
2. Retry with successful card
3. Complete payment

**Expected Results**:
- ✅ First attempt marked as failed
- ✅ Second attempt succeeds
- ✅ Only one successful payment recorded
- ✅ Order updated correctly

---

### Test Case 3.3: Payment Session Timeout

**Objective**: Verify expired payment intent handling

**Steps**:
1. Create payment intent
2. Wait for expiration (Stripe default: 24 hours)
3. Try to use expired intent

**Expected Results**:
- ✅ Error message about expired session
- ✅ New payment intent created
- ✅ User can complete payment with new intent

---

### Test Case 3.4: Duplicate Payment Prevention

**Objective**: Verify order cannot be paid twice

**Steps**:
1. Complete payment for order
2. Try to access payment page again
3. Attempt second payment

**Expected Results**:
- ✅ Error message: "Payment already exists for this order"
- ✅ Redirect to order details or success page
- ✅ No duplicate payment intent created
- ✅ No double charge

---

## Hour 4: Test Refund Functionality

### Test Case 4.1: Full Refund

**Objective**: Verify complete order refund

**Steps**:
1. Complete successful payment
2. As farmer/admin, request full refund
3. Verify refund processing

**API Request**:
```bash
POST /api/payments/:paymentId/refund
Authorization: Bearer <farmer_token>
Content-Type: application/json

{
  "reason": "Customer request"
}
```

**Expected Results**:
- ✅ Refund created in Stripe
- ✅ Payment status updated to "refunded"
- ✅ Order status updated to "cancelled"
- ✅ Refund amount equals original payment
- ✅ Customer notified (if notifications enabled)

**API Verification**:
```bash
GET /api/payments/order/:orderId
Expected: status = "refunded", refundAmount = amount
```

---

### Test Case 4.2: Partial Refund

**Objective**: Verify partial amount refund

**Steps**:
1. Complete payment for €50.00
2. Request partial refund of €20.00

**API Request**:
```bash
POST /api/payments/:paymentId/refund
{
  "amount": 20.00,
  "reason": "Partial order cancellation"
}
```

**Expected Results**:
- ✅ Partial refund processed
- ✅ refundAmount = 20.00
- ✅ Remaining amount still charged
- ✅ Payment status reflects partial refund

---

### Test Case 4.3: Refund Non-Stripe Payment

**Objective**: Verify refund restrictions for cash payments

**Steps**:
1. Create order with cash payment
2. Try to process automatic refund

**Expected Results**:
- ✅ Error: "Only Stripe payments can be refunded automatically"
- ✅ Manual refund process suggested
- ✅ No automatic refund created

---

### Test Case 4.4: Refund Non-Succeeded Payment

**Objective**: Verify only successful payments can be refunded

**Steps**:
1. Create failed payment
2. Try to refund

**Expected Results**:
- ✅ Error: "Only successful payments can be refunded"
- ✅ Refund rejected
- ✅ Payment status unchanged

---

### Test Case 4.5: Refund Amount Exceeds Original

**Objective**: Verify refund amount validation

**Steps**:
1. Complete payment for €30.00
2. Try to refund €50.00

**Expected Results**:
- ✅ Error: "Refund amount cannot exceed original payment amount"
- ✅ Refund rejected
- ✅ Validation prevents over-refund

---

### Test Case 4.6: Duplicate Refund Prevention

**Objective**: Verify already-refunded payment cannot be refunded again

**Steps**:
1. Process full refund
2. Try to refund same payment again

**Expected Results**:
- ✅ Error: "Payment has already been fully refunded"
- ✅ No duplicate refund created
- ✅ Protection against double refund

---

## Hour 5: Additional Edge Cases & Integration Tests

### Test Case 5.1: 3D Secure Authentication

**Objective**: Verify 3D Secure flow handling

**Steps**:
1. Use test card: 4000 0025 0000 3155
2. Complete payment

**Expected Results**:
- ✅ 3D Secure challenge presented
- ✅ After authentication, payment succeeds
- ✅ Status: "requires_action" initially
- ✅ Status: "succeeded" after completion

---

### Test Case 5.2: Processing State

**Objective**: Verify handling of processing payments

**Steps**:
1. Use test card: 4000 0000 0000 0259
2. Submit payment

**Expected Results**:
- ✅ Payment enters "processing" state
- ✅ User informed payment is being processed
- ✅ Order status updated when payment completes
- ✅ Webhook handles final status update

---

### Test Case 5.3: Unauthorized Payment Access

**Objective**: Verify payment security

**Steps**:
1. User A creates order
2. User B tries to access User A's payment page
3. User B tries to confirm User A's payment

**Expected Results**:
- ✅ 403 Forbidden error
- ✅ Error: "Not authorized"
- ✅ Payment data not accessible
- ✅ Cannot confirm another user's payment

---

### Test Case 5.4: Order Not Found

**Objective**: Verify handling of invalid order ID

**Steps**:
1. Navigate to payment page with non-existent order ID
2. Try to create payment intent

**Expected Results**:
- ✅ 404 Not Found error
- ✅ Error message: "Order not found"
- ✅ User redirected or shown error page

---

### Test Case 5.5: Webhook Signature Validation

**Objective**: Verify webhook security

**Steps**:
1. Send webhook request without signature
2. Send webhook with invalid signature

**Expected Results**:
- ✅ Webhook rejected
- ✅ 400 Bad Request
- ✅ Error: "Webhook signature verification failed"
- ✅ No payment status changes

---

### Test Case 5.6: Concurrent Payment Attempts

**Objective**: Verify race condition handling

**Steps**:
1. Open payment page in two browser tabs
2. Submit payment in both tabs simultaneously

**Expected Results**:
- ✅ Only one payment succeeds
- ✅ Second attempt fails or uses same intent
- ✅ No duplicate charges
- ✅ Order status updated only once

---

### Test Case 5.7: Payment Metadata Verification

**Objective**: Verify correct metadata attached to payment

**Steps**:
1. Complete payment
2. Check Stripe dashboard for payment metadata

**Expected Results**:
- ✅ orderId present
- ✅ userId present
- ✅ orderNumber present
- ✅ customerEmail present
- ✅ itemCount present

---

### Test Case 5.8: Currency Handling

**Objective**: Verify EUR currency throughout

**Steps**:
1. Create payment for various amounts
2. Verify currency in all systems

**Expected Results**:
- ✅ All payments in EUR
- ✅ Amounts converted to cents correctly
- ✅ Display shows EUR symbol (€)
- ✅ Stripe payment intent currency = "eur"

---

### Test Case 5.9: Receipt Email Configuration

**Objective**: Verify receipt email sent by Stripe

**Steps**:
1. Complete payment
2. Check Stripe configuration

**Expected Results**:
- ✅ receipt_email set to customer email
- ✅ Email sent by Stripe
- ✅ Receipt contains correct information

---

### Test Case 5.10: Payment History Access

**Objective**: Verify user can view payment history

**Steps**:
1. Complete multiple payments
2. Access payment history endpoint

**API Request**:
```bash
GET /api/payments/my-payments
Authorization: Bearer <token>
```

**Expected Results**:
- ✅ All user payments returned
- ✅ Sorted by date (newest first)
- ✅ Contains payment details
- ✅ Populated with order information

---

## Test Results Summary

| Test Case | Status | Notes |
|-----------|--------|-------|
| 1.1 Complete Payment Flow | ⏳ Pending | |
| 1.2 Minimum Amount | ⏳ Pending | |
| 1.3 Payment Intent Caching | ⏳ Pending | |
| 1.4 Confirmation Email | ⏳ Pending | |
| 1.5 Receipt Generation | ⏳ Pending | |
| 2.1 Declined Card | ⏳ Pending | |
| 2.2 Insufficient Funds | ⏳ Pending | |
| 2.3 Expired Card | ⏳ Pending | |
| 2.4 Invalid CVC | ⏳ Pending | |
| 2.5 Incomplete Card | ⏳ Pending | |
| 2.6 Network Error | ⏳ Pending | |
| 2.7 Amount Below Minimum | ⏳ Pending | |
| 2.8 Amount Above Maximum | ⏳ Pending | |
| 3.1 Abandoned Payment | ⏳ Pending | |
| 3.2 Multiple Attempts | ⏳ Pending | |
| 3.3 Session Timeout | ⏳ Pending | |
| 3.4 Duplicate Prevention | ⏳ Pending | |
| 4.1 Full Refund | ⏳ Pending | |
| 4.2 Partial Refund | ⏳ Pending | |
| 4.3 Non-Stripe Refund | ⏳ Pending | |
| 4.4 Non-Succeeded Refund | ⏳ Pending | |
| 4.5 Excessive Refund Amount | ⏳ Pending | |
| 4.6 Duplicate Refund | ⏳ Pending | |
| 5.1 3D Secure | ⏳ Pending | |
| 5.2 Processing State | ⏳ Pending | |
| 5.3 Unauthorized Access | ⏳ Pending | |
| 5.4 Order Not Found | ⏳ Pending | |
| 5.5 Webhook Signature | ⏳ Pending | |
| 5.6 Concurrent Attempts | ⏳ Pending | |
| 5.7 Metadata Verification | ⏳ Pending | |
| 5.8 Currency Handling | ⏳ Pending | |
| 5.9 Receipt Email | ⏳ Pending | |
| 5.10 Payment History | ⏳ Pending | |

---

## Notes

- All tests should be performed in Stripe test mode
- Document any bugs or issues discovered during testing
- Update this document with actual test results
- Take screenshots of critical flows for documentation
