import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../AuthContext';

export default function Login() {
  const { login } = useAuth();
  const nav = useNavigate();
  const [f, setF] = useState({ email: '', password: '' });
  const [err, setErr] = useState('');

  const submit = async (e) => {
    e.preventDefault();
    try {
      await login(f.email, f.password);
      nav('/');
    } catch (ex) {
      setErr(ex.response?.data?.message || 'Login failed');
    }
  };

  return (
    <form className="card auth-form" onSubmit={submit}>
      <h2>Login</h2>
      {err && <p className="error">{err}</p>}
      <input type="email" placeholder="Email" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} required />
      <input type="password" placeholder="Password" value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} required />
      <button className="btn">Login</button>
      <p className="muted">No account? <Link to="/register">Register</Link></p>
    </form>
  );
}
