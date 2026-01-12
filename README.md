# Products API

# Products API

A Node.js/Express API with MongoDB for managing products, users, and subscriptions.

## Project Structure

```
src/
├── controllers/          # Request handlers and business logic
│   ├── index.ts          # Controller exports
│   └── productController.ts
├── database/             # Database connection
│   └── index.ts
├── middleware/           # Express middleware
│   ├── index.ts
│   ├── errorHandler.ts   # Error handling middleware
│   └── validation.ts     # Request validation
├── models/               # Database models and schemas
│   ├── index.ts
│   ├── Product.ts
│   ├── User.ts
│   └── Subscription.ts
├── routes/               # Route definitions
│   ├── index.ts
│   ├── productRoutes.ts
│   └── healthRoutes.ts
├── types/                # TypeScript type definitions
│   └── index.ts
├── utils/                # Utility functions
│   ├── index.ts
│   ├── asyncHandler.ts   # Async error handling
│   └── logger.ts         # Logging utilities
└── index.ts              # Application entry point

config/                   # Environment configuration
├── .env.development
├── .env.production
└── .env.test

tests/                    # Test files
├── autocomplete.test.ts
└── validators.test.ts
```

## Features

- **Products API**: CRUD operations for products
- **Health Check**: API health monitoring
- **MongoDB Integration**: Mongoose ODM with proper TypeScript support
- **Environment Configuration**: Separate configs for dev/prod/test
- **Error Handling**: Centralized error handling middleware
- **Validation**: Request validation with express-validator
- **Logging**: Custom logging utilities

## Quick Start

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Start development server:**
   ```bash
   npm run dev
   ```

3. **Visit:** `http://localhost:3000`

## API Endpoints

- `GET /api/health` - Health check
- `GET /api/products` - Get all products
- `GET /api/products/:id` - Get product by ID
- `POST /api/products` - Create product
- `PUT /api/products/:id` - Update product
- `DELETE /api/products/:id` - Delete product

## Example Usage

```bash
# Create a product
curl -X POST http://localhost:3000/api/products \
  -H "Content-Type: application/json" \
  -d '{"name": "iPhone", "description": "Latest smartphone", "price": 999}'

# Get all products
curl http://localhost:3000/api/products
```

## Environment Variables

Create a `.env` file or use the config files in `config/`:

```
NODE_ENV=development
PORT=3000
MONGO_URI=your_mongodb_connection_string
```

## Scripts

- `npm run dev` - Start development server with hot reload
- `npm run build` - Build for production
- `npm start` - Run production build
- `npm run lint` - Check code style

## License

MIT