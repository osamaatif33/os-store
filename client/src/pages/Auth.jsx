import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api.js';
import { useStore } from '../store.jsx';

export default function Auth() {
  const { login } = useStore();
  const nav = useNavigate();
  const [mode, setMode] = useState('login');
  const [f, setF] = useState({ name: '', email: '', password: '' });
  const [err, setErr] = useState('');
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  async function submit(e) {
    e.preventDefault(); setErr('');
    try { login(await api(`/auth/${mode}`, { method: 'POST', body: f })); nav('/'); } catch (x) { setErr(x.message); }
  }
  return (
    <section className="narrow">
      <form className="card" onSubmit={submit}>
        <h1>{mode === 'login' ? 'Sign in' : 'Create account'}</h1>
        {mode === 'register' && <label>Name<input required value={f.name} onChange={set('name')} /></label>}
        <label>Email<input type="email" required value={f.email} onChange={set('email')} /></label>
        <label>Password<input type="password" required minLength="6" value={f.password} onChange={set('password')} /></label>
        {err && <p className="error">{err}</p>}
        <button className="btn">{mode === 'login' ? 'Sign in' : 'Sign up'}</button>
        <button type="button" className="ghost" onClick={() => setMode(mode === 'login' ? 'register' : 'login')}>
          {mode === 'login' ? 'New here? Create an account' : 'Have an account? Sign in'}
        </button>
        <p className="muted demo">Demo logins (password demo1234): admin@osstore.test, mona@example.test</p>
      </form>
    </section>
  );
}
