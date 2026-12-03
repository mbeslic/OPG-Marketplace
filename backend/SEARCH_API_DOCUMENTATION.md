# Search & Analytics API Documentation

## Overview
This document describes the advanced search and filtering system implemented in the OPG Marketplace backend (Day 24).

## Search Endpoints

### 1. Product Search
**Endpoint:** `GET /api/search/products`

**Query Parameters:**
- `q` (string): Text search query (searches name and description)
- `category` (string): Filter by product category
- `minPrice` (number): Minimum price filter
- `maxPrice` (number): Maximum price filter
- `inStock` (boolean): Only show products in stock (true/false)
- `location` (string): Filter by farm location (city or county)
- `sortBy` (string): Sort field (default: 'createdAt')
  - Options: `createdAt`, `price`, `name`, `stock`
- `order` (string): Sort order (default: 'desc')
  - Options: `asc`, `desc`
- `page` (number): Page number (default: 1)
- `limit` (number): Results per page (default: 12)

**Example:**
```
GET /api/search/products?q=organic&category=vegetables&minPrice=5&maxPrice=50&inStock=true&location=Zagreb&sortBy=price&order=asc&page=1&limit=12
```

**Response:**
```json
{
  "success": true,
  "count": 12,
  "total": 45,
  "page": 1,
  "pages": 4,
  "products": [...]
}
```

### 2. Farm Search
**Endpoint:** `GET /api/search/farms`

**Query Parameters:**
- `q` (string): Text search query (searches name and description)
- `city` (string): Filter by city
- `county` (string): Filter by county
- `hasProducts` (boolean): Only show farms with products (default: true)
- `sortBy` (string): Sort field (default: 'createdAt')
- `order` (string): Sort order (default: 'desc')
- `page` (number): Page number (default: 1)
- `limit` (number): Results per page (default: 12)

**Example:**
```
GET /api/search/farms?q=organic&city=Zagreb&hasProducts=true&page=1
```

**Response:**
```json
{
  "success": true,
  "count": 8,
  "total": 23,
  "page": 1,
  "pages": 2,
  "farms": [
    {
      "_id": "...",
      "name": "Green Farm",
      "productCount": 15,
      ...
    }
  ]
}
```

### 3. Global Search
**Endpoint:** `GET /api/search/global`

**Query Parameters:**
- `q` (string, required): Search query
- `limit` (number): Results per category (default: 5)

**Example:**
```
GET /api/search/global?q=tomato&limit=5
```

**Response:**
```json
{
  "success": true,
  "results": {
    "products": {
      "count": 5,
      "data": [...]
    },
    "farms": {
      "count": 3,
      "data": [...]
    }
  }
}
```

### 4. Search Suggestions (Autocomplete)
**Endpoint:** `GET /api/search/suggestions`

**Query Parameters:**
- `q` (string, required): Search query (minimum 2 characters)
- `type` (string): Search type (default: 'all')
  - Options: `all`, `products`, `farms`
- `limit` (number): Max suggestions (default: 5)

**Example:**
```
GET /api/search/suggestions?q=org&type=all&limit=5
```

**Response:**
```json
{
  "success": true,
  "suggestions": [
    {
      "type": "product",
      "id": "...",
      "text": "Organic Tomatoes",
      "category": "vegetables"
    },
    {
      "type": "farm",
      "id": "...",
      "text": "Organic Valley Farm",
      "location": "Zagreb"
    }
  ]
}
```

### 5. Get Filter Options
**Endpoint:** `GET /api/search/filters`

**Description:** Returns available filter options for the entire database.

**Example:**
```
GET /api/search/filters
```

**Response:**
```json
{
  "success": true,
  "filters": {
    "categories": ["vegetables", "fruits", "dairy", "meat"],
    "priceRange": {
      "minPrice": 2.5,
      "maxPrice": 150.0
    },
    "cities": ["Zagreb", "Split", "Rijeka"],
    "counties": ["Grad Zagreb", "Splitsko-dalmatinska županija"]
  }
}
```

## Analytics Endpoints (Admin Only)

### 1. Popular Searches
**Endpoint:** `GET /api/analytics/popular-searches`

**Access:** Admin only

**Query Parameters:**
- `days` (number): Look back period in days (default: 30)
- `limit` (number): Max results (default: 10)
- `type` (string): Filter by search type (product, farm, global)

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "query": "organic tomatoes",
      "count": 45,
      "avgResults": 12,
      "avgResponseTime": 45
    }
  ]
}
```

### 2. Search Performance
**Endpoint:** `GET /api/analytics/search-performance`

**Access:** Admin only

**Query Parameters:**
- `days` (number): Look back period in days (default: 30)

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "type": "product",
      "totalSearches": 1250,
      "avgResponseTime": 38,
      "avgResults": 8.5,
      "zeroResultSearches": 45,
      "zeroResultRate": 3.6
    }
  ]
}
```

### 3. Search Trends
**Endpoint:** `GET /api/analytics/search-trends`

**Access:** Admin only

**Query Parameters:**
- `days` (number): Look back period in days (default: 30)

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "date": "2025-12-01",
      "searches": [
        { "type": "product", "count": 120 },
        { "type": "farm", "count": 45 }
      ],
      "total": 165
    }
  ]
}
```

### 4. Zero Result Searches
**Endpoint:** `GET /api/analytics/zero-result-searches`

**Access:** Admin only

**Query Parameters:**
- `days` (number): Look back period in days (default: 30)
- `limit` (number): Max results (default: 20)

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "query": "purple carrots",
      "count": 12,
      "type": "product"
    }
  ]
}
```

## Search Features

### Text Search
- Uses MongoDB text indexes for efficient full-text search
- Searches product names and descriptions
- Searches farm names and descriptions
- Results sorted by relevance score when using text search

### Advanced Filters
- **Products:** category, price range, stock availability, location
- **Farms:** city, county, product availability
- All filters can be combined

### Pagination
- Page-based pagination with customizable page size
- Returns total count and total pages
- Default: 12 items per page

### Sorting
- Custom sort fields and order
- Text search automatically sorts by relevance
- Supports ascending and descending order

### Analytics Tracking
- All searches are automatically tracked (non-blocking)
- Tracks: query, filters, result count, response time, user, IP
- Analytics data used for insights and optimization

## Database Indexes

### Product Model
```javascript
productSchema.index({ farm: 1 });
productSchema.index({ category: 1 });
productSchema.index({ name: 'text', description: 'text' });
```

### Farm Model
```javascript
farmSchema.index({ owner: 1 });
farmSchema.index({ 'location.city': 1 });
farmSchema.index({ 'location.county': 1 });
farmSchema.index({ name: 'text', description: 'text' });
```

### SearchAnalytics Model
```javascript
searchAnalyticsSchema.index({ query: 1 });
searchAnalyticsSchema.index({ type: 1 });
searchAnalyticsSchema.index({ createdAt: -1 });
```

## Performance Optimization

1. **Database Indexes:** Text indexes for fast full-text search, compound indexes for filtered queries
2. **Pagination:** Limits result sets to prevent large data transfers
3. **Non-blocking Analytics:** Analytics tracking happens asynchronously after response
4. **Efficient Aggregations:** Uses MongoDB aggregation pipeline for analytics
5. **Selective Population:** Only populates necessary fields from references

## Usage Tips

1. Use text search (`q` parameter) for broad searches
2. Combine filters for precise results
3. Use suggestions endpoint for autocomplete functionality
4. Monitor zero-result searches to identify missing products
5. Use analytics to understand user search behavior
6. Optimize inventory based on popular searches
