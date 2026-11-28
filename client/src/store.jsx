import React, { createContext, useContext, useEffect, useState } from 'react';
import { api } from './api.js';

const Ctx = createContext();
export const useStore = () => useContext(Ctx);

export function Provider({ children }) {
  const [token, setToken] = useState(localStorage.getItem('zs_token'));
  const [user, setUser] = useState(null);
  const [cart, setCart] = useState(() => JSON.parse(localStorage.getItem('zs_cart') || '[]'));
  const [toast, setToast] = useState('');
  useEffect(() => { localStorage.setItem('zs_cart', JSON.stringify(cart)); }, [cart]);
  useEffect(() => {
    if (!token) return setUser(null);
    api('/auth/me', { token }).then((r) => setUser(r.user)).catch(() => { localStorage.removeItem('zs_token'); setToken(null); });
  }, [token]);

  const flash = (m) => { setToast(m); setTimeout(() => setToast(''), 2200); };
  const login = (r) => { localStorage.setItem('zs_token', r.token); setToken(r.token); setUser(r.user); };
  const logout = () => { localStorage.removeItem('zs_token'); setToken(null); setUser(null); };
  const key = (x) => `${x.id}|${x.color || ''}`;
  const add = (p, color, qty = 1) => {
    setCart((c) => {
      const item = { id: p._id, name: p.name, price: p.price, emoji: p.emoji, hue: p.hue, color, qty, max: p.stock };
      const hit = c.find((x) => key(x) === key(item));
      return hit ? c.map((x) => (key(x) === key(item) ? { ...x, qty: Math.min(p.stock, x.qty + qty) } : x)) : [...c, item];
    });
    flash(`${p.name} added to cart`);
  };
  const setQty = (k, qty) => setCart((c) => c.map((x) => (key(x) === k ? { ...x, qty: Math.min(x.max, qty) } : x)).filter((x) => x.qty > 0));
  const clear = () => setCart([]);
  const count = cart.reduce((s, x) => s + x.qty, 0);
  return <Ctx.Provider value={{ token, user, login, logout, cart, add, setQty, clear, count, key, flash, toast }}>{children}</Ctx.Provider>;
}
