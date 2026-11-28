const mongoose = require('mongoose');
const { Schema } = mongoose;

const User = mongoose.model('User', new Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true },
  role: { type: String, enum: ['customer', 'admin'], default: 'customer' },
}, { timestamps: true }));

const Product = mongoose.model('Product', new Schema({
  name: { type: String, required: true },
  description: String,
  price: { type: Number, required: true, min: 0 },
  compareAt: Number,                       // old price, shown struck through
  category: { type: String, required: true, index: true },
  brand: String,
  colors: [String],
  emoji: { type: String, default: '📦' },
  hue: { type: Number, default: 210 },
  stock: { type: Number, default: 0, min: 0 },
  featured: { type: Boolean, default: false },
  rating: { type: Number, default: 0 },
  numReviews: { type: Number, default: 0 },
}, { timestamps: true }));
Product.schema.index({ name: 'text', description: 'text', brand: 'text' });

const Review = mongoose.model('Review', new Schema({
  product: { type: Schema.Types.ObjectId, ref: 'Product', index: true },
  user: { type: Schema.Types.ObjectId, ref: 'User' },
  name: String,
  rating: { type: Number, min: 1, max: 5, required: true },
  comment: { type: String, maxlength: 600 },
}, { timestamps: true }));

const Order = mongoose.model('Order', new Schema({
  user: { type: Schema.Types.ObjectId, ref: 'User' },
  items: [{ product: { type: Schema.Types.ObjectId, ref: 'Product' }, name: String, price: Number, qty: Number, color: String, emoji: String }],
  shipping: { name: String, phone: String, address: String, city: String },
  subtotal: Number, discount: Number, shippingFee: Number, total: Number, coupon: String,
  status: { type: String, enum: ['placed', 'packed', 'shipped', 'delivered', 'cancelled'], default: 'placed' },
}, { timestamps: true }));

module.exports = { User, Product, Review, Order };
