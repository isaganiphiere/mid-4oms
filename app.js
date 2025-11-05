const API_BASE = window.location.origin + window.location.pathname.replace('dashboard.html', 'index.php');

function showTab(tabName) {
    document.querySelectorAll('.content').forEach(tab => tab.classList.remove('active'));
    document.querySelectorAll('.tab').forEach(btn => btn.classList.remove('active'));
    document.getElementById(tabName).classList.add('active');
    event.target.classList.add('active');
    
    switch(tabName) {
        case 'dashboard': loadDashboard(); break;
        case 'customers': loadCustomers(); break;
        case 'products': loadProducts(); break;
        case 'orders': loadOrders(); break;
    }
}

async function loadDashboard() {
    try {
        const [customers, products, orders] = await Promise.all([
            fetch(API_BASE + '/customers').then(r => r.json()),
            fetch(API_BASE + '/products').then(r => r.json()),
            fetch(API_BASE + '/orders').then(r => r.json())
        ]);

        document.getElementById('totalCustomers').textContent = customers.length;
        document.getElementById('totalProducts').textContent = products.length;
        document.getElementById('totalOrders').textContent = orders.length;
        document.getElementById('pendingOrders').textContent = 
            orders.filter(order => order.status === 'pending').length;
    } catch (error) {
        console.error('Error loading dashboard:', error);
    }
}

async function loadCustomers() {
    try {
        const response = await fetch(API_BASE + '/customers');
        const customers = await response.json();
        
        let html = `
            <table>
                <thead>
                    <tr>
                        <th>ID</th>
                        <th>Name</th>
                        <th>Email</th>
                        <th>Phone</th>
                        <th>Actions</th>
                    </tr>
                </thead>
                <tbody>
        `;
        
        customers.forEach(customer => {
            html += `
                <tr>
                    <td>${customer.id}</td>
                    <td>${customer.name}</td>
                    <td>${customer.email}</td>
                    <td>${customer.phone || '-'}</td>
                    <td>
                        <button class="btn btn-warning" onclick="editCustomer(${customer.id})">Edit</button>
                        <button class="btn btn-danger" onclick="deleteCustomer(${customer.id})">Delete</button>
                    </td>
                </tr>
            `;
        });
        
        html += `</tbody></table>`;
        document.getElementById('customersTable').innerHTML = html;
    } catch (error) {
        console.error('Error loading customers:', error);
    }
}

function showCustomerModal(customer = null) {
    const modal = document.getElementById('customerModal');
    const title = document.getElementById('customerModalTitle');
    
    if (customer) {
        title.textContent = 'Edit Customer';
        document.getElementById('customerId').value = customer.id;
        document.getElementById('customerName').value = customer.name;
        document.getElementById('customerEmail').value = customer.email;
        document.getElementById('customerPhone').value = customer.phone || '';
        document.getElementById('customerAddress').value = customer.address || '';
    } else {
        title.textContent = 'Add Customer';
        document.getElementById('customerForm').reset();
    }
    
    modal.style.display = 'block';
}

function closeCustomerModal() {
    document.getElementById('customerModal').style.display = 'none';
}

document.getElementById('customerForm').addEventListener('submit', async function(e) {
    e.preventDefault();
    
    const customerId = document.getElementById('customerId').value;
    const customerData = {
        name: document.getElementById('customerName').value,
        email: document.getElementById('customerEmail').value,
        phone: document.getElementById('customerPhone').value,
        address: document.getElementById('customerAddress').value
    };
    
    try {
        const url = customerId ? 
            `${API_BASE}/customers/${customerId}` : 
            `${API_BASE}/customers`;
            
        const method = customerId ? 'PUT' : 'POST';
        
        const response = await fetch(url, {
            method: method,
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(customerData)
        });
        
        const result = await response.json();
        alert(result.message);
        
        if (response.ok) {
            closeCustomerModal();
            loadCustomers();
            loadDashboard();
        }
    } catch (error) {
        console.error('Error saving customer:', error);
        alert('Error saving customer');
    }
});

