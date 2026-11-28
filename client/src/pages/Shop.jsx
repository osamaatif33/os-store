import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { api } from '../api.js';
import { Card } from '../components.jsx';

const CATS = ['All', 'Bags', 'Tech', 'Desk', 'Home', 'Fitness'];

export default function Shop() {
  const [sp, setSp] = useSearchParams();
  const [data, setData] = useState(null);
  const [err, setErr] = useState('');
  const get = (k, d = '') => sp.get(k) || d;
  const set = (k, v) => { const n = new URLSearchParams(sp); v ? n.set(k, v) : n.delete(k); if (k !== 'page') n.delete('page'); setSp(n); };

  useEffect(() => {
    setData(null);
    const qs = new URLSearchParams({ ...Object.fromEntries(sp), limit: 12 });
    api(`/products?${qs}`).then(setData).catch((e) => setErr(e.message));
  }, [sp]);

  const page = +get('page', 1);
  return (
    <section>
      <h1>{get('q') ? `Results for "${get('q')}"` : 'Shop'}</h1>
      <div className="toolbar">
        <div className="chips">{CATS.map((c) => <button key={c} className={(get('category', 'All') === c) ? 'chip on' : 'chip'} onClick={() => set('category', c === 'All' ? '' : c)}>{c}</button>)}</div>
        <div className="filters">
          <select value={get('sort', 'featured')} onChange={(e) => set('sort', e.target.value)} aria-label="Sort">
            <option value="featured">Featured</option><option value="price-asc">Price: low to high</option>
            <option value="price-desc">Price: high to low</option><option value="rating">Top rated</option><option value="newest">Newest</option>
          </select>
          <input type="number" min="0" placeholder="Min EGP" value={get('min')} onChange={(e) => set('min', e.target.value)} />
          <input type="number" min="0" placeholder="Max EGP" value={get('max')} onChange={(e) => set('max', e.target.value)} />
          <label className="check"><input type="checkbox" checked={get('inStock') === '1'} onChange={(e) => set('inStock', e.target.checked ? '1' : '')} /> In stock</label>
        </div>
      </div>
      {err && <p className="error">{err}</p>}
      {!data && !err && <p className="empty">Loading...</p>}
      {data && <>
        <p className="muted">{data.total} product{data.total === 1 ? '' : 's'}</p>
        <div className="grid">{data.items.map((p) => <Card key={p._id} p={p} />)}</div>
        {!data.items.length && <p className="empty">No products match. Try removing a filter.</p>}
        {data.pages > 1 && <div className="pager">
          <button className="btn outline small" disabled={page <= 1} onClick={() => set('page', page - 1)}>Previous</button>
          <span>Page {page} of {data.pages}</span>
          <button className="btn outline small" disabled={page >= data.pages} onClick={() => set('page', page + 1)}>Next</button>
        </div>}
      </>}
    </section>
  );
}
