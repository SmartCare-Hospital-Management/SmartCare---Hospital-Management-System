import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Alert from '../components/Alert';

export default function LoginPage() {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ username: '', password: '' });
  const [errors, setErrors] = useState({});
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  if (user) return <Navigate to="/" replace />;

  const submit = async (e) => {
    e.preventDefault();
    const next = {};
    if (!form.username.trim()) next.username = 'Username is required';
    if (!form.password) next.password = 'Password is required';
    setErrors(next);
    if (Object.keys(next).length) return;

    setBusy(true);
    setError('');
    try {
      await login(form.username.trim(), form.password);
      navigate('/', { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const set = (name) => (e) => {
    setForm({ ...form, [name]: e.target.value });
    setErrors({ ...errors, [name]: undefined });
  };

  return (
    <div className="login-page">
      <div className="login-card">
        <div className="login-brand">
          <span className="brand-logo big" aria-hidden="true">✚</span>
          <h1>SmartCare</h1>
          <p className="muted">Hospital Management System</p>
        </div>

        <Alert type="error" message={error} />

        <form onSubmit={submit} noValidate>
          <div className={`form-field ${errors.username ? 'has-error' : ''}`}>
            <label htmlFor="username">Username</label>
            <input id="username" value={form.username} onChange={set('username')} autoComplete="username" autoFocus />
            {errors.username && <small className="field-error">{errors.username}</small>}
          </div>
          <div className={`form-field ${errors.password ? 'has-error' : ''}`}>
            <label htmlFor="password">Password</label>
            <input id="password" type="password" value={form.password} onChange={set('password')} autoComplete="current-password" />
            {errors.password && <small className="field-error">{errors.password}</small>}
          </div>
          <button type="submit" className="btn btn-primary btn-block" disabled={busy}>
            {busy ? 'Signing in...' : 'Sign in'}
          </button>
        </form>

        <details className="demo-accounts">
          <summary>Demo accounts (sample data)</summary>
          <p>
            Password for all: <code>Password@123</code>
          </p>
          <p>
            <code>admin</code> · <code>reception</code> · <code>dr.ahmed</code> · <code>dr.fatima</code> ·{' '}
            <code>nurse.nadia</code> · <code>lab.kashif</code> · <code>patient.ali</code> · <code>patient.hira</code>
          </p>
        </details>
      </div>
    </div>
  );
}
