import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import './Register.css'; // Login aur Register ka design same hai, isliye ek hi CSS
import API_BASE_URL from "../utils/api.js";

const API_URL = `${API_BASE_URL}/auth/login`;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const EyeIcon = ({ off }) => (
  <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M2 12s3.6-6.5 10-6.5S22 12 22 12s-3.6 6.5-10 6.5S2 12 2 12Z" />
    <circle cx="12" cy="12" r="3" />
    {off && <path d="M4 4l16 16" />}
  </svg>
);

function Field({ id, label, error, children }) {
  return (
    <div className={error ? 'rg-field has-error' : 'rg-field'}>
      <label htmlFor={id}>{label}</label>
      {children}
      {error && (
        <p className="rg-error" id={`${id}-error`}>
          {error}
        </p>
      )}
    </div>
  );
}

function Login() {
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const navigate = useNavigate();

  function handleChange(field) {
    return (e) => {
      setFormData({ ...formData, [field]: e.target.value });
      if (errors[field]) setErrors({ ...errors, [field]: '' });
      if (serverError) setServerError('');
    };
  }

  function validate() {
    const next = {};
    const email = formData.email.trim();

    if (!email) next.email = 'Please enter your email.';
    else if (!EMAIL_RE.test(email)) next.email = 'Please enter a valid email address.';

    if (!formData.password) next.password = 'Please enter your password.';

    return next;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError('');

    const found = validate();
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    setSubmitting(true);
    try {
      const response = await fetch(API_URL, {
        method: 'POST',
        credentials:'include',
        headers: {
          // pehle "ContentType" likha tha, jisse server JSON padh nahi paata tha
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: formData.email.trim(),
          password: formData.password,
        }),
      });

      const data = await response.json().catch(() => ({}));

      // pehle `!response` tha, jo kabhi true nahi hota. Sahi check `!response.ok` hai
      if (!response.ok) {
        setServerError(data.message || 'Login failed. Please check your details.');
        return;
      }

      if (!data.token) {
        setServerError('Login succeeded but no token was received. Please try again.');
        return;
      }

      localStorage.setItem('token', data.token);
      localStorage.setItem("userName",data.name);
      localStorage.setItem("userEmail", data.email);
      navigate('/'); // back to homepage
    } catch (error) {
      console.error('Login failed.', error);
      setServerError('Could not reach the server. Please check your connection and try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="rg-page">
      <aside className="rg-aside">
        <p className="rg-brand">SHREE JEE</p>
        <div>
          <h2>
            Welcome <em>back</em>.
          </h2>
          <p>Sign in to continue exploring our sarees and kurtis.</p>
        </div>
      </aside>

      <section className="rg-panel">
        <div className="rg-card">
          <h1>Login</h1>
          <p className="rg-lead">Enter your details to continue.</p>

          {serverError && (
            <div className="rg-banner" role="alert">
              {serverError}
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate>
            <Field id="email" label="Email" error={errors.email}>
              <input
                type="email"
                id="email"
                autoComplete="email"
                placeholder="you@example.com"
                value={formData.email}
                onChange={handleChange('email')}
                aria-invalid={Boolean(errors.email)}
                aria-describedby={errors.email ? 'email-error' : undefined}
              />
            </Field>

            <Field id="password" label="Password" error={errors.password}>
              <div className="rg-input-wrap">
                <input
                  type={showPassword ? 'text' : 'password'}
                  id="password"
                  autoComplete="current-password"
                  placeholder="Enter your password"
                  value={formData.password}
                  onChange={handleChange('password')}
                  aria-invalid={Boolean(errors.password)}
                  aria-describedby={errors.password ? 'password-error' : undefined}
                />
                <button
                  type="button"
                  className="rg-eye"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  <EyeIcon off={showPassword} />
                </button>
              </div>
            </Field>

            <button type="submit" className="rg-submit" disabled={submitting}>
              {submitting ? 'Logging in…' : 'Login'}
            </button>
          </form>

          <p className="rg-switch">
            New to Shree Jee? <Link to="/auth/register">Create an account</Link>
          </p>
        </div>
      </section>
    </main>
  );
}

export default Login;