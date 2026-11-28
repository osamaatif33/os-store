import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api.js';
import { Card } from '../components.jsx';

export default function Home() {
  const [feat, setFeat] = useState([]);
  const [cats, setCats] = useState([]);
  useEffect(() => {
    api('/products?sort=featured&limit=8').then((r) => setFeat(r.items));
    api('/products/categories').then(setCats);
  }, []);
  return (
    <>
      <section className="hero" style={{ backgroundImage: "linear-gradient(90deg, rgba(14,28,22,.88) 0%, rgba(14,28,22,.55) 55%, rgba(14,28,22,.15) 100%), url(/img/hero.jpg)" }}>
        <div>
          <p className="kicker">Everyday carry &middot; Desk &middot; Home</p>
          <h1>Good gear for people who carry a laptop everywhere.</h1>
          <p className="lead">Bags, chargers, desk setups and small things for the home. Priced in EGP, delivered across Egypt.</p>
          <Link to="/shop" className="btn">Shop everything</Link>
        </div>
      </section>
      <section className="cats">{cats.map((c) => <Link key={c._id} to={`/shop?category=${c._id}`}>{c._id}<small>{c.n} items</small></Link>)}</section>
      <section>
        <h2>Featured</h2>
        <div className="grid">{feat.map((p) => <Card key={p._id} p={p} />)}</div>
      </section>
    </>
  );
}