async function editCustomer(id) {
    try {
        const response = await fetch(`${API_BASE}/customers/${id}`);
        const customer = await response.json();
        showCustomerModal(customer);
    } catch (error) {
        console.error('Error loading customer:', error);
    }
}

async function deleteCustomer(id) {
    if (confirm('Are you sure you want to delete this customer?')) {
        try {
            const response = await fetch(`${API_BASE}/customers/${id}`, { method: 'DELETE' });
            const result = await response.json();
            alert(result.message);
            loadCustomers();
            loadDashboard();
        } catch (error) {
            console.error('Error deleting customer:', error);
        }
    }
}

async function loadProducts() {
    try {
        const response = await fetch(API_BASE + '/products');
        const products = await response.json();
        
        let html = `
            <table>
                <thead>
                    <tr>
                        <th>ID</th>
                        <th>Name</th>
                        <th>Price</th>
                        <th>Stock</th>
                        <th>Actions</th>
                    </tr>
                </thead>
                <tbody>
        `;
        
        products.forEach(product => {
            html += `
                <tr>
                    <td>${product.id}</td>
                    <td>${product.name}</td>
                    <td>$${product.price}</td>
                    <td>${product.stock_quantity}</td>
                    <td>
                        <button class="btn btn-warning" onclick="editProduct(${product.id})">Edit</button>
                        <button class="btn btn-danger" onclick="deleteProduct(${product.id})">Delete</button>
                    </td>
                </tr>
            `;
        });
        
        html += `</tbody></table>`;
        document.getElementById('productsTable').innerHTML = html;
    } catch (error) {
        console.error('Error loading products:', error);
    }
}

function showProductModal(product = null) {
    const modal = document.getElementById('productModal');
    const title = document.getElementById('productModalTitle');
    
    if (product) {
        title.textContent = 'Edit Product';
        document.getElementById('productId').value = product.id;
        document.getElementById('productName').value = product.name;
        document.getElementById('productDescription').value = product.description || '';
        document.getElementById('productPrice').value = product.price;
        document.getElementById('productStock').value = product.stock_quantity;
    } else {
        title.textContent = 'Add Product';
        document.getElementById('productForm').reset();
    }
    
    modal.style.display = 'block';
}

function closeProductModal() {
    document.getElementById('productModal').style.display = 'none';
}

document.getElementById('productForm').addEventListener('submit', async function(e) {
    e.preventDefault();
    
    const productId = document.getElementById('productId').value;
    const productData = {
        name: document.getElementById('productName').value,
        description: document.getElementById('productDescription').value,
        price: parseFloat(document.getElementById('productPrice').value),
        stock_quantity: parseInt(document.getElementById('productStock').value)
    };
    
    try {
        const url = productId ? 
            `${API_BASE}/products/${productId}` : 
            `${API_BASE}/products`;
            
        const method = productId ? 'PUT' : 'POST';
        
        const response = await fetch(url, {
            method: method,
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(productData)
        });
        
        const result = await response.json();
        alert(result.message);
        
        if (response.ok) {
            closeProductModal();
            loadProducts();
            loadDashboard();
        }
    } catch (error) {
        console.error('Error saving product:', error);
        alert('Error saving product');
    }
});

async function editProduct(id) {
    try {
        const response = await fetch(`${API_BASE}/products/${id}`);
        const product = await response.json();
        showProductModal(product);
    } catch (error) {
        console.error('Error loading product:', error);
    }
}

async function deleteProduct(id) {
    if (confirm('Are you sure you want to delete this product?')) {
        try {
            const response = await fetch(`${API_BASE}/products/${id}`, { method: 'DELETE' });
            const result = await response.json();
            alert(result.message);
            loadProducts();
            loadDashboard();
        } catch (error) {
            console.error('Error deleting product:', error);
        }
    }
}

