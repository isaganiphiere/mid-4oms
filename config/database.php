<?php
class Database {
    // XAMPP default MySQL configuration
    private $host = "localhost";
    private $db_name = "order_management_system";
    private $username = "root";
    private $password = "";  // XAMPP default is empty password
    public $conn;

    public function getConnection() {
        $this->conn = null;
        try {
            $this->conn = new PDO("mysql:host=" . $this->host . ";dbname=" . $this->db_name, $this->username, $this->password);
            $this->conn->exec("set names utf8");
            $this->conn->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
        } catch(PDOException $exception) {
            echo "Connection error: " . $exception->getMessage();
            echo "<br>Please check your database configuration in config/database.php";
        }
        return $this->conn;
    }
}
?>