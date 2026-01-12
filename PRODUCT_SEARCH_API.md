# Product Search & Filtering API

## Overview
The Product API now includes comprehensive search, filtering, sorting, and pagination capabilities across all endpoints.

## Search & Filter Parameters

### Common Query Parameters (Available on all GET endpoints)

| Parameter | Type | Description | Example |
|-----------|------|-------------|---------|
| `search` | string | Search in name and description | `?search=iphone` |
| `sortBy` | string | Sort field: `name`, `price`, `createdAt`, `updatedAt` | `?sortBy=price` |
| `sortOrder` | string | Sort direction: `asc` or `desc` | `?sortOrder=asc` |
| `minPrice` | number | Minimum price filter | `?minPrice=100` |
| `maxPrice` | number | Maximum price filter | `?maxPrice=1000` |
| `user` | string | Filter by user ID | `?user=64f8a1b2c3d4e5f6a7b8c9d0` |
| `page` | number | Page number (default: 1) | `?page=2` |
| `limit` | number | Items per page (max: 50, default: 10) | `?limit=20` |

## API Endpoints

### 1. Get All Products with Search/Filter
**Endpoint:** `GET /api/products`

**Example Requests:**
```bash
# Basic search
GET /api/products?search=laptop

# Search with price range
GET /api/products?search=phone&minPrice=500&maxPrice=1500

# Sort by price (ascending)
GET /api/products?sortBy=price&sortOrder=asc

# Pagination
GET /api/products?page=2&limit=20

# Complex query
GET /api/products?search=gaming&minPrice=800&sortBy=price&sortOrder=desc&page=1&limit=10
```

**Response:**
```json
{
  "success": true,
  "count": 10,
  "totalCount": 45,
  "pagination": {
    "currentPage": 1,
    "totalPages": 5,
    "hasNextPage": true,
    "hasPrevPage": false,
    "limit": 10
  },
  "filters": {
    "search": "gaming",
    "sortBy": "price",
    "sortOrder": "desc",
    "minPrice": 800,
    "maxPrice": null,
    "user": null
  },
  "products": [...]
}
```

### 2. Advanced Search
**Endpoint:** `GET /api/products/search`

**Additional Parameters:**
| Parameter | Type | Description | Example |
|-----------|------|-------------|---------|
| `q` | string | Full-text search (uses MongoDB text index) | `?q=gaming laptop` |
| `name` | string | Search specifically in product name | `?name=macbook` |
| `description` | string | Search specifically in description | `?description=wireless` |

**Example Requests:**
```bash
# Full-text search with relevance scoring
GET /api/products/search?q=gaming laptop powerful

# Specific field searches
GET /api/products/search?name=iphone&description=camera

# Combined with other filters
GET /api/products/search?q=laptop&minPrice=1000&sortBy=score&sortOrder=desc
```

### 3. Get My Products (Authenticated)
**Endpoint:** `GET /api/products/my/products`
**Authentication:** Required

Supports all the same search and filter parameters as the main endpoint.

**Example:**
```bash
GET /api/products/my/products?search=laptop&sortBy=createdAt&sortOrder=desc
```

### 4. Get Products by User
**Endpoint:** `GET /api/products/user/:userId`

**Example:**
```bash
GET /api/products/user/64f8a1b2c3d4e5f6a7b8c9d0?search=phone&sortBy=price&sortOrder=asc
```

## Sorting Options

### Available Sort Fields:
- `name` - Alphabetical sorting
- `price` - Price sorting
- `createdAt` - Date created (default)
- `updatedAt` - Date last modified
- `score` - Relevance score (only for text search)

### Sort Orders:
- `asc` - Ascending (A-Z, 0-9, oldest first)
- `desc` - Descending (Z-A, 9-0, newest first) - **default**

## Search Features

### 1. **Basic Text Search**
- Searches across `name` and `description` fields
- Case-insensitive
- Partial matching with regex

```bash
GET /api/products?search=laptop
# Finds: "Gaming Laptop", "laptop bag", "MacBook Laptop"
```

### 2. **Full-Text Search** (Advanced)
- Uses MongoDB text index
- Relevance scoring
- Better performance for complex queries
- Weighted results (name has higher weight than description)

```bash
GET /api/products/search?q=gaming laptop powerful
# Returns results sorted by relevance score
```

### 3. **Price Range Filtering**
```bash
# Products between $500-$1500
GET /api/products?minPrice=500&maxPrice=1500

# Products over $1000
GET /api/products?minPrice=1000

# Products under $500
GET /api/products?maxPrice=500
```

### 4. **User Filtering**
```bash
# All products by specific user
GET /api/products?user=64f8a1b2c3d4e5f6a7b8c9d0
```

## Pagination

### Response Format:
```json
{
  "pagination": {
    "currentPage": 2,
    "totalPages": 5,
    "hasNextPage": true,
    "hasPrevPage": true,
    "limit": 10
  }
}
```

### Limits:
- **Default limit:** 10 items per page
- **Maximum limit:** 50 items per page
- **Minimum page:** 1

## Performance Optimizations

### Database Indexes:
1. **Text Index:** `{ name: 'text', description: 'text' }` with weights
2. **User-Date Index:** `{ user: 1, createdAt: -1 }` for user queries
3. **Price Index:** `{ price: 1 }` for price filtering
4. **Date Index:** `{ createdAt: -1 }` for date sorting

### Query Optimizations:
- Efficient pagination with `skip` and `limit`
- Parallel execution of count and data queries
- Selective field population
- Proper index utilization

## Example Use Cases

### 1. **E-commerce Product Listing**
```bash
# Show laptops under $2000, sorted by price
GET /api/products?search=laptop&maxPrice=2000&sortBy=price&sortOrder=asc&limit=20
```

### 2. **User's Product Management**
```bash
# User's expensive products, newest first
GET /api/products/my/products?minPrice=500&sortBy=createdAt&sortOrder=desc
```

### 3. **Product Discovery**
```bash
# Find gaming products with full-text search
GET /api/products/search?q=gaming RGB mechanical&sortBy=score&sortOrder=desc
```

### 4. **Price Comparison**
```bash
# All phones in price range, sorted by price
GET /api/products?search=phone&minPrice=300&maxPrice=1200&sortBy=price&sortOrder=asc
```

## Error Handling

### Invalid Parameters:
- Invalid sort fields default to `createdAt`
- Invalid sort order defaults to `desc`
- Invalid page numbers default to 1
- Limits exceeding 50 are capped at 50

### Search Errors:
- Empty search terms are ignored
- Invalid price ranges are handled gracefully
- MongoDB text search errors return standard results

This comprehensive search system provides powerful product discovery capabilities while maintaining good performance through proper indexing and query optimization.