const { MongoClient, ObjectId } = require('mongodb');

// MongoDB connection URI
// For local MongoDB: 'mongodb://localhost:27017'
// For MongoDB Atlas: 'mongodb+srv://username:password@cluster.mongodb.net/'
const uri = process.env.MONGODB_URI || 'mongodb://localhost:27017';
const dbName = 'crud_demo';
const collectionName = 'products';

// Product model structure
class Product {
  constructor(name, price, category, description) {
    this.name = name;
    this.price = price;
    this.category = category;
    this.description = description;
    this.createdAt = new Date();
    this.updatedAt = new Date();
  }
}

class MongoDB_CRUD {
  constructor() {
    this.client = null;
    this.db = null;
    this.collection = null;
  }

  // Connect to MongoDB
  async connect() {
    try {
      this.client = new MongoClient(uri);
      await this.client.connect();
      console.log('✅ Connected to MongoDB\n');
      
      this.db = this.client.db(dbName);
      this.collection = this.db.collection(collectionName);
      
      // Create index on name for faster searches
      await this.collection.createIndex({ name: 1 });
      console.log('✅ Database and collection ready\n');
    } catch (error) {
      console.error('❌ Connection error:', error);
      throw error;
    }
  }

  // Disconnect from MongoDB
  async disconnect() {
    if (this.client) {
      await this.client.close();
      console.log('\n🔌 Disconnected from MongoDB');
    }
  }

  // ============================================
  // CREATE Operations
  // ============================================

  // Create a single product
  async createProduct(productData) {
    try {
      const product = new Product(
        productData.name,
        productData.price,
        productData.category,
        productData.description
      );
      
      const result = await this.collection.insertOne(product);
      console.log(`✅ Created product: ${product.name} (ID: ${result.insertedId})`);
      return result;
    } catch (error) {
      console.error('❌ Error creating product:', error);
      throw error;
    }
  }

  // Create multiple products
  async createMultipleProducts(productsArray) {
    try {
      const products = productsArray.map(p => ({
        ...new Product(p.name, p.price, p.category, p.description),
        ...p
      }));

      const result = await this.collection.insertMany(products);
      console.log(`✅ Created ${result.insertedCount} products`);
      return result;
    } catch (error) {
      console.error('❌ Error creating products:', error);
      throw error;
    }
  }

  // ============================================
  // READ Operations
  // ============================================

  // Read all products
  async getAllProducts() {
    try {
      const products = await this.collection.find({}).toArray();
      console.log(`\n📋 Found ${products.length} product(s):\n`);
      return products;
    } catch (error) {
      console.error('❌ Error reading products:', error);
      throw error;
    }
  }

  // Read a single product by ID
  async getProductById(id) {
    try {
      const product = await this.collection.findOne({ _id: new ObjectId(id) });
      if (product) {
        console.log(`\n📋 Product found: ${product.name}`);
      } else {
        console.log(`\n⚠️  Product with ID ${id} not found`);
      }
      return product;
    } catch (error) {
      console.error('❌ Error reading product:', error);
      throw error;
    }
  }

  // Read products by category
  async getProductsByCategory(category) {
    try {
      const products = await this.collection.find({ category: category }).toArray();
      console.log(`\n📋 Found ${products.length} product(s) in category "${category}":\n`);
      return products;
    } catch (error) {
      console.error('❌ Error reading products by category:', error);
      throw error;
    }
  }

  // Search products by name (case-insensitive)
  async searchProductsByName(searchTerm) {
    try {
      const products = await this.collection.find({
        name: { $regex: searchTerm, $options: 'i' }
      }).toArray();
      console.log(`\n📋 Found ${products.length} product(s) matching "${searchTerm}":\n`);
      return products;
    } catch (error) {
      console.error('❌ Error searching products:', error);
      throw error;
    }
  }

