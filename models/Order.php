<?php
class Order {
    private $conn;
    private $table_name = "orders";

    public $id;
    public $customer_id;
    public $order_date;
    public $total_amount;
    public $status;
    public $customer_name;
    public $items = [];

    public function __construct($db) {
        $this->conn = $db;
    }

    public function create() {
        $query = "INSERT INTO " . $this->table_name . " 
                  SET customer_id=:customer_id, total_amount=:total_amount, status=:status";
        
        $stmt = $this->conn->prepare($query);
        
        $stmt->bindParam(":customer_id", $this->customer_id);
        $stmt->bindParam(":total_amount", $this->total_amount);
        $stmt->bindParam(":status", $this->status);
        
        if($stmt->execute()) {
            $this->id = $this->conn->lastInsertId();
            return true;
        }
        return false;
    }

    public function read() {
        $query = "SELECT o.*, c.name as customer_name 
                  FROM " . $this->table_name . " o 
                  LEFT JOIN customers c ON o.customer_id = c.id 
                  ORDER BY o.order_date DESC";
        
        $stmt = $this->conn->prepare($query);
        $stmt->execute();
        return $stmt;
    }

    public function updateStatus() {
        $query = "UPDATE " . $this->table_name . " SET status=:status WHERE id=:id";
        
        $stmt = $this->conn->prepare($query);
        $stmt->bindParam(":status", $this->status);
        $stmt->bindParam(":id", $this->id);
        
        if($stmt->execute()) {
            return true;
        }
        return false;
    }

    public function getOrderWithItems() {
        $query = "SELECT o.*, c.name as customer_name, c.email, c.phone, c.address 
                  FROM " . $this->table_name . " o 
                  LEFT JOIN customers c ON o.customer_id = c.id 
                  WHERE o.id = ?";
        
        $stmt = $this->conn->prepare($query);
        $stmt->bindParam(1, $this->id);
        $stmt->execute();
        
        $order = $stmt->fetch(PDO::FETCH_ASSOC);
        
        if($order) {
            $this->customer_name = $order['customer_name'];
            $this->total_amount = $order['total_amount'];
            $this->status = $order['status'];
            $this->order_date = $order['order_date'];
            
            $items_query = "SELECT oi.*, p.name as product_name 
                           FROM order_items oi 
                           LEFT JOIN products p ON oi.product_id = p.id 
                           WHERE oi.order_id = ?";
            
            $items_stmt = $this->conn->prepare($items_query);
            $items_stmt->bindParam(1, $this->id);
            $items_stmt->execute();
            
            $this->items = $items_stmt->fetchAll(PDO::FETCH_ASSOC);
            
            return $order;
        }
        return false;
    }
}
?>