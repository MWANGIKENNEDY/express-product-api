# Product System with User Association

## Overview
The Product system now includes user association, ensuring that every product is linked to the user who created it, with proper authorization and ownership controls.

## Product Model Updates

### New Field Added:
```typescript
user: {
  type: mongoose.Schema.Types.ObjectId,
  ref: 'User',
  required: true,
  index: true
}
```

### Updated Interface:
```typescript
export interface IProduct {
  name: string;
  description: string;
  price: number;
  created: Date;
  user: mongoose.Types.ObjectId; // New field
}
```

## API Endpoints

### Public Endpoints (No Authentication Required)

#### 1. Get All Products
- **Endpoint:** `GET /api/products`
- **Rate Limit:** 200 requests/15min
- **Response:** All products with user info populated
```json
{
  "success": true,
  "count": 5,
  "products": [
    {
      "_id": "...",
      "name": "iPhone 15",
      "description": "Latest smartphone",
      "price": 999,
      "user": {
        "_id": "...",
        "name": "John Doe",
        "email": "john@example.com"
      },
      "createdAt": "2024-01-12T10:30:00.000Z"
    }
  ]
}
```

#### 2. Get Product by ID
- **Endpoint:** `GET /api/products/:id`
- **Rate Limit:** 200 requests/15min
- **Response:** Single product with user info

#### 3. Get Products by User
- **Endpoint:** `GET /api/products/user/:userId`
- **Rate Limit:** 200 requests/15min
- **Response:** All products created by specific user

### Protected Endpoints (Authentication Required)

#### 4. Create Product
- **Endpoint:** `POST /api/products`
- **Rate Limit:** 30 requests/15min
- **Authentication:** Required
- **Payload:**
```json
{
  "name": "Product Name",
  "description": "Product description",
  "price": 99.99
}
```
- **Behavior:** Automatically associates product with authenticated user

#### 5. Update Product
- **Endpoint:** `PUT /api/products/:id`
- **Rate Limit:** 30 requests/15min
- **Authentication:** Required
- **Authorization:** User can only update their own products
- **Payload:** Same as create (all fields optional)

#### 6. Delete Product
- **Endpoint:** `DELETE /api/products/:id`
- **Rate Limit:** 30 requests/15min
- **Authentication:** Required
- **Authorization:** User can only delete their own products

#### 7. Get My Products
- **Endpoint:** `GET /api/products/my/products`
- **Rate Limit:** 200 requests/15min
- **Authentication:** Required
- **Response:** All products created by the authenticated user

## Security Features

### 1. **Ownership Validation**
- Users can only update/delete their own products
- Automatic user association on product creation
- Clear error messages for unauthorized access

### 2. **Authentication Requirements**
- All write operations require authentication
- JWT token validation via middleware
- User information attached to request object

### 3. **Rate Limiting**
- Different limits for read vs write operations
- Stricter limits on write operations to prevent abuse
- Environment-aware limits (higher in development)

## Error Responses

### Authentication Errors:
```json
{
  "success": false,
  "error": "Authentication required to create products"
}
```

### Authorization Errors:
```json
{
  "success": false,
  "error": "Access denied. You can only update your own products"
}
```

### Validation Errors:
```json
{
  "success": false,
  "error": "Missing required fields: name, description, and price are required"
}
```

## Database Features

### 1. **Indexing**
- User field is indexed for faster queries
- Efficient lookups for user-specific products

### 2. **Population**
- User information automatically populated in responses
- Only includes safe fields (name, email) - password excluded

### 3. **Validation**
- Required field validation
- Price minimum validation (≥ 0)
- String length limits for name and description

## Usage Examples

### Creating a Product (Authenticated):
```bash
curl -X POST http://localhost:3000/api/products \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -d '{
    "name": "MacBook Pro",
    "description": "High-performance laptop",
    "price": 2499
  }'
```

### Getting User's Products:
```bash
curl -X GET http://localhost:3000/api/products/my/products \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

### Getting Products by Specific User (Public):
```bash
curl -X GET http://localhost:3000/api/products/user/USER_ID_HERE
```

## Benefits

1. **User Ownership:** Clear product ownership and responsibility
2. **Security:** Users can only modify their own products
3. **Traceability:** Every product is linked to its creator
4. **Scalability:** Efficient queries with proper indexing
5. **User Experience:** Clear error messages and consistent responses
6. **Rate Protection:** Different limits for different operation types

This system provides a robust foundation for a multi-user product management system with proper security and ownership controls.