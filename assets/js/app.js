// XAMPP-specific API base URL
const API_BASE = window.location.origin + '/order-management-system/index.php';

// Global user role variable (set from dashboard.php)
let userRole = typeof window.userRole !== 'undefined' ? window.userRole : 'cashier';

console.log('App.js loaded successfully');
console.log('API Base:', API_BASE);
console.log('User Role:', userRole);

// Tab navigation
function showTab(tabName) {
    console.log('Showing tab:', tabName);
    
    // Hide all content sections
    const contents = document.querySelectorAll('.content');
    contents.forEach(content => {
        content.classList.remove('active');
        console.log('Hiding:', content.id);
    });
    
    // Remove active class from all tabs
    const tabs = document.querySelectorAll('.tab');
    tabs.forEach(tab => {
        tab.classList.remove('active');
    });
    
    // Show selected content and activate tab
    const targetContent = document.getElementById(tabName);
    if (targetContent) {
        targetContent.classList.add('active');
        console.log('Showing:', tabName);
        
        // Add active class to clicked tab
        if (event && event.target) {
            event.target.classList.add('active');
        }
        
        // Load data for the tab
        loadTabData(tabName);
    } else {
        console.error('Tab content not found:', tabName);
    }
}

function loadTabData(tabName) {
    console.log('Loading data for tab:', tabName);
    
    switch(tabName) {
        case 'dashboard':
            loadDashboard();
            break;
        case 'customers':
            loadCustomers();
            break;
        case 'products':
            loadProducts();
            break;
        case 'orders':
            loadOrders();
            break;
        case 'users':
            if(userRole === 'superadmin') {
                loadUsers();
            }
            break;
        default:
            console.log('No data loader for tab:', tabName);
    }
}

// Initialize dashboard on load
document.addEventListener('DOMContentLoaded', function() {
    console.log('DOM fully loaded');
    
    // Set initial active tab
    const activeTab = document.querySelector('.tab.active');
    if (activeTab) {
        const tabName = activeTab.getAttribute('onclick').match(/'([^']+)'/)[1];
        loadTabData(tabName);
    }
    
    // Add click event listeners to all tabs
    document.querySelectorAll('.tab').forEach(tab => {
        tab.addEventListener('click', function() {
            const tabName = this.getAttribute('onclick').match(/'([^']+)'/)[1];
            showTab(tabName);
        });
    });
    
    // Test API connection
    testAPIConnection();
});

async function testAPIConnection() {
    try {
        const response = await fetch(API_BASE);
        const data = await response.json();
        console.log('API Connection: ✅ Successful', data);
    } catch (error) {
        console.error('API Connection: ❌ Failed', error);
    }
}

// Dashboard functions
async function loadDashboard() {
    console.log('Loading dashboard data...');
    
    try {
        const [customers, products, orders] = await Promise.all([
            fetch(API_BASE + '/customers').then(r => r.json()),
            fetch(API_BASE + '/products').then(r => r.json()),
            fetch(API_BASE + '/orders').then(r => r.json())
        ]);

        console.log('Dashboard data loaded:', { customers, products, orders });

        document.getElementById('totalCustomers').textContent = customers.length || 0;
        document.getElementById('totalProducts').textContent = products.length || 0;
        document.getElementById('totalOrders').textContent = orders.length || 0;
        
        const pendingOrders = Array.isArray(orders) ? 
            orders.filter(order => order.status === 'pending').length : 0;
        document.getElementById('pendingOrders').textContent = pendingOrders;

        if(userRole === 'superadmin') {
            try {
                const [users, cashiers] = await Promise.all([
                    fetch(API_BASE + '/users').then(r => r.json()),
                    fetch(API_BASE + '/cashiers').then(r => r.json())
                ]);
                document.getElementById('totalUsers').textContent = users.length || 0;
                document.getElementById('activeCashiers').textContent = cashiers.length || 0;
            } catch (error) {
                console.error('Error loading admin stats:', error);
            }
        }
    } catch (error) {
        console.error('Error loading dashboard:', error);
        // Set default values on error
        document.getElementById('totalCustomers').textContent = '0';
        document.getElementById('totalProducts').textContent = '0';
        document.getElementById('totalOrders').textContent = '0';
        document.getElementById('pendingOrders').textContent = '0';
    }
}

// Customer functions
async function loadCustomers() {
    console.log('Loading customers...');
    
    try {
        const response = await fetch(API_BASE + '/customers');
        const customers = await response.json();
        
        console.log('Customers loaded:', customers);
        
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
        
        if (Array.isArray(customers) && customers.length > 0) {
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
        } else {
            html += `<tr><td colspan="5" style="text-align: center;">No customers found</td></tr>`;
        }
        
        html += `</tbody></table>`;
        document.getElementById('customersTable').innerHTML = html;
    } catch (error) {
        console.error('Error loading customers:', error);
        document.getElementById('customersTable').innerHTML = '<p>Error loading customers</p>';
    }
}

