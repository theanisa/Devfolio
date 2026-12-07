import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../AuthContext';

export default function Register() {
  const { register } = useAuth();
  const nav = useNavigate();
  const [f, setF] = useState({ name: '', username: '', email: '', password: '', confirmPassword: '', role: 'developer' });
  const [err, setErr] = useState('');
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    if (f.password !== f.confirmPassword) {
      setErr('Passwords do not match');
      return;
    }
    try {
      const { confirmPassword, ...registration } = f;
      await register(registration);
      nav(f.role === 'developer' ? '/edit-profile' : '/developers');
    } catch (ex) {
      setErr(ex.response?.data?.message || 'Registration failed');
    }
  };

  return (
    <form className="card auth-form" onSubmit={submit}>
      <h2>Create account</h2>
      {err && <p className="error">{err}</p>}
      <input name="name" autoComplete="name" placeholder="Full name" value={f.name} onChange={set('name')} required />
      <input name="username" autoComplete="username" placeholder="Username (used in your profile URL)" value={f.username} onChange={set('username')} required />
      <input name="email" type="email" autoComplete="email" placeholder="Email" value={f.email} onChange={set('email')} required />
      <input name="password" type="password" autoComplete="new-password" placeholder="Password (min 6 characters)" value={f.password} onChange={set('password')} required />
      <input name="confirmPassword" type="password" autoComplete="new-password" placeholder="Confirm password" value={f.confirmPassword} onChange={set('confirmPassword')} required />
      <select value={f.role} onChange={set('role')}>
        <option value="developer">I am a developer</option>
        <option value="recruiter">I am a recruiter</option>
      </select>
      <button className="btn">Register</button>
      <p className="muted">Already have an account? <Link to="/login">Login</Link></p>
    </form>
  );
}
