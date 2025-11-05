<?php
include_once 'includes/auth.php';
requireAuth();

header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Methods: GET, POST, PUT, DELETE");
header("Access-Control-Max-Age: 3600");
header("Access-Control-Allow-Headers: Content-Type, Access-Control-Allow-Headers, Authorization, X-Requested-With");

include_once 'config/database.php';
include_once 'models/User.php';
include_once 'models/Customer.php';
include_once 'models/Product.php';
include_once 'models/Order.php';
include_once 'models/OrderItem.php';

$database = new Database();
$db = $database->getConnection();

$method = $_SERVER['REQUEST_METHOD'];
$path_info = isset($_SERVER['PATH_INFO']) ? $_SERVER['PATH_INFO'] : '';
$request = explode('/', trim($path_info,'/'));
$input = json_decode(file_get_contents('php://input'), true);

// Check permissions based on user role
$current_user_id = getCurrentUserId();
$current_user_role = getCurrentUserRole();

switch($method) {
    case 'GET':
        handleGet($db, $request, $current_user_role, $current_user_id);
        break;
    case 'POST':
        handlePost($db, $request, $input, $current_user_role, $current_user_id);
        break;
    case 'PUT':
        handlePut($db, $request, $input, $current_user_role, $current_user_id);
        break;
    case 'DELETE':
        handleDelete($db, $request, $current_user_role, $current_user_id);
        break;
    default:
        http_response_code(405);
        echo json_encode(array("message" => "Method not allowed."));
}

function checkPermission($required_role, $user_role) {
    if ($required_role === 'superadmin' && $user_role !== 'superadmin') {
        http_response_code(403);
        echo json_encode(array("message" => "Access denied. Super Admin role required."));
        exit();
    }
}

