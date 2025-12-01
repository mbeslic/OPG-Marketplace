# Farm API Documentation

Base URL: `http://localhost:5000/api/farms`

---

## Public Endpoints

### 1. Get All Farms
**GET** `/`

**Description:** Get all active farms with filtering, search, sorting, and pagination

**Query Parameters:**
- `search` (string) - Search in name, description, city, county
- `city` (string) - Filter by city
- `county` (string) - Filter by county
- `sort` (string) - Sort by field (use `-` for descending, e.g., `-createdAt`, `name`)
- `page` (number) - Page number (default: 1)
- `limit` (number) - Results per page (default: 10)

**Examples:**
```
GET /api/farms
GET /api/farms?search=organic
GET /api/farms?city=zagreb
GET /api/farms?sort=name
GET /api/farms?page=2&limit=5
GET /api/farms?city=zagreb&sort=-createdAt
```

**Success Response (200):**
```json
{
  "success": true,
  "count": 4,
  "total": 4,
  "pagination": {
    "next": {
      "page": 2,
      "limit": 10
    }
  },
  "farms": [
    {
      "_id": "...",
      "name": "Organic Farm Josipović",
      "description": "Family farm producing...",
      "owner": {
        "_id": "...",
        "name": "Test Farmer",
        "email": "farmer@example.com",
        "phone": "+385 91 234 5678"
      },
      "location": {
        "address": "Vinogradska ulica 45",
        "city": "Zadar",
        "county": "Zadarska županija",
        "postalCode": "23000",
        "country": "Croatia"
      },
      "contact": {
        "phone": "+385 91 234 5678",
        "email": "info@farm-josipovic.hr",
        "website": "www.farm-josipovic.hr"
      },
      "images": [],
      "certifications": [
        {
          "name": "Organic Certification",
          "issuer": "Ministry of Agriculture",
          "year": 2020
        }
      ],
      "isActive": true,
      "createdAt": "2024-12-01T...",
      "updatedAt": "2024-12-01T..."
    }
  ]
}
```

---

### 2. Get Single Farm
**GET** `/:id`

**Description:** Get detailed information about a specific farm

**Success Response (200):**
```json
{
  "success": true,
  "farm": {
    "_id": "...",
    "name": "Organic Farm Josipović",
    "description": "...",
    "owner": {
      "_id": "...",
      "name": "Test Farmer",
      "email": "farmer@example.com",
      "phone": "+385 91 234 5678",
      "profileImage": "default-avatar.jpg"
    },
    "location": {...},
    "contact": {...},
    "certifications": [...],
    "products": [],
    "createdAt": "...",
    "updatedAt": "..."
  }
}
```

**Error Response (404):**
```json
{
  "message": "Farm not found"
}
```

---

### 3. Get Farm Statistics
**GET** `/:id/stats`

**Description:** Get statistics for a specific farm

**Success Response (200):**
```json
{
  "success": true,
  "stats": {
    "farmId": "...",
    "farmName": "Organic Farm Josipović",
    "productCount": 5,
    "categoriesCount": 3,
    "categories": ["vegetables", "fruits", "honey"],
    "averageRating": 4.5,
    "memberSince": "2024-12-01T...",
    "lastUpdated": "2024-12-01T..."
  }
}
```

---

### 4. Get Farms By Owner
**GET** `/owner/:userId`

**Description:** Get all farms owned by a specific user

**Success Response (200):**
```json
{
  "success": true,
  "count": 1,
  "farms": [...]
}
```

---

## Protected Endpoints (Require Authentication)

**Note:** All protected endpoints require a Bearer token:
```
Authorization: Bearer YOUR_JWT_TOKEN
```

### 5. Create Farm
**POST** `/`

**Access:** Farmer or Admin only

**Description:** Create a new farm (one per farmer)

