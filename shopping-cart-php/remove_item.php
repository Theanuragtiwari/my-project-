<?php
// Remove single item by id
require_once __DIR__ . '/inc/functions.php';
$id = filter_input(INPUT_GET, 'id', FILTER_SANITIZE_STRING);
if ($id) {
    removeFromCart($id);
}
header('Location: cart.php'); exit;
?>