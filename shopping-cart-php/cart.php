<?php
require_once __DIR__ . '/inc/functions.php';
$cart = isset($_SESSION['cart']) ? $_SESSION['cart'] : [];
$subtotal = 0.0;
foreach($cart as $item) $subtotal += $item['price'] * $item['qty'];
?>
<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <title>Your Cart</title>
  <link rel="stylesheet" href="css/styles.css">
</head>
<body>
  <header class="site-header">
    <h1>Your Cart</h1>
    <nav><a href="index.php">Products</a> | <a href="cart.php">Cart (<?php echo array_sum(array_column($cart,'qty')?:[0]); ?>)</a></nav>
  </header>

  <main class="wrap">
    <section class="card">
      <h2>Cart Items</h2>
      <?php if(empty($cart)): ?>
        <p class="muted">Your cart is empty. <a href="index.php">Continue shopping</a></p>
      <?php else: ?>
        <form method="post" action="update.php">
        <table class="cart-table">
          <thead><tr><th>Item</th><th>Price</th><th>Qty</th><th>Total</th></tr></thead>
          <tbody>
            <?php foreach($cart as $id=>$it): ?>
            <tr>
              <td><?php echo h($it['name']); ?></td>
              <td>$<?php echo number_format($it['price'],2); ?></td>
              <td><input type="number" name="qty[<?php echo h($id); ?>]" value="<?php echo intval($it['qty']); ?>" min="0" class="qty"></td>
              <td>$<?php echo number_format($it['price']*$it['qty'],2); ?></td>
            </tr>
            <?php endforeach; ?>
          </tbody>
        </table>
        <div class="cart-actions">
          <button type="submit" class="btn">Update Cart</button>
          <a href="clear.php" class="btn btn-ghost">Clear Cart</a>
          <a href="checkout.php" class="btn btn-primary">Checkout</a>
        </div>
        </form>
      <?php endif; ?>
    </section>

    <aside class="card summary">
      <h3>Summary</h3>
      <p>Subtotal: <strong>$<?php echo number_format($subtotal,2); ?></strong></p>
      <p class="muted">Taxes and shipping calculated at checkout</p>
    </aside>
  </main>

  <footer class="site-footer">Simple PHP session cart demo</footer>
</body>
</html>