async function loadOrders() {
    try {
        const response = await fetch(API_BASE + '/orders');
        const orders = await response.json();
        
        let html = `
            <table>
                <thead>
                    <tr>
                        <th>Order ID</th>
                        <th>Customer</th>
                        <th>Date</th>
                        <th>Total</th>
                        <th>Status</th>
                        <th>Actions</th>
                    </tr>
                </thead>
                <tbody>
        `;
        
        orders.forEach(order => {
            const statusColors = {
                'pending': '#f39c12',
                'processing': '#3498db',
                'shipped': '#9b59b6',
                'delivered': '#27ae60',
                'cancelled': '#e74c3c'
            };
            
            html += `
                <tr>
                    <td>#${order.id}</td>
                    <td>${order.customer_name}</td>
                    <td>${new Date(order.order_date).toLocaleDateString()}</td>
                    <td>$${order.total_amount}</td>
                    <td>
                        <span style="background: ${statusColors[order.status]}; color: white; padding: 4px 8px; border-radius: 3px;">
                            ${order.status}
                        </span>
                    </td>
                    <td>
                        <button class="btn btn-primary" onclick="viewOrder(${order.id})">View</button>
                        <button class="btn btn-warning" onclick="updateOrderStatus(${order.id})">Update Status</button>
                    </td>
                </tr>
            `;
        });
        
        html += `</tbody></table>`;
        document.getElementById('ordersTable').innerHTML = html;
    } catch (error) {
        console.error('Error loading orders:', error);
    }
}

async function viewOrder(orderId) {
    try {
        const response = await fetch(`${API_BASE}/orders/${orderId}`);
        const orderData = await response.json();
        
        let itemsHtml = '';
        if (orderData.items) {
            orderData.items.forEach(item => {
                itemsHtml += `
                    <tr>
                        <td>${item.product_name}</td>
                        <td>${item.quantity}</td>
                        <td>$${item.unit_price}</td>
                        <td>$${(item.quantity * item.unit_price).toFixed(2)}</td>
                    </tr>
                `;
            });
        }
        
        const modalHtml = `
            <div class="modal" style="display: block;">
                <div class="modal-content" style="max-width: 800px;">
                    <h3>Order #${orderId} Details</h3>
                    <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 20px; margin: 20px 0;">
                        <div>
                            <h4>Customer Information</h4>
                            <p><strong>Name:</strong> ${orderData.order.customer_name}</p>
                            <p><strong>Email:</strong> ${orderData.order.email}</p>
                            <p><strong>Phone:</strong> ${orderData.order.phone || '-'}</p>
                            <p><strong>Address:</strong> ${orderData.order.address || '-'}</p>
                        </div>
                        <div>
                            <h4>Order Information</h4>
                            <p><strong>Date:</strong> ${new Date(orderData.order.order_date).toLocaleString()}</p>
                            <p><strong>Status:</strong> ${orderData.order.status}</p>
                            <p><strong>Total:</strong> $${orderData.order.total_amount}</p>
                        </div>
                    </div>
                    <h4>Order Items</h4>
                    <table>
                        <thead>
                            <tr>
                                <th>Product</th>
                                <th>Quantity</th>
                                <th>Unit Price</th>
                                <th>Total</th>
                            </tr>
                        </thead>
                        <tbody>${itemsHtml}</tbody>
                    </table>
                    <button class="btn btn-danger" onclick="closeModal()" style="margin-top: 20px;">Close</button>
                </div>
            </div>
        `;
        
        document.body.insertAdjacentHTML('beforeend', modalHtml);
    } catch (error) {
        console.error('Error loading order details:', error);
    }
}

function closeModal() {
    const modals = document.querySelectorAll('.modal');
    modals.forEach(modal => modal.remove());
}

async function updateOrderStatus(orderId) {
    const newStatus = prompt('Enter new status (pending, processing, shipped, delivered, cancelled):');
    if (newStatus && ['pending', 'processing', 'shipped', 'delivered', 'cancelled'].includes(newStatus)) {
        try {
            const response = await fetch(`${API_BASE}/orders/${orderId}/status`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ status: newStatus })
            });
            
            const result = await response.json();
            alert(result.message);
            loadOrders();
        } catch (error) {
            console.error('Error updating order status:', error);
        }
    }
}

function showOrderModal() {
    alert('Order creation feature would be implemented here with a more complex form for adding order items.');
}

document.addEventListener('DOMContentLoaded', function() {
    loadDashboard();
});