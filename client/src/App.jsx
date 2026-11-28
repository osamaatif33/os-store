import React, { useState } from 'react';
import { Link, NavLink, Route, Routes, useNavigate } from 'react-router-dom';
import { useStore } from './store.jsx';
import Home from './pages/Home.jsx';
import Shop from './pages/Shop.jsx';
import Product from './pages/Product.jsx';
import Cart from './pages/Cart.jsx';
import Orders from './pages/Orders.jsx';
import Auth from './pages/Auth.jsx';
import Admin from './pages/Admin.jsx';

export default function App() {
  const { user, logout, count, toast } = useStore();
  const [q, setQ] = useState('');
  const [open, setOpen] = useState(false);
  const nav = useNavigate();
  return (
    <>
      <div className="promo">Free shipping over 1,500 EGP &middot; Use code WELCOME10 for 10% off</div>
      <header className="top">
        <Link to="/" className="logo">Zamalek<span>Supply</span></Link>
        <form className="searchbar" onSubmit={(e) => { e.preventDefault(); nav(`/shop?q=${encodeURIComponent(q)}`); }}>
          <input placeholder="Search products" value={q} onChange={(e) => setQ(e.target.value)} />
        </form>
        <button className="burger" aria-label="Menu" onClick={() => setOpen(!open)}>☰</button>
        <nav className={open ? 'open' : ''} onClick={() => setOpen(false)}>
          <NavLink to="/shop">Shop</NavLink>
          {user && <NavLink to="/orders">Orders</NavLink>}
          {user?.role === 'admin' && <NavLink to="/admin">Admin</NavLink>}
          <NavLink to="/cart">Cart{count > 0 && <b className="count">{count}</b>}</NavLink>
          {user ? <button className="link" onClick={() => { logout(); nav('/'); }}>Sign out</button> : <NavLink to="/login">Sign in</NavLink>}
        </nav>
      </header>
      <main>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/shop" element={<Shop />} />
          <Route path="/p/:id" element={<Product />} />
          <Route path="/cart" element={<Cart />} />
          <Route path="/orders" element={<Orders />} />
          <Route path="/login" element={<Auth />} />
          <Route path="/admin" element={<Admin />} />
          <Route path="*" element={<p className="empty">Page not found.</p>} />
        </Routes>
      </main>
      <footer>Zamalek Supply Co. is a demo store built for a portfolio. Nothing is sold and no payment is taken.</footer>
      {toast && <div className="toast">{toast}</div>}
    </>
  );
}
