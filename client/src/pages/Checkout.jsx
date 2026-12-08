import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import './Checkout.css';
import apiFetch from '../utils/apiFetch.js';
import API_BASE_URL from "../utils/api.js";

const formatPrice = (value) =>
  `₹${Number(value || 0).toLocaleString('en-IN')}`;

function Checkout({ products = [] }) {
  const location = useLocation();
  const navigate = useNavigate();

  const state = location.state || {};
  const productId = state.productId;
  const quantity = Number(state.quantity) || 1;
  const checkoutType = state.checkoutType;
  const cartProducts = Array.isArray(state.cartProducts) ? state.cartProducts : [];

  const selectedProduct = products.find((product) => product._id === productId);

  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    alternatePhone: '',
    landmark: '',
    address: '',
    area: '',
    city: '',
    state: '',
    pincode: '',
  });

  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const updateField = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errorMsg) setErrorMsg('');
    if (successMsg) setSuccessMsg('');
  };

  const grandTotal =
    checkoutType === 'cart'
      ? cartProducts.reduce(
          (total, product) =>
            total + Number(product.price || 0) * Number(product.quantity || 1),
          0
        )
      : selectedProduct
      ? Number(selectedProduct.price || 0) * quantity
      : 0;

  async function handleSubmit(event) {
    event.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    if (!/^[6-9]\d{9}$/.test(formData.phone)) {
      setErrorMsg('Please enter a valid 10-digit mobile number.');
      return;
    }

    if (formData.alternatePhone && !/^[6-9]\d{9}$/.test(formData.alternatePhone)) {
      setErrorMsg('Please enter a valid alternate mobile number.');
      return;
    }

    if (!/^[1-9][0-9]{5}$/.test(formData.pincode)) {
      setErrorMsg('Please enter a valid 6-digit PIN code.');
      return;
    }

    if (checkoutType === 'cart' && cartProducts.length === 0) {
      setErrorMsg('Your cart is empty.');
      return;
    }

    if (checkoutType !== 'cart' && !selectedProduct) {
      setErrorMsg('Product not found.');
      return;
    }

    const orderItem =
      checkoutType === 'cart'
        ? cartProducts.map((product) => ({
            productId: product._id,
            name: product.name,
            price: product.price,
            category: product.category,
            image: product.image,
            description: product.description,
            quantity: product.quantity,
          }))
        : [
            {
              productId: selectedProduct._id,
              name: selectedProduct.name,
              price: selectedProduct.price,
              category: selectedProduct.category,
              image: selectedProduct.image,
              description: selectedProduct.description,
              quantity,
            },
          ];

    const orderData = {
      customer: formData,
      items: orderItem,
      paymentMethod: 'COD',
    };

    const token = localStorage.getItem('token');
    if (!token) {
      setErrorMsg('Please login before placing an order.');
      return;
    }

    setSubmitting(true);
    try {
      const response = await apiFetch(`${API_BASE_URL}/order/orders`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(orderData),
      });

      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        setErrorMsg(data.message || 'Order could not be placed.');
        return;
      }

      setSuccessMsg('Order placed successfully.');
    } catch (error) {
      console.error(error);
      setErrorMsg('Could not place order. Please check your connection.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="checkout-page">
      <header className="checkout-header">
        <div>
          <span className="checkout-eyebrow">Shree Jee Atelier</span>
          <h2>Checkout Page</h2>
          <p className="checkout-welcome">Welcome to Shree Jee Checkout!</p>
        </div>
        <Link to="/cart" className="checkout-back-link">
          ← Back to Bag
        </Link>
      </header>

      {errorMsg && (
        <div className="checkout-banner error" role="alert">
          {errorMsg}
        </div>
      )}

      {successMsg && (
        <div className="checkout-banner success" role="status">
          <span>{successMsg}</span>
          <button
            type="button"
            className="checkout-inline-btn"
            onClick={() => navigate('/')}
          >
            Continue Shopping
          </button>
        </div>
      )}

      <div className="checkout-layout">
        <div className="checkout-left">
          <div className="checkout-products">
            <h3>Selected Pieces</h3>
            {checkoutType === 'cart' ? (
              cartProducts.length > 0 ? (
                <div className="checkout-items-grid">
                  {cartProducts.map((product) => (
                    <div key={product._id} className="checkout-product-card">
                      <img
                        src={product.image || '/hero.png'}
                        alt={product.name}
                        onError={(e) => {
                          e.currentTarget.onerror = null;
                          e.currentTarget.src = '/hero.png';
                        }}
                      />
                      <div className="checkout-product-info">
                        <h4>{product.name}</h4>
                        <p>Category: {product.category}</p>
                        <p>Price: {formatPrice(product.price)}</p>
                        <p>Quantity: {product.quantity}</p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="checkout-muted">No items in cart.</p>
              )
            ) : selectedProduct ? (
              <div className="checkout-product-card">
                <img
                  src={selectedProduct.image || '/hero.png'}
                  alt={selectedProduct.name}
                  onError={(e) => {
                    e.currentTarget.onerror = null;
                    e.currentTarget.src = '/hero.png';
                  }}
                />
                <div className="checkout-product-info">
                  <h4>{selectedProduct.name}</h4>
                  <p>Category: {selectedProduct.category}</p>
                  <p>Price: {formatPrice(selectedProduct.price)}</p>
                  <p>Quantity: {quantity}</p>
                  <p className="checkout-item-subtotal">
                    Total: {formatPrice(Number(selectedProduct.price) * quantity)}
                  </p>
                </div>
              </div>
            ) : (
              <p className="checkout-muted">Product not found.</p>
            )}
          </div>

          <form className="checkout-form" onSubmit={handleSubmit}>
            <h3>Delivery Address</h3>

            <div className="checkout-form-grid">
              <div className="checkout-field full-span">
                <label htmlFor="name">Full Name</label>
                <input
                  type="text"
                  id="name"
                  required
                  value={formData.name}
                  onChange={(e) => updateField('name', e.target.value)}
                />
              </div>

              <div className="checkout-field">
                <label htmlFor="phone">Mobile Number</label>
                <input
                  type="tel"
                  id="phone"
                  required
                  value={formData.phone}
                  maxLength={10}
                  onChange={(e) =>
                    updateField('phone', e.target.value.replace(/\D/g, '').slice(0, 10))
                  }
                />
              </div>

              <div className="checkout-field">
                <label htmlFor="alternatePhone">Alternate Phone (Optional)</label>
                <input
                  type="tel"
                  id="alternatePhone"
                  value={formData.alternatePhone}
                  maxLength={10}
                  onChange={(e) =>
                    updateField(
                      'alternatePhone',
                      e.target.value.replace(/\D/g, '').slice(0, 10)
                    )
                  }
                />
              </div>

              <div className="checkout-field full-span">
                <label htmlFor="address">House No. / Street Address</label>
                <input
                  type="text"
                  id="address"
                  required
                  value={formData.address}
                  onChange={(e) => updateField('address', e.target.value)}
                />
              </div>

              <div className="checkout-field">
                <label htmlFor="area">Area / Locality</label>
                <input
                  type="text"
                  id="area"
                  required
                  value={formData.area}
                  onChange={(e) => updateField('area', e.target.value)}
                />
              </div>

              <div className="checkout-field">
                <label htmlFor="landmark">Landmark (Optional)</label>
                <input
                  type="text"
                  id="landmark"
                  value={formData.landmark}
                  onChange={(e) => updateField('landmark', e.target.value)}
                />
              </div>

              <div className="checkout-field">
                <label htmlFor="city">City</label>
                <input
                  type="text"
                  id="city"
                  required
                  value={formData.city}
                  onChange={(e) => updateField('city', e.target.value)}
                />
              </div>

              <div className="checkout-field">
                <label htmlFor="state">State</label>
                <input
                  type="text"
                  id="state"
                  required
                  value={formData.state}
                  onChange={(e) => updateField('state', e.target.value)}
                />
              </div>

              <div className="checkout-field full-span">
                <label htmlFor="pincode">PIN Code</label>
                <input
                  type="text"
                  id="pincode"
                  required
                  maxLength={6}
                  value={formData.pincode}
                  onChange={(e) =>
                    updateField('pincode', e.target.value.replace(/\D/g, '').slice(0, 6))
                  }
                />
              </div>
            </div>

            <button type="submit" className="checkout-submit" disabled={submitting}>
              {submitting ? 'Placing Order…' : 'Place Order'}
            </button>
          </form>
        </div>

        <aside className="checkout-summary" aria-label="Order summary">
          <h3>Order Summary</h3>

          {checkoutType === 'cart' ? (
            cartProducts.map((product) => (
              <div key={product._id} className="summary-item-row">
                <div className="summary-item-left">
                  <h4>{product.name}</h4>
                  <p>
                    {formatPrice(product.price)} × {product.quantity}
                  </p>
                </div>
                <strong className="summary-item-sub">
                  {formatPrice(Number(product.price) * Number(product.quantity))}
                </strong>
              </div>
            ))
          ) : selectedProduct ? (
            <div className="summary-item-row">
              <div className="summary-item-left">
                <h4>{selectedProduct.name}</h4>
                <p>
                  {formatPrice(selectedProduct.price)} × {quantity}
                </p>
              </div>
              <strong className="summary-item-sub">
                {formatPrice(Number(selectedProduct.price) * quantity)}
              </strong>
            </div>
          ) : (
            <p className="summary-empty-note">No active items selected.</p>
          )}

          <div className="summary-meta-line">
            <span>Payment</span>
            <strong>Cash on Delivery (COD)</strong>
          </div>

          <div className="grand-total">
            <span>Grand Total</span>
            <strong>{formatPrice(grandTotal)}</strong>
          </div>
        </aside>
      </div>
    </main>
  );
}

export default Checkout;