**Request Body:**
```json
{
  "name": "My Farm Name",
  "description": "Detailed description of the farm...",
  "location": {
    "address": "Street Address 123",
    "city": "Zagreb",
    "county": "Grad Zagreb",
    "postalCode": "10000",
    "country": "Croatia",
    "coordinates": {
      "latitude": 45.8150,
      "longitude": 15.9819
    }
  },
  "contact": {
    "phone": "+385 91 234 5678",
    "email": "info@myfarm.hr",
    "website": "www.myfarm.hr"
  },
  "images": ["image1.jpg", "image2.jpg"],
  "certifications": [
    {
      "name": "Organic Certification",
      "issuer": "Ministry of Agriculture",
      "year": 2020
    }
  ]
}
```

**Required Fields:**
- `name` (string)
- `description` (string)
- `location.address` (string)
- `location.city` (string)
- `contact.phone` (string)

**Success Response (201):**
```json
{
  "success": true,
  "farm": {...}
}
```

**Error Response (400):**
```json
{
  "message": "You already have a farm. Please edit your existing farm."
}
```

---

### 6. Get My Farms
**GET** `/my/farms`

**Access:** Farmer or Admin only

**Description:** Get all farms owned by the logged-in user

**Success Response (200):**
```json
{
  "success": true,
  "count": 1,
  "farms": [...]
}
```

---

### 7. Update Farm
**PUT** `/:id`

**Access:** Farm owner or Admin

**Description:** Update farm information

**Request Body:** (all fields optional)
```json
{
  "name": "Updated Farm Name",
  "description": "Updated description",
  "contact": {
    "phone": "+385 91 999 8888"
  }
}
```

**Success Response (200):**
```json
{
  "success": true,
  "farm": {...}
}
```

**Error Response (403):**
```json
{
  "message": "Not authorized to update this farm"
}
```

---

### 8. Delete Farm
**DELETE** `/:id`

**Access:** Farm owner or Admin

**Description:** Delete a farm permanently

**Success Response (200):**
```json
{
  "success": true,
  "message": "Farm deleted successfully"
}
```

**Error Response (403):**
```json
{
  "message": "Not authorized to delete this farm"
}
```

---

## Admin Only Endpoints

### 9. Get All Farms (Including Inactive)
**GET** `/admin/all`

**Access:** Admin only

**Description:** Get all farms including inactive ones

**Success Response (200):**
```json
{
  "success": true,
  "total": 10,
  "active": 8,
  "inactive": 2,
  "farms": [...]
}
```

---

### 10. Toggle Farm Active Status
**PUT** `/:id/toggle-active`

**Access:** Admin only

**Description:** Activate or deactivate a farm

**Success Response (200):**
```json
{
  "success": true,
  "message": "Farm deactivated successfully",
  "farm": {
    "isActive": false,
    ...
  }
}
```

---

## Error Responses

### 400 Bad Request
```json
{
  "message": "Please provide name, description, location, and contact information"
}
```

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

### 404 Not Found
```json
{
  "message": "Farm not found"
}
```

### 500 Server Error
```json
{
  "message": "Server error"
}
```

---

## Farm Model Fields
```javascript
{
  name: String (required, max 100 chars),
  description: String (required, max 2000 chars),
  owner: ObjectId (ref: User, required),
  location: {
    address: String (required),
    city: String (required),
    county: String,
    postalCode: String,
    country: String (default: 'Croatia'),
    coordinates: {
      latitude: Number,
      longitude: Number
    }
  },
  contact: {
    phone: String (required),
    email: String,
    website: String
  },
  images: [String],
  certifications: [{
    name: String,
    issuer: String,
    year: Number
  }],
  isActive: Boolean (default: true),
  createdAt: Date,
  updatedAt: Date
}
```

---

## Search & Filter Examples

### Search by keyword
```
GET /api/farms?search=organic
```
Searches in: name, description, city, county

### Filter by city
```
GET /api/farms?city=zagreb
```

### Filter by county
```
GET /api/farms?county=zadarska%20županija
```

### Sort by name (A-Z)
```
GET /api/farms?sort=name
```

### Sort by newest first
```
GET /api/farms?sort=-createdAt
```

### Combined filters
```
GET /api/farms?city=zagreb&sort=name&page=1&limit=5
```

### Pagination
```
GET /api/farms?page=2&limit=10
```