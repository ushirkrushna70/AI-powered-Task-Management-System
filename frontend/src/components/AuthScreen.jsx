import { useState } from 'react';
import { Sparkles, ArrowRight, CheckCircle2 } from 'lucide-react';
import { request } from '../lib/api';
import { useAuth } from '../context/AuthContext';

export default function AuthScreen() {
  const { login } = useAuth();
  const [mode, setMode] = useState('login');
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const change = e => setForm({ ...form, [e.target.name]: e.target.value });
  async function submit(e) {
    e.preventDefault(); setError(''); setBusy(true);
    try { login(await request(`/auth/${mode === 'login' ? 'login' : 'register'}`, { method: 'POST', body: JSON.stringify(form) })); }
    catch (err) { setError(err.message); } finally { setBusy(false); }
  }
  return <main className="auth-shell">
    <section className="auth-art">
      <div className="brand light"><span className="brand-mark"><Sparkles size={19}/></span> syncsas<span className="brand-dot">.</span></div>
      <div className="art-copy"><span className="eyebrow">YOUR SPACE TO DO GREAT WORK</span><h1>Make room for<br/><em>what matters.</em></h1><p>One calm space to plan your day, turn ideas into action, and see your progress grow.</p>
        <div className="art-points"><span><CheckCircle2 size={17}/> Focus on the next step</span><span><CheckCircle2 size={17}/> Let AI help you plan</span><span><CheckCircle2 size={17}/> Celebrate real progress</span></div>
      </div>
      <div className="art-footer">FOCUSFLOW BY SYNCSAS <span>BUILT FOR MOMENTUM</span></div>
    </section>
    <section className="auth-form-wrap"><form className="auth-form" onSubmit={submit}>
      <div className="mobile-brand brand"><span className="brand-mark"><Sparkles size={18}/></span> syncsas<span className="brand-dot">.</span></div>
      <span className="eyebrow muted">{mode === 'login' ? 'WELCOME BACK' : 'GET STARTED'}</span>
      <h2>{mode === 'login' ? 'Sign in to FocusFlow' : 'Create your account'}</h2>
      <p className="muted">Your next productive day starts here.</p>
      {mode === 'register' && <label>Full name<input name="name" value={form.name} onChange={change} placeholder="Your name" required minLength="2"/></label>}
      <label>Email address<input name="email" type="email" value={form.email} onChange={change} placeholder="you@example.com" required/></label>
      <label>Password<input name="password" type="password" value={form.password} onChange={change} placeholder="At least 8 characters" required minLength="8"/></label>
      {error && <div className="alert">{error}</div>}
      <button className="primary-btn full" disabled={busy}>{busy ? 'Please wait…' : mode === 'login' ? 'Sign in' : 'Create account'} <ArrowRight size={17}/></button>
      <p className="switch-auth">{mode === 'login' ? "New to FocusFlow?" : 'Already have an account?'} <button type="button" onClick={() => {setMode(mode === 'login' ? 'register' : 'login'); setError('');}}>{mode === 'login' ? 'Create an account' : 'Sign in'}</button></p>
      <div className="secure-note"> <span className="secure-dot"/> Your workspace is private and secure</div>
    </form></section>
  </main>;
}
