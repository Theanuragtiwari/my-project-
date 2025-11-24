<?php
require_once __DIR__ . '/inc/functions.php';
// Product catalog with metadata (colors, sizes)
$products = [
  ['id'=>'P1001','name'=>'Classic T-Shirt','price'=>19.99,'description'=>'Comfortable cotton t-shirt.','colors'=>['White','Black','Navy'],'sizes'=>['S','M','L','XL']],
  ['id'=>'P1002','name'=>'Stylish Jeans','price'=>49.95,'description'=>'Slim-fit denim jeans.','colors'=>['Blue','Black'],'sizes'=>['28','30','32','34','36']],
  ['id'=>'P1003','name'=>'Sneakers','price'=>79.00,'description'=>'Everyday casual sneakers.','colors'=>['White','Grey','Black'],'sizes'=>['6','7','8','9','10']],
  ['id'=>'P1004','name'=>'Baseball Cap','price'=>12.50,'description'=>'Adjustable cap, one size.','colors'=>['Red','Navy','Olive'],'sizes'=>['One Size']]
];

$msg = get_flash('message');
$err = get_flash('error');
?>
<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <title>Simple PHP Shop</title>
  <link rel="stylesheet" href="css/styles.css">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700&display=swap" rel="stylesheet">
</head>
<body>
  <header class="site-header">
    <div class="container header-inner">
      <div class="brand">
        <h1>Simple Shop</h1>
        <p class="tag">Small shoping cart </p>
      </div>
      <nav class="nav">
        <a class="nav-link" href="index.php">Products</a>
        <a class="nav-link" href="cart.php">Cart <span class="cart-badge"><?php echo cartCount(); ?></span></a>
      </nav>
    </div>
  </header>

  <?php if($msg): ?>
    <div class="toast toast-success"><?php echo e($msg); ?></div>
  <?php endif; ?>
  <?php if($err): ?>
    <div class="toast toast-error"><?php echo e($err); ?></div>
  <?php endif; ?>

  <main class="wrap">
    <section class="hero">
      <div class="hero-inner container">
        <h2>Everyday essentials — comfortable, affordable.</h2>
        <p class="lead">Browse our small selection of curated apparel and accessories. Add to cart and checkout in seconds.</p>
        <a class="btn btn-primary" href="#catalog">Shop Now</a>
      </div>
    </section>

    <section id="catalog" class="catalog container">
      <h2 class="section-title">Products</h2>
      <div class="grid">
        <?php foreach($products as $p): ?>
        <article class="card" data-id="<?php echo e($p['id']); ?>">
          <div class="media">
            <img src="https://source.unsplash.com/640x480/?<?php echo urlencode($p['name']); ?>" alt="<?php echo e($p['name']); ?>">
          </div>
          <div class="card-body">
            <div class="card-head">
              <h3 class="card-title"><?php echo e($p['name']); ?></h3>
              <span class="badge">New</span>
            </div>
            <p class="desc"><?php echo e($p['description']); ?></p>
            <div class="meta">
              <div class="meta-line"><strong>Colors:</strong> <?php echo e(implode(', ', $p['colors'])); ?></div>
              <div class="meta-line"><strong>Sizes:</strong> <?php echo e(implode(', ', $p['sizes'])); ?></div>
            </div>
            <div class="card-footer">
              <div>
                <div class="price">$<?php echo number_format($p['price'],2); ?></div>
                <div class="price-old">$<?php echo number_format($p['price']*1.25,2); ?></div>
              </div>
              <div class="card-actions">
                <form method="post" action="add.php" class="add-form" style="display:inline-block;">
                  <input type="hidden" name="id" value="<?php echo e($p['id']); ?>">
                  <input type="hidden" name="name" value="<?php echo e($p['name']); ?>">
                  <input type="hidden" name="price" value="<?php echo e($p['price']); ?>">
                  <label class="qty-label" style="display:none">Qty <input type="number" name="qty" value="1" min="1" class="qty"></label>
                  <button type="submit" class="btn btn-outline">Add</button>
                </form>
                <button class="btn quick-view" data-id="<?php echo e($p['id']); ?>">Quick View</button>
              </div>
            </div>
          </div>
        </article>
        <?php endforeach; ?>
      </div>
    </section>
  </main>

  <footer class="site-footer">
    <div class="container">Built with php session • shop</div>
  </footer>

  <!-- Modal quick-view -->
  <div id="modal-overlay" class="modal-overlay" aria-hidden="true">
    <div class="modal" role="dialog" aria-modal="true" aria-labelledby="modal-title">
      <button class="modal-close" aria-label="Close">×</button>
      <div class="modal-grid">
        <div class="modal-media"><img id="modal-image" src="" alt=""></div>
        <div class="modal-body">
          <h3 id="modal-title"></h3>
          <p id="modal-desc"></p>
          <p class="modal-price" id="modal-price"></p>
          <form id="modal-add-form" method="post" action="add.php">
            <input type="hidden" name="id" id="modal-id">
            <input type="hidden" name="name" id="modal-name">
            <input type="hidden" name="price" id="modal-price-input">
            <div class="field"><label>Color <select name="color" id="modal-color"></select></label></div>
            <div class="field"><label>Size <select name="size" id="modal-size"></select></label></div>
            <div class="field"><label>Qty <input type="number" name="qty" id="modal-qty" value="1" min="1"></label></div>
            <div class="field"><label>Image URL <input type="url" name="imgurl" id="modal-imgurl" placeholder="https://..."></label></div>
            <div class="modal-actions">
              <button type="submit" class="btn btn-primary">Add to cart</button>
              <button type="button" class="btn btn-outline modal-close">Close</button>
            </div>
          </form>
        </div>
      </div>
    </div>
  </div>

  <script>
    // Embedded products data for quick-view
    const PRODUCTS = <?php echo json_encode($products, JSON_HEX_TAG|JSON_HEX_AMP|JSON_HEX_APOS|JSON_HEX_QUOT); ?>;

    // Toast auto-dismiss
    (function(){
      const el = document.querySelectorAll('.toast');
      if(!el) return;
      el.forEach(function(t){
        setTimeout(()=>{
          t.style.transition = 'opacity 300ms ease, transform 300ms ease';
          t.style.opacity = '0';
          t.style.transform = 'translateY(-8px)';
          setTimeout(()=> t.remove(), 350);
        }, 3000);
      });
    })();

    // Quick view modal logic
    (function(){
      const overlay = document.getElementById('modal-overlay');
      const modal = overlay.querySelector('.modal');
      const img = document.getElementById('modal-image');
      const title = document.getElementById('modal-title');
      const desc = document.getElementById('modal-desc');
      const priceEl = document.getElementById('modal-price');
      const priceInput = document.getElementById('modal-price-input');
      const idInput = document.getElementById('modal-id');
      const nameInput = document.getElementById('modal-name');
      const colorSelect = document.getElementById('modal-color');
      const sizeSelect = document.getElementById('modal-size');
      const qtyInput = document.getElementById('modal-qty');

      function findProduct(id){
        return PRODUCTS.find(p => p.id === id);
      }

      function openModal(product){
        if(!product) return;
        img.src = `https://source.unsplash.com/800x600/?${encodeURIComponent(product.name)}`;
        img.alt = product.name;
        title.textContent = product.name;
        desc.textContent = product.description;
        priceEl.textContent = `$${product.price.toFixed(2)}`;
        priceInput.value = product.price;
        idInput.value = product.id;
        nameInput.value = product.name;
        // populate selects
        colorSelect.innerHTML = '';
        product.colors.forEach(c => { const opt = document.createElement('option'); opt.value = c; opt.textContent = c; colorSelect.appendChild(opt); });
        sizeSelect.innerHTML = '';
        product.sizes.forEach(s => { const opt = document.createElement('option'); opt.value = s; opt.textContent = s; sizeSelect.appendChild(opt); });
        qtyInput.value = 1;
        document.getElementById('modal-imgurl').value = '';
        overlay.setAttribute('aria-hidden','false');
        overlay.style.display = 'block';
        setTimeout(()=> modal.classList.add('open'), 10);
      }
      // Live preview for image URL
      document.addEventListener('input', function(e){
        if(e.target && e.target.id === 'modal-imgurl'){
          const url = e.target.value.trim();
          if(url && /^https?:\/\//.test(url)){
            img.src = url;
          } else {
            // fallback to product image
            const id = document.getElementById('modal-id').value;
            const product = findProduct(id);
            if(product) img.src = `https://source.unsplash.com/800x600/?${encodeURIComponent(product.name)}`;
          }
        }
      });

      function closeModal(){
        modal.classList.remove('open');
        setTimeout(()=>{ overlay.style.display='none'; overlay.setAttribute('aria-hidden','true'); }, 220);
      }

      document.addEventListener('click', function(e){
        const q = e.target.closest('.quick-view');
        if(q){
          const id = q.getAttribute('data-id');
          const product = findProduct(id);
          openModal(product);
        }
        if(e.target.closest('.modal-close')){
          closeModal();
        }
      });

      // close on overlay click (but not when clicking inside modal)
      overlay.addEventListener('click', function(e){ if(e.target === overlay) closeModal(); });

      // keyboard close
      document.addEventListener('keydown', function(e){ if(e.key === 'Escape') closeModal(); });
    })();
  </script>
</body>
</html>
