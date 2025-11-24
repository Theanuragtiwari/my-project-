<?php
require_once __DIR__ . '/inc/functions.php';
// Update quantities or remove items when qty==0
if($_SERVER['REQUEST_METHOD'] !== 'POST'){
  header('Location: cart.php');
  exit;
}
$qtys = isset($_POST['qty']) && is_array($_POST['qty']) ? $_POST['qty'] : [];
foreach($qtys as $id => $q){
  $id = trim($id);
  $q = intval($q);
  updateCartQty($id, $q);
}
header('Location: cart.php');
exit;
?>