function handleGet($db, $request, $user_role, $user_id) {
    $entity = $request[0] ?? '';
    $id = $request[1] ?? null;

    switch($entity) {
        case 'users':
            checkPermission('superadmin', $user_role);
            $user = new User($db);
            if($id) {
                $user->id = $id;
                $stmt = $user->read();
                $users = $stmt->fetchAll(PDO::FETCH_ASSOC);
                $result = array_filter($users, function($u) use ($id) {
                    return $u['id'] == $id;
                });
                echo json_encode(array_values($result)[0] ?? array("message" => "User not found."));
            } else {
                $stmt = $user->read();
                $users = $stmt->fetchAll(PDO::FETCH_ASSOC);
                echo json_encode($users);
            }
            break;

        case 'customers':
            $customer = new Customer($db);
            if($id) {
                $customer->id = $id;
                $stmt = $customer->read();
                $customers = $stmt->fetchAll(PDO::FETCH_ASSOC);
                $result = array_filter($customers, function($c) use ($id) {
                    return $c['id'] == $id;
                });
                echo json_encode(array_values($result)[0] ?? array("message" => "Customer not found."));
            } else {
                $stmt = $customer->read();
                $customers = $stmt->fetchAll(PDO::FETCH_ASSOC);
                echo json_encode($customers);
            }
            break;

        case 'products':
            $product = new Product($db);
            if($id) {
                $product->id = $id;
                $stmt = $product->read();
                $products = $stmt->fetchAll(PDO::FETCH_ASSOC);
                $result = array_filter($products, function($p) use ($id) {
                    return $p['id'] == $id;
                });
                echo json_encode(array_values($result)[0] ?? array("message" => "Product not found."));
            } else {
                $stmt = $product->read();
                $products = $stmt->fetchAll(PDO::FETCH_ASSOC);
                echo json_encode($products);
            }
            break;

        case 'orders':
            $order = new Order($db);
            if($id) {
                $order->id = $id;
                $order_data = $order->getOrderWithItems();
                if($order_data) {
                    echo json_encode(array(
                        'order' => $order_data,
                        'items' => $order->items
                    ));
                } else {
                    echo json_encode(array("message" => "Order not found."));
                }
            } else {
                $stmt = $order->read();
                $orders = $stmt->fetchAll(PDO::FETCH_ASSOC);
                echo json_encode($orders);
            }
            break;

        case 'cashiers':
            checkPermission('superadmin', $user_role);
            $user = new User($db);
            $stmt = $user->readActiveCashiers();
            $cashiers = $stmt->fetchAll(PDO::FETCH_ASSOC);
            echo json_encode($cashiers);
            break;

        default:
            echo json_encode(array(
                "message" => "Order Management System API - Running on XAMPP",
                "user_role" => $user_role,
                "endpoints" => array_merge(
                    $user_role === 'superadmin' ? array(
                        "GET /users" => "Get all users",
                        "GET /cashiers" => "Get active cashiers",
                        "POST /users" => "Create new user",
                        "PUT /users/{id}" => "Update user",
                        "PUT /users/{id}/status" => "Suspend/activate user",
                        "DELETE /users/{id}" => "Delete user"
                    ) : array(),
                    array(
                        "GET /customers" => "Get all customers",
                        "GET /customers/{id}" => "Get customer by ID",
                        "POST /customers" => "Create new customer",
                        "PUT /customers/{id}" => "Update customer",
                        "DELETE /customers/{id}" => "Delete customer",
                        "GET /products" => "Get all products",
                        "GET /products/{id}" => "Get product by ID",
                        "POST /products" => "Create new product",
                        "PUT /products/{id}" => "Update product",
                        "DELETE /products/{id}" => "Delete product",
                        "GET /orders" => "Get all orders",
                        "GET /orders/{id}" => "Get order by ID with items",
                        "POST /orders" => "Create new order",
                        "PUT /orders/{id}/status" => "Update order status"
                    )
                )
            ));
    }
}
function handlePost($db, $request, $input, $user_role, $user_id) {
    $entity = $request[0] ?? '';

    switch($entity) {
        case 'users':
            checkPermission('superadmin', $user_role);
            $user = new User($db);
            
            // Debug logging
            error_log("User creation attempt: " . print_r($input, true));
            
            $user->username = $input['username'] ?? '';
            $user->email = $input['email'] ?? '';
            $user->password = $input['password'] ?? '';
            $user->role = $input['role'] ?? 'cashier';
            $user->is_active = isset($input['is_active']) ? (bool)$input['is_active'] : true;
            $user->created_by = $user_id;
            
            // Validate required fields
            if(empty($user->username) || empty($user->email) || empty($user->password)) {
                http_response_code(400);
                echo json_encode(array("message" => "Username, email, and password are required."));
                return;
            }
            
            // Check if username already exists
            if($user->usernameExists()){
                http_response_code(400);
                echo json_encode(array("message" => "Username already exists."));
                return;
            }
            
            // Check if email already exists
            if($user->emailExists()){
                http_response_code(400);
                echo json_encode(array("message" => "Email already exists."));
                return;
            }
            
            // Validate password length
            if(strlen($user->password) < 6) {
                http_response_code(400);
                echo json_encode(array("message" => "Password must be at least 6 characters long."));
                return;
            }
            
            if($user->create()) {
                echo json_encode(array(
                    "message" => "User created successfully.",
                    "user_id" => $user->id
                ));
            } else {
                http_response_code(500);
                echo json_encode(array("message" => "Unable to create user. Please try again."));
                
                // Log the error for debugging
                error_log("User creation failed for username: " . $user->username);
            }
            break;

        // ... rest of your existing cases ...
    }
}function handlePut($db, $request, $input, $user_role, $user_id) {
    $entity = $request[0] ?? '';
    $id = $request[1] ?? null;
    $action = $request[2] ?? '';

    switch($entity) {
        case 'users':
            checkPermission('superadmin', $user_role);
            if($id) {
                if($action == 'status') {
                    // ... existing status update code ...
                } elseif($action == 'password') {
                    $user = new User($db);
                    $user->id = $id;
                    $user->password = $input['new_password'] ?? '';
                    
                    if(empty($user->password)) {
                        http_response_code(400);
                        echo json_encode(array("message" => "Password is required."));
                        return;
                    }
                    
                    if(strlen($user->password) < 6) {
                        http_response_code(400);
                        echo json_encode(array("message" => "Password must be at least 6 characters long."));
                        return;
                    }
                    
                    if($user->changePassword()) {
                        echo json_encode(array("message" => "Password updated successfully."));
                    } else {
                        http_response_code(500);
                        echo json_encode(array("message" => "Unable to update password."));
                    }
                } else {
                    // 
                }
            }
            break;

        // 
    }
}

// 
// 
?>