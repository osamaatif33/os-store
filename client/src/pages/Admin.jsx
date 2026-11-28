import React, { useEffect, useState } from 'react';
import { api, egp } from '../api.js';
import { StatusPill } from '../components.jsx';
import { useStore } from '../store.jsx';

const NEXT = { placed: 'packed', packed: 'shipped', shipped: 'delivered' };
export default function Admin() {
  const { token, user, flash } = useStore();
  const [tab, setTab] = useState('orders');
  const [stats, setStats] = useState(null);
  const [orders, setOrders] = useState([]);
  const [prods, setProds] = useState([]);
  const load = () => {
    api('/admin/stats', { token }).then(setStats);
    api('/orders', { token }).then(setOrders);
    api('/products?limit=48&sort=newest', { token }).then((r) => setProds(r.items));
  };
  useEffect(() => { if (user?.role === 'admin') load(); }, [user]); // eslint-disable-line
  if (!user || user.role !== 'admin') return <p className="empty">Admins only. Sign in with admin@osstore.test.</p>;

  const setStatus = async (id, status) => { await api(`/orders/${id}`, { method: 'PATCH', token, body: { status } }); load(); };
  const edit = async (p, field, label) => {
    const v = Number(prompt(`${label} for ${p.name}`, p[field]));
    if (!Number.isNaN(v) && v >= 0) { await api(`/products/${p._id}`, { method: 'PUT', token, body: { [field]: v } }); flash('Saved'); load(); }
  };
  return (
    <section>
      <h1>Admin</h1>
      {stats && <div className="stats">
        <div><b>{stats.pending}</b><span>to pack or ship</span></div>
        <div><b>{stats.orders}</b><span>orders</span></div>
        <div><b>{egp(stats.revenue)}</b><span>revenue</span></div>
        <div><b>{stats.lowStock.length}</b><span>low stock</span></div>
      </div>}
      <div className="chips">{['orders', 'products'].map((t) => <button key={t} className={tab === t ? 'chip on' : 'chip'} onClick={() => setTab(t)}>{t}</button>)}</div>
      {tab === 'orders' && orders.map((o) => (
        <article className="card" key={o._id}>
          <div className="between"><b>#{o._id.slice(-6)} &middot; {o.shipping.name}</b><StatusPill s={o.status} /></div>
          <small className="muted">{o.shipping.phone} &middot; {o.shipping.address}, {o.shipping.city}</small>
          <p>{o.items.map((i) => `${i.qty} x ${i.name}`).join(', ')}</p>
          <div className="between"><strong>{egp(o.total)}</strong><span className="row">
            {NEXT[o.status] && <button className="btn small" onClick={() => setStatus(o._id, NEXT[o.status])}>Mark {NEXT[o.status]}</button>}
            {['placed', 'packed'].includes(o.status) && <button className="link" onClick={() => setStatus(o._id, 'cancelled')}>Cancel</button>}</span></div>
        </article>
      ))}
      {tab === 'products' && prods.map((p) => (
        <article className="card between" key={p._id}>
          <span><img className="mini" src={p.image} alt="" /> <b>{p.name}</b> <small className="muted">{p.category}</small></span>
          <span className="row"><button className="link" onClick={() => edit(p, 'price', 'New price (EGP)')}>{egp(p.price)}</button>
            <button className={p.stock <= 5 ? 'btn small warnbtn' : 'btn small outline'} onClick={() => edit(p, 'stock', 'New stock')}>{p.stock} in stock</button></span>
        </article>
      ))}
    </section>
  );
}