// Product functions
async function loadProducts() {
    console.log('Loading products...');
    
    try {
        const response = await fetch(API_BASE + '/products');
        const products = await response.json();
        
        console.log('Products loaded:', products);
        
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
        
        if (Array.isArray(products) && products.length > 0) {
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
        } else {
            html += `<tr><td colspan="5" style="text-align: center;">No products found</td></tr>`;
        }
        
        html += `</tbody></table>`;
        document.getElementById('productsTable').innerHTML = html;
    } catch (error) {
        console.error('Error loading products:', error);
        document.getElementById('productsTable').innerHTML = '<p>Error loading products</p>';
    }
}

// Order functions
async function loadOrders() {
    console.log('Loading orders...');
    
    try {
        const response = await fetch(API_BASE + '/orders');
        const orders = await response.json();
        
        console.log('Orders loaded:', orders);
        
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
        
        if (Array.isArray(orders) && orders.length > 0) {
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
                        <td>${order.customer_name || 'Unknown'}</td>
                        <td>${new Date(order.order_date).toLocaleDateString()}</td>
                        <td>$${order.total_amount || '0.00'}</td>
                        <td>
                            <span style="background: ${statusColors[order.status] || '#666'}; color: white; padding: 4px 8px; border-radius: 3px;">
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
        } else {
            html += `<tr><td colspan="6" style="text-align: center;">No orders found</td></tr>`;
        }
        
        html += `</tbody></table>`;
        document.getElementById('ordersTable').innerHTML = html;
    } catch (error) {
        console.error('Error loading orders:', error);
        document.getElementById('ordersTable').innerHTML = '<p>Error loading orders</p>';
    }
}

// User Management Functions (Super Admin Only)
async function loadUsers() {
    if(userRole !== 'superadmin') {
        console.log('User management: Access denied');
        return;
    }
    
    console.log('Loading users...');
    
    try {
        const response = await fetch(API_BASE + '/users');
        const users = await response.json();
        
        console.log('Users loaded:', users);
        
        let html = `
            <table>
                <thead>
                    <tr>
                        <th>ID</th>
                        <th>Username</th>
                        <th>Email</th>
                        <th>Role</th>
                        <th>Status</th>
                        <th>Created By</th>
                        <th>Actions</th>
                    </tr>
                </thead>
                <tbody>
        `;
        
        if (Array.isArray(users) && users.length > 0) {
            users.forEach(user => {
                const statusClass = user.is_active ? 'status-active' : 'status-suspended';
                const statusText = user.is_active ? 'Active' : 'Suspended';
                const roleClass = user.role === 'superadmin' ? 'role-superadmin' : 'role-cashier';
                
                html += `
                    <tr>
                        <td>${user.id}</td>
                        <td>${user.username}</td>
                        <td>${user.email}</td>
                        <td><span class="role-badge ${roleClass}">${user.role}</span></td>
                        <td><span class="status-badge ${statusClass}">${statusText}</span></td>
                        <td>${user.created_by_name || 'System'}</td>
                        <td>
                            <button class="btn btn-warning" onclick="editUser(${user.id})">Edit</button>
                            ${user.role !== 'superadmin' ? `
                                <button class="btn ${user.is_active ? 'btn-danger' : 'btn-success'}" 
                                        onclick="toggleUserStatus(${user.id}, ${user.is_active})">
                                    ${user.is_active ? 'Suspend' : 'Activate'}
                                </button>
                            ` : ''}
                        </td>
                    </tr>
                `;
            });
        } else {
            html += `<tr><td colspan="7" style="text-align: center;">No users found</td></tr>`;
        }
        
        html += `</tbody></table>`;
        document.getElementById('usersTable').innerHTML = html;
    } catch (error) {
        console.error('Error loading users:', error);
        document.getElementById('usersTable').innerHTML = '<p>Error loading users</p>';
    }
}

// Placeholder functions for buttons (to be implemented)
function showCustomerModal() { alert('Add Customer feature would open here'); }
function showProductModal() { alert('Add Product feature would open here'); }
function showOrderModal() { alert('Create Order feature would open here'); }
function showUserModal() { 
    if(userRole === 'superadmin') {
        alert('Add User feature would open here'); 
    }
}

function editCustomer(id) { alert('Edit Customer ' + id); }
function deleteCustomer(id) { 
    if(confirm('Delete customer ' + id + '?')) {
        alert('Customer ' + id + ' would be deleted'); 
    }
}

function editProduct(id) { alert('Edit Product ' + id); }
function deleteProduct(id) { 
    if(confirm('Delete product ' + id + '?')) {
        alert('Product ' + id + ' would be deleted'); 
    }
}

function viewOrder(id) { alert('View Order ' + id); }
function updateOrderStatus(id) { 
    const newStatus = prompt('Enter new status for order ' + id);
    if(newStatus) {
        alert('Order ' + id + ' status would be updated to: ' + newStatus);
    }
}

function editUser(id) { 
    if(userRole === 'superadmin') {
        alert('Edit User ' + id); 
    }
}

function toggleUserStatus(id, currentStatus) {
    if(userRole === 'superadmin') {
        if(confirm(`${currentStatus ? 'Suspend' : 'Activate'} user ${id}?`)) {
            alert(`User ${id} would be ${currentStatus ? 'suspended' : 'activated'}`);
        }
    }
}

// Modal functions
function closeCustomerModal() { console.log('Close customer modal'); }
function closeProductModal() { console.log('Close product modal'); }
function closeUserModal() { console.log('Close user modal'); }