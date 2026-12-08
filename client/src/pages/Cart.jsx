import './Cart.css';
import { Link, useNavigate } from 'react-router-dom';

const formatPrice = (value) =>
  `₹${Number(value || 0).toLocaleString('en-IN')}`;

const TrashIcon = () => (
  <svg
    viewBox="0 0 24 24"
    width="18"
    height="18"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M4 7h16" />
    <path d="M9 7V4.5h6V7" />
    <path d="M6.5 7l1 13h9l1-13" />
    <path d="M10 11v6M14 11v6" />
  </svg>
);

function Cart({ cart, products, updateQuantity, removeFromCart }) {
  const navigate = useNavigate();

  const cartProducts = cart
    .map((cartItem) => {
      const product = products.find((item) => item._id === cartItem.productId);
      return product ? { ...product, quantity: cartItem.quantity } : null;
    })
    .filter(Boolean);

  const totalQuantity = cartProducts.reduce((sum, p) => sum + p.quantity, 0);
  const totalPrice = cartProducts.reduce(
    (sum, p) => sum + Number(p.price) * p.quantity,
    0
  );
  const pieces = totalQuantity === 1 ? 'piece' : 'pieces';

  const handleCheckout = () => {
    navigate('/checkout', {
      state: {
        checkoutType: 'cart',
        cartProducts,
      },
    });
  };

  return (
    <main className="cart-page">
      <header className="cart-header">
        <h1>Shopping Bag</h1>
        {cartProducts.length > 0 && (
          <span className="cart-count">
            {totalQuantity} {pieces}
          </span>
        )}
      </header>

      {cartProducts.length === 0 ? (
        <section className="empty-cart">
          <div className="empty-mark" aria-hidden="true">
            <svg
              viewBox="0 0 48 48"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M10 16h28l-2.5 24h-23L10 16Z" />
              <path d="M17 20v-4a7 7 0 0 1 14 0v4" />
            </svg>
          </div>
          <h2>Your bag is empty</h2>
          <p>Pieces you add will wait for you here.</p>
          <Link className="btn-primary" to="/">
            Start shopping
          </Link>
        </section>
      ) : (
        <div className="cart-layout">
          <section className="cart-products" aria-label="Items in your bag">
            <ul className="cart-list">
              {cartProducts.map((product) => (
                <li key={product._id} className="cart-item">
                  <div className="cart-item-image">
                    <img
                      src={product.image || '/hero.png'}
                      alt={product.name}
                      loading="lazy"
                      onError={(e) => {
                        e.currentTarget.onerror = null;
                        e.currentTarget.src = '/hero.png';
                      }}
                    />
                  </div>

                  <div className="cart-item-body">
                    <div className="item-top">
                      <div className="item-title">
                        {product.category && (
                          <span className="cart-category">{product.category}</span>
                        )}
                        <h3>{product.name}</h3>
                        <p className="cart-unit-price">
                          {formatPrice(product.price)} each
                        </p>
                      </div>

                      <button
                        type="button"
                        className="remove-button"
                        onClick={() => removeFromCart(product._id)}
                        aria-label={`Remove ${product.name} from bag`}
                      >
                        <TrashIcon />
                        <span>Remove</span>
                      </button>
                    </div>

                    <div className="item-bottom">
                      <div
                        className="quantity-control"
                        role="group"
                        aria-label={`Quantity of ${product.name}`}
                      >
                        <button
                          type="button"
                          aria-label="Decrease quantity"
                          disabled={product.quantity <= 1}
                          onClick={() =>
                            updateQuantity(product._id, product.quantity - 1)
                          }
                        >
                          −
                        </button>
                        <span aria-live="polite">{product.quantity}</span>
                        <button
                          type="button"
                          aria-label="Increase quantity"
                          onClick={() =>
                            updateQuantity(product._id, product.quantity + 1)
                          }
                        >
                          +
                        </button>
                      </div>

                      <p className="cart-subtotal">
                        {formatPrice(Number(product.price) * product.quantity)}
                      </p>
                    </div>
                  </div>
                </li>
              ))}
            </ul>

            <Link className="continue-link" to="/">
              ← Add more pieces
            </Link>
          </section>

          <aside className="order-summary" aria-label="Order summary">
            <h2>Order Summary</h2>

            <dl className="summary-lines">
              <div className="summary-row">
                <dt>
                  Subtotal · {totalQuantity} {pieces}
                </dt>
                <dd>{formatPrice(totalPrice)}</dd>
              </div>
              <div className="summary-row">
                <dt>Delivery</dt>
                <dd>At checkout</dd>
              </div>
            </dl>

            <div className="summary-total">
              <span>Estimated total</span>
              <strong>{formatPrice(totalPrice)}</strong>
            </div>

            <button
              type="button"
              className="checkout-button"
              onClick={handleCheckout}
            >
              Proceed to Checkout
            </button>
            <p className="summary-note">
              Taxes and delivery details are confirmed on the next step.
            </p>
          </aside>
        </div>
      )}

      {cartProducts.length > 0 && (
        <div className="mobile-bar">
          <div>
            <span>Total</span>
            <strong>{formatPrice(totalPrice)}</strong>
          </div>
          <button type="button" onClick={handleCheckout}>
            Proceed Checkout
          </button>
        </div>
      )}
    </main>
  );
}

export default Cart;