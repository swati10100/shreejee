import { useState } from 'react';
import { Link } from 'react-router-dom';
import './Register.css';
import API_BASE_URL from "../utils/api.js";

const API_URL = `${API_BASE_URL}/auth/register`;
const MIN_PASSWORD = 6; // backend ka rule alag ho to yahan badal do
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const STRENGTH_LABELS = ['Very weak', 'Weak', 'Fair', 'Good', 'Strong'];

function getStrength(password) {
  let score = 0;
  if (password.length >= 8) score++;
  if (/[a-z]/.test(password) && /[A-Z]/.test(password)) score++;
  if (/\d/.test(password)) score++;
  if (/[^A-Za-z0-9]/.test(password)) score++;
  return score;
}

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

function Register() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
  });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [registeredName, setRegisteredName] = useState('');
  const [hasSessionToken, setHasSessionToken] = useState(false);

  function handleChange(field) {
    return (e) => {
      setFormData((prev) => ({ ...prev, [field]: e.target.value }));
      if (errors[field]) setErrors((prev) => ({ ...prev, [field]: '' }));
      if (serverError) setServerError('');
    };
  }

  function validate() {
    const next = {};
    const name = formData.name.trim();
    const email = formData.email.trim();

    if (!name) next.name = 'Please enter your name.';
    if (!email) next.email = 'Please enter your email.';
    else if (!EMAIL_RE.test(email)) next.email = 'Please enter a valid email address.';

    if (!formData.password) next.password = 'Please create a password.';
    else if (formData.password.length < MIN_PASSWORD)
      next.password = `Password must be at least ${MIN_PASSWORD} characters.`;

    if (!formData.confirmPassword) next.confirmPassword = 'Please confirm your password.';
    else if (formData.password !== formData.confirmPassword)
      next.confirmPassword = 'Passwords do not match.';

    return next;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError('');

    const found = validate();
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    const cleanName = formData.name.trim();
    const cleanEmail = formData.email.trim();

    setSubmitting(true);
    try {
      const response = await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          name: cleanName,
          email: cleanEmail,
          password: formData.password,
        }),
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        setServerError(data.message || 'Registration failed. Please try again.');
        return;
      }

      const resolvedName = data.user?.name || data.name || cleanName;
      const resolvedEmail = data.user?.email || data.email || cleanEmail;

      localStorage.setItem('userName', resolvedName);
      localStorage.setItem('userEmail', resolvedEmail);
      if (data.token) {
        localStorage.setItem('token', data.token);
        setHasSessionToken(true);
      } else {
        setHasSessionToken(false);
      }

      setRegisteredName(resolvedName);
    } catch (error) {
      console.error('Registration failed.', error);
      setServerError('Could not reach the server. Please check your connection and try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const strength = getStrength(formData.password);

  return (
    <main className="rg-page">
      <aside className="rg-aside">
        <p className="rg-brand">SHREE JEE</p>
        <div>
          <h2>
            Begin your <em>Shree Jee</em> journey.
          </h2>
          <p>Create an account to explore our sarees and kurtis, made for your most beautiful moments.</p>
        </div>
      </aside>

      <section className="rg-panel">
        <div className="rg-card">
          {registeredName ? (
            <div className="rg-success" role="status">
              <div className="rg-check" aria-hidden="true">
                <svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M5 12.5l4.5 4.5L19 7.5" />
                </svg>
              </div>
              <h1>Welcome, {registeredName}</h1>
              <p>Your account has been created and linked to your Shree Jee profile.</p>
              {hasSessionToken ? (
                <Link className="rg-submit" to="/account">Go to my account</Link>
              ) : (
                <Link className="rg-submit" to="/auth/login">Continue to login</Link>
              )}
              <Link className="rg-alt-link" to="/">Back to shop</Link>
            </div>
          ) : (
            <>
              <span className="rg-eyebrow">New Patron</span>
              <h1>Create account</h1>
              <p className="rg-lead">Just a few details and you are in.</p>

              {serverError && (
                <div className="rg-banner" role="alert">
                  {serverError}
                </div>
              )}

              <form onSubmit={handleSubmit} noValidate>
                <Field id="name" label="Full name" error={errors.name}>
                  <input
                    type="text"
                    id="name"
                    autoComplete="name"
                    placeholder="Enter your name"
                    value={formData.name}
                    onChange={handleChange('name')}
                    aria-invalid={Boolean(errors.name)}
                    aria-describedby={errors.name ? 'name-error' : undefined}
                  />
                </Field>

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
                      autoComplete="new-password"
                      placeholder={`At least ${MIN_PASSWORD} characters`}
                      value={formData.password}
                      onChange={handleChange('password')}
                      aria-invalid={Boolean(errors.password)}
                      aria-describedby={errors.password ? 'password-error' : undefined}
                    />
                    <button
                      type="button"
                      className="rg-eye"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                    >
                      <EyeIcon off={showPassword} />
                    </button>
                  </div>

                  {formData.password && (
                    <div className="rg-meter" aria-live="polite">
                      <div className={`rg-bars lvl-${strength}`}>
                        <span /><span /><span /><span />
                      </div>
                      <small>{STRENGTH_LABELS[strength]}</small>
                    </div>
                  )}
                </Field>

                <Field id="confirmPassword" label="Confirm password" error={errors.confirmPassword}>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    id="confirmPassword"
                    autoComplete="new-password"
                    placeholder="Re-enter your password"
                    value={formData.confirmPassword}
                    onChange={handleChange('confirmPassword')}
                    aria-invalid={Boolean(errors.confirmPassword)}
                    aria-describedby={errors.confirmPassword ? 'confirmPassword-error' : undefined}
                  />
                </Field>

                <button type="submit" className="rg-submit" disabled={submitting}>
                  {submitting ? 'Creating account…' : 'Create account'}
                </button>
              </form>

              <p className="rg-switch">
                Already have an account? <Link to="/auth/login">Log in</Link>
              </p>
            </>
          )}
        </div>
      </section>
    </main>
  );
}

export default Register;