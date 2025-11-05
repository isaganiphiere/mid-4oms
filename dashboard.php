<?php
include_once 'includes/auth.php';
requireAuth();

$user_role = getCurrentUserRole();
$username = $_SESSION['username'];
?>

<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Dashboard - Order Management System</title>
    <link rel="stylesheet" href="assets/css/style.css">
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>Order Management System <small>(XAMPP)</small></h1>
            <div class="user-info">
                Welcome, <?php echo $username; ?> (<?php echo $user_role; ?>)
                <a href="logout.php" class="btn btn-danger">Logout</a>
            </div>
        </div>
        
        <div class="tabs">
            <button class="tab active" onclick="showTab('dashboard')">Dashboard</button>
            <button class="tab" onclick="showTab('customers')">Customers</button>
            <button class="tab" onclick="showTab('products')">Products</button>
            <button class="tab" onclick="showTab('orders')">Orders</button>
            <?php if($user_role === 'superadmin'): ?>
            <button class="tab" onclick="showTab('users')">User Management</button>
            <?php endif; ?>
        </div>

        <div id="dashboard" class="content active">
            <h2>Dashboard</h2>
            <div class="stats-grid">
                <div class="stat-card" style="background: #3498db;">
                    <h3 id="totalCustomers">0</h3>
                    <p>Total Customers</p>
                </div>
                <div class="stat-card" style="background: #27ae60;">
                    <h3 id="totalProducts">0</h3>
                    <p>Total Products</p>
                </div>
                <div class="stat-card" style="background: #f39c12;">
                    <h3 id="totalOrders">0</h3>
                    <p>Total Orders</p>
                </div>
                <div class="stat-card" style="background: #e74c3c;">
                    <h3 id="pendingOrders">0</h3>
                    <p>Pending Orders</p>
                </div>
                <?php if($user_role === 'superadmin'): ?>
                <div class="stat-card" style="background: #9b59b6;">
                    <h3 id="totalUsers">0</h3>
                    <p>Total Users</p>
                </div>
                <div class="stat-card" style="background: #1abc9c;">
                    <h3 id="activeCashiers">0</h3>
                    <p>Active Cashiers</p>
                </div>
                <?php endif; ?>
            </div>
        </div>

        <div id="customers" class="content">
            <h2>Customers
                <button class="btn btn-primary" onclick="showCustomerModal()" style="float: right;">Add Customer</button>
            </h2>
            <div id="customersTable"></div>
        </div>

        <div id="products" class="content">
            <h2>Products
                <button class="btn btn-primary" onclick="showProductModal()" style="float: right;">Add Product</button>
            </h2>
            <div id="productsTable"></div>
        </div>

        <div id="orders" class="content">
            <h2>Orders
                <button class="btn btn-primary" onclick="showOrderModal()" style="float: right;">Create Order</button>
            </h2>
            <div id="ordersTable"></div>
        </div>

        <?php if($user_role === 'superadmin'): ?>
        <div id="users" class="content">
            <h2>User Management
                <button class="btn btn-primary" onclick="showUserModal()" style="float: right;">Add User</button>
            </h2>
            <div id="usersTable"></div>
        </div>
        <?php endif; ?>
    </div>

    <!-- Customer Modal -->
    <div id="customerModal" class="modal">
        <div class="modal-content">
            <h3 id="customerModalTitle">Add Customer</h3>
            <form id="customerForm">
                <input type="hidden" id="customerId">
                <div class="form-group">
                    <label>Name:</label>
                    <input type="text" id="customerName" required>
                </div>
                <div class="form-group">
                    <label>Email:</label>
                    <input type="email" id="customerEmail" required>
                </div>
                <div class="form-group">
                    <label>Phone:</label>
                    <input type="text" id="customerPhone">
                </div>
                <div class="form-group">
                    <label>Address:</label>
                    <textarea id="customerAddress"></textarea>
                </div>
                <button type="submit" class="btn btn-success">Save</button>
                <button type="button" class="btn btn-danger" onclick="closeCustomerModal()">Cancel</button>
            </form>
        </div>
    </div>

    <!-- Product Modal -->
    <div id="productModal" class="modal">
        <div class="modal-content">
            <h3 id="productModalTitle">Add Product</h3>
            <form id="productForm">
                <input type="hidden" id="productId">
                <div class="form-group">
                    <label>Name:</label>
                    <input type="text" id="productName" required>
                </div>
                <div class="form-group">
                    <label>Description:</label>
                    <textarea id="productDescription"></textarea>
                </div>
                <div class="form-group">
                    <label>Price:</label>
                    <input type="number" id="productPrice" step="0.01" required>
                </div>
                <div class="form-group">
                    <label>Stock Quantity:</label>
                    <input type="number" id="productStock" required>
                </div>
                <button type="submit" class="btn btn-success">Save</button>
                <button type="button" class="btn btn-danger" onclick="closeProductModal()">Cancel</button>
            </form>
        </div>
    </div>

    <!-- User Modal (Super Admin Only) -->
    <?php if($user_role === 'superadmin'): ?>
    <div id="userModal" class="modal">
        <div class="modal-content">
            <h3 id="userModalTitle">Add User</h3>
            <form id="userForm">
                <input type="hidden" id="userId">
                <div class="form-group">
                    <label>Username:</label>
                    <input type="text" id="userUsername" required>
                </div>
                <div class="form-group">
                    <label>Email:</label>
                    <input type="email" id="userEmail" required>
                </div>
                <div class="form-group">
                    <label>Password:</label>
                    <input type="password" id="userPassword" <?php echo !isset($user) ? 'required' : ''; ?>>
                    <small><?php echo isset($user) ? 'Leave blank to keep current password' : ''; ?></small>
                </div>
                <div class="form-group">
                    <label>Role:</label>
                    <select id="userRole" required>
                        <option value="cashier">Cashier</option>
                        <option value="superadmin">Super Admin</option>
                    </select>
                </div>
                <div class="form-group">
                    <label>
                        <input type="checkbox" id="userIsActive" checked> Active
                    </label>
                </div>
                <button type="submit" class="btn btn-success">Save</button>
                <button type="button" class="btn btn-danger" onclick="closeUserModal()">Cancel</button>
            </form>
        </div>
    </div>
    <?php endif; ?>

    <script src="assets/js/app.js"></script>
    <script>
        const userRole = '<?php echo $user_role; ?>';
        // XAMPP-specific API base URL
        const API_BASE = window.location.origin + '/order-management-system/index.php';
    </script>
</body>
</html>