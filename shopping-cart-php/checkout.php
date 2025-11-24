<?php
require_once __DIR__ . '/inc/functions.php';
$cart = isset($_SESSION['cart']) ? $_SESSION['cart'] : [];
$subtotal = 0.0;
foreach($cart as $item) $subtotal += $item['price'] * $item['qty'];
if($_SERVER['REQUEST_METHOD'] === 'POST'){
  // In a real app you'd process payment; here we just simulate success
  $_SESSION['last_order'] = [
    'items' => $cart,
    'total' => $subtotal,
    'time' => date('c')
  ];
  clearCart();
  header('Location: thankyou.php');
  exit;
}
?>
<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <title>Checkout</title>
  <link rel="stylesheet" href="css/styles.css">
</head>
<body>
  <header class="site-header">
    <h1>Checkout</h1>
    <nav><a href="index.php">Products</a> | <a href="cart.php">Cart (<?php echo array_sum(array_column($cart,'qty')?:[0]); ?>)</a></nav>
  </header>

  <main class="wrap">
    <section class="card">
      <h2>Order Summary</h2>
      <?php if(empty($cart)): ?>
        <p class="muted">Your cart is empty. <a href="index.php">Continue shopping</a></p>
      <?php else: ?>
        <ul class="order-list">
          <?php foreach($cart as $it): ?>
            <li><?php echo h($it['name']); ?> x <?php echo intval($it['qty']); ?> — $<?php echo number_format($it['price']*$it['qty'],2); ?></li>
          <?php endforeach; ?>
        </ul>
        <p class="muted">Subtotal: <strong>$<?php echo number_format($subtotal,2); ?></strong></p>
        <form method="post">
          <button type="submit" class="btn btn-primary">Place Order</button>
          <a href="cart.php" class="btn btn-ghost">Modify Cart</a>
        </form>
      <?php endif; ?>
    </section>

    <aside class="card summary">
      <h3>Summary</h3>
      <p>Subtotal: <strong>$<?php echo number_format($subtotal,2); ?></strong></p>
    </aside>
  </main>

  <footer class="site-footer">Demo checkout (no payments)</footer>
</body>
</html>
