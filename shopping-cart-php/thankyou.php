<?php
require_once __DIR__ . '/inc/functions.php';
$order = isset($_SESSION['last_order']) ? $_SESSION['last_order'] : null;
?>
<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <title>Thank You</title>
  <link rel="stylesheet" href="css/styles.css">
</head>
<body>
  <header class="site-header">
    <h1>Thank You</h1>
    <nav><a href="index.php">Products</a> | <a href="cart.php">Cart</a></nav>
  </header>

  <main class="wrap">
    <section class="card">
      <?php if(!$order): ?>
        <p>No recent order found. <a href="index.php">Back to shop</a></p>
      <?php else: ?>
        <h2>Order placed</h2>
        <p>Order time: <?php echo h($order['time']); ?></p>
        <ul>
        <?php foreach($order['items'] as $it): ?>
          <li><?php echo h($it['name']); ?> x <?php echo intval($it['qty']); ?> — $<?php echo number_format($it['price']*$it['qty'],2); ?></li>
        <?php endforeach; ?>
        </ul>
        <p>Total: <strong>$<?php echo number_format($order['total'],2); ?></strong></p>
      <?php endif; ?>
    </section>
  </main>

  <footer class="site-footer">Demo cart using PHP sessions</footer>
</body>
</html>
