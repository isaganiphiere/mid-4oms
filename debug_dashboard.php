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
    <title>Debug Dashboard</title>
    <style>
        .debug-info {
            background: #f8f9fa;
            padding: 15px;
            margin: 10px 0;
            border-left: 4px solid #007bff;
        }
        .error {
            background: #f8d7da;
            color: #721c24;
            padding: 10px;
            margin: 10px 0;
            border-left: 4px solid #dc3545;
        }
        .success {
            background: #d1ecf1;
            color: #0c5460;
            padding: 10px;
            margin: 10px 0;
            border-left: 4px solid #17a2b8;
        }
    </style>
</head>
<body>
    <div class="debug-info">
        <h3>Debug Information</h3>
        <p><strong>User Role:</strong> <?php echo $user_role; ?></p>
        <p><strong>Username:</strong> <?php echo $username; ?></p>
        <p><strong>API Base URL:</strong> <span id="apiUrl"></span></p>
        <p><strong>JavaScript Loaded:</strong> <span id="jsStatus">Checking...</span></p>
        <p><strong>Tab Click Test:</strong> <span id="tabTest">Not clicked</span></p>
    </div>

    <div class="tabs">
        <button class="tab active" onclick="testTabClick('dashboard')">Dashboard</button>
        <button class="tab" onclick="testTabClick('customers')">Customers</button>
        <button class="tab" onclick="testTabClick('products')">Products</button>
    </div>

    <div id="dashboard" class="content active">
        <h2>Dashboard Content</h2>
        <p>This is the dashboard content.</p>
    </div>

    <div id="customers" class="content">
        <h2>Customers Content</h2>
        <p>This is the customers content.</p>
    </div>

    <div id="products" class="content">
        <h2>Products Content</h2>
        <p>This is the products content.</p>
    </div>

    <script>
        // Test JavaScript functionality
        document.getElementById('jsStatus').textContent = '✅ Loaded';
        
        // Display API URL
        const API_BASE = window.location.origin + '/order-management-system/index.php';
        document.getElementById('apiUrl').textContent = API_BASE;
        
        function testTabClick(tabName) {
            document.getElementById('tabTest').textContent = `Clicked: ${tabName}`;
            console.log('Tab clicked:', tabName);
            
            // Basic tab functionality
            document.querySelectorAll('.content').forEach(tab => {
                tab.classList.remove('active');
            });
            document.querySelectorAll('.tab').forEach(btn => {
                btn.classList.remove('active');
            });
            
            document.getElementById(tabName).classList.add('active');
            event.target.classList.add('active');
        }
        
        // Test console output
        console.log('Dashboard debug script loaded');
        console.log('User role:', '<?php echo $user_role; ?>');
        console.log('API Base:', API_BASE);
    </script>
</body>
</html>