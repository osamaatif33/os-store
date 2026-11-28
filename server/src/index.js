require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { User, Product, Review, Order } = require('./models');
const { seed } = require('./seed');

const SECRET = process.env.JWT_SECRET || 'dev-secret';
const COUPONS = { WELCOME10: 0.1, EGYPT15: 0.15 };      // percent off the subtotal
const FREE_SHIPPING_FROM = 1500, SHIPPING_FEE = 60;

const app = express();
app.use(cors());
app.use(express.json());
const wrap = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);
const sign = (u) => jwt.sign({ id: u._id, role: u.role }, SECRET, { expiresIn: '7d' });
const pub = (u) => ({ id: u._id, name: u.name, email: u.email, role: u.role });
const oid = (id) => mongoose.isValidObjectId(id);

function auth(required = true) {
  return wrap(async (req, res, next) => {
    const h = req.headers.authorization || '';
    if (h.startsWith('Bearer ')) { try { req.user = await User.findById(jwt.verify(h.slice(7), SECRET).id); } catch { /* ignore */ } }
    if (required && !req.user) return res.status(401).json({ error: 'Please sign in' });
    next();
  });
}
const admin = (req, res, next) => (req.user?.role === 'admin' ? next() : res.status(403).json({ error: 'Admins only' }));

// ---- auth
app.post('/api/auth/register', wrap(async (req, res) => {
  const { name, email, password } = req.body;
  if (!name || !email || !password || password.length < 6) return res.status(400).json({ error: 'Name, email and a 6+ character password are required' });
  if (await User.findOne({ email })) return res.status(409).json({ error: 'Email already registered' });
  const u = await User.create({ name, email, password: await bcrypt.hash(password, 10) });
  res.status(201).json({ token: sign(u), user: pub(u) });
}));
app.post('/api/auth/login', wrap(async (req, res) => {
  const u = await User.findOne({ email: (req.body.email || '').toLowerCase() });
  if (!u || !(await bcrypt.compare(req.body.password || '', u.password))) return res.status(401).json({ error: 'Wrong email or password' });
  res.json({ token: sign(u), user: pub(u) });
}));
app.get('/api/auth/me', auth(), (req, res) => res.json({ user: pub(req.user) }));

// ---- products: ?q= &category= &min= &max= &inStock=1 &sort=price-asc|price-desc|rating|newest &page= &limit=
app.get('/api/products', wrap(async (req, res) => {
  const { q, category, min, max, inStock, sort = 'featured', page = 1, limit = 12 } = req.query;
  const f = {};
  if (q) f.$text = { $search: String(q) };
  if (category && category !== 'All') f.category = category;
  if (min || max) f.price = { ...(min ? { $gte: +min } : {}), ...(max ? { $lte: +max } : {}) };
  if (inStock === '1') f.stock = { $gt: 0 };
  const sorts = { 'price-asc': { price: 1 }, 'price-desc': { price: -1 }, rating: { rating: -1, numReviews: -1 }, newest: { createdAt: -1 }, featured: { featured: -1, rating: -1 } };
  const lim = Math.min(48, +limit || 12), skip = (Math.max(1, +page) - 1) * lim;
  const [items, total] = await Promise.all([Product.find(f).sort(sorts[sort] || sorts.featured).skip(skip).limit(lim), Product.countDocuments(f)]);
  res.json({ items, total, pages: Math.ceil(total / lim) });
}));
app.get('/api/products/categories', wrap(async (req, res) => res.json(await Product.aggregate([{ $group: { _id: '$category', n: { $sum: 1 } } }, { $sort: { _id: 1 } }]))));
app.get('/api/products/:id', wrap(async (req, res) => {
  const p = oid(req.params.id) && await Product.findById(req.params.id);
  if (!p) return res.status(404).json({ error: 'Product not found' });
  res.json({ product: p, reviews: await Review.find({ product: p._id }).sort({ createdAt: -1 }) });
}));
app.post('/api/products', auth(), admin, wrap(async (req, res) => res.status(201).json(await Product.create(req.body))));
app.put('/api/products/:id', auth(), admin, wrap(async (req, res) => res.json(await Product.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true }))));
app.delete('/api/products/:id', auth(), admin, wrap(async (req, res) => { await Product.findByIdAndDelete(req.params.id); res.json({ ok: true }); }));

app.post('/api/products/:id/reviews', auth(), wrap(async (req, res) => {
  const { rating, comment } = req.body;
  if (!(rating >= 1 && rating <= 5)) return res.status(400).json({ error: 'Rating must be 1 to 5' });
  const p = await Product.findById(req.params.id);
  if (!p) return res.status(404).json({ error: 'Product not found' });
  if (await Review.findOne({ product: p._id, user: req.user._id })) return res.status(409).json({ error: 'You already reviewed this product' });
  const r = await Review.create({ product: p._id, user: req.user._id, name: req.user.name.split(' ')[0], rating, comment });
  const all = await Review.find({ product: p._id });
  p.numReviews = all.length; p.rating = Math.round((all.reduce((s, x) => s + x.rating, 0) / all.length) * 10) / 10; await p.save();
  res.status(201).json(r);
}));

