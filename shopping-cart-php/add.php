<?php
require_once __DIR__ . '/inc/functions.php';
// add.php - add product to session cart
if($_SERVER['REQUEST_METHOD'] !== 'POST'){
  header('Location: index.php'); exit;
}

$id = isset($_POST['id']) ? trim($_POST['id']) : '';
$name = isset($_POST['name']) ? trim($_POST['name']) : '';
$price = isset($_POST['price']) ? floatval($_POST['price']) : 0.0;
$qty = isset($_POST['qty']) ? intval($_POST['qty']) : 1;
if($qty < 1) $qty = 1;

// basic validation
if($id === '' || $name === ''){
  set_flash('error', 'Invalid product data');
  header('Location: index.php'); exit;
}

addToCart(['id'=>$id,'name'=>$name,'price'=>$price,'qty'=>$qty]);

set_flash('message', "$name added to cart");
header('Location: index.php');
exit;
?>