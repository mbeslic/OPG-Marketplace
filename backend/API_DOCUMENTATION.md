# OPG Marketplace - Authentication API Documentation

Base URL: `http://localhost:5000/api/auth`

---

## Public Endpoints

### 1. Register User
**POST** `/register`

**Description:** Register a new user account

**Request Body:**
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123",
  "role": "customer", // optional: customer, farmer, admin (default: customer)
  "phone": "+385 91 234 5678" // optional
}
```

**Success Response (201):**
```json
{
  "success": true,
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "507f1f77bcf86cd799439011",
    "name": "John Doe",
    "email": "john@example.com",
    "role": "customer"
  }
}
```

**Error Response (400):**
```json
{
  "message": "User already exists"
}
```

---

### 2. Login User
**POST** `/login`

**Description:** Login with email and password

**Request Body:**
```json
{
  "email": "john@example.com",
  "password": "password123"
}
```

**Success Response (200):**
```json
{
  "success": true,
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "507f1f77bcf86cd799439011",
    "name": "John Doe",
    "email": "john@example.com",
    "role": "customer"
  }
}
```

**Error Response (401):**
```json
{
  "message": "Invalid credentials"
}
```

---

## Protected Endpoints (Require Authentication)

**Note:** All protected endpoints require a Bearer token in the Authorization header:
```
Authorization: Bearer YOUR_JWT_TOKEN
```

### 3. Get Current User
**GET** `/me`

**Description:** Get logged in user's profile

**Success Response (200):**
```json
{
  "success": true,
  "user": {
    "id": "507f1f77bcf86cd799439011",
    "name": "John Doe",
    "email": "john@example.com",
    "role": "customer",
    "phone": "+385 91 234 5678",
    "address": {},
    "profileImage": "default-avatar.jpg",
    "createdAt": "2024-12-01T10:00:00.000Z"
  }
}
```

---

### 4. Update Profile
**PUT** `/updateprofile`

**Description:** Update user profile information

**Request Body:**
```json
{
  "name": "John Updated",
  "phone": "+385 91 999 8888",
  "address": {
    "street": "Main Street 123",
    "city": "Zagreb",
    "postalCode": "10000",
    "country": "Croatia"
  }
}
```

**Success Response (200):**
```json
{
  "success": true,
  "user": {
    "id": "507f1f77bcf86cd799439011",
    "name": "John Updated",
    "email": "john@example.com",
    "role": "customer",
    "phone": "+385 91 999 8888"
  }
}
```

---

### 5. Update Password
**PUT** `/updatepassword`

**Description:** Change user password

**Request Body:**
```json
{
  "currentPassword": "password123",
  "newPassword": "newpassword456"
}
```

**Success Response (200):**
```json
{
  "success": true,
  "message": "Password updated successfully",
  "token": "NEW_JWT_TOKEN"
}
```

**Error Response (401):**
```json
{
  "message": "Current password is incorrect"
}
```

---

## Admin-Only Endpoints (Require Admin Role)

### 6. Get All Users
**GET** `/users`

**Description:** Get list of all users (Admin only)

**Success Response (200):**
```json
{
  "success": true,
  "count": 3,
  "users": [
    {
      "_id": "507f1f77bcf86cd799439011",
      "name": "John Doe",
      "email": "john@example.com",
      "role": "customer",
      "createdAt": "2024-12-01T10:00:00.000Z"
    }
  ]
}
```

---

### 7. Get User By ID
**GET** `/users/:id`

**Description:** Get single user details (Admin only)

**Success Response (200):**
```json
{
  "success": true,
  "user": {
    "_id": "507f1f77bcf86cd799439011",
    "name": "John Doe",
    "email": "john@example.com",
    "role": "customer",
    "phone": "+385 91 234 5678",
    "createdAt": "2024-12-01T10:00:00.000Z"
  }
}
```

---

### 8. Update User Role
**PUT** `/users/:id/role`

**Description:** Change user's role (Admin only)

**Request Body:**
```json
{
  "role": "farmer"
}
```

**Success Response (200):**
```json
{
  "success": true,
  "message": "User role updated successfully",
  "user": {
    "id": "507f1f77bcf86cd799439011",
    "name": "John Doe",
    "email": "john@example.com",
    "role": "farmer"
  }
}
```

---

### 9. Delete User
**DELETE** `/users/:id`

**Description:** Delete a user (Admin only)

**Success Response (200):**
```json
{
  "success": true,
  "message": "User deleted successfully"
}
```

**Error Response (404):**
```json
{
  "message": "User not found"
}
```

---

## Error Responses

### 401 Unauthorized
```json
{
  "message": "Not authorized to access this route"
}
```

### 403 Forbidden
```json
{
  "message": "User role 'customer' is not authorized to access this route"
}
```

### 500 Server Error
```json
{
  "message": "Server error"
}
```

---

## User Roles

- **customer** - Can browse products, make orders
- **farmer** - Can manage their farm and products
- **admin** - Full access to all features

---

## JWT Token

- Token expires in 30 days
- Include in Authorization header: `Bearer YOUR_TOKEN`
- New token issued on login and password change