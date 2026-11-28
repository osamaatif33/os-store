# OS Store (MERN e-commerce store)

A full-stack online shop for a fictional everyday-carry, desk and home brand. Shoppers search and filter products, read and write reviews, apply a coupon and place an order. An admin manages orders and stock.

**Stack:** React 18 (Vite, React Router) &middot; Node.js + Express 5 &middot; MongoDB + Mongoose &middot; JWT auth (bcrypt)

![Shop on desktop](screenshots/02-shop-desktop.png)
![Product on phone](screenshots/05-product-phone.png)

## Features
- 21 seeded products in 5 categories with brand, colours, stock, old price badges and ratings
- Search (Mongo text index), category, price range, in-stock filter, sorting and pagination, all kept in the URL
- Product page with colour choice, stock warnings, and reviews (one per user, rating is recalculated)
- Cart saved in the browser. The server prices the cart: coupons (`WELCOME10`, `EGYPT15`), free shipping from 1,500 EGP, stock checks
- **Safe checkout:** stock is decremented atomically per line and rolled back if any line sells out. Cancelling an order restores stock
- Order history with status steps (placed, packed, shipped, delivered)
- Admin dashboard: stats, low-stock list, advance or cancel orders, edit price and stock
- Responsive: checked at 390 px (phone) and 1366 px (desktop)

## Run it
Requires Node 20+.
```bash
cd server && cp .env.example .env && npm install
cd ../client && npm install && npm run build
cd ../server && npm start      # http://localhost:5000
```
- With `MONGO_URI` set, data persists and is seeded on the first start only. With it empty, a temporary in-memory MongoDB is used and resets on restart.
- Dev mode: `npm start` in `server`, `npm run dev` in `client` (http://localhost:5173, proxies `/api`).
- `npm run seed` in `server` wipes and re-seeds the database.

Demo accounts (password `demo1234`): `admin@osstore.test` (admin), `mona@example.test` (customer).

## API
| Method | Path | Notes |
| --- | --- | --- |
| POST | `/api/auth/register`, `/api/auth/login` | |
| GET | `/api/products` | `q, category, min, max, inStock, sort, page, limit` |
| GET | `/api/products/:id` | product and reviews |
| POST | `/api/products/:id/reviews` | signed in |
| POST/PUT/DELETE | `/api/products[/:id]` | admin |
| POST | `/api/cart/price` | server-side totals and coupon check |
| POST | `/api/orders` | signed in, decrements stock |
| GET | `/api/orders/mine` | |
| GET/PATCH | `/api/orders[/:id]` | admin |
| GET | `/api/admin/stats` | admin |

## Notes
- The brand, products, reviews and customers are made up. Product photos are stock photos from Unsplash (Unsplash License, free to use) and are only illustrative: they are not photos of the exact items. Sources are listed in [CREDITS.md](CREDITS.md).
- No online payment: orders are cash on delivery. Set a real `JWT_SECRET` before deploying anywhere.

## Live demo

Open it here: https://os-store-lhde.onrender.com (free tier: the first load after 15 minutes idle takes about 30 to 60 seconds).

The repo includes a `render.yaml` for one-click deploy on Render's free tier. The demo runs on an in-memory MongoDB that reseeds on every start, so data resets when the service restarts or wakes from sleep.
