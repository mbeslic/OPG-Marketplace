# Payment Manual Testing Guide

This guide provides step-by-step instructions for manually testing the payment system in the OPG Marketplace application.

## Setup

### 1. Start the Servers

```bash
# Terminal 1 - Backend
cd backend
npm start

# Terminal 2 - Frontend
cd frontend
npm run dev
```

### 2. Ensure Stripe Keys are Configured

Check `backend/.env`:
```
STRIPE_SECRET_KEY=sk_test_...
STRIPE_PUBLISHABLE_KEY=pk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...
```

Check `frontend/.env`:
```
VITE_STRIPE_PUBLISHABLE_KEY=pk_test_...
```

### 3. Test User Accounts

Create or use existing test accounts:
- **Customer**: customer@test.com / Test1234!
- **Farmer**: farmer@test.com / Test1234!
- **Admin**: admin@test.com / Test1234!

---

## Test Scenarios

### ✅ Scenario 1: Successful Payment (Happy Path)

**Objective**: Complete a full successful payment flow

**Steps**:

1. **Login as Customer**
   - Go to http://localhost:5173
   - Click "Login"
   - Enter: customer@test.com / Test1234!
   - Verify redirect to home page

2. **Add Products to Cart**
   - Browse products
   - Add at least 2 different products
   - Verify cart icon updates with item count
   - Total should be > €0.50

3. **View Cart**
   - Click cart icon
   - Verify all items displayed correctly
   - Verify prices calculated correctly
   - Verify delivery fee and tax included
   - Check grand total

4. **Proceed to Checkout**
   - Click "Proceed to Checkout"
   - Fill delivery information:
     - Address: Test Street 123
     - City: Zagreb
     - Postal Code: 10000
     - Phone: +385911234567
   - Select payment method: "Cash on Delivery"
   - Click "Place Order"

5. **Navigate to Payment**
   - After order creation, note order ID
   - Navigate to `/payment/:orderId` (manually or via button)
   - Verify order summary displayed
   - Verify payment form loads

6. **Enter Card Details**
   - Card Number: 4242 4242 4242 4242
   - Expiry: 12/34 (any future date)
   - CVC: 123 (any 3 digits)
   - Postal Code: 10000
   - Verify "Secure payment powered by Stripe" message
   - Verify test mode indicator shown

7. **Submit Payment**
   - Click "Pay €XX.XX" button
   - Watch for processing state
   - Verify button disabled during processing
   - Verify spinner shows

8. **Verify Success**
   - Should redirect to `/payment/success/:orderId`
   - Verify success message shown
   - Verify order number displayed
   - Verify amount shown correctly
   - Verify "Next steps" information displayed
   - Check for receipt URL (may not be available immediately)

9. **Check Order Status**
   - Click "View Order Details"
   - Verify payment status: "paid"
   - Verify order status: "confirmed"

10. **Check Backend**
    - Check terminal logs for payment confirmation
    - Verify no errors in backend

**Expected Results**:
- ✅ Payment completes successfully
- ✅ Order status updated to "confirmed"
- ✅ Payment status updated to "paid"
- ✅ Success page shows correct information
- ✅ No errors in console or backend

---

### ❌ Scenario 2: Declined Card

**Objective**: Test handling of declined payment

**Steps**:

1. Complete steps 1-5 from Scenario 1
2. **Enter Declined Card**:
   - Card Number: 4000 0000 0000 0002
   - Expiry: 12/34
   - CVC: 123
3. **Submit Payment**
4. **Verify Error Handling**:
   - Error message displayed: "Your card was declined. Please try a different payment method."
   - Payment form still accessible
   - Can enter different card
   - Order status remains "pending"
   - Payment status remains "pending" or "failed"

**Expected Results**:
- ✅ Clear error message shown
- ✅ User can retry with different card
- ✅ No charge attempted
- ✅ Order not marked as paid

---

### 💸 Scenario 3: Insufficient Funds

**Objective**: Test insufficient funds error

**Steps**:

1. Complete steps 1-5 from Scenario 1
2. **Enter Insufficient Funds Card**:
   - Card Number: 4000 0000 0000 9995
   - Expiry: 12/34
   - CVC: 123
3. **Submit Payment**
4. **Verify Error**:
   - Error message: "Insufficient funds. Please try a different payment method."
   - Payment fails gracefully
   - Can retry

**Expected Results**:
- ✅ Appropriate error message
- ✅ Retry option available
- ✅ No charge made

---

### 📅 Scenario 4: Expired Card

**Objective**: Test expired card handling

**Steps**:

1. Complete steps 1-5 from Scenario 1
2. **Enter Expired Card**:
   - Card Number: 4000 0000 0000 0069
   - Expiry: 12/34
   - CVC: 123
3. **Submit Payment**
4. **Verify Error**:
   - Error message about expired card
   - Clear guidance to use different card