  // Get products with price range
  async getProductsByPriceRange(minPrice, maxPrice) {
    try {
      const products = await this.collection.find({
        price: { $gte: minPrice, $lte: maxPrice }
      }).toArray();
      console.log(`\n📋 Found ${products.length} product(s) between $${minPrice} and $${maxPrice}:\n`);
      return products;
    } catch (error) {
      console.error('❌ Error reading products by price range:', error);
      throw error;
    }
  }

  // ============================================
  // UPDATE Operations
  // ============================================

  // Update a product by ID
  async updateProduct(id, updateData) {
    try {
      updateData.updatedAt = new Date();
      
      const result = await this.collection.updateOne(
        { _id: new ObjectId(id) },
        { $set: updateData }
      );

      if (result.matchedCount === 0) {
        console.log(`⚠️  Product with ID ${id} not found`);
      } else if (result.modifiedCount === 0) {
        console.log(`ℹ️  Product with ID ${id} found but no changes made`);
      } else {
        console.log(`✅ Updated product with ID ${id}`);
      }
      return result;
    } catch (error) {
      console.error('❌ Error updating product:', error);
      throw error;
    }
  }

  // Update multiple products (e.g., apply discount to all products in a category)
  async updateMultipleProducts(filter, updateData) {
    try {
      updateData.updatedAt = new Date();
      
      const result = await this.collection.updateMany(
        filter,
        { $set: updateData }
      );

      console.log(`✅ Updated ${result.modifiedCount} product(s)`);
      return result;
    } catch (error) {
      console.error('❌ Error updating products:', error);
      throw error;
    }
  }

  // Increment product price
  async incrementPrice(id, amount) {
    try {
      const result = await this.collection.updateOne(
        { _id: new ObjectId(id) },
        {
          $inc: { price: amount },
          $set: { updatedAt: new Date() }
        }
      );

      if (result.modifiedCount > 0) {
        console.log(`✅ Increased price by $${amount} for product ID ${id}`);
      } else {
        console.log(`⚠️  Product with ID ${id} not found`);
      }
      return result;
    } catch (error) {
      console.error('❌ Error incrementing price:', error);
      throw error;
    }
  }

  // ============================================
  // DELETE Operations
  // ============================================

  // Delete a product by ID
  async deleteProduct(id) {
    try {
      const result = await this.collection.deleteOne({ _id: new ObjectId(id) });

      if (result.deletedCount === 0) {
        console.log(`⚠️  Product with ID ${id} not found`);
      } else {
        console.log(`✅ Deleted product with ID ${id}`);
      }
      return result;
    } catch (error) {
      console.error('❌ Error deleting product:', error);
      throw error;
    }
  }

  // Delete multiple products
  async deleteMultipleProducts(filter) {
    try {
      const result = await this.collection.deleteMany(filter);
      console.log(`✅ Deleted ${result.deletedCount} product(s)`);
      return result;
    } catch (error) {
      console.error('❌ Error deleting products:', error);
      throw error;
    }
  }

  // Delete all products (use with caution!)
  async deleteAllProducts() {
    try {
      const result = await this.collection.deleteMany({});
      console.log(`✅ Deleted all ${result.deletedCount} product(s)`);
      return result;
    } catch (error) {
      console.error('❌ Error deleting all products:', error);
      throw error;
    }
  }

  // ============================================
  // Utility Methods
  // ============================================

  // Display product in a readable format
  displayProduct(product) {
    if (!product) {
      console.log('No product to display');
      return;
    }
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log(`ID: ${product._id}`);
    console.log(`Name: ${product.name}`);
    console.log(`Price: $${product.price}`);
    console.log(`Category: ${product.category}`);
    console.log(`Description: ${product.description}`);
    console.log(`Created: ${product.createdAt}`);
    console.log(`Updated: ${product.updatedAt}`);
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');
  }

  // Display multiple products
  displayProducts(products) {
    if (products.length === 0) {
      console.log('No products found\n');
      return;
    }
    products.forEach((product, index) => {
      console.log(`${index + 1}. ${product.name} - $${product.price} (${product.category})`);
    });
    console.log('');
  }
}

