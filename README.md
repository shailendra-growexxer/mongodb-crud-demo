# MongoDB CRUD Demo with Node.js

A complete demonstration of MongoDB CRUD (Create, Read, Update, Delete) operations using Node.js.

## Features

- ✅ **Create**: Insert single and multiple documents
- ✅ **Read**: Query by ID, category, name search, price range
- ✅ **Update**: Update single/multiple documents, increment values
- ✅ **Delete**: Delete single/multiple documents
- ✅ Clean, object-oriented code structure
- ✅ Error handling and validation
- ✅ Index creation for performance

## Prerequisites

- Node.js (v18 or higher)
- MongoDB installed locally OR MongoDB Atlas account

## Installation

1. Navigate to the project directory:
```bash
cd mongodb-crud-demo
```

2. Install dependencies:
```bash
npm install
```

## Configuration

### Local MongoDB
If you're using local MongoDB, the default connection string is:
```
mongodb://localhost:27017
```

### MongoDB Atlas
For MongoDB Atlas, set the connection string as an environment variable:
```bash
export MONGODB_URI="mongodb+srv://username:password@cluster.mongodb.net/"
```

Or create a `.env` file (requires `dotenv` package):
```
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/
```

## Running the Demo

```bash
npm start
```

Or:
```bash
node index.js
```

## Project Structure

```
mongodb-crud-demo/
├── index.js          # Main CRUD operations file
├── package.json      # Dependencies and scripts
└── README.md         # This file
```

## CRUD Operations

### Create Operations

```javascript
// Create a single product
await crud.createProduct({
  name: 'Laptop',
  price: 999.99,
  category: 'Electronics',
  description: 'High-performance laptop'
});

// Create multiple products
await crud.createMultipleProducts([...]);
```

### Read Operations

```javascript
// Get all products
await crud.getAllProducts();

// Get product by ID
await crud.getProductById(id);

// Get products by category
await crud.getProductsByCategory('Electronics');

// Search products by name
await crud.searchProductsByName('laptop');

// Get products by price range
await crud.getProductsByPriceRange(0, 500);
```

### Update Operations

```javascript
// Update a product
await crud.updateProduct(id, {
  price: 899.99,
  description: 'Updated description'
});

// Update multiple products
await crud.updateMultipleProducts(
  { category: 'Electronics' },
  { discount: '10%' }
);

// Increment price
await crud.incrementPrice(id, 50);
```

### Delete Operations

```javascript
// Delete a product
await crud.deleteProduct(id);

// Delete multiple products
await crud.deleteMultipleProducts({ category: 'Electronics' });

// Delete all products (use with caution!)
await crud.deleteAllProducts();
```

## Data Model

The Product model includes:
- `name`: Product name (string)
- `price`: Product price (number)
- `category`: Product category (string)
- `description`: Product description (string)
- `createdAt`: Creation timestamp (Date)
- `updatedAt`: Last update timestamp (Date)

## Using in Your Own Code

You can import and use the CRUD class in your own projects:

```javascript
const { MongoDB_CRUD } = require('./index');

const crud = new MongoDB_CRUD();
await crud.connect();

// Use CRUD operations
const products = await crud.getAllProducts();
await crud.createProduct({...});

await crud.disconnect();
```

## Error Handling

All methods include try-catch blocks and will throw errors that you can handle in your application.

## Notes

- The demo uses the database name `crud_demo` and collection name `products`
- An index is automatically created on the `name` field for faster searches
- All timestamps are automatically managed
- ObjectId conversion is handled automatically

## License

ISC
