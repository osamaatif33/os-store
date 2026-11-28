import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api, egp } from '../api.js';
import { Art, Stars } from '../components.jsx';
import { useStore } from '../store.jsx';

export default function Product() {
  const { id } = useParams();
  const { add, user, token, flash } = useStore();
  const [d, setD] = useState(null);
  const [err, setErr] = useState('');
  const [color, setColor] = useState('');
  const [qty, setQty] = useState(1);
  const [rv, setRv] = useState({ rating: 5, comment: '' });
  const load = () => api(`/products/${id}`).then((r) => { setD(r); setColor(r.product.colors[0] || ''); }).catch((e) => setErr(e.message));
  useEffect(() => { load(); }, [id]); // eslint-disable-line

  if (err) return <p className="error">{err} <Link className="link" to="/shop">Back to shop</Link></p>;
  if (!d) return <p className="empty">Loading...</p>;
  const { product: p, reviews } = d;
  const low = p.stock > 0 && p.stock <= 5;

  async function review(e) {
    e.preventDefault();
    try { await api(`/products/${id}/reviews`, { method: 'POST', token, body: rv }); flash('Thanks for the review'); setRv({ rating: 5, comment: '' }); load(); }
    catch (x) { flash(x.message); }
  }
  return (
    <section>
      <p className="crumbs"><Link to="/shop">Shop</Link> / <Link to={`/shop?category=${p.category}`}>{p.category}</Link></p>
      <div className="pdp">
        <Art p={p} size={380} radius={20} />
        <div className="info">
          <small className="brand">{p.brand}</small>
          <h1>{p.name}</h1>
          <Stars v={p.rating} n={p.numReviews} />
          <div className="price big">{egp(p.price)}{p.compareAt && <s>{egp(p.compareAt)}</s>}</div>
          <p>{p.description}</p>
          {p.colors.length > 0 && <div><span className="lbl">Colour: {color}</span>
            <div className="chips">{p.colors.map((c) => <button key={c} className={c === color ? 'chip on' : 'chip'} onClick={() => setColor(c)}>{c}</button>)}</div></div>}
          <p className={p.stock === 0 ? 'error' : low ? 'warn' : 'ok'}>{p.stock === 0 ? 'Out of stock' : low ? `Only ${p.stock} left` : 'In stock'}</p>
          <div className="buy">
            <select value={qty} onChange={(e) => setQty(+e.target.value)} disabled={!p.stock}>{Array.from({ length: Math.min(10, p.stock) || 1 }, (_, i) => <option key={i + 1}>{i + 1}</option>)}</select>
            <button className="btn" disabled={!p.stock} onClick={() => add(p, color, qty)}>Add to cart</button>
          </div>
        </div>
      </div>
      <h2>Reviews</h2>
      <div className="reviews">
        {reviews.map((r) => <article key={r._id}><Stars v={r.rating} /> <b>{r.name}</b><p>{r.comment}</p></article>)}
        {user ? <form className="card" onSubmit={review}>
          <b>Write a review</b>
          <select value={rv.rating} onChange={(e) => setRv({ ...rv, rating: +e.target.value })}>{[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{n} stars</option>)}</select>
          <textarea rows="3" maxLength="600" placeholder="What did you think?" value={rv.comment} onChange={(e) => setRv({ ...rv, comment: e.target.value })} />
          <button className="btn small">Post review</button>
        </form> : <p className="muted"><Link className="link" to="/login">Sign in</Link> to write a review.</p>}
      </div>
    </section>
  );
}
