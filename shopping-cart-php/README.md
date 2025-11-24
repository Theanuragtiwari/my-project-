# Simple PHP Session Shopping Cart

This is a minimal shopping cart demo using PHP sessions. It's intended for learning and classroom purposes.

Files:
- `index.php` - product catalog and add-to-cart forms
- `add.php` - POST handler to add items to `$_SESSION['cart']` (also reachable via `add_to_cart.php` wrapper)
- `cart.php` - view cart, update quantities, remove items
- `update.php` - POST handler to update quantities (removes items with qty 0) (also reachable via `update_cart.php` wrapper)
- `remove_item.php` - remove a single item by id (wrapper using shared functions)
- `clear.php` - empties the cart (also reachable via `clear_cart.php` wrapper)
- `checkout.php` - simple checkout page (simulated order placement)
- `thankyou.php` - order confirmation page
- `inc/functions.php` - shared helpers: secure session start, cart ops, totals, helpers
- `css/styles.css` - minimal styles

Run locally using PHP built-in server:

```powershell
cd "IWP/shopping-cart-php"
php -S localhost:8000
```

Open http://localhost:8000/index.php in your browser.

This is purposely simple — no database or payment integration. Feel free to ask for features like product persistence, search, or Stripe integration.

Notes:
- The app now includes `inc/functions.php` to centralize session handling and cart operations. Existing pages were updated to use these helpers.
- Compatibility wrapper files are provided so you can use either the short names (`add.php`, `update.php`, `clear.php`) or the more explicit names (`add_to_cart.php`, `update_cart.php`, `clear_cart.php`).
