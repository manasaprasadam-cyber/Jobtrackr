import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { getError } from '../api/axios.js';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.email || !form.password) return setError('Email and password are required');
    setLoading(true);
    setError('');
    try {
      await login(form.email, form.password);
      navigate('/');
    } catch (err) {
      setError(getError(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <form className="auth-box" onSubmit={handleSubmit} noValidate>
      <h2>Login</h2>
      <label>Email</label>
      <input name="email" type="email" value={form.email} onChange={change} />
      <label>Password</label>
      <input name="password" type="password" value={form.password} onChange={change} />
      {error && <p className="error">{error}</p>}
      <button className="btn" disabled={loading}>{loading ? 'Logging in...' : 'Login'}</button>
      <p className="muted small">
        No account? <Link to="/register">Register</Link>
      </p>
    </form>
  );
}
