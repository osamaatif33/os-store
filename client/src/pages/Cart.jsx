import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api, egp } from '../api.js';
import { Art } from '../components.jsx';
import { useStore } from '../store.jsx';

export default function Cart() {
  const { cart, setQty, key, clear, user, token, flash } = useStore();
  const nav = useNavigate();
  const [coupon, setCoupon] = useState('');
  const [applied, setApplied] = useState('');
  const [quote, setQuote] = useState(null);
  const [ship, setShip] = useState({ name: '', phone: '', address: '', city: '' });
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setShip({ ...ship, [k]: e.target.value });

  useEffect(() => { if (user && !ship.name) setShip((s) => ({ ...s, name: user.name })); }, [user]); // eslint-disable-line
  useEffect(() => {
    if (!cart.length) return setQuote(null);
    api('/cart/price', { method: 'POST', body: { items: cart.map((c) => ({ id: c.id, qty: c.qty })), coupon: applied } }).then(setQuote).catch(() => {});
  }, [cart, applied]);

  if (!cart.length) return <p className="empty">Your cart is empty. <Link className="link" to="/shop">Keep shopping</Link></p>;

  async function place(e) {
    e.preventDefault(); setErr(''); setBusy(true);
    try {
      await api('/orders', { method: 'POST', token, body: { items: cart.map((c) => ({ id: c.id, qty: c.qty, color: c.color })), coupon: applied, shipping: ship } });
      clear(); flash('Order placed'); nav('/orders');
    } catch (x) { setErr(x.message); } finally { setBusy(false); }
  }
  return (
    <section className="cols">
      <div>
        <h1>Cart</h1>
        {cart.map((c) => (
          <div className="line" key={key(c)}>
            <div className="thumb"><Art p={c} size={64} radius={10} /></div>
            <div className="grow"><b>{c.name}</b><small>{c.color || 'Standard'} &middot; {egp(c.price)}</small></div>
            <div className="qty"><button aria-label="less" onClick={() => setQty(key(c), c.qty - 1)}>-</button><span>{c.qty}</span><button aria-label="more" onClick={() => setQty(key(c), c.qty + 1)}>+</button></div>
            <strong>{egp(c.price * c.qty)}</strong>
          </div>
        ))}
        <form className="coupon" onSubmit={(e) => { e.preventDefault(); setApplied(coupon); }}>
          <input placeholder="Coupon code" value={coupon} onChange={(e) => setCoupon(e.target.value)} />
          <button className="btn outline small">Apply</button>
        </form>
        {quote?.couponInvalid && <p className="error">That code is not valid.</p>}
        {quote && <div className="totals">
          <div><span>Subtotal</span><span>{egp(quote.subtotal)}</span></div>
          {quote.discount > 0 && <div className="ok"><span>Discount ({quote.coupon})</span><span>-{egp(quote.discount)}</span></div>}
          <div><span>Shipping</span><span>{quote.shippingFee ? egp(quote.shippingFee) : 'Free'}</span></div>
          <div className="total"><span>Total</span><span>{egp(quote.total)}</span></div>
          {quote.problems.map((p) => <p className="warn" key={p}>{p}</p>)}
        </div>}
      </div>
      <form className="card" onSubmit={place}>
        <h2>Shipping</h2>
        {!user ? <p>Please <Link className="link" to="/login">sign in</Link> to check out. Your cart is saved.</p> : <>
          <label>Full name<input required value={ship.name} onChange={set('name')} /></label>
          <label>Phone<input required inputMode="tel" value={ship.phone} onChange={set('phone')} /></label>
          <label>Address<input required value={ship.address} onChange={set('address')} /></label>
          <label>City<input required value={ship.city} onChange={set('city')} /></label>
          {err && <p className="error">{err}</p>}
          <button className="btn" disabled={busy || quote?.problems.length > 0}>{busy ? 'Placing...' : `Place order${quote ? `, ${egp(quote.total)}` : ''}`}</button>
          <p className="muted">Cash on delivery. No payment is taken in this demo.</p>
        </>}
      </form>
    </section>
  );
}