**Expected Results**:
- ✅ Expired card rejected
- ✅ User-friendly error message
- ✅ Retry available

---

### ⚠️ Scenario 5: Incomplete Card Details

**Objective**: Test form validation

**Steps**:

1. Navigate to payment page
2. **Enter Partial Information**:
   - Card Number: 4242 4242 (incomplete)
   - Try to submit
3. **Verify Validation**:
   - Submit button disabled
   - Error message: "Please complete your card details"
   - Cannot submit incomplete form

**Expected Results**:
- ✅ Button disabled when incomplete
- ✅ Clear validation message
- ✅ No API call made

---

### 🔄 Scenario 6: Multiple Payment Attempts

**Objective**: Test retry functionality

**Steps**:

1. Complete checkout and get to payment page
2. **First Attempt** - Use declined card (4000 0000 0000 0002)
   - Verify failure
3. **Second Attempt** - Use successful card (4242 4242 4242 4242)
   - Enter new card details
   - Submit payment
   - Verify success

**Expected Results**:
- ✅ First attempt fails appropriately
- ✅ Can retry immediately
- ✅ Second attempt succeeds
- ✅ Only one successful payment recorded
- ✅ Order updated only after success

---

### 🚫 Scenario 7: Payment Already Exists

**Objective**: Test duplicate payment prevention

**Steps**:

1. Complete successful payment for an order
2. Try to navigate back to payment page for same order
3. Or try to create another payment intent for same order

**Expected Results**:
- ✅ Error message: "Payment already exists for this order"
- ✅ Cannot create duplicate payment
- ✅ Redirect to order details or success page

---

### 💰 Scenario 8: Minimum Amount Validation

**Objective**: Test minimum payment amount (€0.50)

**Steps**:

1. Create order with very small amount (< €0.50)
2. Try to create payment intent

**Expected Results**:
- ✅ Error: "Amount must be at least €0.50"
- ✅ Payment intent not created
- ✅ User informed of minimum

---

### 🔐 Scenario 9: 3D Secure Authentication

**Objective**: Test 3D Secure flow

**Steps**:

1. Complete checkout
2. **Enter 3D Secure Card**:
   - Card Number: 4000 0025 0000 3155
   - Expiry: 12/34
   - CVC: 123
3. **Submit Payment**
4. **Complete Authentication**:
   - 3D Secure modal should appear
   - Complete authentication
   - Verify payment succeeds after authentication

**Expected Results**:
- ✅ 3D Secure challenge presented
- ✅ Can complete authentication
- ✅ Payment succeeds after auth
- ✅ Status updated correctly

---

### 🔙 Scenario 10: Abandoned Payment

**Objective**: Test incomplete payment handling

**Steps**:

1. Navigate to payment page
2. Don't enter any card details
3. Close tab or navigate away
4. Later, return to orders page
5. Check order status

**Expected Results**:
- ✅ Order status remains "pending"
- ✅ Payment status remains "pending"
- ✅ Can return and complete payment later
- ✅ No charge made

---

### 💵 Scenario 11: Currency Display

**Objective**: Verify EUR currency throughout

**Steps**:

1. Navigate through entire payment flow
2. Check all price displays

**Expected Results**:
- ✅ All amounts show € symbol
- ✅ Prices formatted as €XX.XX
- ✅ Stripe payment intent in EUR
- ✅ Receipt shows EUR

---

### 🌐 Scenario 12: Internationalization (i18n)

**Objective**: Test payment in different languages

**Steps**:

1. **English**:
   - Set language to English
   - Complete payment flow
   - Verify all labels in English

2. **Croatian**:
   - Switch language to Croatian
   - Navigate to payment page
   - Verify translations:
     - "Plaćanje" (Payment)
     - "Podaci o kartici" (Card Details)
     - "Plati €XX.XX" (Pay €XX.XX)
     - Error messages in Croatian

**Expected Results**:
- ✅ All payment text translates correctly
- ✅ Error messages translated
- ✅ Success page translated
- ✅ Consistent experience in both languages

---

### 🔒 Scenario 13: Unauthorized Access

**Objective**: Test payment security

**Steps**:

1. User A creates order
2. Note order ID
3. **Logout and Login as User B**
4. Try to access User A's payment page
5. Try to confirm User A's payment

**Expected Results**:
- ✅ 403 Forbidden error
- ✅ Error: "Not authorized"
- ✅ Cannot access another user's payment
- ✅ Cannot confirm another user's payment

---

### 📝 Scenario 14: Payment History

**Objective**: Test payment history access

**Steps**:

1. Complete 2-3 successful payments
2. Navigate to payment history (if available) or use API
3. **API Test**:
   ```bash
   GET /api/payments/my-payments
   Authorization: Bearer <your_token>
   ```

**Expected Results**:
- ✅ All user payments listed
- ✅ Sorted by date (newest first)
- ✅ Shows payment status
- ✅ Shows order information
- ✅ Only user's own payments visible

