import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import './AdminDashboard.css';
import Sidebar from '../components/Sidebar';
import API_BASE_URL from "../utils/api.js";

const ADMIN_STATS_URL = `${API_BASE_URL}/admin/stats`;

function AdminDashboard() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    totalProducts: 0,
    totalUsers: 0,
    totalOrders: 0,
  });

  useEffect(() => {
    let active = true;

    const verifyAdmin = async () => {
      try {
        const token = localStorage.getItem('adminToken');
        if (!token) {
          navigate('/auth/adminlogin', { replace: true });
          return;
        }

        const response = await fetch(ADMIN_STATS_URL, {
          method: 'GET',
          headers: {
            Authorization: `Bearer ${token}`,
          },
          credentials: 'include',
        });

        if (response.status === 401 || response.status === 403) {
          localStorage.removeItem('adminToken');
          navigate('/auth/adminlogin', { replace: true });
          return;
        }

        if (!response.ok) {
          throw new Error(`HTTP Error: ${response.status}`);
        }

        const data = await response.json();
        const payload = data?.stats || data || {};

        if (active) {
          setStats({
            totalProducts: Number(payload.totalProducts ?? 0),
            totalUsers: Number(payload.totalUsers ?? 0),
            totalOrders: Number(payload.totalOrders ?? 0),
          });
        }
      } catch (error) {
        console.error('Admin verification failed.', error);
        if (active) {
          navigate('/auth/adminlogin', { replace: true });
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    verifyAdmin();
    return () => {
      active = false;
    };
  }, [navigate]);

  if (loading) {
    return (
      <div className="admin-layout admin-loading-screen">
        <div className="admin-loading-box" role="status">
          <span className="admin-loading-brand">SHREE JEE</span>
          <p>Verifying administrator access…</p>
        </div>
      </div>
    );
  }

  return (
    <div className="admin-layout">
      <Sidebar />

      <main className="dashboard-content">
        <header className="dashboard-head">
          <div>
            <span className="dashboard-eyebrow">Atelier Overview</span>
            <h1 className="header">Admin Dashboard</h1>
          </div>
          <Link to="/" className="dashboard-store-link">
            View Live Storefront
          </Link>
        </header>

        <div className="dashboard-stats">
          <div className="stat-card">
            <span className="stat-label">Catalog</span>
            <h3>Total Products</h3>
            <p>{stats.totalProducts.toLocaleString('en-IN')}</p>
          </div>

          <div className="stat-card">
            <span className="stat-label">Patrons</span>
            <h3>Total Users</h3>
            <p>{stats.totalUsers.toLocaleString('en-IN')}</p>
          </div>

          <div className="stat-card">
            <span className="stat-label">Fulfillment</span>
            <h3>Total Orders</h3>
            <p>{stats.totalOrders.toLocaleString('en-IN')}</p>
          </div>
        </div>
      </main>
    </div>
  );
}

export default AdminDashboard;