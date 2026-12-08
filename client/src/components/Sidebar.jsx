import { NavLink, useNavigate } from 'react-router-dom';
import './Sidebar.css';

const NAV_ITEMS = [
  { to: '/', label: 'Storefront', end: true },
  { to: '/admin/dashboard', label: 'Dashboard' },
  { to: '/admin/products', label: 'Products' },
  { to: '/admin/orders', label: 'Orders' },
  { to: '/admin/users', label: 'Users' },
  { to: '/admin/add-product', label: 'Add Product' },
];

function Sidebar() {
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem('adminToken');
    navigate('/auth/adminlogin', { replace: true });
  };

  return (
    <aside className="sidebar" aria-label="Admin navigation">
      <div className="sidebar-brand">
        <span className="sidebar-kicker">Admin Atelier</span>
        <h2>SHREE JEE</h2>
      </div>

      <nav className="sidebar-nav">
        <ul className="sidebar-list">
          {NAV_ITEMS.map((item) => (
            <li key={item.to} className="sidebar-item">
              <NavLink
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  isActive ? 'sidebar-link active' : 'sidebar-link'
                }
              >
                <span className="sidebar-dot" aria-hidden="true" />
                <span>{item.label}</span>
              </NavLink>
            </li>
          ))}
        </ul>

        <div className="sidebar-footer">
          <button
            type="button"
            className="sidebar-logout"
            onClick={handleLogout}
          >
            Logout
          </button>
        </div>
      </nav>
    </aside>
  );
}

export default Sidebar;
