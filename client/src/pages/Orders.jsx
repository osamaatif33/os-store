import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api, egp } from '../api.js';
import { StatusPill } from '../components.jsx';
import { useStore } from '../store.jsx';

const STEPS = ['placed', 'packed', 'shipped', 'delivered'];
export default function Orders() {
  const { token, user } = useStore();
  const [list, setList] = useState(null);
  useEffect(() => { if (token) api('/orders/mine', { token }).then(setList); }, [token]);
  if (!user) return <p className="empty"><Link className="link" to="/login">Sign in</Link> to see your orders.</p>;
  if (!list) return <p className="empty">Loading...</p>;
  return (
    <section className="narrow">
      <h1>My orders</h1>
      {!list.length && <p className="empty">No orders yet.</p>}
      {list.map((o) => {
        const at = STEPS.indexOf(o.status);
        return (
          <article className="card" key={o._id}>
            <div className="between"><b>Order #{o._id.slice(-6)}</b><StatusPill s={o.status} /></div>
            <small className="muted">{new Date(o.createdAt).toLocaleDateString()} &middot; ships to {o.shipping.city}</small>
            {o.status !== 'cancelled' && <div className="steps">{STEPS.map((s, i) => <span key={s} className={i <= at ? 'on' : ''}>{s}</span>)}</div>}
            <ul>{o.items.map((i) => <li key={i.name + i.color}>{i.qty} x {i.name}{i.color ? ` (${i.color})` : ''}</li>)}</ul>
            <div className="between"><span>Total{o.coupon ? ` (${o.coupon})` : ''}</span><strong>{egp(o.total)}</strong></div>
          </article>
        );
      })}
    </section>
  );
}
