import { useState } from 'react';
import { Navigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../context/AuthContext.jsx';
import { getErrorMessage } from '../api/client.js';

export default function Login() {
  const { user, authenticate } = useAuth();
  const [mode, setMode] = useState('login'); // 'login' | 'register'
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (user) return <Navigate to="/" replace />;

  const handleChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    try {
      const payload = mode === 'login' ? { email: form.email, password: form.password } : form;
      await authenticate(mode, payload);
    } catch (err) {
      setError(getErrorMessage(err));
      setSubmitting(false);
    }
  };

  return (
    <div className="center-screen">
      <motion.form
        className="auth-card"
        onSubmit={handleSubmit}
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ type: 'spring', stiffness: 120, damping: 16 }}
      >
        <h1>TaskFlow</h1>
        <p className="subtitle">{mode === 'login' ? 'Welcome back' : 'Create your account'}</p>

        <AnimatePresence initial={false}>
          {mode === 'register' && (
            <motion.input
              key="name"
              name="name"
              placeholder="Name"
              value={form.name}
              onChange={handleChange}
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 42 }}
              exit={{ opacity: 0, height: 0 }}
            />
          )}
        </AnimatePresence>

        <input name="email" type="email" placeholder="Email" value={form.email} onChange={handleChange} required />
        <input name="password" type="password" placeholder="Password (min 6)" value={form.password} onChange={handleChange} required />

        {error && <p className="error">{error}</p>}

        <button type="submit" disabled={submitting}>
          {submitting ? 'Please wait…' : mode === 'login' ? 'Log in' : 'Sign up'}
        </button>

        <button type="button" className="link" onClick={() => { setMode(mode === 'login' ? 'register' : 'login'); setError(''); }}>
          {mode === 'login' ? "No account? Sign up" : 'Have an account? Log in'}
        </button>
      </motion.form>
    </div>
  );
}