// ============================================
// Demo Function
// ============================================
async function runDemo() {
  const crud = new MongoDB_CRUD();

  try {
    // Connect to MongoDB
    await crud.connect();

    console.log('🚀 Starting MongoDB CRUD Demo\n');
    console.log('='.repeat(50));
    console.log('');

    // ============================================
    // CREATE Operations Demo
    // ============================================
    console.log('📝 CREATE Operations\n');
    console.log('─'.repeat(50));

    // Create single product
    const product1 = await crud.createProduct({
      name: 'Laptop',
      price: 999.99,
      category: 'Electronics',
      description: 'High-performance laptop for work and gaming'
    });

    // Create multiple products
    const products = await crud.createMultipleProducts([
      {
        name: 'Smartphone',
        price: 699.99,
        category: 'Electronics',
        description: 'Latest model smartphone'
      },
      {
        name: 'Headphones',
        price: 149.99,
        category: 'Electronics',
        description: 'Wireless noise-cancelling headphones'
      },
      {
        name: 'Coffee Maker',
        price: 89.99,
        category: 'Appliances',
        description: 'Programmable coffee maker'
      },
      {
        name: 'Desk Chair',
        price: 249.99,
        category: 'Furniture',
        description: 'Ergonomic office chair'
      }
    ]);

    console.log('');

    // ============================================
    // READ Operations Demo
    // ============================================
    console.log('📖 READ Operations\n');
    console.log('─'.repeat(50));

    // Read all products
    const allProducts = await crud.getAllProducts();
    crud.displayProducts(allProducts);

    // Read product by ID
    const productId = product1.insertedId.toString();
    const foundProduct = await crud.getProductById(productId);
    if (foundProduct) {
      crud.displayProduct(foundProduct);
    }

    // Read products by category
    const electronics = await crud.getProductsByCategory('Electronics');
    crud.displayProducts(electronics);

    // Search products by name
    const searchResults = await crud.searchProductsByName('phone');
    crud.displayProducts(searchResults);

    // Get products by price range
    const affordableProducts = await crud.getProductsByPriceRange(0, 200);
    crud.displayProducts(affordableProducts);

    // ============================================
    // UPDATE Operations Demo
    // ============================================
    console.log('✏️  UPDATE Operations\n');
    console.log('─'.repeat(50));

    // Update a product
    await crud.updateProduct(productId, {
      price: 899.99,
      description: 'Updated: High-performance laptop with latest specs'
    });

    // Get updated product
    const updatedProduct = await crud.getProductById(productId);
    if (updatedProduct) {
      crud.displayProduct(updatedProduct);
    }

    // Update multiple products (apply discount to all electronics)
    await crud.updateMultipleProducts(
      { category: 'Electronics' },
      { discount: '10%' }
    );

    // Increment price
    await crud.incrementPrice(productId, 50);
    const priceUpdated = await crud.getProductById(productId);
    if (priceUpdated) {
      console.log(`New price: $${priceUpdated.price}\n`);
    }

    // ============================================
    // DELETE Operations Demo
    // ============================================
    console.log('🗑️  DELETE Operations\n');
    console.log('─'.repeat(50));

    // Delete a product
    const productsToDelete = await crud.getAllProducts();
    if (productsToDelete.length > 0) {
      const deleteId = productsToDelete[0]._id.toString();
      await crud.deleteProduct(deleteId);
    }

    // Delete products by category
    await crud.deleteMultipleProducts({ category: 'Furniture' });

    // Display remaining products
    const remainingProducts = await crud.getAllProducts();
    console.log(`\nRemaining products: ${remainingProducts.length}`);
    crud.displayProducts(remainingProducts);

    console.log('='.repeat(50));
    console.log('✅ CRUD Demo completed successfully!');

  } catch (error) {
    console.error('❌ Demo error:', error);
  } finally {
    await crud.disconnect();
  }
}

// Run the demo (only when run directly, not when imported)
if (require.main === module && process.argv[1].includes('index.js')) {
  runDemo().catch(console.error);
}

// Export for use in other modules
module.exports = { MongoDB_CRUD, Product };
