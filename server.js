const express = require('express');
const path = require('path');
const { MongoDB_CRUD } = require('./index');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static('public'));

// Initialize CRUD instance
const crud = new MongoDB_CRUD();

// Connect to MongoDB when server starts
crud.connect().catch(console.error);

// ============================================
// API Routes - CREATE
// ============================================

// Create a single product
app.post('/api/products', async (req, res) => {
  try {
    const result = await crud.createProduct(req.body);
    const product = await crud.getProductById(result.insertedId.toString());
    res.status(201).json({ success: true, product });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Create multiple products
app.post('/api/products/bulk', async (req, res) => {
  try {
    const result = await crud.createMultipleProducts(req.body);
    res.status(201).json({ success: true, count: result.insertedCount });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// ============================================
// API Routes - READ
// ============================================

// Get all products
app.get('/api/products', async (req, res) => {
  try {
    const products = await crud.getAllProducts();
    res.json({ success: true, products });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Get product by ID
app.get('/api/products/:id', async (req, res) => {
  try {
    const product = await crud.getProductById(req.params.id);
    if (product) {
      res.json({ success: true, product });
    } else {
      res.status(404).json({ success: false, error: 'Product not found' });
    }
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Get products by category
app.get('/api/products/category/:category', async (req, res) => {
  try {
    const products = await crud.getProductsByCategory(req.params.category);
    res.json({ success: true, products });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Search products by name
app.get('/api/products/search/:term', async (req, res) => {
  try {
    const products = await crud.searchProductsByName(req.params.term);
    res.json({ success: true, products });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Get products by price range
app.get('/api/products/price/:min/:max', async (req, res) => {
  try {
    const min = parseFloat(req.params.min);
    const max = parseFloat(req.params.max);
    const products = await crud.getProductsByPriceRange(min, max);
    res.json({ success: true, products });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// ============================================
// API Routes - UPDATE
// ============================================

// Update a product
app.put('/api/products/:id', async (req, res) => {
  try {
    const result = await crud.updateProduct(req.params.id, req.body);
    if (result.matchedCount === 0) {
      res.status(404).json({ success: false, error: 'Product not found' });
    } else {
      const product = await crud.getProductById(req.params.id);
      res.json({ success: true, product });
    }
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Update multiple products
app.put('/api/products/bulk', async (req, res) => {
  try {
    const { filter, update } = req.body;
    const result = await crud.updateMultipleProducts(filter, update);
    res.json({ success: true, modified: result.modifiedCount });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Increment price
app.patch('/api/products/:id/price', async (req, res) => {
  try {
    const amount = parseFloat(req.body.amount);
    const result = await crud.incrementPrice(req.params.id, amount);
    if (result.modifiedCount > 0) {
      const product = await crud.getProductById(req.params.id);
      res.json({ success: true, product });
    } else {
      res.status(404).json({ success: false, error: 'Product not found' });
    }
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// ============================================
// API Routes - DELETE
// ============================================

// Delete a product
app.delete('/api/products/:id', async (req, res) => {
  try {
    const result = await crud.deleteProduct(req.params.id);
    if (result.deletedCount === 0) {
      res.status(404).json({ success: false, error: 'Product not found' });
    } else {
      res.json({ success: true, message: 'Product deleted successfully' });
    }
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Delete multiple products
app.delete('/api/products', async (req, res) => {
  try {
    const { filter } = req.body;
    const result = await crud.deleteMultipleProducts(filter || {});
    res.json({ success: true, deleted: result.deletedCount });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// ============================================
// Serve HTML page
// ============================================

app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Server running at http://localhost:${PORT}`);
  console.log(`📱 Open your browser and navigate to: http://localhost:${PORT}`);
});

// Graceful shutdown
process.on('SIGINT', async () => {
  console.log('\n🛑 Shutting down server...');
  await crud.disconnect();
  process.exit(0);
});
