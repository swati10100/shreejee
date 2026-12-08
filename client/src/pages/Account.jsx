import './Account.css';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import API_BASE_URL from "../utils/api.js";


const NAV_ITEMS = [
  {
    id: 'My Profile',
    label: 'My Profile',
    subtitle: 'Your personal details and membership overview',
    icon: (
      <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <circle cx="12" cy="8" r="4" />
        <path d="M5 20a7 7 0 0 1 14 0" />
      </svg>
    ),
  },
  {
    id: 'My Orders',
    label: 'My Orders',
    subtitle: 'Track your sarees, kurtis, and past purchases',
    icon: (
      <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M5 8h14l-1.2 12H6.2L5 8Z" />
        <path d="M9 8V6.5a3 3 0 0 1 6 0V8" />
      </svg>
    ),
  },
  {
    id: 'Saved Addresses',
    label: 'Saved Addresses',
    subtitle: 'Manage your delivery locations for faster checkout',
    icon: (
      <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M12 21s-6-5.3-6-10a6 6 0 1 1 12 0c0 4.7-6 10-6 10Z" />
        <circle cx="12" cy="11" r="2.2" />
      </svg>
    ),
  },
];

function Account() {
  const [activeSection, setActiveSection] = useState('My Profile');
  const [loggingOut, setLoggingOut] = useState(false);

  const userName = localStorage.getItem('userName');
  const userEmail = localStorage.getItem('userEmail');
  const isLoggedIn = Boolean(userName || userEmail);

  const navigate = useNavigate();

  const currentTab = NAV_ITEMS.find((item) => item.id === activeSection) || NAV_ITEMS[0];

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      const response = await fetch(`${API_BASE_URL}/auth/logout`, {
        method: 'POST',
        credentials: 'include',
      });
      const data = await response.json();
      console.log(data.message);
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      localStorage.removeItem('token');
      localStorage.removeItem('userName');
      localStorage.removeItem('userEmail');
      setLoggingOut(false);
      navigate('/auth/login', { replace: true });
    }
  };

  return (
    <main className="account-page">
      <div className="account-container">
        <aside className="account-sidebar" aria-label="Account menu">
          <div className="account-member-card">
            <div className="account-avatar" aria-hidden="true">
              {userName ? userName.charAt(0).toUpperCase() : 'SJ'}
            </div>
            <div className="account-member-meta">
              <span className="account-badge">Shree Jee Patron</span>
              <h2>{userName || 'Guest Member'}</h2>
              {userEmail && <p className="account-member-email">{userEmail}</p>}
            </div>
          </div>

          <nav>
            {NAV_ITEMS.map((item) => (
              <button
                type="button"
                key={item.id}
                className={activeSection === item.id ? 'active' : ''}
                aria-current={activeSection === item.id ? 'page' : undefined}
                onClick={() => setActiveSection(item.id)}
              >
                <span className="account-nav-icon">{item.icon}</span>
                <span>{item.label}</span>
              </button>
            ))}

            <button
              type="button"
              className="logout-btn"
              disabled={loggingOut}
              onClick={handleLogout}
            >
              <span className="account-nav-icon">
                <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                  <polyline points="16 17 21 12 16 7" />
                  <line x1="21" y1="12" x2="9" y2="12" />
                </svg>
              </span>
              <span>{loggingOut ? 'Signing out…' : 'Logout'}</span>
            </button>
          </nav>
        </aside>

        <section className="account-content">
          <header className="account-header">
            <span className="account-eyebrow">Member Atelier</span>
            <h1>{currentTab.label}</h1>
            <p className="account-subtitle">{currentTab.subtitle}</p>
          </header>

          {!isLoggedIn && (
            <div className="account-guest-banner">
              <div>
                <h3>Sign in to unlock your wardrobe history</h3>
                <p>Access saved sarees, order updates, and express delivery addresses.</p>
              </div>
              <div className="account-guest-actions">
                <Link to="/auth/login" className="account-btn-primary">Sign In</Link>
                <Link to="/auth/register" className="account-btn-secondary">Create Account</Link>
              </div>
            </div>
          )}

          {activeSection === 'My Profile' && (
            <div className="profile-details">
              <h2>Personal Information</h2>
              <div className="info-grid">
                <div className="info-tile">
                  <span className="info-label">Full Name</span>
                  <p className="info-value">{userName || 'Not available'}</p>
                </div>
                <div className="info-tile">
                  <span className="info-label">Email Address</span>
                  <p className="info-value">{userEmail || 'Not available'}</p>
                </div>
                <div className="info-tile">
                  <span className="info-label">Membership Tier</span>
                  <p className="info-value">Shree Jee Heritage Circle</p>
                </div>
                <div className="info-tile">
                  <span className="info-label">Preferred Storefront</span>
                  <p className="info-value">India (INR ₹)</p>
                </div>
              </div>
            </div>
          )}

          {activeSection === 'My Orders' && (
            <div className="orders-section">
              <div className="empty-state-card">
                <div className="empty-state-icon" aria-hidden="true">
                  <svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M5 8h14l-1.2 12H6.2L5 8Z" />
                    <path d="M9 8V6.5a3 3 0 0 1 6 0V8" />
                  </svg>
                </div>
                <h2>No orders placed yet</h2>
                <p>When you order handwoven sarees or kurtis, their live status and invoices will appear here.</p>
                <Link to="/#products" className="account-btn-primary">Explore Collection</Link>
              </div>
            </div>
          )}

          {activeSection === 'Saved Addresses' && (
            <div className="addresses-section">
              <div className="empty-state-card">
                <div className="empty-state-icon" aria-hidden="true">
                  <svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M12 21s-6-5.3-6-10a6 6 0 1 1 12 0c0 4.7-6 10-6 10Z" />
                    <circle cx="12" cy="11" r="2.2" />
                  </svg>
                </div>
                <h2>No saved delivery addresses</h2>
                <p>Your delivery address will be saved automatically during checkout for seamless future orders.</p>
                <Link to="/cart" className="account-btn-secondary">View Shopping Bag</Link>
              </div>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}

export default Account;