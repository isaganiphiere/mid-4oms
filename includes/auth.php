<?php
session_start();

function isLoggedIn() {
    return isset($_SESSION['user_id']);
}

function isSuperAdmin() {
    return isset($_SESSION['user_role']) && $_SESSION['user_role'] === 'superadmin';
}

function isCashier() {
    return isset($_SESSION['user_role']) && $_SESSION['user_role'] === 'cashier';
}

function requireAuth() {
    if (!isLoggedIn()) {
        header("Location: ../login.php");
        exit();
    }
}

function requireSuperAdmin() {
    requireAuth();
    if (!isSuperAdmin()) {
        header("Location: ../dashboard.php");
        exit();
    }
}

function getCurrentUserId() {
    return $_SESSION['user_id'] ?? null;
}

function getCurrentUserRole() {
    return $_SESSION['user_role'] ?? null;
}
?>