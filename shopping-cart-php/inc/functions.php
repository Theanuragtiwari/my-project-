<?php
// inc/functions.php
// Shared helpers for the shopping cart demo

// Start session and provide basic session security
if (session_status() === PHP_SESSION_NONE) {
    session_start();
}
if (!isset($_SESSION['initiated'])) {
    // regenerate id to protect from session fixation on first load
    session_regenerate_id(true);
    $_SESSION['initiated'] = true;
}
// Initialize cart array
if (!isset($_SESSION['cart'])) {
    $_SESSION['cart'] = [];
}

// Safe output alias
function e($str) {
    return htmlspecialchars((string)$str, ENT_QUOTES, 'UTF-8');
}
// Backwards-compatible short alias used in existing files
function h($s){ return e($s); }

// Cart operations
function addToCart(array $product) {
    $id = (string)$product['id'];
    $qty = isset($product['qty']) ? max(1, (int)$product['qty']) : 1;
    if (isset($_SESSION['cart'][$id])) {
        $_SESSION['cart'][$id]['qty'] += $qty;
    } else {
        $_SESSION['cart'][$id] = [
            'id' => $product['id'],
            'name' => $product['name'],
            'price' => floatval($product['price']),
            'qty' => $qty
        ];
    }
}

function updateCartQty($id, $qty) {
    $id = (string)$id;
    $qty = max(0, (int)$qty);
    if ($qty === 0) {
        if (isset($_SESSION['cart'][$id])) unset($_SESSION['cart'][$id]);
    } else {
        if (isset($_SESSION['cart'][$id])) {
            $_SESSION['cart'][$id]['qty'] = $qty;
        }
    }
}

function removeFromCart($id) {
    $id = (string)$id;
    if (isset($_SESSION['cart'][$id])) unset($_SESSION['cart'][$id]);
}

function clearCart() {
    $_SESSION['cart'] = [];
}

function cartTotals($taxRate = 0.0, $shipping = 0.0) {
    $subtotal = 0.0;
    foreach ($_SESSION['cart'] as $item) {
        $subtotal += $item['price'] * $item['qty'];
    }
    $tax = $subtotal * (float)$taxRate;
    $total = $subtotal + $tax + (float)$shipping;
    return ['subtotal' => $subtotal, 'tax' => $tax, 'shipping' => (float)$shipping, 'total' => $total];
}

// Cart count helper
function cartCount() {
    if (empty($_SESSION['cart'])) return 0;
    return array_sum(array_column($_SESSION['cart'], 'qty'));
}

// Simple helper to set flash messages
function set_flash($key, $message) {
    $_SESSION['flash'][$key] = $message;
}
function get_flash($key) {
    if (isset($_SESSION['flash'][$key])) {
        $m = $_SESSION['flash'][$key];
        unset($_SESSION['flash'][$key]);
        return $m;
    }
    return null;
}

// Example: in production, enable stricter cookie params
// ini_set('session.cookie_httponly', 1);
// ini_set('session.use_strict_mode', 1);
// if using HTTPS: ini_set('session.cookie_secure', 1);

?>