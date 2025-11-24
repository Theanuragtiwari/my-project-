<?php
// Compatibility wrapper for update_cart.php -> delegates to update.php
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    require_once __DIR__ . '/update.php';
    exit;
}
header('Location: cart.php'); exit;
?>