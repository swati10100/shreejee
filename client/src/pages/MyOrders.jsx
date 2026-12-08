import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import './MyOrders.css';
import API_BASE_URL from "../utils/api.js";

const formatPrice = (value) =>
  `₹${Number(value || 0).toLocaleString('en-IN')}`;

function MyOrder() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    const fetchMyOrders = async () => {
      try {
        const token = localStorage.getItem('token');

        if (!token) {
          if (active) {
            setError('Please login to view your orders.');
          }
          return;
        }

        const response = await fetch(`${API_BASE_URL}/order/my-orders`, {
          method: 'GET',
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        const data = await response.json().catch(() => ({}));

        if (!response.ok || !data.success) {
          throw new Error(data.message || 'Unable to fetch orders.');
        }

        if (active) {
          setOrders(Array.isArray(data.orders) ? data.orders : []);
        }
      } catch (err) {
        console.error('Error fetching orders:', err);
        if (active) {
          setError(err.message || 'Unable to fetch orders.');
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    fetchMyOrders();

    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return (
      <main className="my-orders">
        <div className="my-orders-message" role="status">
          Loading your orders...
        </div>
      </main>
    );
  }

  if (error) {
    return (
      <main className="my-orders">
        <div className="my-orders-message error-message" role="alert">
          <p>{error}</p>
          <Link to="/auth/login" className="my-orders-action-link">
            Go to Login
          </Link>
        </div>
      </main>
    );
  }

  if (orders.length === 0) {
    return (
      <main className="my-orders">
        <div className="my-orders-message">
          <h2>No Orders Yet</h2>
          <p>You haven&apos;t placed any orders yet.</p>
          <Link to="/" className="my-orders-action-link">
            Start Shopping
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="my-orders">
      <div className="my-orders-heading">
        <div>
          <span className="my-orders-kicker">Shree Jee Atelier</span>
          <h2>My Orders</h2>
          <p>Track and manage your recent orders.</p>
        </div>
        <Link to="/" className="my-orders-action-link">
          Continue Shopping
        </Link>
      </div>

      <div className="orders-list">
        {orders.map((order) => {
          const statusClass = (order.status || 'placed')
            .toLowerCase()
            .replace(/\s+/g, '-');

          return (
            <div className="my-order-card" key={order._id}>
              <div className="my-order-header">
                <div className="my-order-id-box">
                  <h3>Order ID</h3>
                  <p>{order._id}</p>
                </div>

                <span className={`my-order-status ${statusClass}`}>
                  {order.status || 'Placed'}
                </span>
              </div>

              <div className="my-order-info">
                <p>
                  <strong>Order Date:</strong>{' '}
                  {order.createdAt
                    ? new Date(order.createdAt).toLocaleDateString('en-IN')
                    : '—'}
                </p>

                <p>
                  <strong>Payment:</strong> {order.paymentMethod || 'COD'}
                </p>
              </div>

              <div className="my-order-products">
                {order.items?.map((item, index) => (
                  <div
                    className="my-order-product"
                    key={item.productId || item._id || index}
                  >
                    <img
                      src={item.image || '/hero.png'}
                      alt={item.name}
                      onError={(e) => {
                        e.currentTarget.onerror = null;
                        e.currentTarget.src = '/hero.png';
                      }}
                    />

                    <div className="my-order-product-details">
                      <h4>{item.name}</h4>
                      {item.category && <p>Category: {item.category}</p>}
                      <p>Price: {formatPrice(item.price)}</p>
                      <p>Quantity: {item.quantity}</p>
                    </div>

                    <strong className="my-order-item-total">
                      {formatPrice(Number(item.price || 0) * Number(item.quantity || 1))}
                    </strong>
                  </div>
                ))}
              </div>

              <div className="my-order-footer">
                <span>Total Amount</span>
                <h3>{formatPrice(order.totalAmount)}</h3>
              </div>
            </div>
          );
        })}
      </div>
    </main>
  );
}

export default MyOrder;