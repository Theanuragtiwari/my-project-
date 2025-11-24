<?php
// Compatibility wrapper clear_cart.php -> clear.php logic
require_once __DIR__ . '/inc/functions.php';
clearCart();
header('Location: cart.php'); exit;
?>