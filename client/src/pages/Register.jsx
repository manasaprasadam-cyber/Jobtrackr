import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { getError } from '../api/axios.js';

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) return setError('Name is required');
    if (!/^\S+@\S+\.\S+$/.test(form.email)) return setError('Enter a valid email');
    if (form.password.length < 6) return setError('Password must be at least 6 characters');
    setLoading(true);
    setError('');
    try {
      await register(form.name, form.email, form.password);
      navigate('/');
    } catch (err) {
      setError(getError(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <form className="auth-box" onSubmit={handleSubmit} noValidate>
      <h2>Create account</h2>
      <label>Name</label>
      <input name="name" value={form.name} onChange={change} />
      <label>Email</label>
      <input name="email" type="email" value={form.email} onChange={change} />
      <label>Password</label>
      <input name="password" type="password" value={form.password} onChange={change} />
      {error && <p className="error">{error}</p>}
      <button className="btn" disabled={loading}>{loading ? 'Creating...' : 'Register'}</button>
      <p className="muted small">
        Already have an account? <Link to="/login">Login</Link>
      </p>
    </form>
  );
}