// ---- cart pricing: the server is the only source of prices
async function price(items, couponCode) {
  const docs = await Product.find({ _id: { $in: items.map((i) => i.id).filter(oid) } });
  const lines = [], problems = [];
  for (const i of items) {
    const p = docs.find((d) => String(d._id) === String(i.id));
    const qty = Math.floor(i.qty);
    if (!p || !(qty > 0)) { problems.push('An item in your cart is no longer available'); continue; }
    if (p.stock < qty) problems.push(p.stock ? `Only ${p.stock} of ${p.name} left` : `${p.name} is out of stock`);
    lines.push({ product: p._id, name: p.name, price: p.price, qty, color: i.color, emoji: p.emoji });
  }
  const subtotal = lines.reduce((s, l) => s + l.price * l.qty, 0);
  const code = (couponCode || '').trim().toUpperCase();
  const pct = COUPONS[code] || 0;
  const discount = Math.round(subtotal * pct);
  const shippingFee = subtotal - discount >= FREE_SHIPPING_FROM || !subtotal ? 0 : SHIPPING_FEE;
  return { lines, problems, subtotal, discount, shippingFee, total: subtotal - discount + shippingFee, coupon: pct ? code : null, couponInvalid: !!code && !pct };
}
app.post('/api/cart/price', wrap(async (req, res) => { const { lines, ...rest } = await price(req.body.items || [], req.body.coupon); res.json(rest); }));

// ---- orders: stock is decremented atomically, and rolled back if any line fails
app.post('/api/orders', auth(), wrap(async (req, res) => {
  const { items = [], coupon, shipping = {} } = req.body;
  if (!items.length) return res.status(400).json({ error: 'Your cart is empty' });
  if (!shipping.name || !shipping.phone || !shipping.address || !shipping.city) return res.status(400).json({ error: 'Complete the shipping details' });
  const priced = await price(items, coupon);
  if (priced.problems.length) return res.status(409).json({ error: priced.problems[0] });
  const taken = [];
  for (const l of priced.lines) {
    const ok = await Product.findOneAndUpdate({ _id: l.product, stock: { $gte: l.qty } }, { $inc: { stock: -l.qty } });
    if (!ok) {
      for (const t of taken) await Product.updateOne({ _id: t.product }, { $inc: { stock: t.qty } });
      return res.status(409).json({ error: `${l.name} just sold out` });
    }
    taken.push(l);
  }
  const order = await Order.create({ user: req.user._id, items: priced.lines, shipping, subtotal: priced.subtotal, discount: priced.discount, shippingFee: priced.shippingFee, total: priced.total, coupon: priced.coupon });
  res.status(201).json(order);
}));
app.get('/api/orders/mine', auth(), wrap(async (req, res) => res.json(await Order.find({ user: req.user._id }).sort({ createdAt: -1 }))));
app.get('/api/orders', auth(), admin, wrap(async (req, res) => res.json(await Order.find().sort({ createdAt: -1 }).limit(100))));
app.patch('/api/orders/:id', auth(), admin, wrap(async (req, res) => {
  const o = await Order.findById(req.params.id);
  if (!o) return res.status(404).json({ error: 'Order not found' });
  if (req.body.status === 'cancelled' && o.status !== 'cancelled') for (const l of o.items) await Product.updateOne({ _id: l.product }, { $inc: { stock: l.qty } });
  o.status = req.body.status; await o.save(); res.json(o);
}));
app.get('/api/admin/stats', auth(), admin, wrap(async (req, res) => {
  const [orders, revenue, low, pending] = await Promise.all([
    Order.countDocuments(), Order.aggregate([{ $match: { status: { $ne: 'cancelled' } } }, { $group: { _id: null, t: { $sum: '$total' } } }]),
    Product.find({ stock: { $lte: 5 } }).sort({ stock: 1 }).select('name stock'), Order.countDocuments({ status: { $in: ['placed', 'packed'] } }),
  ]);
  res.json({ orders, pending, revenue: revenue[0]?.t || 0, lowStock: low });
}));

const dist = path.join(__dirname, '../../client/dist');
if (fs.existsSync(dist)) {
  app.use(express.static(dist));
  app.get(/^\/(?!api).*/, (req, res) => res.sendFile(path.join(dist, 'index.html')));
}
app.use((err, req, res, next) => { console.error(err); res.status(err.name === 'ValidationError' ? 400 : 500).json({ error: err.message }); }); // eslint-disable-line

async function main() {
  let uri = process.env.MONGO_URI;
  if (!uri) {
    const { MongoMemoryServer } = require('mongodb-memory-server');
    uri = (await MongoMemoryServer.create()).getUri();
    console.log('No MONGO_URI set: using an in-memory MongoDB (data resets on restart).');
  }
  await mongoose.connect(uri);
  await Product.init();
  if (!process.env.MONGO_URI || process.env.SEED === '1' || (await Product.countDocuments()) === 0) console.log('Seeded', await seed());
  const port = process.env.PORT || 5000;
  app.listen(port, () => console.log(`Zamalek Supply API on http://localhost:${port}`));
}
main().catch((e) => { console.error(e); process.exit(1); });