---

## Refund Testing (Admin/Farmer Only)

### 💰 Scenario 15: Full Refund

**Objective**: Test full refund processing

**Prerequisites**: Admin or Farmer account

**Steps**:

1. Complete successful payment as customer
2. Note payment ID
3. **Login as Farmer/Admin**
4. **Process Refund**:
   ```bash
   POST /api/payments/:paymentId/refund
   Authorization: Bearer <admin_token>
   Content-Type: application/json

   {
     "reason": "Customer requested refund"
   }
   ```
5. **Verify Results**:
   - Check payment status → "refunded"
   - Check order status → "cancelled"
   - Check refund in Stripe dashboard

**Expected Results**:
- ✅ Refund processed successfully
- ✅ Full amount refunded
- ✅ Payment status updated
- ✅ Order cancelled
- ✅ Visible in Stripe dashboard

---

### 💵 Scenario 16: Partial Refund

**Objective**: Test partial refund

**Steps**:

1. Complete payment for €50.00
2. **Request Partial Refund of €20.00**:
   ```bash
   POST /api/payments/:paymentId/refund
   {
     "amount": 20.00,
     "reason": "Partial order cancellation"
   }
   ```

**Expected Results**:
- ✅ €20.00 refunded
- ✅ €30.00 still charged
- ✅ Payment shows refundAmount: 20.00
- ✅ Can refund remaining €30.00 later

---

### ❌ Scenario 17: Invalid Refund Attempts

**Objective**: Test refund validation

**Test Cases**:

1. **Refund Pending Payment**:
   - Try to refund payment with status "pending"
   - Expected: Error "Only successful payments can be refunded"

2. **Refund Cash Payment**:
   - Try to refund payment with method "cash"
   - Expected: Error "Only Stripe payments can be refunded automatically"

3. **Excessive Refund Amount**:
   - Payment: €30.00
   - Try to refund: €50.00
   - Expected: Error "Refund amount cannot exceed original payment amount"

4. **Refund Already Refunded Payment**:
   - Refund payment fully
   - Try to refund again
   - Expected: Error "Payment has already been fully refunded"

5. **Customer Attempts Refund**:
   - Login as customer
   - Try to refund own payment
   - Expected: 403 Forbidden "Not authorized"

**Expected Results**:
- ✅ All invalid refunds rejected
- ✅ Clear error messages
- ✅ No partial refunds created
- ✅ Authorization enforced

---

## Edge Cases

### 🌐 Scenario 18: Network Interruption

**Objective**: Test resilience to network issues

**Steps**:

1. Open browser dev tools
2. Navigate to payment page
3. Enter card details
4. **Before submitting**:
   - Open Network tab in dev tools
   - Enable "Offline" mode
5. Try to submit payment
6. **Re-enable network**
7. Retry payment

**Expected Results**:
- ✅ Network error handled gracefully
- ✅ Clear error message shown
- ✅ Can retry when network restored
- ✅ No duplicate charges

---

### 🔄 Scenario 19: Browser Refresh During Payment

**Objective**: Test state preservation

**Steps**:

1. Navigate to payment page
2. Payment form loads
3. **Refresh page**
4. Verify payment form reloads
5. Complete payment

**Expected Results**:
- ✅ Payment form reloads correctly
- ✅ Order information preserved
- ✅ Can complete payment after refresh

---

### ⏱️ Scenario 20: Payment Timeout

**Objective**: Test long-running payment

**Steps**:

1. Use processing card: 4000 0000 0000 0259
2. Submit payment
3. Observe processing state

**Expected Results**:
- ✅ Processing state displayed
- ✅ User informed payment is processing
- ✅ Status updates when complete
- ✅ Webhook handles final status

---

## Verification Checklist

After completing all scenarios, verify:

- [ ] All successful payments recorded correctly
- [ ] All failed payments handled gracefully
- [ ] No duplicate payments created
- [ ] Amounts calculated correctly
- [ ] Currency always EUR
- [ ] Translations work in both languages
- [ ] Authorization enforced
- [ ] Refunds work for admin/farmer
- [ ] Error messages user-friendly
- [ ] No console errors
- [ ] Backend logs clean
- [ ] Stripe dashboard shows correct transactions

---

## Reporting Issues

When reporting bugs found during testing, include:

1. **Test Scenario**: Which scenario/test case
2. **Expected Result**: What should happen
3. **Actual Result**: What actually happened
4. **Steps to Reproduce**: Exact steps taken
5. **Screenshots**: If applicable
6. **Browser**: Browser and version
7. **Console Errors**: Any errors in console
8. **Backend Logs**: Relevant backend errors

---

## Notes

- Always test in **Stripe Test Mode**
- Never use real card numbers
- Test cards never create actual charges
- Stripe dashboard shows all test transactions
- Webhook testing requires Stripe CLI or ngrok for local development
- Some features may require additional setup (email notifications, etc.)
