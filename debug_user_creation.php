<?php
include_once 'includes/auth.php';
requireAuth();

if(!isSuperAdmin()) {
    die("Access denied. Super Admin required.");
}

include_once 'config/database.php';
include_once 'models/User.php';

$database = new Database();
$db = $database->getConnection();
$user = new User($db);

echo "<h2>User Creation Debug</h2>";

if($_POST) {
    echo "<h3>Form Data Received:</h3>";
    echo "<pre>";
    print_r($_POST);
    echo "</pre>";
    
    $user->username = $_POST['username'] ?? '';
    $user->email = $_POST['email'] ?? '';
    $user->password = $_POST['password'] ?? '';
    $user->role = $_POST['role'] ?? 'cashier';
    $user->is_active = isset($_POST['is_active']) ? 1 : 0;
    $user->created_by = getCurrentUserId();
    
    echo "<h3>User Object Before Creation:</h3>";
    echo "<pre>";
    var_dump($user);
    echo "</pre>";
    
    // Check if username exists
    if($user->usernameExists()) {
        echo "<p style='color: red;'>❌ Username already exists</p>";
    }
    
    // Check if email exists
    if($user->emailExists()) {
        echo "<p style='color: red;'>❌ Email already exists</p>";
    }
    
    // Try to create user
    if($user->create()) {
        echo "<p style='color: green;'>✅ User created successfully!</p>";
    } else {
        echo "<p style='color: red;'>❌ Failed to create user</p>";
        
        // Check for PDO errors
        $errorInfo = $db->errorInfo();
        echo "<p>Database Error: " . $errorInfo[2] . "</p>";
    }
}
?>

<form method="POST" style="max-width: 500px; margin: 20px 0; padding: 20px; border: 1px solid #ccc;">
    <h3>Test User Creation</h3>
    
    <div style="margin-bottom: 10px;">
        <label>Username:</label>
        <input type="text" name="username" value="testuser<?php echo rand(100, 999); ?>" required>
    </div>
    
    <div style="margin-bottom: 10px;">
        <label>Email:</label>
        <input type="email" name="email" value="test<?php echo rand(100, 999); ?>@test.com" required>
    </div>
    
    <div style="margin-bottom: 10px;">
        <label>Password:</label>
        <input type="password" name="password" value="password123" required>
    </div>
    
    <div style="margin-bottom: 10px;">
        <label>Role:</label>
        <select name="role">
            <option value="cashier">Cashier</option>
            <option value="superadmin">Super Admin</option>
        </select>
    </div>
    
    <div style="margin-bottom: 10px;">
        <label>
            <input type="checkbox" name="is_active" checked> Active
        </label>
    </div>
    
    <button type="submit">Create Test User</button>
</form>

<?php
// Show existing users
echo "<h3>Existing Users:</h3>";
$stmt = $user->read();
$users = $stmt->fetchAll(PDO::FETCH_ASSOC);

echo "<table border='1' cellpadding='8'>";
echo "<tr><th>ID</th><th>Username</th><th>Email</th><th>Role</th><th>Active</th></tr>";
foreach($users as $u) {
    echo "<tr>";
    echo "<td>{$u['id']}</td>";
    echo "<td>{$u['username']}</td>";
    echo "<td>{$u['email']}</td>";
    echo "<td>{$u['role']}</td>";
    echo "<td>" . ($u['is_active'] ? 'Yes' : 'No') . "</td>";
    echo "</tr>";
}
echo "</table>";
?>