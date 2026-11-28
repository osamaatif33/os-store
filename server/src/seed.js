const bcrypt = require('bcryptjs');
const { User, Product, Review, Order } = require('./models');
const { products } = require('./data');

const COMMENTS = [
  [5, 'Exactly as described. Arrived in two days.'], [5, 'Great quality for the price, would buy again.'],
  [4, 'Very good. The packaging could be better but the product is solid.'], [4, 'Does the job. Happy with it.'],
  [5, 'Bought this as a gift and they loved it.'], [3, 'Fine, but I expected a slightly better finish.'],
];

async function seed() {
  await Promise.all([User.deleteMany({}), Product.deleteMany({}), Review.deleteMany({}), Order.deleteMany({})]);
  const hash = await bcrypt.hash('demo1234', 10);
  const [, mona] = await User.create([
    { name: 'Shop Admin', email: 'admin@osstore.test', password: hash, role: 'admin' },
    { name: 'Mona Tarek', email: 'mona@example.test', password: hash },
  ]);
  const prods = await Product.create(products);
  // Deterministic reviews so ratings are stable between runs.
  let k = 0;
  for (const p of prods) {
    const n = 1 + (k % 3);
    const revs = [];
    for (let i = 0; i < n; i++) { const [rating, comment] = COMMENTS[(k + i) % COMMENTS.length]; revs.push({ product: p._id, name: ['Ahmed', 'Salma', 'Karim', 'Hana'][(k + i) % 4], rating, comment }); }
    await Review.create(revs);
    p.numReviews = n; p.rating = Math.round((revs.reduce((s, r) => s + r.rating, 0) / n) * 10) / 10; await p.save(); k++;
  }
  const by = (n) => prods.find((p) => p.name === n);
  const line = (n, qty, color) => ({ product: by(n)._id, name: n, price: by(n).price, qty, color, image: by(n).image });
  const mk = (items, status, extra = {}) => {
    const subtotal = items.reduce((s, i) => s + i.price * i.qty, 0);
    const shippingFee = subtotal >= 1500 ? 0 : 60;
    return { user: mona._id, items, shipping: { name: 'Mona Tarek', phone: '01012345678', address: '12 Road 9, Maadi', city: 'Cairo' }, subtotal, discount: 0, shippingFee, total: subtotal + shippingFee, status, ...extra };
  };
  await Order.create([
    mk([line('Cairo Daypack 18L', 1, 'Olive'), line('Braided USB-C Cable 2m', 2, 'Black')], 'shipped'),
    mk([line('Insulated Bottle 750 ml', 1, 'Teal')], 'delivered', { createdAt: new Date(Date.now() - 9 * 864e5) }),
    mk([line('Mechanical Keyboard 75%', 1, 'Slate'), line('Oak Desk Mat', 1, 'Walnut')], 'placed'),
  ]);
  return { users: 2, products: prods.length };
}
module.exports = { seed };
if (require.main === module) {
  require('dotenv').config();
  require('mongoose').connect(process.env.MONGO_URI).then(seed).then((r) => { console.log('seeded', r); process.exit(0); });
}
