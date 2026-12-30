# GiftGuru

A mobile-first gift shop built with HTML, CSS, JavaScript and Supabase.

**Live demo:** https://giftguru-eta.vercel.app
This is a portfolio project. Please do not place real orders.

## Features
- Search with spelling tolerance, Roman Urdu words and budget search
- Filters, sorting, gift finder, wishlist and cart
- Sign up and login (Supabase Auth)
- Cart and wishlist saved to the account
- Cash on delivery orders, then a WhatsApp message
- "My orders" with order status
- Admin page: manage orders, products and photos

## Tech
HTML, CSS, vanilla JavaScript, Supabase (Postgres, Auth, Storage), Vercel.

## Security
- Row Level Security is on for all shop tables: users see only their own data.
- Prices and totals are calculated in the database (`place_order` function), not in the browser.
- Admin rights are checked by database policies.
- Only the publishable key is in the website code.

## Screenshots
| Home | Cart |
|---|---|
| ![Home](screenshot-home.jpg) | ![Cart](screenshot-cart.jpg) |

| My orders | Admin |
|---|---|
| ![My orders](screenshot-orders.jpg) | ![Admin](screenshot-admin.jpg) |

## Project files
| File | Purpose |
|---|---|
| `index.html`, `home.css`, `home.js` | Shop interface |
| `db.js` | Loads products |
| `auth.js` | Sign up and login |
| `orders.js`, `orders.sql` | Orders |
| `sync.js` | Cart and wishlist sync |
| `admin.html`, `admin.css`, `admin.js` | Admin page |

## Run locally
Run `python -m http.server` in the project folder, then open http://localhost:8000.
To use your own Supabase project, change the URL and key in `db.js`. The tables and policies must be created in that project.

## Known limits
- No online payment
- Delivery charges under Rs. 3,000 are confirmed on WhatsApp
- Sample product photos and data
