import React from 'react';
import { Link } from 'react-router-dom';
import { egp } from './api.js';

export const Art = ({ p, size = 120, radius = 14 }) => (
  <div className="art" style={{ height: size, borderRadius: radius }}>
    <img src={p.image} alt={p.name} loading="lazy" style={{ borderRadius: radius }} />
  </div>
);
export const Stars = ({ v, n }) => (
  <span className="stars" title={`${v} out of 5`}>{'★'.repeat(Math.round(v))}<i>{'★'.repeat(5 - Math.round(v))}</i>{n != null && <small> ({n})</small>}</span>
);
export function Card({ p }) {
  const off = p.compareAt ? Math.round((1 - p.price / p.compareAt) * 100) : 0;
  return (
    <Link to={`/p/${p._id}`} className="pcard">
      <div className="pimg"><Art p={p} size={190} />{off > 0 && <b className="badge">-{off}%</b>}{p.stock === 0 && <b className="badge out">Sold out</b>}</div>
      <small className="brand">{p.brand}</small>
      <h3>{p.name}</h3>
      <Stars v={p.rating} n={p.numReviews} />
      <div className="price">{egp(p.price)}{p.compareAt && <s>{egp(p.compareAt)}</s>}</div>
    </Link>
  );
}
export const StatusPill = ({ s }) => <span className={`pill ${s}`}>{s}</span>;
