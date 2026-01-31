const API_BASE = '/api/products';

// Load all products on page load
document.addEventListener('DOMContentLoaded', () => {
    loadAllProducts();
    
    // Setup form handlers
    document.getElementById('createForm').addEventListener('submit', handleCreate);
    document.getElementById('editForm').addEventListener('submit', handleUpdate);
});

// CREATE: Handle product creation
async function handleCreate(e) {
    e.preventDefault();
    
    const formData = {
        name: document.getElementById('name').value,
        price: parseFloat(document.getElementById('price').value),
        category: document.getElementById('category').value,
        description: document.getElementById('description').value
    };
    
    try {
        const response = await fetch(API_BASE, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(formData)
        });
        
        const data = await response.json();
        
        if (data.success) {
            showAlert('Product created successfully!', 'success');
            document.getElementById('createForm').reset();
            loadAllProducts();
        } else {
            showAlert('Error creating product: ' + data.error, 'error');
        }
    } catch (error) {
        showAlert('Error: ' + error.message, 'error');
    }
}

// READ: Load all products
async function loadAllProducts() {
    const productsList = document.getElementById('productsList');
    productsList.innerHTML = '<p class="loading">Loading products...</p>';
    
    try {
        const response = await fetch(API_BASE);
        const data = await response.json();
        
        if (data.success) {
            displayProducts(data.products);
        } else {
            productsList.innerHTML = '<p class="empty-state">Error loading products</p>';
        }
    } catch (error) {
        productsList.innerHTML = '<p class="empty-state">Error: ' + error.message + '</p>';
    }
}

// READ: Search products by name
async function searchProducts() {
    const term = document.getElementById('searchTerm').value.trim();
    if (!term) {
        loadAllProducts();
        return;
    }
    
    const productsList = document.getElementById('productsList');
    productsList.innerHTML = '<p class="loading">Searching...</p>';
    
    try {
        const response = await fetch(`${API_BASE}/search/${encodeURIComponent(term)}`);
        const data = await response.json();
        
        if (data.success) {
            displayProducts(data.products);
        } else {
            productsList.innerHTML = '<p class="empty-state">No products found</p>';
        }
    } catch (error) {
        productsList.innerHTML = '<p class="empty-state">Error: ' + error.message + '</p>';
    }
}

// READ: Filter by category
async function filterByCategory() {
    const category = document.getElementById('categoryFilter').value.trim();
    if (!category) {
        loadAllProducts();
        return;
    }
    
    const productsList = document.getElementById('productsList');
    productsList.innerHTML = '<p class="loading">Filtering...</p>';
    
    try {
        const response = await fetch(`${API_BASE}/category/${encodeURIComponent(category)}`);
        const data = await response.json();
        
        if (data.success) {
            displayProducts(data.products);
        } else {
            productsList.innerHTML = '<p class="empty-state">No products found in this category</p>';
        }
    } catch (error) {
        productsList.innerHTML = '<p class="empty-state">Error: ' + error.message + '</p>';
    }
}

// Display products in the grid
function displayProducts(products) {
    const productsList = document.getElementById('productsList');
    
    if (products.length === 0) {
        productsList.innerHTML = '<div class="empty-state"><h3>No products found</h3><p>Create your first product above!</p></div>';
        return;
    }
    
    productsList.innerHTML = products.map(product => `
        <div class="product-card">
            <h3>${escapeHtml(product.name)}</h3>
            <div class="price">$${product.price.toFixed(2)}</div>
            <span class="category">${escapeHtml(product.category)}</span>
            ${product.description ? `<p class="description">${escapeHtml(product.description)}</p>` : ''}
            <div class="product-actions">
                <button class="btn btn-success" onclick="openEditModal('${product._id}')">Edit</button>
                <button class="btn btn-danger" onclick="deleteProduct('${product._id}')">Delete</button>
            </div>
        </div>
    `).join('');
}

// UPDATE: Open edit modal
async function openEditModal(id) {
    try {
        const response = await fetch(`${API_BASE}/${id}`);
        const data = await response.json();
        
        if (data.success) {
            const product = data.product;
            document.getElementById('editId').value = product._id;
            document.getElementById('editName').value = product.name;
            document.getElementById('editPrice').value = product.price;
            document.getElementById('editCategory').value = product.category;
            document.getElementById('editDescription').value = product.description || '';
            
            document.getElementById('editModal').style.display = 'block';
        } else {
            showAlert('Error loading product: ' + data.error, 'error');
        }
    } catch (error) {
        showAlert('Error: ' + error.message, 'error');
    }
}

// UPDATE: Handle product update
async function handleUpdate(e) {
    e.preventDefault();
    
    const id = document.getElementById('editId').value;
    const updateData = {
        name: document.getElementById('editName').value,
        price: parseFloat(document.getElementById('editPrice').value),
        category: document.getElementById('editCategory').value,
        description: document.getElementById('editDescription').value
    };
    
    try {
        const response = await fetch(`${API_BASE}/${id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(updateData)
        });
        
        const data = await response.json();
        
        if (data.success) {
            showAlert('Product updated successfully!', 'success');
            closeEditModal();
            loadAllProducts();
        } else {
            showAlert('Error updating product: ' + data.error, 'error');
        }
    } catch (error) {
        showAlert('Error: ' + error.message, 'error');
    }
}

// Close edit modal
function closeEditModal() {
    document.getElementById('editModal').style.display = 'none';
}

// DELETE: Delete a product
async function deleteProduct(id) {
    if (!confirm('Are you sure you want to delete this product?')) {
        return;
    }
    
    try {
        const response = await fetch(`${API_BASE}/${id}`, {
            method: 'DELETE'
        });
        
        const data = await response.json();
        
        if (data.success) {
            showAlert('Product deleted successfully!', 'success');
            loadAllProducts();
        } else {
            showAlert('Error deleting product: ' + data.error, 'error');
        }
    } catch (error) {
        showAlert('Error: ' + error.message, 'error');
    }
}

// Utility: Show alert message
function showAlert(message, type) {
    // Remove existing alerts
    const existingAlert = document.querySelector('.alert');
    if (existingAlert) {
        existingAlert.remove();
    }
    
    // Create new alert
    const alert = document.createElement('div');
    alert.className = `alert alert-${type}`;
    alert.textContent = message;
    
    // Insert at top of container
    const container = document.querySelector('.container');
    container.insertBefore(alert, container.firstChild);
    
    // Auto remove after 5 seconds
    setTimeout(() => alert.remove(), 5000);
}

// Utility: Escape HTML to prevent XSS
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Close modal when clicking outside
window.onclick = function(event) {
    const modal = document.getElementById('editModal');
    if (event.target === modal) {
        closeEditModal();
    }
}
