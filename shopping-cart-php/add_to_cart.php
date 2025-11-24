<?php
// Compatibility wrapper: add_to_cart.php -> uses existing add.php logic
// If the project prefers the name add_to_cart.php, this file will accept POST and include add.php
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    require_once __DIR__ . '/add.php';
    // add.php handles redirecting
    exit;
}
header('Location: index.php');
exit;
?>