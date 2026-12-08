import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import './AdminLogin.css';
import LoadingSpinner from './LoadingSpinner.jsx';
import API_BASE_URL from "../utils/api.js";

const ADMIN_LOGIN_URL = `${API_BASE_URL}/admin/login`;

const EyeIcon = ({ off }) => (
  <svg
    viewBox="0 0 24 24"
    width="20"
    height="20"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M2 12s3.6-6.5 10-6.5S22 12 22 12s-3.6 6.5-10 6.5S2 12 2 12Z" />
    <circle cx="12" cy="12" r="3" />
    {off && <path d="M4 4l16 16" />}
  </svg>
);

function AdminLogin() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    const cleanEmail = email.trim();
    if (!cleanEmail || !password) {
      setErrorMsg('Please enter both admin email and password.');
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch(ADMIN_LOGIN_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({ email: cleanEmail, password }),
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok || !data.success) {
        setErrorMsg(data.message || 'Invalid admin credentials.');
        return;
      }

      if (data.admin?.role !== 'admin') {
        setErrorMsg('Access denied. Administrator privileges required.');
        return;
      }

      if (!data.adminToken) {
        setErrorMsg('Authentication token missing from server response.');
        return;
      }

      localStorage.setItem('adminToken', data.adminToken);
      navigate('/admin/dashboard', { replace: true });
    } catch (error) {
      console.error('Login error:', error);
      setErrorMsg('Could not reach the server. Please check your connection and try again.');
    } finally {
      setSubmitting(false);
    }
  };
  if(submitting) {
    return <LoadingSpinner/>
  }

  return (
    <main className="admin-login">
      <div className="admin-login-card">
        <div className="admin-login-header">
          <span className="admin-brand">SHREE JEE</span>
          <span className="admin-badge">Restricted Portal</span>
          <h1 className="heading">Admin Login</h1>
          <p className="admin-subtitle">
            Sign in to manage products, inventory, and customer orders.
          </p>
        </div>

        {errorMsg && (
          <div className="admin-error-banner" role="alert">
            {errorMsg}
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate>
          <div className="admin-field">
            <label htmlFor="email">Email</label>
            <input
              type="email"
              id="email"
              autoComplete="username"
              placeholder="Enter admin email"
              required
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (errorMsg) setErrorMsg('');
              }}
            />
          </div>

          <div className="admin-field">
            <label htmlFor="password">Password</label>
            <div className="admin-input-wrap">
              <input
                type={showPassword ? 'text' : 'password'}
                id="password"
                autoComplete="current-password"
                placeholder="Enter password"
                required
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (errorMsg) setErrorMsg('');
                }}
              />
              <button
                type="button"
                className="admin-eye"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                <EyeIcon off={showPassword} />
              </button>
            </div>
          </div>

          <button type="submit" className="admin-submit-btn" disabled={submitting}>
            {submitting ? 'Signing in…' : 'Login to Dashboard'}
          </button>
        </form>

        <div className="admin-footer-link">
          <Link to="/">Return to Shree Jee Storefront</Link>
        </div>
      </div>
    </main>
  );
}

export default AdminLogin;