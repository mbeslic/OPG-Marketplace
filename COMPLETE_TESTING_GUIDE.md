# OPG MARKETPLACE - COMPLETE TESTING GUIDE

**Version:** 1.0
**Date:** December 2025
**Application:** OPG Marketplace - Croatian Farm Products E-Commerce Platform

---

## Table of Contents

1. [Executive Summary](#1-executive-summary)
2. [Testing Environment Setup](#2-testing-environment-setup)
3. [Test User Accounts](#3-test-user-accounts)
4. [Authentication & Authorization Testing](#4-authentication--authorization-testing)
5. [Product Management Testing](#5-product-management-testing)
6. [Farm Management Testing](#6-farm-management-testing)
7. [Shopping Cart Testing](#7-shopping-cart-testing)
8. [Order Management Testing](#8-order-management-testing)
9. [Payment Processing Testing](#9-payment-processing-testing)
10. [Search & Filtering Testing](#10-search--filtering-testing)
11. [Image Upload Testing](#11-image-upload-testing)
12. [Notification System Testing](#12-notification-system-testing)
13. [Review & Rating Testing](#13-review--rating-testing)
14. [Admin Features Testing](#14-admin-features-testing)
15. [Accessibility Testing](#15-accessibility-testing)
16. [Performance Testing](#16-performance-testing)
17. [Security Testing](#17-security-testing)
18. [SEO Testing](#18-seo-testing)
19. [Mobile & Responsive Testing](#19-mobile--responsive-testing)
20. [Complete User Journeys](#20-complete-user-journeys)
21. [Regression Testing Checklist](#21-regression-testing-checklist)

---

## 1. Executive Summary

### Application Overview

OPG Marketplace is a full-stack e-commerce platform connecting Croatian farmers (OPG - Obiteljsko Poljoprivredno Gospodarstvo) with customers. The application enables:

- **Farmers** to create farm profiles, list products, manage inventory, and fulfill orders
- **Customers** to browse products, purchase from local farms, write reviews, and track orders
- **Admins** to manage users, moderate content, and monitor platform health

### Technology Stack

**Frontend:**
- React 18 with Vite
- React Router for navigation
- Context API for state management
- i18next for internationalization
- Stripe.js for payments

**Backend:**
- Node.js with Express 5
- MongoDB with Mongoose
- JWT authentication
- Stripe for payment processing
- Sharp for image optimization
- Nodemailer for emails

### Testing Objectives

This guide provides comprehensive testing procedures to ensure:

1. **Functional Correctness** - All features work as designed
2. **Security** - Protection against common vulnerabilities
3. **Performance** - Fast load times and responsive UI
4. **Accessibility** - WCAG 2.1 Level AA compliance
5. **User Experience** - Intuitive navigation and interactions
6. **Cross-browser Compatibility** - Works on all major browsers
7. **Mobile Responsiveness** - Optimized for all screen sizes

---

## 2. Testing Environment Setup

### Prerequisites

1. **Node.js** - Version 18+ installed
2. **MongoDB** - Running instance (local or cloud)
3. **Git** - Version control
4. **Modern Browser** - Chrome, Firefox, Safari, or Edge

### Environment Configuration

**Backend Setup:**

```bash
cd backend
npm install
```

Create `.env` file:
```
NODE_ENV=development
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret_key
JWT_EXPIRE=30d
STRIPE_SECRET_KEY=your_stripe_secret_key
STRIPE_WEBHOOK_SECRET=your_stripe_webhook_secret
```

**Frontend Setup:**

```bash
cd frontend
npm install
```

Create `.env` file:
```
VITE_API_URL=http://localhost:5000
VITE_STRIPE_PUBLIC_KEY=your_stripe_public_key
```

### Starting the Application

**Terminal 1 - Backend:**
```bash
cd backend
npm start
```
Verify: Server running on http://localhost:5000

**Terminal 2 - Frontend:**
```bash
cd frontend
npm run dev
```
Verify: Frontend running on http://localhost:5173

### Testing Tools Required

1. **Browser DevTools** - Built-in developer tools
2. **Lighthouse** - Chrome DevTools > Lighthouse tab
3. **axe DevTools** - Browser extension for accessibility testing
4. **WAVE** - Web accessibility evaluation tool
5. **Screen Reader** - NVDA (Windows), VoiceOver (Mac), or JAWS
6. **Postman/Insomnia** - API testing (optional)
7. **React DevTools** - Browser extension for React debugging

---

## 3. Test User Accounts

### Create Test Accounts

You'll need three types of user accounts for comprehensive testing:

#### Admin Account

**Registration:**
1. Navigate to http://localhost:5173/register
2. Fill in:
   - Name: Admin User
   - Email: admin@test.com
   - Password: Admin123!
   - Confirm Password: Admin123!
   - Role: Admin
3. Click Register
4. Login with credentials

**Manual Database Setup (Alternative):**
If registration doesn't work, create admin via MongoDB:
```javascript
// In MongoDB shell or Compass
db.users.insertOne({
  name: "Admin User",
  email: "admin@test.com",
  password: "$2a$10$hashedpassword", // Use bcrypt to hash "Admin123!"
  role: "admin",
  createdAt: new Date()
})
```

#### Farmer Account

**Registration:**
1. Navigate to /register
2. Fill in:
   - Name: Test Farmer
   - Email: farmer@test.com
   - Password: Farmer123!
   - Confirm Password: Farmer123!
   - Role: Farmer
   - Phone: +385 91 234 5678 (optional)
3. Click Register
4. Login

**Post-Registration Setup:**
- Create a farm profile
- Upload farm images
- Add at least 5-10 products

#### Customer Account

**Registration:**
1. Navigate to /register
2. Fill in:
   - Name: Test Customer
   - Email: customer@test.com
   - Password: Customer123!
   - Confirm Password: Customer123!
   - Role: Customer
3. Click Register
4. Login

#### Additional Test Accounts

Create 2-3 more accounts of each type for testing user interactions, reviews, and orders.

---

## 4. Authentication & Authorization Testing

### 4.1 User Registration

#### Test Cases

**TC-AUTH-001: Valid Customer Registration**

**Steps:**
1. Navigate to /register
2. Enter:
   - Name: John Doe
   - Email: john@example.com
   - Password: SecurePass123!
   - Confirm Password: SecurePass123!
   - Role: Customer
3. Click "Register"

**Expected Result:**
- ✅ Registration successful
- ✅ User redirected to login or home page
- ✅ Success message displayed
- ✅ User created in database

**TC-AUTH-002: Invalid Email Format**

**Steps:**
1. Navigate to /register
2. Enter invalid email: "notanemail"
3. Try to submit

**Expected Result:**
- ✅ Validation error shown
- ✅ Form doesn't submit
- ✅ Error message: "Please enter a valid email"

**TC-AUTH-003: Password Mismatch**

**Steps:**
1. Navigate to /register
2. Password: "Password123"
3. Confirm Password: "Password456"
4. Try to submit

**Expected Result:**
- ✅ Validation error
- ✅ Error message: "Passwords do not match"
- ✅ Form doesn't submit

**TC-AUTH-004: Weak Password**

**Steps:**
1. Enter password: "123"
2. Try to submit

**Expected Result:**
- ✅ Validation error
- ✅ Error message: "Password must be at least 6 characters"

**TC-AUTH-005: Duplicate Email**

**Steps:**
1. Register with email already in use
2. Try to submit

**Expected Result:**
- ✅ Error message: "Email already in use"
- ✅ Registration fails

### 4.2 User Login

**TC-AUTH-006: Valid Login**

**Steps:**
1. Navigate to /login
2. Email: customer@test.com
3. Password: Customer123!
4. Click "Login"

**Expected Result:**
- ✅ Login successful
- ✅ Redirected to home page
- ✅ User name shown in navbar
- ✅ JWT token stored in cookies

**TC-AUTH-007: Invalid Password**

**Steps:**
1. Email: customer@test.com
2. Password: WrongPassword123
3. Try to login

**Expected Result:**
- ✅ Error message: "Invalid credentials"
- ✅ Not logged in

**TC-AUTH-008: Non-existent User**

**Steps:**
1. Email: nonexistent@test.com
2. Password: Password123
3. Try to login

**Expected Result:**
- ✅ Error message: "Invalid credentials"
- ✅ Not logged in

### 4.3 Session Management

**TC-AUTH-009: Session Persistence**

**Steps:**
1. Login successfully
2. Close browser tab
3. Reopen application

**Expected Result:**
- ✅ User still logged in
- ✅ Session persists

**TC-AUTH-010: Logout**

**Steps:**
1. Click user menu
2. Click "Logout"

**Expected Result:**
- ✅ User logged out
- ✅ Redirected to home/login
- ✅ Navbar shows login button
- ✅ Protected routes inaccessible

### 4.4 Authorization Testing

**TC-AUTH-011: Customer Access to Farmer Routes**

**Steps:**
1. Login as customer
2. Try to access /my-products (farmer route)

**Expected Result:**
- ✅ Access denied
- ✅ 403 Forbidden or redirect
- ✅ Error message shown

**TC-AUTH-012: Customer Access to Admin Routes**

**Steps:**
1. Login as customer
2. Try to access /admin (admin route)

**Expected Result:**
- ✅ Access denied
- ✅ Redirect to home
- ✅ Error message

**TC-AUTH-013: Unauthenticated Access to Protected Routes**

**Steps:**
1. Logout
2. Try to access /cart or /orders

**Expected Result:**
- ✅ Redirected to login
- ✅ Message: "Please login to continue"

**TC-AUTH-014: Profile Update**

**Steps:**
1. Login as any user
2. Navigate to /profile
3. Update name to "Updated Name"
4. Click Save

**Expected Result:**
- ✅ Profile updated
- ✅ Success message
- ✅ Name changes in navbar
- ✅ Changes persist on refresh

**TC-AUTH-015: Password Change**

**Steps:**
1. Navigate to /profile
2. Current Password: Customer123!
3. New Password: NewPassword123!
4. Confirm: NewPassword123!
5. Click "Change Password"

**Expected Result:**
- ✅ Password updated
- ✅ Success message
- ✅ Can login with new password
- ✅ Cannot login with old password

---

## 5. Product Management Testing

### 5.1 Product Listing & Viewing

**TC-PROD-001: View All Products**

**Steps:**
1. Navigate to /products

**Expected Result:**
- ✅ Products display in grid
- ✅ Product cards show: image, name, price, farm, rating
- ✅ Pagination visible if >12 products
- ✅ Images load lazily (check Network tab)

**TC-PROD-002: Product Detail Page**

**Steps:**
1. Click on any product card

**Expected Result:**
- ✅ Redirected to /products/:id
- ✅ Full product information displayed
- ✅ Large product image(s)
- ✅ Name, price, description shown
- ✅ Stock status visible
- ✅ Farm info with link
- ✅ Add to cart button
- ✅ Reviews section loaded
- ✅ Breadcrumbs show navigation

**TC-PROD-003: Pagination**

**Steps:**
1. On /products page
2. Scroll to bottom
3. Click "Next Page" or page number

**Expected Result:**
- ✅ Next set of products loads
- ✅ Page number updates
- ✅ URL includes ?page=2
- ✅ Smooth transition

### 5.2 Product Creation (Farmer)

**TC-PROD-004: Create Product Successfully**

**Prerequisites:** Login as farmer

**Steps:**
1. Navigate to /add-product
2. Fill form:
   - Name: Fresh Organic Tomatoes
   - Description: Locally grown organic tomatoes
   - Price: 25.00
   - Stock: 50
   - Category: Vegetables
   - Unit: kg
3. Upload 2-3 product images
4. Click "Create Product"

**Expected Result:**
- ✅ Product created
- ✅ Success message
- ✅ Redirected to My Products or product detail
- ✅ Product appears in listings
- ✅ Images uploaded and displayed
- ✅ Associated with farmer's farm

**TC-PROD-005: Create Product - Missing Required Fields**

**Steps:**
1. Navigate to /add-product
2. Leave name empty
3. Try to submit

**Expected Result:**
- ✅ Validation error
- ✅ Form doesn't submit
- ✅ Error message: "Name is required"

**TC-PROD-006: Create Product - Invalid Price**

**Steps:**
1. Enter price: -10 or "abc"
2. Try to submit

**Expected Result:**
- ✅ Validation error
- ✅ Error message: "Price must be a positive number"

**TC-PROD-007: Create Product - Negative Stock**

**Steps:**
1. Enter stock: -5
2. Try to submit

**Expected Result:**
- ✅ Validation error
- ✅ Error: "Stock cannot be negative"

### 5.3 Product Editing (Farmer)

**TC-PROD-008: Edit Own Product**

**Prerequisites:** Login as farmer who owns product

**Steps:**
1. Navigate to /my-products
2. Click "Edit" on a product
3. Update name to "Updated Product Name"
4. Update price to 30.00
5. Click "Save"

**Expected Result:**
- ✅ Product updated
- ✅ Success message
- ✅ Changes reflected in detail page
- ✅ Changes persist in database

**TC-PROD-009: Edit Product - Upload New Image**

**Steps:**
1. In edit form
2. Upload new image
3. Save

**Expected Result:**
- ✅ New image uploaded
- ✅ Image displays in product
- ✅ Old images preserved (if not deleted)

**TC-PROD-010: Edit Product - Delete Image**

**Steps:**
1. In edit form
2. Click delete icon on image
3. Confirm deletion
4. Save

**Expected Result:**
- ✅ Image removed
- ✅ File deleted from server
- ✅ Product updates without image

**TC-PROD-011: Edit Another Farmer's Product**

**Prerequisites:** Login as farmer A

**Steps:**
1. Try to access edit URL for product owned by farmer B
   - /products/edit/:id (product owned by farmer B)

**Expected Result:**
- ✅ Access denied
- ✅ Error message: "Not authorized"
- ✅ Redirected to home or products

### 5.4 Product Deletion

**TC-PROD-012: Delete Own Product**

**Steps:**
1. Navigate to /my-products
2. Click "Delete" on a product
3. Confirm deletion

**Expected Result:**
- ✅ Product deleted
- ✅ Success message
- ✅ Product removed from My Products list
- ✅ Product not shown in public listings
- ✅ Product data removed from database

**TC-PROD-013: Delete Product with Orders**

**Steps:**
1. Try to delete product that has existing orders

**Expected Result:**
- ✅ Warning message or prevention
- ✅ Either soft delete (isActive=false) or prevent deletion
- ✅ Past orders still reference product

### 5.5 My Products Management

**TC-PROD-014: View My Products**

**Prerequisites:** Login as farmer

**Steps:**
1. Navigate to /my-products

**Expected Result:**
- ✅ Only farmer's products displayed
- ✅ Edit/Delete buttons visible
- ✅ Stock levels shown
- ✅ Product status indicators
- ✅ Can filter by category or stock status

**TC-PROD-015: Filter My Products by Stock**

**Steps:**
1. On /my-products
2. Select filter: "Low Stock" or "Out of Stock"

**Expected Result:**
- ✅ Products filtered accordingly
- ✅ Only matching products shown

**TC-PROD-016: Search My Products**

**Steps:**
1. Enter search term in search box
2. Search for product name

**Expected Result:**
- ✅ Matching products displayed
- ✅ Non-matching hidden
- ✅ Search is case-insensitive

### 5.6 Stock Management

**TC-PROD-017: Update Stock Level**

**Steps:**
1. Edit product
2. Update stock from 50 to 100
3. Save

**Expected Result:**
- ✅ Stock updated
- ✅ New stock shown in detail page
- ✅ Available for purchase up to new stock

**TC-PROD-018: Out of Stock Handling**

**Steps:**
1. Edit product
2. Set stock to 0
3. Save
4. View product detail as customer

**Expected Result:**
- ✅ "Out of Stock" indicator shown
- ✅ Add to cart button disabled or hidden
- ✅ Cannot add to cart

**TC-PROD-019: Low Stock Alert**

**Prerequisites:** Product with stock < 10

**Steps:**
1. Navigate to /my-products as farmer

**Expected Result:**
- ✅ Low stock indicator shown
- ✅ Warning badge on product card
- ✅ (Optional) Notification sent to farmer

**TC-PROD-020: Stock Decreases on Order**

**Steps:**
1. Note current stock of product (e.g., 50)
2. As customer, add 5 units to cart
3. Complete order and payment
4. Check product stock

**Expected Result:**
- ✅ Stock reduced by 5 (now 45)
- ✅ Immediate update
- ✅ Accurate stock displayed

---

## 6. Farm Management Testing

### 6.1 Farm Creation

**TC-FARM-001: Create Farm**

**Prerequisites:** Login as farmer without farm

**Steps:**
1. Navigate to /create-farm
2. Fill form:
   - Name: Green Valley Farm
   - Description: Organic vegetables and fruits from our family farm
   - Address: 123 Farm Road
   - City: Zagreb
   - County: Grad Zagreb
   - Postal Code: 10000
   - Phone: +385 91 234 5678
3. Upload 3 farm images
4. Click "Create Farm"

**Expected Result:**
- ✅ Farm created
- ✅ Success message
- ✅ Redirected to My Farm page
- ✅ Farm owner set to current farmer
- ✅ Images uploaded successfully

**TC-FARM-002: Create Farm - Missing Required Fields**

**Steps:**
1. Navigate to /create-farm
2. Leave name or city empty
3. Try to submit

**Expected Result:**
- ✅ Validation errors
- ✅ Form doesn't submit
- ✅ Error messages shown

### 6.2 Farm Viewing

**TC-FARM-003: View All Farms**

**Steps:**
1. Navigate to /farms

**Expected Result:**
- ✅ Farms displayed in grid
- ✅ Farm cards show: name, location, image, product count
- ✅ Pagination if >12 farms
- ✅ Click card navigates to farm detail

**TC-FARM-004: View Farm Detail**

**Steps:**
1. Click on farm card

**Expected Result:**
- ✅ Redirected to /farms/:id
- ✅ Farm information displayed
- ✅ Farm images shown
- ✅ Location information
- ✅ Products from this farm listed
- ✅ Farm owner info (if public)
- ✅ Contact information

**TC-FARM-005: View My Farm**

**Prerequisites:** Login as farmer with farm

**Steps:**
1. Navigate to /my-farm

**Expected Result:**
- ✅ Farmer's farm details shown
- ✅ Edit Farm button visible
- ✅ Farm statistics displayed
- ✅ Products from farm listed
- ✅ Can navigate to add product

### 6.3 Farm Editing

**TC-FARM-006: Edit Farm Information**

**Prerequisites:** Login as farm owner

**Steps:**
1. Navigate to /my-farm
2. Click "Edit Farm"
3. Update description
4. Update phone number
5. Click "Save"

**Expected Result:**
- ✅ Farm updated
- ✅ Success message
- ✅ Changes visible in farm detail
- ✅ Changes persist

**TC-FARM-007: Edit Farm - Upload New Images**

**Steps:**
1. In edit form
2. Upload 2 new images
3. Save

**Expected Result:**
- ✅ Images uploaded
- ✅ Images added to farm gallery
- ✅ Images display in farm detail

**TC-FARM-008: Edit Farm - Delete Image**

**Steps:**
1. In edit form
2. Click delete on existing image
3. Save

**Expected Result:**
- ✅ Image removed
- ✅ File deleted from server
- ✅ Farm updates without image

**TC-FARM-009: Edit Another Farmer's Farm**

**Steps:**
1. Login as farmer A
2. Try to access edit URL for farm owned by farmer B

**Expected Result:**
- ✅ Access denied
- ✅ Redirect or error message

### 6.4 Farm Filtering

**TC-FARM-010: Filter Farms by City**

**Steps:**
1. On /farms page
2. Select city filter: "Zagreb"

**Expected Result:**
- ✅ Only farms in Zagreb shown
- ✅ Other farms hidden
- ✅ Filter indicator visible

**TC-FARM-011: Filter Farms by County**

**Steps:**
1. Select county filter

**Expected Result:**
- ✅ Farms filtered by county
- ✅ Accurate filtering

**TC-FARM-012: Search Farms**

**Steps:**
1. Enter search term in search box
2. Search for farm name or keyword

**Expected Result:**
- ✅ Matching farms displayed
- ✅ Search works on name and description

---

## 7. Shopping Cart Testing

### 7.1 Add to Cart

**TC-CART-001: Add Product to Cart**

**Prerequisites:** Login as customer

**Steps:**
1. Navigate to product detail page
2. Select quantity: 3
3. Click "Add to Cart"

**Expected Result:**
- ✅ Success message: "Added to cart"
- ✅ Cart icon badge updates (+3)
- ✅ Product added to cart

**TC-CART-002: Add Multiple Products**

**Steps:**
1. Add product A (quantity: 2)
2. Add product B (quantity: 5)
3. Click cart icon

**Expected Result:**
- ✅ Cart shows 2 items (2 different products)
- ✅ Badge shows 7 (total quantity)
- ✅ Both products in cart

**TC-CART-003: Add Same Product Twice**

**Steps:**
1. Add product A (quantity: 2)
2. Add product A again (quantity: 3)

**Expected Result:**
- ✅ Quantity increases to 5
- ✅ Single cart item for product A
- ✅ Cart badge shows 5

**TC-CART-004: Add Out-of-Stock Product**

**Steps:**
1. Navigate to out-of-stock product
2. Try to add to cart

**Expected Result:**
- ✅ Add to cart button disabled or hidden
- ✅ Message: "Out of Stock"
- ✅ Cannot add to cart

**TC-CART-005: Add More Than Available Stock**

**Steps:**
1. Product has stock: 10
2. Try to add quantity: 15

**Expected Result:**
- ✅ Error message: "Only 10 available"
- ✅ Cannot add more than stock
- ✅ Max quantity enforced

### 7.2 View Cart

**TC-CART-006: View Cart Page**

**Steps:**
1. Add items to cart
2. Navigate to /cart

**Expected Result:**
- ✅ All cart items displayed
- ✅ Product images, names, prices shown
- ✅ Quantity controls visible
- ✅ Subtotal per item
- ✅ Total cart value displayed
- ✅ Proceed to Checkout button

**TC-CART-007: Empty Cart Display**

**Steps:**
1. Remove all items from cart
2. View /cart

**Expected Result:**
- ✅ "Your cart is empty" message
- ✅ Suggestions to browse products
- ✅ Link to products page

### 7.3 Update Cart

**TC-CART-008: Increase Quantity**

**Steps:**
1. In cart, click "+" on item
2. Increase quantity from 2 to 5

**Expected Result:**
- ✅ Quantity updates to 5
- ✅ Subtotal recalculates
- ✅ Total recalculates
- ✅ Badge updates

**TC-CART-009: Decrease Quantity**

**Steps:**
1. Click "-" to decrease from 5 to 3

**Expected Result:**
- ✅ Quantity updates to 3
- ✅ Subtotal and total recalculate
- ✅ Badge updates

**TC-CART-010: Set Quantity to Zero**

**Steps:**
1. Decrease quantity to 0

**Expected Result:**
- ✅ Item removed from cart (or confirmation shown)
- ✅ Cart updates
- ✅ Total recalculates

**TC-CART-011: Update Quantity Beyond Stock**

**Steps:**
1. Product has stock: 10
2. Try to set quantity to 15

**Expected Result:**
- ✅ Error message: "Only 10 available"
- ✅ Quantity not updated to 15
- ✅ Max stock enforced

### 7.4 Remove from Cart

**TC-CART-012: Remove Single Item**

**Steps:**
1. Click "Remove" or trash icon on item

**Expected Result:**
- ✅ Confirmation dialog (optional)
- ✅ Item removed from cart
- ✅ Cart updates
- ✅ Total recalculates
- ✅ Badge updates

**TC-CART-013: Clear Entire Cart**

**Steps:**
1. Click "Clear Cart" or "Remove All"
2. Confirm action

**Expected Result:**
- ✅ All items removed
- ✅ Cart empty
- ✅ Badge shows 0
- ✅ Empty cart message shown

### 7.5 Cart Persistence

**TC-CART-014: Cart Persists Across Sessions**

**Steps:**
1. Add items to cart
2. Logout
3. Close browser
4. Reopen and login

**Expected Result:**
- ✅ Cart items still present
- ✅ Quantities accurate
- ✅ Badge shows correct count

**TC-CART-015: Cart Updates Across Tabs**

**Steps:**
1. Open app in two browser tabs
2. Add item in Tab 1
3. Switch to Tab 2

**Expected Result:**
- ✅ Cart updates in Tab 2 (on refresh or auto-update)
- ✅ Badge updates

**TC-CART-016: Cart Cleared on Logout (Optional)**

**Steps:**
1. Add items to cart
2. Logout

**Expected Result:**
- ✅ Cart persists even after logout (typical behavior)
- OR
- ✅ Cart clears on logout (if implemented)

---

## 8. Order Management Testing

### 8.1 Order Creation

**TC-ORDER-001: Create Order from Cart**

**Prerequisites:** Login as customer, cart has items

**Steps:**
1. Navigate to /cart
2. Click "Proceed to Checkout"
3. Fill delivery address:
   - Street: 123 Main St
   - City: Zagreb
   - Postal Code: 10000
4. Add notes: "Please ring doorbell"
5. Click "Place Order"

**Expected Result:**
- ✅ Order created successfully
- ✅ Redirected to order confirmation page
- ✅ Order ID displayed
- ✅ Cart cleared
- ✅ Customer receives notification
- ✅ Farmer receives notification
- ✅ Stock decremented
- ✅ Order status: "Pending"

**TC-ORDER-002: Create Order - Empty Cart**

**Steps:**
1. Clear cart
2. Navigate to /checkout

**Expected Result:**
- ✅ Cannot proceed
- ✅ Redirected to cart or products
- ✅ Message: "Your cart is empty"

**TC-ORDER-003: Create Order - Missing Address**

**Steps:**
1. In checkout, leave address empty
2. Try to place order

**Expected Result:**
- ✅ Validation error
- ✅ Error: "Delivery address required"
- ✅ Order not created

### 8.2 View Orders

**TC-ORDER-004: View My Orders**

**Prerequisites:** Login as customer with orders

**Steps:**
1. Navigate to /orders

**Expected Result:**
- ✅ List of customer's orders
- ✅ Order ID, date, status, total shown
- ✅ Pagination if many orders
- ✅ Click order navigates to detail

**TC-ORDER-005: View Order Detail**

**Steps:**
1. Click on an order

**Expected Result:**
- ✅ Redirected to /orders/:id
- ✅ Complete order information:
  - Order ID and date
  - Status with timeline
  - Items with quantities and prices
  - Farm information
  - Delivery address
  - Order total
  - Payment status
- ✅ Cancel button (if applicable)

**TC-ORDER-006: View Orders - No Orders**

**Steps:**
1. Login as customer with no orders
2. Navigate to /orders

**Expected Result:**
- ✅ "No orders yet" message
- ✅ Link to browse products

### 8.3 Order Status Management

**TC-ORDER-007: Farmer Views Orders**

**Prerequisites:** Login as farmer

**Steps:**
1. Navigate to /farm-orders

**Expected Result:**
- ✅ List of orders for farmer's products
- ✅ Order details visible
- ✅ Customer information shown
- ✅ Status dropdown visible
- ✅ Can filter by status

**TC-ORDER-008: Farmer Updates Order Status**

**Steps:**
1. On order in /farm-orders
2. Change status from "Pending" to "Confirmed"
3. Save

**Expected Result:**
- ✅ Status updated
- ✅ Success message
- ✅ Customer receives notification
- ✅ Status shows "Confirmed" in customer's view
- ✅ Timeline updated

**TC-ORDER-009: Order Status Progression**

**Steps:**
1. Update status through progression:
   - Pending → Confirmed → Preparing → Ready → Delivered

**Expected Result:**
- ✅ Each status change saves
- ✅ Customer notified at each step
- ✅ Timeline shows all transitions
- ✅ Logical status flow enforced

**TC-ORDER-010: Invalid Status Transition**

**Steps:**
1. Try to change status from "Pending" directly to "Delivered" (skipping steps)

**Expected Result:**
- ✅ Validation error or warning (optional)
- OR
- ✅ Allowed but logged

### 8.4 Order Cancellation

**TC-ORDER-011: Customer Cancels Order**

**Prerequisites:** Order in "Pending" status

**Steps:**
1. Navigate to order detail
2. Click "Cancel Order"
3. Confirm cancellation

**Expected Result:**
- ✅ Order status changed to "Cancelled"
- ✅ Stock restored
- ✅ Farmer notified
- ✅ Refund initiated (if paid)
- ✅ Cannot cancel again

**TC-ORDER-012: Cancel Order in Processing**

**Prerequisites:** Order status is "Preparing" or later

**Steps:**
1. Try to cancel order

**Expected Result:**
- ✅ Cancel button disabled or hidden
- ✅ Message: "Cannot cancel order in progress"
- OR
- ✅ Request cancellation (requires farmer approval)

**TC-ORDER-013: Farmer Cancels Order**

**Steps:**
1. Login as farmer
2. Navigate to order in /farm-orders
3. Cancel order

**Expected Result:**
- ✅ Order cancelled
- ✅ Customer notified
- ✅ Stock restored
- ✅ Refund initiated

### 8.5 Order Notifications

**TC-ORDER-014: Order Placement Notification**

**Steps:**
1. Create order
2. Check notifications for farmer

**Expected Result:**
- ✅ Farmer receives "New Order" notification
- ✅ Notification includes order ID
- ✅ Click notification navigates to order

**TC-ORDER-015: Order Status Change Notification**

**Steps:**
1. Farmer updates order status
2. Check customer notifications

**Expected Result:**
- ✅ Customer receives notification
- ✅ Notification shows new status
- ✅ Click navigates to order detail

---

## 9. Payment Processing Testing

### 9.1 Stripe Payment Integration

**TC-PAY-001: Complete Payment with Valid Card**

**Prerequisites:** Order created, redirected to payment

**Test Card:** 4242 4242 4242 4242 (Stripe test card)

**Steps:**
1. On payment page
2. Enter card details:
   - Card Number: 4242 4242 4242 4242
   - Expiry: 12/34 (any future date)
   - CVC: 123
   - Name: Test Customer
3. Click "Pay Now"

**Expected Result:**
- ✅ Payment processing indicator
- ✅ Payment successful
- ✅ Redirected to success page
- ✅ Order marked as "Paid"
- ✅ Payment record created
- ✅ Customer notified
- ✅ Farmer notified

**TC-PAY-002: Payment with Declined Card**

**Test Card:** 4000 0000 0000 0002 (Stripe decline card)

**Steps:**
1. Enter declined card details
2. Try to pay

**Expected Result:**
- ✅ Payment fails
- ✅ Error message: "Your card was declined"
- ✅ Order remains unpaid
- ✅ Can retry payment

**TC-PAY-003: Payment with Insufficient Funds**

**Test Card:** 4000 0000 0000 9995

**Steps:**
1. Enter card details
2. Try to pay

**Expected Result:**
- ✅ Payment fails
- ✅ Error message: "Insufficient funds"
- ✅ Can retry with different card

**TC-PAY-004: Payment with Expired Card**

**Steps:**
1. Enter card with past expiry date
2. Try to pay

**Expected Result:**
- ✅ Validation error before submission
- ✅ Error: "Card has expired"

**TC-PAY-005: Payment with Invalid CVC**

**Steps:**
1. Enter invalid CVC: 00 or 999999
2. Try to pay

**Expected Result:**
- ✅ Validation error
- ✅ Error: "Invalid CVC"

### 9.2 Payment Information

**TC-PAY-006: View Payment Details**

**Steps:**
1. Navigate to order detail
2. Check payment section

**Expected Result:**
- ✅ Payment status shown (Paid/Pending)
- ✅ Payment method displayed
- ✅ Amount paid
- ✅ Transaction ID (if paid)
- ✅ Payment date

**TC-PAY-007: View Payment History**

**Steps:**
1. Navigate to /my-payments or profile

**Expected Result:**
- ✅ List of payments
- ✅ Order ID, date, amount, status
- ✅ Can filter by status
- ✅ Pagination if many payments

### 9.3 Refund Testing

**TC-PAY-008: Process Refund**

**Prerequisites:** Login as admin or farmer, paid order

**Steps:**
1. Navigate to order
2. Click "Refund"
3. Enter amount and reason
4. Confirm refund

**Expected Result:**
- ✅ Refund initiated with Stripe
- ✅ Payment status updated
- ✅ Customer notified
- ✅ Order status updated
- ✅ Stock handling (if applicable)

**TC-PAY-009: Partial Refund**

**Steps:**
1. Order total: 100 HRK
2. Refund: 50 HRK
3. Process refund

**Expected Result:**
- ✅ Partial refund successful
- ✅ Payment shows partial refund
- ✅ Remaining balance accurate

### 9.4 Webhook Testing

**TC-PAY-010: Payment Success Webhook**

**Steps:**
1. Trigger payment_intent.succeeded webhook from Stripe
2. Check order status

**Expected Result:**
- ✅ Webhook received
- ✅ Order marked as paid
- ✅ Payment record updated
- ✅ Logged in backend

**TC-PAY-011: Payment Failed Webhook**

**Steps:**
1. Trigger payment_intent.payment_failed webhook

**Expected Result:**
- ✅ Webhook received
- ✅ Order status updated
- ✅ Customer can retry payment

---

## 10. Search & Filtering Testing

### 10.1 Product Search

**TC-SEARCH-001: Text Search**

**Steps:**
1. Navigate to /products
2. Enter search term: "tomato"
3. Press Enter or click Search

**Expected Result:**
- ✅ Products matching "tomato" displayed
- ✅ Search in name and description
- ✅ Case-insensitive search
- ✅ Results count shown

**TC-SEARCH-002: Search with No Results**

**Steps:**
1. Search for: "xyznonexistent"

**Expected Result:**
- ✅ "No products found" message
- ✅ Suggestions to browse or adjust filters
- ✅ Empty state component

**TC-SEARCH-003: Global Search**

**Steps:**
1. In navbar, enter search term in global search
2. Type: "organic"

**Expected Result:**
- ✅ Dropdown shows suggestions
- ✅ Products and farms matching
- ✅ Click suggestion navigates to detail
- ✅ "See all results" link available

**TC-SEARCH-004: Autocomplete Suggestions**

**Steps:**
1. Start typing in global search: "tom"
2. Observe suggestions

**Expected Result:**
- ✅ Suggestions appear after 2+ characters
- ✅ Suggestions relevant to query
- ✅ Up to 5 suggestions shown
- ✅ Product and farm suggestions
- ✅ Keyboard navigation works (arrow keys)

### 10.2 Filtering

**TC-SEARCH-005: Filter by Category**

**Steps:**
1. On /products
2. Select category: "Vegetables"

**Expected Result:**
- ✅ Only vegetable products shown
- ✅ Other categories hidden
- ✅ Filter indicator visible
- ✅ Can clear filter

**TC-SEARCH-006: Filter by Price Range**

**Steps:**
1. Set price range: 10 - 50 HRK
2. Apply filter

**Expected Result:**
- ✅ Products within range shown
- ✅ Products outside range hidden
- ✅ Price slider updates

**TC-SEARCH-007: Filter by Stock Availability**

**Steps:**
1. Select: "In Stock Only"

**Expected Result:**
- ✅ Out-of-stock products hidden
- ✅ Only available products shown

**TC-SEARCH-008: Filter by Location**

**Steps:**
1. Select city: "Zagreb"
2. Apply filter

**Expected Result:**
- ✅ Products from Zagreb farms shown
- ✅ Other locations hidden

**TC-SEARCH-009: Multiple Filters Combined**

**Steps:**
1. Category: "Fruits"
2. Price: 20-40 HRK
3. Location: "Zagreb"
4. In Stock: Yes

**Expected Result:**
- ✅ All filters applied
- ✅ Products match all criteria
- ✅ Accurate filtering

**TC-SEARCH-010: Clear Filters**

**Steps:**
1. Apply multiple filters
2. Click "Clear All Filters"

**Expected Result:**
- ✅ All filters removed
- ✅ All products shown again
- ✅ Filter controls reset

### 10.3 Sorting

**TC-SEARCH-011: Sort by Price (Low to High)**

**Steps:**
1. Select sort: "Price: Low to High"

**Expected Result:**
- ✅ Products sorted by price ascending
- ✅ Cheapest first
- ✅ Most expensive last

**TC-SEARCH-012: Sort by Price (High to Low)**

**Steps:**
1. Select sort: "Price: High to Low"

**Expected Result:**
- ✅ Products sorted by price descending
- ✅ Most expensive first

**TC-SEARCH-013: Sort by Name**

**Steps:**
1. Select sort: "Name: A-Z"

**Expected Result:**
- ✅ Products sorted alphabetically
- ✅ A to Z order

**TC-SEARCH-014: Sort by Newest**

**Steps:**
1. Select sort: "Newest First"

**Expected Result:**
- ✅ Recently added products first
- ✅ Sorted by creation date descending

**TC-SEARCH-015: Sort by Rating**

**Steps:**
1. Select sort: "Highest Rated"

**Expected Result:**
- ✅ Products sorted by average rating
- ✅ 5-star products first

### 10.4 Farm Search

**TC-SEARCH-016: Search Farms by Name**

**Steps:**
1. Navigate to /farms
2. Search for farm name

**Expected Result:**
- ✅ Matching farms displayed
- ✅ Search works on name and description

**TC-SEARCH-017: Filter Farms by City**

**Steps:**
1. Select city filter

**Expected Result:**
- ✅ Farms in selected city shown
- ✅ Accurate filtering

**TC-SEARCH-018: Filter Farms by County**

**Steps:**
1. Select county filter

**Expected Result:**
- ✅ Farms in county shown
- ✅ Accurate results

---

## 11. Image Upload Testing

### 11.1 Product Image Upload

**TC-IMG-001: Upload Single Image**

**Prerequisites:** Creating or editing product

**Steps:**
1. In product form
2. Click "Upload Image"
3. Select valid image (JPEG, PNG, WebP)
4. Upload

**Expected Result:**
- ✅ Image uploads successfully
- ✅ Preview shown in form
- ✅ Image displayed in product after save
- ✅ Optimized version created
- ✅ Thumbnail generated

**TC-IMG-002: Upload Multiple Images**

**Steps:**
1. Select 3 images at once
2. Upload

**Expected Result:**
- ✅ All 3 images upload
- ✅ All previews shown
- ✅ All images saved to product
- ✅ Images display in gallery

**TC-IMG-003: Upload Invalid File Type**

**Steps:**
1. Try to upload .txt or .exe file

**Expected Result:**
- ✅ Error message: "Invalid file type"
- ✅ Only JPEG, PNG, WebP allowed
- ✅ File not uploaded

**TC-IMG-004: Upload Oversized Image**

**Steps:**
1. Try to upload 15MB image (limit is 10MB)

**Expected Result:**
- ✅ Error message: "File too large"
- ✅ Max 10MB enforced
- ✅ File not uploaded

**TC-IMG-005: Upload Maximum Images**

**Steps:**
1. Upload 5 images (limit for products)

**Expected Result:**
- ✅ All 5 upload successfully
- ✅ Cannot upload 6th image
- ✅ Message: "Maximum 5 images allowed"

**TC-IMG-006: Delete Product Image**

**Steps:**
1. In edit product
2. Click delete icon on image
3. Confirm deletion
4. Save

**Expected Result:**
- ✅ Image removed from product
- ✅ File deleted from server
- ✅ Thumbnail deleted
- ✅ Product updates

### 11.2 Farm Image Upload

**TC-IMG-007: Upload Farm Images**

**Steps:**
1. In create/edit farm
2. Upload 4 images

**Expected Result:**
- ✅ Images upload
- ✅ Previews shown
- ✅ Images displayed in farm detail
- ✅ Optimization applied

**TC-IMG-008: Delete Farm Image**

**Steps:**
1. Click delete on farm image
2. Confirm
3. Save

**Expected Result:**
- ✅ Image removed
- ✅ Farm updates

### 11.3 Profile Image Upload

**TC-IMG-009: Upload Profile Picture**

**Steps:**
1. Navigate to /profile
2. Click "Change Profile Picture"
3. Select image
4. Upload

**Expected Result:**
- ✅ Image uploads
- ✅ Profile picture updates
- ✅ Avatar in navbar updates
- ✅ Cropped/optimized appropriately

**TC-IMG-010: Delete Profile Picture**

**Steps:**
1. Click "Remove Profile Picture"
2. Confirm

**Expected Result:**
- ✅ Picture removed
- ✅ Default avatar shown
- ✅ File deleted

### 11.4 Image Optimization

**TC-IMG-011: Image Compression**

**Steps:**
1. Upload large 5MB JPEG image
2. Check file size after optimization

**Expected Result:**
- ✅ File size reduced 70-80%
- ✅ Quality still acceptable
- ✅ Load time improved

**TC-IMG-012: Thumbnail Generation**

**Steps:**
1. Upload product image
2. Check uploads directory

**Expected Result:**
- ✅ Original image saved
- ✅ Thumbnail (300x300) created
- ✅ Both files present

**TC-IMG-013: Lazy Loading Images**

**Steps:**
1. Navigate to /products (12+ products)
2. Open Network tab in DevTools
3. Observe image loading

**Expected Result:**
- ✅ Only above-fold images load initially
- ✅ Images load as user scrolls
- ✅ Fade-in animation on load
- ✅ Placeholder shown before load

---

## 12. Notification System Testing

### 12.1 Notification Creation

**TC-NOTIF-001: Order Placed Notification (Farmer)**

**Steps:**
1. As customer, create order
2. Login as farmer (farm in order)
3. Check notifications

**Expected Result:**
- ✅ Farmer receives "New Order" notification
- ✅ Notification includes order ID
- ✅ Unread badge count increases
- ✅ Notification visible in bell dropdown

**TC-NOTIF-002: Order Status Change Notification (Customer)**

**Steps:**
1. Farmer updates order status
2. Login as customer
3. Check notifications

**Expected Result:**
- ✅ Customer receives status update notification
- ✅ Shows new status
- ✅ Click navigates to order

**TC-NOTIF-003: Review Posted Notification (Farmer)**

**Steps:**
1. Customer posts review on farmer's product
2. Login as farmer
3. Check notifications

**Expected Result:**
- ✅ Farmer receives "New Review" notification
- ✅ Notification shows product
- ✅ Click navigates to product/review

### 12.2 View Notifications

**TC-NOTIF-004: Notification Bell**

**Steps:**
1. User with unread notifications
2. Check navbar

**Expected Result:**
- ✅ Bell icon shows badge with count
- ✅ Click opens dropdown
- ✅ Recent 5 notifications shown
- ✅ "View All" link present

**TC-NOTIF-005: Notification Dropdown**

**Steps:**
1. Click bell icon

**Expected Result:**
- ✅ Dropdown shows 5 recent
- ✅ Each shows: icon, message, time ago
- ✅ Unread highlighted
- ✅ Click notification navigates

**TC-NOTIF-006: View All Notifications**

**Steps:**
1. Click "View All" in dropdown
2. OR navigate to /notifications

**Expected Result:**
- ✅ Full notifications page
- ✅ All notifications listed
- ✅ Pagination if many
- ✅ Filter tabs (All/Unread/Read)

**TC-NOTIF-007: Empty Notifications**

**Steps:**
1. New user with no notifications
2. Check notifications page

**Expected Result:**
- ✅ "No notifications yet" message
- ✅ Friendly empty state
- ✅ Badge shows 0

### 12.3 Notification Actions

**TC-NOTIF-008: Mark as Read (Single)**

**Steps:**
1. Click on unread notification

**Expected Result:**
- ✅ Notification marked as read
- ✅ Visual indicator changes (color/opacity)
- ✅ Unread count decreases by 1
- ✅ Navigates to related page

**TC-NOTIF-009: Mark All as Read**

**Steps:**
1. On /notifications
2. Click "Mark All as Read"

**Expected Result:**
- ✅ All notifications marked read
- ✅ Unread count goes to 0
- ✅ Badge disappears
- ✅ All visual indicators update

**TC-NOTIF-010: Delete Notification**

**Steps:**
1. Click delete icon on notification
2. Confirm

**Expected Result:**
- ✅ Notification deleted
- ✅ Removed from list
- ✅ Count updates

**TC-NOTIF-011: Clear All Read**

**Steps:**
1. Click "Clear All Read"
2. Confirm

**Expected Result:**
- ✅ All read notifications deleted
- ✅ Unread notifications preserved
- ✅ List updates

### 12.4 Real-time Updates

**TC-NOTIF-012: Polling for New Notifications**

**Steps:**
1. Login as customer
2. In separate window, create order for this customer
3. Wait 30 seconds (polling interval)

**Expected Result:**
- ✅ Badge count updates automatically
- ✅ New notification appears without refresh
- ✅ Polling working (check Network tab)

**TC-NOTIF-013: Notification Click Navigation**

**Steps:**
1. Click notification about order
2. Observe navigation

**Expected Result:**
- ✅ Navigates to /orders/:id
- ✅ Relevant order displayed
- ✅ Notification marked as read

---

## 13. Review & Rating Testing

### 13.1 Write Reviews

**TC-REVIEW-001: Write Review for Purchased Product**

**Prerequisites:** Customer purchased product, order delivered

**Steps:**
1. Login as customer
2. Navigate to product detail
3. Scroll to reviews section
4. Click "Write Review"
5. Fill form:
   - Rating: 5 stars
   - Title: Great quality!
   - Content: Very fresh and delicious tomatoes
6. Submit

**Expected Result:**
- ✅ Review created
- ✅ Success message
- ✅ Review appears in product reviews
- ✅ Average rating updates
- ✅ Review count increases
- ✅ Farmer receives notification

**TC-REVIEW-002: Write Review - Non-buyer**

**Prerequisites:** Customer has NOT purchased product

**Steps:**
1. Navigate to product detail
2. Try to write review

**Expected Result:**
- ✅ "Write Review" button disabled or hidden
- ✅ Message: "Purchase this product to review"
- ✅ Cannot write review

**TC-REVIEW-003: Write Review - Already Reviewed**

**Prerequisites:** Customer already reviewed product

**Steps:**
1. Try to write another review for same product

**Expected Result:**
- ✅ Cannot write second review
- ✅ Message: "You already reviewed this product"
- ✅ "Edit Review" option shown instead

**TC-REVIEW-004: Write Review - Missing Fields**

**Steps:**
1. Start review
2. Leave rating or content empty
3. Try to submit

**Expected Result:**
- ✅ Validation error
- ✅ Error messages shown
- ✅ Form doesn't submit

**TC-REVIEW-005: Write Review - Invalid Rating**

**Steps:**
1. Try to set rating to 0 or 6 stars

**Expected Result:**
- ✅ Rating must be 1-5
- ✅ Validation enforced

### 13.2 View Reviews

**TC-REVIEW-006: View Product Reviews**

**Steps:**
1. Navigate to product with reviews
2. Scroll to reviews section

**Expected Result:**
- ✅ All reviews displayed
- ✅ Each review shows:
  - Author name
  - Rating (stars)
  - Title
  - Content
  - Date
  - Helpful count
  - Farmer response (if exists)
- ✅ Reviews sorted by helpful/date
- ✅ Pagination if many reviews

**TC-REVIEW-007: Review Statistics**

**Steps:**
1. Check review stats in product detail

**Expected Result:**
- ✅ Average rating displayed (e.g., 4.5/5)
- ✅ Total review count
- ✅ Rating distribution (5★: 10, 4★: 5, etc)
- ✅ Visual bar chart of distribution

**TC-REVIEW-008: Empty Reviews**

**Steps:**
1. Product with no reviews

**Expected Result:**
- ✅ "No reviews yet" message
- ✅ Encouragement to write first review

### 13.3 Edit & Delete Reviews

**TC-REVIEW-009: Edit Own Review**

**Steps:**
1. Login as review author
2. Navigate to product
3. Find your review
4. Click "Edit"
5. Update rating to 4 stars
6. Update content
7. Save

**Expected Result:**
- ✅ Review updated
- ✅ Changes reflected
- ✅ Average rating recalculated
- ✅ "Last edited" timestamp shown

**TC-REVIEW-010: Edit Another User's Review**

**Steps:**
1. Try to edit review by another user

**Expected Result:**
- ✅ Edit button not visible
- ✅ Cannot edit others' reviews
- ✅ Only own reviews editable

**TC-REVIEW-011: Delete Own Review**

**Steps:**
1. Click "Delete" on own review
2. Confirm deletion

**Expected Result:**
- ✅ Review deleted
- ✅ Removed from product
- ✅ Review count decreases
- ✅ Average rating recalculates

**TC-REVIEW-012: Admin Deletes Review**

**Prerequisites:** Login as admin

**Steps:**
1. Navigate to any product
2. Click delete on any review
3. Confirm

**Expected Result:**
- ✅ Admin can delete any review
- ✅ Review removed
- ✅ Stats update

### 13.4 Review Voting

**TC-REVIEW-013: Mark Review as Helpful**

**Steps:**
1. On product detail
2. Click "Helpful" on a review

**Expected Result:**
- ✅ Helpful count increases by 1
- ✅ Button state changes (disabled or checked)
- ✅ Cannot vote again
- ✅ Review moves up in sort order

**TC-REVIEW-014: Mark as Unhelpful**

**Steps:**
1. Click "Not Helpful" on review

**Expected Result:**
- ✅ Unhelpful recorded (count may not show)
- ✅ Cannot vote again

**TC-REVIEW-015: Vote on Own Review**

**Steps:**
1. Try to vote on your own review

**Expected Result:**
- ✅ Cannot vote on own review
- ✅ Buttons disabled or hidden

### 13.5 Farmer Responses

**TC-REVIEW-016: Farmer Responds to Review**

**Prerequisites:** Login as farmer, product has review

**Steps:**
1. Navigate to product with review
2. Click "Respond" on review
3. Enter response: "Thank you for your feedback!"
4. Submit

**Expected Result:**
- ✅ Response added to review
- ✅ Shows below review content
- ✅ Labeled as "Farmer Response"
- ✅ Farmer name shown

**TC-REVIEW-017: Edit Farmer Response**

**Steps:**
1. Click "Edit" on existing response
2. Update text
3. Save

**Expected Result:**
- ✅ Response updated
- ✅ Changes visible

**TC-REVIEW-018: Non-farmer Tries to Respond**

**Steps:**
1. Login as customer or different farmer
2. Try to respond to review

**Expected Result:**
- ✅ Respond button not visible
- ✅ Cannot respond to reviews on products you don't own

---

## 14. Admin Features Testing

### 14.1 Admin Dashboard

**TC-ADMIN-001: Access Admin Dashboard**

**Prerequisites:** Login as admin

**Steps:**
1. Navigate to /admin

**Expected Result:**
- ✅ Dashboard loads
- ✅ System statistics displayed:
  - Total users
  - Total farmers
  - Total customers
  - Total farms
  - Total products
  - Total orders
  - Revenue
- ✅ Charts/graphs shown
- ✅ Recent activity listed
- ✅ Quick action links

**TC-ADMIN-002: Non-admin Access Denied**

**Prerequisites:** Login as customer or farmer

**Steps:**
1. Try to navigate to /admin

**Expected Result:**
- ✅ Access denied
- ✅ Redirected to home
- ✅ Error message: "Unauthorized"

### 14.2 User Management

**TC-ADMIN-003: View All Users**

**Steps:**
1. Navigate to /admin/users

**Expected Result:**
- ✅ List of all users
- ✅ Table shows: ID, name, email, role, date joined
- ✅ Pagination
- ✅ Search functionality
- ✅ Filter by role

**TC-ADMIN-004: Search Users**

**Steps:**
1. Enter search term: "john"
2. Search

**Expected Result:**
- ✅ Users matching "john" displayed
- ✅ Search in name and email

**TC-ADMIN-005: Filter Users by Role**

**Steps:**
1. Select filter: "Farmers"

**Expected Result:**
- ✅ Only farmer users shown
- ✅ Accurate filtering

**TC-ADMIN-006: View User Detail**

**Steps:**
1. Click on a user

**Expected Result:**
- ✅ User detail page
- ✅ Complete user information
- ✅ Order history
- ✅ Farm info (if farmer)
- ✅ Activity log

**TC-ADMIN-007: Edit User Role**

**Steps:**
1. On user detail or list
2. Click "Change Role"
3. Select new role: "Farmer"
4. Save

**Expected Result:**
- ✅ User role updated
- ✅ User permissions change
- ✅ Confirmation message

**TC-ADMIN-008: Delete User**

**Steps:**
1. Click "Delete" on user
2. Confirm deletion

**Expected Result:**
- ✅ User deleted (or deactivated)
- ✅ User removed from list
- ✅ Related data handled (orders, farm, products)
- ✅ Warning if user has active orders

### 14.3 Content Moderation

**TC-ADMIN-009: View All Products**

**Steps:**
1. Navigate to /admin/products

**Expected Result:**
- ✅ All products listed (including inactive)
- ✅ Product info shown
- ✅ Farm association
- ✅ Delete button
- ✅ Toggle active status

**TC-ADMIN-010: Delete Product**

**Steps:**
1. Click delete on product
2. Confirm

**Expected Result:**
- ✅ Product deleted
- ✅ Removed from public listings
- ✅ Farm's product count updates

**TC-ADMIN-011: Toggle Product Active Status**

**Steps:**
1. Click "Deactivate" on active product

**Expected Result:**
- ✅ Product set to inactive
- ✅ Hidden from public listings
- ✅ Farmer can still see it
- ✅ Can be reactivated later

**TC-ADMIN-012: View All Farms**

**Steps:**
1. Navigate to /admin/farms

**Expected Result:**
- ✅ All farms listed
- ✅ Farm info displayed
- ✅ Owner information
- ✅ Product count
- ✅ Delete button

**TC-ADMIN-013: Delete Farm**

**Steps:**
1. Click delete on farm
2. Confirm

**Expected Result:**
- ✅ Farm deleted or deactivated
- ✅ Products handling (delete or deactivate cascade)
- ✅ Owner notified

### 14.4 Analytics Access

**TC-ADMIN-014: View Analytics**

**Steps:**
1. Navigate to /admin/analytics

**Expected Result:**
- ✅ Analytics dashboard loads
- ✅ Search analytics shown
- ✅ Popular searches listed
- ✅ Zero-result searches shown
- ✅ Search trends graph
- ✅ Performance metrics

**TC-ADMIN-015: Popular Searches**

**Steps:**
1. Check popular searches table

**Expected Result:**
- ✅ Top 10 searches listed
- ✅ Search count shown
- ✅ Avg results shown
- ✅ Sorted by popularity

**TC-ADMIN-016: Zero-Result Searches**

**Steps:**
1. View zero-result searches

**Expected Result:**
- ✅ Searches with 0 results listed
- ✅ Helps identify content gaps
- ✅ Can use to plan inventory

---

## 15. Accessibility Testing

### 15.1 Keyboard Navigation

**TC-A11Y-001: Tab Through Page**

**Steps:**
1. Navigate to home page
2. Press Tab key repeatedly
3. Tab through all interactive elements

**Expected Result:**
- ✅ All interactive elements reachable
- ✅ Logical tab order (top to bottom, left to right)
- ✅ Focus indicators visible (outline/border)
- ✅ No elements skipped
- ✅ No keyboard traps

**TC-A11Y-002: Skip to Main Content**

**Steps:**
1. Navigate to any page
2. Press Tab once (very first tab)

**Expected Result:**
- ✅ "Skip to main content" link appears
- ✅ Visually hidden normally, visible on focus
- ✅ Click or Enter jumps to main content
- ✅ Focus moves to main content area

**TC-A11Y-003: Navigate Menu with Keyboard**

**Steps:**
1. Tab to navigation menu
2. Use arrow keys to navigate items

**Expected Result:**
- ✅ Arrow keys move between menu items
- ✅ Enter activates link
- ✅ Escape closes dropdown (if applicable)

**TC-A11Y-004: Form Navigation**

**Steps:**
1. Navigate to login form
2. Tab through form fields

**Expected Result:**
- ✅ Tab moves to next field
- ✅ Shift+Tab moves to previous
- ✅ Enter submits form
- ✅ Focus indicators visible

**TC-A11Y-005: Modal Focus Trap**

**Steps:**
1. Open modal dialog
2. Tab through modal elements

**Expected Result:**
- ✅ Focus trapped within modal
- ✅ Cannot tab to background content
- ✅ Escape closes modal
- ✅ Focus returns to trigger element on close

### 15.2 Screen Reader Testing

**Tool:** NVDA (Windows), VoiceOver (Mac), or JAWS

**TC-A11Y-006: Page Title Announced**

**Steps:**
1. Navigate to product detail page
2. Listen to screen reader

**Expected Result:**
- ✅ Page title announced
- ✅ Title format: "Product Name - OPG Marketplace"

**TC-A11Y-007: Navigation Landmarks**

**Steps:**
1. Use screen reader landmarks navigation (NVDA: D key)

**Expected Result:**
- ✅ Navigation landmark present
- ✅ Main landmark present
- ✅ Footer landmark (if applicable)
- ✅ Landmarks labeled correctly

**TC-A11Y-008: Form Labels**

**Steps:**
1. Navigate to register form
2. Focus each input field

**Expected Result:**
- ✅ Each field has associated label
- ✅ Label announced on focus
- ✅ Required fields indicated
- ✅ Error messages announced

**TC-A11Y-009: Button Labels**

**Steps:**
1. Tab to icon buttons (cart, notifications)
2. Listen to screen reader

**Expected Result:**
- ✅ Button purpose announced
- ✅ "Shopping cart with 3 items" (not just "button")
- ✅ All buttons have accessible names

**TC-A11Y-010: Image Alt Text**

**Steps:**
1. Navigate to products with screen reader
2. Focus product images

**Expected Result:**
- ✅ All images have alt text
- ✅ Alt text descriptive (not "image" or filename)
- ✅ Decorative images marked as such (alt="")

**TC-A11Y-011: Dynamic Content Updates**

**Steps:**
1. Add item to cart
2. Listen to screen reader

**Expected Result:**
- ✅ Success message announced (aria-live)
- ✅ Cart count update announced
- ✅ No need to navigate to see update

### 15.3 Color & Contrast

**Tool:** axe DevTools or WAVE

**TC-A11Y-012: Color Contrast**

**Steps:**
1. Run axe DevTools on any page
2. Check color contrast issues

**Expected Result:**
- ✅ All text meets 4.5:1 contrast ratio
- ✅ Large text meets 3:1 ratio
- ✅ No contrast violations

**TC-A11Y-013: Information Not Conveyed by Color Alone**

**Steps:**
1. Check form validation errors
2. Check status indicators

**Expected Result:**
- ✅ Errors have text messages (not just red color)
- ✅ Status indicated by text/icon (not just color)
- ✅ Links distinguishable without color

**TC-A11Y-014: Focus Indicators**

**Steps:**
1. Tab through interactive elements
2. Observe focus indicator

**Expected Result:**
- ✅ Focus indicator visible
- ✅ Sufficient contrast (3:1)
- ✅ Clear boundary around element

### 15.4 Text & Content

**TC-A11Y-015: Text Resize**

**Steps:**
1. Browser zoom to 200%
2. Navigate site

**Expected Result:**
- ✅ All text resizes
- ✅ No content cut off
- ✅ No horizontal scrolling
- ✅ Layout adapts

**TC-A11Y-016: Headings Hierarchy**

**Steps:**
1. Use screen reader heading navigation
2. Check heading levels

**Expected Result:**
- ✅ Headings in logical order (H1, H2, H3)
- ✅ No levels skipped
- ✅ One H1 per page
- ✅ Headings describe content

**TC-A11Y-017: Link Text**

**Steps:**
1. Navigate links with screen reader

**Expected Result:**
- ✅ Link text descriptive
- ✅ Not "click here" or "read more"
- ✅ Link purpose clear out of context

### 15.5 WCAG Compliance

**TC-A11Y-018: Lighthouse Accessibility Audit**

**Steps:**
1. Open Chrome DevTools
2. Lighthouse tab
3. Run Accessibility audit

**Expected Result:**
- ✅ Score: 95+ / 100
- ✅ No critical issues
- ✅ WCAG Level AA achieved

**TC-A11Y-019: axe DevTools Full Scan**

**Steps:**
1. Install axe DevTools extension
2. Run full page scan

**Expected Result:**
- ✅ 0 critical violations
- ✅ 0 serious violations
- ✅ Minor issues only (if any)

**TC-A11Y-020: WAVE Evaluation**

**Steps:**
1. Visit WAVE.webaim.org
2. Enter site URL
3. Review results

**Expected Result:**
- ✅ 0 errors
- ✅ Minimal warnings
- ✅ All alerts addressed or justified

---

## 16. Performance Testing

### 16.1 Page Load Performance

**Tool:** Lighthouse in Chrome DevTools

**TC-PERF-001: Lighthouse Performance Audit**

**Steps:**
1. Open Chrome DevTools
2. Lighthouse tab
3. Select Performance category
4. Run audit (mobile or desktop)

**Expected Result:**
- ✅ Performance Score: 90+ / 100
- ✅ First Contentful Paint (FCP): < 1.8s
- ✅ Largest Contentful Paint (LCP): < 2.5s
- ✅ Time to Interactive (TTI): < 3.8s
- ✅ Total Blocking Time (TBT): < 300ms
- ✅ Cumulative Layout Shift (CLS): < 0.1

**TC-PERF-002: Core Web Vitals**

**Steps:**
1. Use Lighthouse or Web Vitals extension
2. Measure on multiple pages

**Expected Result:**
- ✅ LCP < 2.5s (Good)
- ✅ FID < 100ms (Good)
- ✅ CLS < 0.1 (Good)
- ✅ All pages meet targets

### 16.2 Network Performance

**TC-PERF-003: Image Lazy Loading**

**Steps:**
1. Navigate to /products (12+ products)
2. Open Network tab
3. Observe image loading

**Expected Result:**
- ✅ Only above-fold images load initially (3-4 images)
- ✅ More images load as you scroll
- ✅ Initial page load reduced by 60-80%
- ✅ Lazy loading attribute on `<img>` tags

**TC-PERF-004: Code Splitting**

**Steps:**
1. Load home page
2. Check Network tab > JS files
3. Navigate to /products
4. Check for new JS chunks loaded

**Expected Result:**
- ✅ Main bundle < 200 KB
- ✅ Separate chunks for routes
- ✅ Lazy-loaded routes load new chunks
- ✅ Total bundle size reasonable

**TC-PERF-005: Image Optimization**

**Steps:**
1. Upload 5MB product image
2. Check optimized file size

**Expected Result:**
- ✅ File size reduced 70-80%
- ✅ Quality still acceptable
- ✅ Thumbnail generated (300x300)
- ✅ Fast loading

### 16.3 Caching

**TC-PERF-006: Response Caching (Backend)**

**Steps:**
1. Open Network tab
2. Navigate to /products
3. Check response headers
4. Refresh page

**Expected Result:**
- ✅ First request: X-Cache: MISS (slower)
- ✅ Second request: X-Cache: HIT (faster)
- ✅ Response time: 150ms → 20ms
- ✅ Cache-Control headers present

**TC-PERF-007: Browser Caching (Images)**

**Steps:**
1. Load product detail page
2. Check Network tab for images
3. Refresh page

**Expected Result:**
- ✅ First load: Images downloaded
- ✅ Second load: Images from cache (disk/memory)
- ✅ Status: 200 (from cache) or 304 Not Modified
- ✅ Load time significantly faster

**TC-PERF-008: Cache Invalidation**

**Steps:**
1. Load /products (cache MISS)
2. Load again (cache HIT)
3. Create new product
4. Load /products again

**Expected Result:**
- ✅ Cache cleared on mutation
- ✅ Fresh data loaded (cache MISS)
- ✅ New product visible

### 16.4 Database Performance

**TC-PERF-009: Query Performance**

**Steps:**
1. Enable query logging in backend
2. Load /products
3. Check console for query execution time

**Expected Result:**
- ✅ Product query with .lean(): < 50ms
- ✅ Indexed queries fast
- ✅ No N+1 query problems
- ✅ Aggregation queries optimized

**TC-PERF-010: Pagination Performance**

**Steps:**
1. Load /products?page=1
2. Load /products?page=10
3. Compare response times

**Expected Result:**
- ✅ Both pages load in similar time
- ✅ No performance degradation on higher pages
- ✅ Pagination uses skip/limit efficiently

### 16.5 Load Testing

**TC-PERF-011: Concurrent Users**

**Tool:** Apache JMeter or similar

**Steps:**
1. Simulate 50 concurrent users
2. Each user browses products, adds to cart
3. Monitor response times

**Expected Result:**
- ✅ All requests complete successfully
- ✅ Response times < 500ms under load
- ✅ No errors or timeouts
- ✅ Server stable

**TC-PERF-012: Stress Test**

**Steps:**
1. Gradually increase load to 100 users
2. Monitor server resources

**Expected Result:**
- ✅ Server handles increased load
- ✅ CPU/memory usage acceptable
- ✅ Response times degrade gracefully
- ✅ No crashes

---

## 17. Security Testing

### 17.1 Authentication Security

**TC-SEC-001: Password Hashing**

**Steps:**
1. Create user account
2. Check database (MongoDB Compass)
3. View user document

**Expected Result:**
- ✅ Password is hashed (bcrypt)
- ✅ Plaintext password NOT stored
- ✅ Hash starts with $2a or $2b

**TC-SEC-002: JWT Token Security**

**Steps:**
1. Login successfully
2. Check cookies in browser DevTools
3. View token

**Expected Result:**
- ✅ Token stored in httpOnly cookie
- ✅ Token includes expiration
- ✅ Token signed with secret
- ✅ Cannot access via JavaScript

**TC-SEC-003: Session Expiration**

**Steps:**
1. Login with short token expiry (modify JWT_EXPIRE to 1m for test)
2. Wait for token to expire
3. Try to access protected route

**Expected Result:**
- ✅ Access denied after expiration
- ✅ Redirected to login
- ✅ Error: "Token expired"

**TC-SEC-004: Invalid Token**

**Steps:**
1. Manually edit JWT token in cookies
2. Try to access protected route

**Expected Result:**
- ✅ Access denied
- ✅ Error: "Invalid token"
- ✅ Redirected to login

### 17.2 Authorization Security

**TC-SEC-005: Unauthorized Route Access**

**Steps:**
1. Login as customer
2. Manually navigate to /admin (via URL bar)

**Expected Result:**
- ✅ Access denied
- ✅ 403 Forbidden or redirect
- ✅ Error message shown

**TC-SEC-006: API Endpoint Protection**

**Tool:** Postman or curl

**Steps:**
1. Send GET request to /api/admin/users without token
2. Check response

**Expected Result:**
- ✅ 401 Unauthorized
- ✅ Error: "Not authorized"
- ✅ No data returned

**TC-SEC-007: Role-based Access**

**Steps:**
1. Login as customer
2. Try to access /api/products (POST - create product)

**Expected Result:**
- ✅ 403 Forbidden
- ✅ Error: "Not authorized"
- ✅ Only farmers/admins can create

### 17.3 Input Validation & Sanitization

**TC-SEC-008: XSS Prevention**

**Steps:**
1. In product description, enter:
   ```html
   <script>alert('XSS')</script>
   ```
2. Save product
3. View product detail

**Expected Result:**
- ✅ Script tags removed or escaped
- ✅ Alert does NOT execute
- ✅ Text displayed safely
- ✅ XSS middleware working

**TC-SEC-009: SQL/NoSQL Injection**

**Steps:**
1. In login form, enter email:
   ```javascript
   {"$gt": ""}
   ```
2. Try to login

**Expected Result:**
- ✅ Input sanitized
- ✅ Query does not execute malicious code
- ✅ Login fails
- ✅ Sanitization middleware working

**TC-SEC-010: CSRF Protection**

**Steps:**
1. Try to POST to /api/products without CSRF token
2. Check response

**Expected Result:**
- ✅ Request blocked
- ✅ Error: "CSRF token missing or invalid"
- ✅ Middleware enforcing CSRF

**TC-SEC-011: File Upload Validation**

**Steps:**
1. Try to upload .exe or .js file as product image

**Expected Result:**
- ✅ Upload rejected
- ✅ Error: "Invalid file type"
- ✅ Only images allowed

**TC-SEC-012: File Size Limit**

**Steps:**
1. Try to upload 15MB image (limit is 10MB)

**Expected Result:**
- ✅ Upload rejected
- ✅ Error: "File too large"
- ✅ Limit enforced

### 17.4 Rate Limiting

**TC-SEC-013: Login Rate Limit**

**Steps:**
1. Attempt login 6 times with wrong password

**Expected Result:**
- ✅ First 5 attempts allowed
- ✅ 6th attempt blocked
- ✅ Error: "Too many login attempts"
- ✅ authLimiter working

**TC-SEC-014: API Rate Limit**

**Steps:**
1. Send 101 requests to /api/products in 15 minutes

**Expected Result:**
- ✅ First 100 requests allowed
- ✅ 101st request blocked
- ✅ Status: 429 Too Many Requests
- ✅ apiLimiter working

**TC-SEC-015: Payment Rate Limit**

**Steps:**
1. Attempt 21 payment requests in 1 hour

**Expected Result:**
- ✅ First 20 allowed
- ✅ 21st blocked
- ✅ paymentLimiter working

### 17.5 Data Protection

**TC-SEC-016: Password in Responses**

**Steps:**
1. Call GET /api/auth/me
2. Check response JSON

**Expected Result:**
- ✅ Password field NOT in response
- ✅ Only safe fields returned
- ✅ .select('-password') working

**TC-SEC-017: Sensitive Data Logging**

**Steps:**
1. Create user or login
2. Check backend console logs

**Expected Result:**
- ✅ Passwords NOT logged
- ✅ Credit card numbers NOT logged
- ✅ Only safe data in logs

**TC-SEC-018: HTTPS Enforcement (Production)**

**Steps:**
1. In production, access via http://
2. Check redirect

**Expected Result:**
- ✅ Redirected to https://
- ✅ Secure connection enforced
- ✅ (Dev environment may allow http)

### 17.6 Security Headers

**TC-SEC-019: Helmet Security Headers**

**Steps:**
1. Open Network tab
2. Load any page
3. Check response headers

**Expected Result:**
- ✅ X-Content-Type-Options: nosniff
- ✅ X-Frame-Options: DENY or SAMEORIGIN
- ✅ X-XSS-Protection: 1; mode=block
- ✅ Strict-Transport-Security (if HTTPS)
- ✅ Content-Security-Policy present

**TC-SEC-020: CORS Configuration**

**Steps:**
1. Try to access API from different origin
2. Check CORS headers

**Expected Result:**
- ✅ Only allowed origins accepted
- ✅ Access-Control-Allow-Origin header
- ✅ Credentials allowed if configured

---

## 18. SEO Testing

### 18.1 Meta Tags

**TC-SEO-001: Page Title**

**Steps:**
1. Navigate to home page
2. Check browser tab title

**Expected Result:**
- ✅ Title present and descriptive
- ✅ Format: "Page Name - OPG Marketplace"
- ✅ 50-60 characters
- ✅ Keywords included

**TC-SEO-002: Meta Description**

**Steps:**
1. View page source (right-click > View Source)
2. Find <meta name="description">

**Expected Result:**
- ✅ Description present
- ✅ 150-160 characters
- ✅ Compelling and accurate
- ✅ Unique per page

**TC-SEO-003: Meta Keywords**

**Steps:**
1. View page source
2. Find <meta name="keywords">

**Expected Result:**
- ✅ Keywords present
- ✅ Relevant to page content
- ✅ Comma-separated

**TC-SEO-004: Canonical URL**

**Steps:**
1. View page source
2. Find <link rel="canonical">

**Expected Result:**
- ✅ Canonical URL present
- ✅ Points to correct page
- ✅ Absolute URL

### 18.2 Open Graph & Social

**TC-SEO-005: Open Graph Tags**

**Steps:**
1. View page source
2. Find <meta property="og:...">

**Expected Result:**
- ✅ og:title present
- ✅ og:description present
- ✅ og:image present
- ✅ og:url present
- ✅ og:type present

**TC-SEO-006: Twitter Card Tags**

**Steps:**
1. View page source
2. Find <meta name="twitter:...">

**Expected Result:**
- ✅ twitter:card present
- ✅ twitter:title present
- ✅ twitter:description present
- ✅ twitter:image present

**TC-SEO-007: Social Sharing Preview**

**Tool:** Facebook Sharing Debugger, Twitter Card Validator

**Steps:**
1. Enter page URL in validator
2. Check preview

**Expected Result:**
- ✅ Image displays
- ✅ Title and description correct
- ✅ No errors or warnings

### 18.3 Structured Data

**TC-SEO-008: JSON-LD Structured Data**

**Steps:**
1. View page source
2. Find <script type="application/ld+json">

**Expected Result:**
- ✅ Structured data present
- ✅ Schema.org format
- ✅ Correct @type (WebSite, Product, etc)

**TC-SEO-009: Structured Data Validation**

**Tool:** Google Rich Results Test or Schema.org validator

**Steps:**
1. Enter page URL
2. Validate

**Expected Result:**
- ✅ No errors
- ✅ Valid schema
- ✅ Eligible for rich results

### 18.4 Sitemap & Robots

**TC-SEO-010: Sitemap Generation**

**Steps:**
1. Run: `node backend/scripts/generateSitemap.js`
2. Check `frontend/public/sitemap.xml`

**Expected Result:**
- ✅ Sitemap generated
- ✅ All pages included
- ✅ Valid XML format
- ✅ URLs absolute
- ✅ Priorities set
- ✅ Changefreq set

**TC-SEO-011: Sitemap Accessibility**

**Steps:**
1. Navigate to http://localhost:5173/sitemap.xml

**Expected Result:**
- ✅ Sitemap loads
- ✅ XML displayed
- ✅ Accessible to crawlers

**TC-SEO-012: Robots.txt**

**Steps:**
1. Navigate to http://localhost:5173/robots.txt

**Expected Result:**
- ✅ Robots.txt exists
- ✅ Sitemap URL included
- ✅ Disallow rules (if any)
- ✅ User-agent directives

### 18.5 Content & URLs

**TC-SEO-013: URL Structure**

**Steps:**
1. Navigate to various pages
2. Check URL format

**Expected Result:**
- ✅ URLs readable (not ?id=123)
- ✅ Hyphens separate words
- ✅ Lowercase
- ✅ No special characters
- ✅ Example: /products/organic-tomatoes

**TC-SEO-014: Heading Hierarchy**

**Steps:**
1. View page source
2. Check heading tags

**Expected Result:**
- ✅ One H1 per page
- ✅ H2, H3 in logical order
- ✅ No levels skipped
- ✅ Keywords in headings

**TC-SEO-015: Image Alt Text**

**Steps:**
1. View page source
2. Check `<img>` tags

**Expected Result:**
- ✅ All images have alt attribute
- ✅ Alt text descriptive
- ✅ Keywords included naturally
- ✅ Not "image123.jpg"

### 18.6 Lighthouse SEO Audit

**TC-SEO-016: Lighthouse SEO Score**

**Steps:**
1. Open Chrome DevTools
2. Lighthouse tab
3. Run SEO audit

**Expected Result:**
- ✅ SEO Score: 95+ / 100
- ✅ No critical issues
- ✅ All best practices followed

**TC-SEO-017: Mobile-Friendly Test**

**Tool:** Google Mobile-Friendly Test

**Steps:**
1. Enter page URL
2. Run test

**Expected Result:**
- ✅ Page is mobile-friendly
- ✅ Text readable without zoom
- ✅ Tap targets adequate size
- ✅ No horizontal scrolling

---

## 19. Mobile & Responsive Testing

### 19.1 Responsive Design

**TC-MOBILE-001: Mobile View (375px)**

**Steps:**
1. Open Chrome DevTools
2. Toggle device toolbar (Ctrl+Shift+M)
3. Select iPhone SE (375px width)
4. Navigate site

**Expected Result:**
- ✅ Layout adapts to mobile
- ✅ Hamburger menu appears
- ✅ No horizontal scrolling
- ✅ Text readable
- ✅ Images scale
- ✅ Forms usable

**TC-MOBILE-002: Tablet View (768px)**

**Steps:**
1. Select iPad (768px)
2. Navigate site

**Expected Result:**
- ✅ Layout optimized for tablet
- ✅ Content adapts
- ✅ Navigation appropriate
- ✅ Grid columns adjust

**TC-MOBILE-003: Desktop View (1920px)**

**Steps:**
1. Select Responsive
2. Set width to 1920px

**Expected Result:**
- ✅ Content doesn't stretch excessively
- ✅ Max-width applied
- ✅ Centered layout
- ✅ Readable line lengths

**TC-MOBILE-004: Orientation Change**

**Steps:**
1. On tablet/mobile view
2. Rotate device (portrait ↔ landscape)

**Expected Result:**
- ✅ Layout adjusts smoothly
- ✅ No content cut off
- ✅ Navigation adapts

### 19.2 Touch Interactions

**TC-MOBILE-005: Tap Targets**

**Steps:**
1. On mobile view
2. Check button and link sizes

**Expected Result:**
- ✅ Tap targets ≥ 44x44 pixels
- ✅ Adequate spacing between targets
- ✅ No accidental taps
- ✅ WCAG 2.1 compliant

**TC-MOBILE-006: Swipe Gestures**

**Steps:**
1. On mobile view
2. Try swiping on image galleries or carousels

**Expected Result:**
- ✅ Swipe works for navigation (if implemented)
- ✅ Smooth transitions
- ✅ Natural feel

**TC-MOBILE-007: Pinch to Zoom**

**Steps:**
1. On mobile device or simulator
2. Pinch to zoom on images

**Expected Result:**
- ✅ Zoom works on images
- ✅ Zoom disabled on form inputs (prevent accidental zoom)
- ✅ Viewport settings correct

### 19.3 Mobile Navigation

**TC-MOBILE-008: Hamburger Menu**

**Steps:**
1. On mobile view
2. Click hamburger icon

**Expected Result:**
- ✅ Menu opens
- ✅ All navigation links visible
- ✅ Click link navigates
- ✅ Close button works
- ✅ Click outside closes menu

**TC-MOBILE-009: Mobile Cart Access**

**Steps:**
1. On mobile view
2. Click cart icon

**Expected Result:**
- ✅ Cart page opens or drawer appears
- ✅ Cart items visible
- ✅ Actions accessible

**TC-MOBILE-010: Mobile Search**

**Steps:**
1. Click search icon on mobile
2. Enter search term

**Expected Result:**
- ✅ Search input expands or opens
- ✅ Keyboard appears
- ✅ Search works
- ✅ Results display properly

### 19.4 Forms on Mobile

**TC-MOBILE-011: Form Input**

**Steps:**
1. Navigate to login form on mobile
2. Fill fields

**Expected Result:**
- ✅ Keyboard appears
- ✅ Correct keyboard type (email, number, etc)
- ✅ Autocomplete works
- ✅ Validation messages visible
- ✅ Submit button accessible

**TC-MOBILE-012: Dropdown Selects**

**Steps:**
1. On mobile, click category dropdown

**Expected Result:**
- ✅ Native select picker appears
- ✅ Options scrollable
- ✅ Selection works
- ✅ Accessible

### 19.5 Performance on Mobile

**TC-MOBILE-013: Mobile Performance**

**Steps:**
1. Lighthouse with Mobile device
2. Run Performance audit

**Expected Result:**
- ✅ Performance score ≥ 85
- ✅ LCP < 2.5s on 3G
- ✅ FID < 100ms
- ✅ Optimized for mobile

**TC-MOBILE-014: Image Loading on Mobile**

**Steps:**
1. Mobile view with Network tab
2. Throttle to Slow 3G
3. Load /products

**Expected Result:**
- ✅ Lazy loading works
- ✅ Images load progressively
- ✅ Acceptable load time
- ✅ Optimized image sizes

---

## 20. Complete User Journeys

### 20.1 Customer Purchase Journey

**TC-JOURNEY-001: Complete Purchase Flow**

**Scenario:** Customer discovers product, purchases, receives order

**Steps:**

1. **Discover Products**
   - Navigate to /products
   - Browse product listings
   - Use filters (category: Vegetables, price: 20-50)
   - View filtered results

2. **Search for Specific Product**
   - Use global search: "tomatoes"
   - View suggestions
   - Click product from results

3. **View Product Detail**
   - Check product description
   - View images
   - Read reviews
   - Check stock availability

4. **Add to Cart**
   - Select quantity: 3
   - Click "Add to Cart"
   - See success message
   - Cart badge updates to 3

5. **Continue Shopping**
   - Click "Continue Shopping"
   - Browse more products
   - Add another product (quantity: 2)
   - Cart badge now shows 5

6. **View Cart**
   - Click cart icon
   - Review cart items
   - Update quantity of first item to 5
   - Cart total recalculates
   - See accurate subtotal and total

7. **Checkout**
   - Click "Proceed to Checkout"
   - Fill delivery address
   - Add order notes: "Please ring doorbell"
   - Review order summary
   - Click "Place Order"

8. **Payment**
   - Redirected to payment page
   - Enter card details (Stripe test card)
   - Click "Pay Now"
   - Payment processes

9. **Order Confirmation**
   - See confirmation page
   - Order ID displayed
   - Order summary shown
   - Receive order notification

10. **Track Order**
    - Navigate to /orders
    - See new order in list
    - Click order to view detail
    - Status: "Pending"

11. **Receive Status Updates**
    - Farmer updates status to "Confirmed"
    - Customer receives notification
    - Check notification bell (count increases)
    - View notification
    - Click notification to view order
    - Status timeline shows update

12. **Order Delivered**
    - Farmer updates to "Delivered"
    - Customer receives notification
    - Order complete

13. **Write Review**
    - Navigate back to product
    - Click "Write Review"
    - Rate 5 stars
    - Title: "Excellent quality!"
    - Content: "Fresh and delicious"
    - Submit review
    - Review appears on product page
    - Farmer receives notification

**Expected Results:**
- ✅ All steps complete without errors
- ✅ Data accurate throughout
- ✅ Notifications received at each step
- ✅ Stock updated correctly
- ✅ Payment processed
- ✅ Review posted successfully

### 20.2 Farmer Product Management Journey

**TC-JOURNEY-002: Farmer Manages Products & Orders**

**Scenario:** Farmer adds products, receives order, fulfills it

**Steps:**

1. **Create Farm**
   - Login as new farmer
   - Navigate to /create-farm
   - Fill farm details
   - Upload farm images
   - Create farm
   - Redirected to My Farm

2. **Add First Product**
   - Click "Add Product"
   - Fill form:
     - Name: Fresh Organic Tomatoes
     - Description: Locally grown
     - Price: 25
     - Stock: 50
     - Category: Vegetables
   - Upload 3 product images
   - Click "Create Product"
   - Product created successfully

3. **Add More Products**
   - Repeat for 5 more products
   - Various categories
   - Different prices and stock levels

4. **Manage Products**
   - Navigate to /my-products
   - See all 6 products listed
   - Check stock levels
   - Filter by category
   - Search for specific product

5. **Edit Product**
   - Click "Edit" on first product
   - Update price to 30
   - Update stock to 75
   - Add new image
   - Save changes
   - Changes reflected in listing

6. **Receive Order Notification**
   - Customer places order for product
   - Notification bell lights up
   - Click notification
   - New order notification: "You have a new order #12345"

7. **View Order Details**
   - Click notification to view order
   - Redirected to /farm-orders
   - See order in list
   - Click to view details:
     - Customer info
     - Items ordered
     - Delivery address
     - Order total

8. **Process Order**
   - Update status to "Confirmed"
   - Customer receives notification
   - Prepare products
   - Update status to "Preparing"
   - Customer notified

9. **Ready for Pickup/Delivery**
   - Update status to "Ready"
   - Customer notified
   - Coordinate delivery/pickup

10. **Complete Order**
    - Update status to "Delivered"
    - Customer notified
    - Order complete

11. **Receive Review Notification**
    - Customer posts review
    - Notification received
    - Click to view review

12. **Respond to Review**
    - Navigate to product with review
    - Click "Respond"
    - Enter response: "Thank you for your kind words!"
    - Submit response
    - Response shown below review

13. **Monitor Stock**
    - Navigate to /my-products
    - Notice low stock on one product
    - Click "Edit"
    - Update stock to 100
    - Save

14. **View Farm Statistics**
    - Navigate to /my-farm
    - View stats:
      - Total products
      - Total orders
      - Revenue

**Expected Results:**
- ✅ Farm and products created successfully
- ✅ Order notifications received
- ✅ Order processing smooth
- ✅ Customer notified at each step
- ✅ Reviews and responses work
- ✅ Stock management functional

### 20.3 Admin Platform Management Journey

**TC-JOURNEY-003: Admin Monitors & Manages Platform**

**Scenario:** Admin reviews platform activity and moderates content

**Steps:**

1. **Login as Admin**
   - Navigate to /login
   - Enter admin credentials
   - Login successful

2. **View Dashboard**
   - Navigate to /admin
   - Dashboard loads with stats:
     - Total users: 45
     - Total farmers: 12
     - Total customers: 30
     - Total farms: 12
     - Total products: 78
     - Total orders: 156
     - Revenue: 12,450 HRK
   - Recent activity shown
   - Charts displayed

3. **User Management**
   - Navigate to /admin/users
   - See all users listed
   - Filter by role: "Farmers"
   - See only farmers
   - Search for user: "John"
   - Results filtered

4. **View User Detail**
   - Click on user
   - See user information
   - See order history
   - See farm (if farmer)

5. **Change User Role**
   - Select user
   - Click "Change Role"
   - Change from Customer to Farmer
   - Save
   - User role updated

6. **Content Moderation - Products**
   - Navigate to /admin/products
   - See all products
   - Identify problematic product (inappropriate image)
   - Click "Delete" or "Deactivate"
   - Confirm action
   - Product removed from listings
   - Farmer notified

7. **Content Moderation - Reviews**
   - Navigate to product with reviews
   - Identify spam review
   - Click "Delete"
   - Confirm
   - Review removed

8. **Farm Management**
   - Navigate to /admin/farms
   - See all farms
   - Identify inactive farm
   - Click "Deactivate"
   - Farm hidden from public

9. **Analytics Review**
   - Navigate to /admin/analytics
   - View popular searches:
     - "organic": 145 searches
     - "tomatoes": 98 searches
     - "milk": 67 searches
   - View zero-result searches:
     - "mangoes": 12 searches (consider adding this product)
     - "honey": 8 searches
   - View search trends graph

10. **Process Refund**
    - Navigate to problematic order
    - Customer requests refund
    - Click "Refund"
    - Enter amount and reason
    - Process refund
    - Customer notified
    - Payment refunded via Stripe

11. **Monitor Platform Health**
    - Check performance metrics
    - Review error logs (if accessible)
    - Verify all systems operational

**Expected Results:**
- ✅ Dashboard displays accurate stats
- ✅ User management works
- ✅ Content moderation functional
- ✅ Analytics provide insights
- ✅ Refund processing works
- ✅ Admin has full control

---

## 21. Regression Testing Checklist

### Quick Smoke Test (After Each Deploy)

**Time:** ~15 minutes

- [ ] Home page loads
- [ ] Can login as customer
- [ ] Can login as farmer
- [ ] Can login as admin
- [ ] Products page loads with items
- [ ] Product detail page loads
- [ ] Can add product to cart
- [ ] Cart displays items
- [ ] Can view orders
- [ ] Search works
- [ ] Images load
- [ ] No JavaScript console errors

### Full Regression Test (Before Major Releases)

**Time:** ~3-4 hours

**Authentication (30 min)**
- [ ] Register new users (all roles)
- [ ] Login with valid credentials
- [ ] Login with invalid credentials fails
- [ ] Logout works
- [ ] Session persists across tabs
- [ ] Password change works
- [ ] Profile update works
- [ ] Authorization enforced (customers can't access farmer routes)

**Products (45 min)**
- [ ] View products list
- [ ] View product detail
- [ ] Search products
- [ ] Filter by category
- [ ] Filter by price
- [ ] Filter by location
- [ ] Sort products
- [ ] Pagination works
- [ ] Farmer can create product
- [ ] Farmer can edit product
- [ ] Farmer can delete product
- [ ] Product images upload
- [ ] Stock management works
- [ ] Out-of-stock handling

**Farms (30 min)**
- [ ] View farms list
- [ ] View farm detail
- [ ] Farmer can create farm
- [ ] Farmer can edit farm
- [ ] Farm images upload
- [ ] Filter farms by location
- [ ] Search farms

**Shopping & Orders (45 min)**
- [ ] Add to cart
- [ ] Update cart quantity
- [ ] Remove from cart
- [ ] Cart persists
- [ ] Create order
- [ ] View orders
- [ ] View order detail
- [ ] Farmer receives order notification
- [ ] Farmer can update order status
- [ ] Customer receives status notifications
- [ ] Cancel order

**Payments (20 min)**
- [ ] Payment intent created
- [ ] Payment processes with valid card
- [ ] Payment fails with declined card
- [ ] Refund processes
- [ ] Payment history visible

**Search (20 min)**
- [ ] Text search works
- [ ] Global search works
- [ ] Suggestions appear
- [ ] Click suggestion navigates
- [ ] Advanced filters work
- [ ] Multiple filters combined
- [ ] Clear filters works

**Images (15 min)**
- [ ] Product images upload
- [ ] Farm images upload
- [ ] Profile images upload
- [ ] Image optimization works
- [ ] Lazy loading works
- [ ] Delete images works

**Notifications (15 min)**
- [ ] Notifications created on events
- [ ] Bell shows unread count
- [ ] Dropdown shows notifications
- [ ] Click notification navigates
- [ ] Mark as read works
- [ ] Mark all as read works
- [ ] Delete notification works

**Reviews (20 min)**
- [ ] Write review (buyer only)
- [ ] View reviews
- [ ] Edit review
- [ ] Delete review
- [ ] Mark as helpful
- [ ] Farmer response works
- [ ] Review stats accurate

**Admin (20 min)**
- [ ] Dashboard loads with stats
- [ ] View all users
- [ ] Change user role
- [ ] Delete user
- [ ] View all products
- [ ] Delete product
- [ ] View all farms
- [ ] View analytics

**Accessibility (15 min)**
- [ ] Tab through pages
- [ ] Skip link works
- [ ] Screen reader announces correctly
- [ ] Focus indicators visible
- [ ] ARIA labels present
- [ ] Lighthouse accessibility 95+

**Performance (10 min)**
- [ ] Lighthouse performance 90+
- [ ] Images lazy load
- [ ] Code splitting works
- [ ] Caching works (X-Cache headers)
- [ ] Core Web Vitals meet targets

**Security (15 min)**
- [ ] Passwords hashed
- [ ] JWT tokens secure
- [ ] Unauthorized access denied
- [ ] XSS prevented
- [ ] CSRF protection works
- [ ] Rate limiting enforced
- [ ] File upload validation

**SEO (10 min)**
- [ ] Meta tags present
- [ ] Open Graph tags present
- [ ] Structured data valid
- [ ] Sitemap generated
- [ ] Robots.txt accessible
- [ ] Lighthouse SEO 95+

**Mobile (15 min)**
- [ ] Responsive on mobile
- [ ] Hamburger menu works
- [ ] Touch targets adequate
- [ ] Forms usable on mobile
- [ ] Mobile performance acceptable

---

## Appendix A: Test Data Templates

### Sample Product Data

```json
{
  "name": "Fresh Organic Tomatoes",
  "description": "Locally grown organic tomatoes from our family farm. Perfect for salads and cooking.",
  "price": 25.00,
  "stock": 50,
  "category": "Vegetables",
  "unit": "kg",
  "tags": ["organic", "local", "fresh"]
}
```

### Sample Farm Data

```json
{
  "name": "Green Valley Farm",
  "description": "Family-owned organic farm specializing in vegetables and fruits. Operating since 1995.",
  "location": {
    "address": "123 Farm Road",
    "city": "Zagreb",
    "county": "Grad Zagreb",
    "postalCode": "10000",
    "country": "Croatia"
  },
  "contact": {
    "phone": "+385 91 234 5678",
    "email": "info@greenvalleyfarm.hr"
  }
}
```

### Stripe Test Cards

- **Success:** 4242 4242 4242 4242
- **Decline:** 4000 0000 0000 0002
- **Insufficient Funds:** 4000 0000 0000 9995
- **Expired:** Use past expiry date
- **Invalid CVC:** Use 99 or 00

Use any future expiry (e.g., 12/34) and any 3-digit CVC (e.g., 123) for successful test cards.

---

## Appendix B: Testing Tools Reference

### Browser DevTools
- **Chrome DevTools** - F12 or Ctrl+Shift+I
- **Lighthouse** - DevTools > Lighthouse tab
- **Network Tab** - Monitor requests, caching, performance
- **Console** - Check for JavaScript errors
- **Device Toolbar** - Ctrl+Shift+M for responsive testing

### Accessibility Tools
- **axe DevTools** - Chrome/Firefox extension
- **WAVE** - https://wave.webaim.org/
- **NVDA Screen Reader** - https://www.nvaccess.org/ (Windows)
- **VoiceOver** - Built-in on Mac (Cmd+F5)
- **JAWS** - https://www.freedomscientific.com/products/software/jaws/

### Performance Tools
- **Lighthouse** - Built into Chrome DevTools
- **PageSpeed Insights** - https://pagespeed.web.dev/
- **WebPageTest** - https://www.webpagetest.org/
- **Web Vitals Extension** - Chrome extension

### SEO Tools
- **Google Search Console** - https://search.google.com/search-console
- **Rich Results Test** - https://search.google.com/test/rich-results
- **Schema Markup Validator** - https://validator.schema.org/
- **Facebook Sharing Debugger** - https://developers.facebook.com/tools/debug/
- **Twitter Card Validator** - https://cards-dev.twitter.com/validator

### API Testing
- **Postman** - https://www.postman.com/
- **Insomnia** - https://insomnia.rest/
- **curl** - Command-line tool

### Load Testing
- **Apache JMeter** - https://jmeter.apache.org/
- **k6** - https://k6.io/
- **Artillery** - https://www.artillery.io/

---

## Appendix C: Bug Report Template

When you find a bug during testing, use this template:

```
**Bug ID:** BUG-001
**Title:** [Brief description]
**Severity:** Critical / High / Medium / Low
**Priority:** P1 / P2 / P3 / P4

**Environment:**
- Browser: Chrome 120
- OS: Windows 11
- User Role: Customer
- URL: /products/123

**Steps to Reproduce:**
1. Navigate to /products
2. Click on first product
3. Click "Add to Cart"

**Expected Result:**
Product added to cart, success message shown, cart badge updates

**Actual Result:**
Error message: "Failed to add to cart", product not added

**Screenshots:**
[Attach screenshots]

**Console Errors:**
TypeError: Cannot read property 'id' of undefined
  at addToCart (Cart.jsx:45)

**Additional Notes:**
Occurs only with products that have no images
```

---

## Conclusion

This comprehensive testing guide covers all aspects of the OPG Marketplace application. Following these test cases ensures:

- **Functional Reliability** - All features work as intended
- **Security** - Protection against vulnerabilities
- **Performance** - Fast and responsive user experience
- **Accessibility** - Usable by everyone, including those with disabilities
- **Quality** - Professional, production-ready application

**Testing Frequency:**
- **Smoke Test:** After every deployment (15 min)
- **Regression Test:** Before major releases (3-4 hours)
- **Full Test Suite:** Before production deployment (1-2 days)

**Continuous Improvement:**
- Update test cases as new features added
- Add tests for bugs discovered
- Monitor production metrics
- Gather user feedback

---

**Document Version:** 1.0
**Last Updated:** December 2025
**Prepared By:** OPG Marketplace Team
**Contact:** support@opgmarketplace.hr

---

*End of Testing Guide*
