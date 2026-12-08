import Checkout from './pages/Checkout.jsx';
import { useEffect, useState } from 'react';
import { Routes, Route, Link, useNavigate, useLocation } from 'react-router-dom';
import './App.css';
import ProductDetails from './pages/ProductDetails.jsx';
import Cart from './pages/Cart.jsx';
import Register from './pages/Register.jsx';
import Login from './pages/Login.jsx';
import Account from './pages/Account.jsx';
import AdminDashboard from './pages/AdminDashboard.jsx';
import AdminLogin from './pages/AdminLogin.jsx';
import AdminProducts from './pages/AdminProducts.jsx';
import AdminAddProduct from './pages/AdminAddProduct.jsx';
import AdminOrders from './pages/AdminOrders.jsx';

import MyOrder from './pages/MyOrders.jsx';

const API_URL = `${API_BASE_URL}/products`;

import API_BASE_URL from './utils/api.js'

/*
  LIVE IMAGES: yahan online image ke URL paste karo (Unsplash, Pexels, apna CDN, kuch bhi).
  Example:
  hero: 'https://images.unsplash.com/photo-XXXXXXXX?auto=format&fit=crop&w=2000&q=80'
  Khaali chhodoge to automatically ye use hoga:
    hero -> /hero.png, baaki sab -> aapke products ki images.
*/
const IMAGES = {
  hero: '',
  heroInset: '',
  sarees: '',
  kurtis: '',
};

// Footer ke liye. Khaali chhodo to chhup jayega.
const CONTACT = { email: '', phone: '' };

const formatPrice = (value) => `₹${Number(value || 0).toLocaleString('en-IN')}`;

const COLLECTIONS = [
  { id: 'sarees', title: 'Sarees', subtitle: 'Handloom, silk & festive drapes', match: /saree/i },
  { id: 'kurtis', title: 'Kurtis', subtitle: 'Everyday grace & embroidered silhouettes', match: /kurti/i },
];

const withFallback = (src) => (event) => {
  event.currentTarget.onerror = null;
  event.currentTarget.src = src;
};

function App() {
  const [products, setProducts] = useState([]);
  const [productsLoaded, setProductsLoaded] = useState(false);
  const [showNavbar, setShowNavbar] = useState(true);
  const [menuOpen, setMenuOpen] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [addedId, setAddedId] = useState(null);

  const [cart, setCart] = useState(() => {
    try {
      const savedCart = localStorage.getItem('cart');
      const parsedCart = savedCart ? JSON.parse(savedCart) : [];
      return Array.isArray(parsedCart) ? parsedCart : [];
    } catch (error) {
      console.error('Saved cart is invalid:', error);
      localStorage.removeItem('cart');
      return [];
    }
  });

  const navigate = useNavigate();
  const location = useLocation();
  const isAdminRoute = location.pathname.startsWith('/admin');

  function addToCart(productId) {
    setCart((prev) => {
      const existing = prev.find((item) => item.productId === productId);
      if (!existing) {
        return [...prev, { productId, quantity: 1 }];
      }
      return prev.map((item) =>
        item.productId === productId
          ? { productId, quantity: item.quantity + 1 }
          : item
      );
    });
  }

  function updateQuantity(productId, newQuantity) {
    setCart((prev) =>
      prev.map((item) =>
        item.productId === productId ? { ...item, quantity: newQuantity } : item
      )
    );
  }

  function removeFromCart(productId) {
    setCart((prev) => prev.filter((item) => item.productId !== productId));
  }

  function handleQuickAdd(event, productId) {
    event.stopPropagation();
    addToCart(productId);
    setAddedId(productId);
    setTimeout(() => {
      setAddedId((current) => (current === productId ? null : current));
    }, 1500);
  }

  function openProduct(productId) {
    navigate(`/product/${productId}`);
  }

  function pickCollection(category) {
    if (category) setSelectedCategory(category);
    document.getElementById('products')?.scrollIntoView({ behavior: 'smooth' });
  }

  const categories = [...new Set(products.map((product) => product.category).filter(Boolean))];

  const filteredProducts =
    selectedCategory === 'All'
      ? products
      : products.filter((product) => product.category === selectedCategory);

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  const collections = COLLECTIONS.map((c) => {
    const sample = products.find((p) => c.match.test(p.category || ''));
    return {
      ...c,
      image: IMAGES[c.id] || sample?.image,
      category: sample?.category,
    };
  });

  const heroImage = IMAGES.hero || '/hero.png';
  const insetImage = IMAGES.heroInset || products[0]?.image;

  useEffect(() => {
    localStorage.setItem('cart', JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    let timer;
    const handleScroll = () => {
      if (window.scrollY <= 10) {
        setShowNavbar(true);
        clearTimeout(timer);
        return;
      }
      setShowNavbar(false);
      setMenuOpen(false);
      clearTimeout(timer);
      timer = setTimeout(() => setShowNavbar(true), 1800);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', handleScroll);
      clearTimeout(timer);
    };
  }, []);

  useEffect(() => {
    fetch(API_URL)
      .then((res) => res.json())
      .then((data) => setProducts(data.products || []))
      .catch((error) => console.error('Products load nahi hue.', error))
      .finally(() => setProductsLoaded(true));
  }, []);

  const userName = localStorage.getItem('userName');

  return (
    <>
      {!isAdminRoute && (
        <nav
          className={showNavbar ? 'navbar visible' : 'navbar hidden'}
          aria-label="Primary navigation"
        >
          <Link to="/" className="brand" onClick={() => setMenuOpen(false)}>
            SHREE JEE
          </Link>

          <div className={menuOpen ? 'nav-links open' : 'nav-links'}>
            <Link to="/" onClick={() => setMenuOpen(false)}>Home</Link>
            <a href="/#sarees" onClick={() => setMenuOpen(false)}>Sarees</a>
            <a href="/#kurtis" onClick={() => setMenuOpen(false)}>Kurtis</a>
            <a href="/#contact" onClick={() => setMenuOpen(false)}>Contact</a>
          </div>

          <div className="nav-actions">
            <Link
              to="/cart"
              className="bag-link"
              aria-label={`Shopping bag, ${cartCount} items`}
            >
              <svg
                viewBox="0 0 24 24"
                width="20"
                height="20"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M5 8h14l-1.2 12H6.2L5 8Z" />
                <path d="M9 8V6.5a3 3 0 0 1 6 0V8" />
              </svg>
              <span>Bag</span>
              {cartCount > 0 && <b className="bag-count">{cartCount}</b>}
            </Link>
            <Link
              to="/my-orders"
              className="orders-link"
              aria-label="My Orders"
              title="My Orders"
              onClick={() => setMenuOpen(false)}
            >
              <svg
                viewBox="0 0 24 24"
                width="21"
                height="21"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.7"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <rect x="5" y="3" width="14" height="18" rx="2" />
                <path d="M9 8h6" />
                <path d="M9 12h6" />
                <path d="M9 16h4" />
              </svg>
            </Link>
            <button
              type="button"
              className="profile-icon"
              aria-label={userName ? `Account for ${userName}` : 'Account'}
              onClick={() => {
                setMenuOpen(false);
                navigate('/account');
              }}
            >
              <span id="profile-icon-letter">
                {userName ? userName.charAt(0).toUpperCase() : '?'}
              </span>
            </button>

            <button
              type="button"
              className="menu-toggle"
              aria-label="Menu"
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen((open) => !open)}
            >
              <span />
              <span />
              <span />
            </button>
          </div>
        </nav>
      )}

      <Routes>
        <Route
          path="/"
          element={
            <main className="landing">
              {/* ---------- Hero ---------- */}
              <section className="hero">
                <img
                  className="hero-bg"
                  src={heroImage}
                  alt="Shree Jee festive ethnic wear"
                  onError={withFallback('/hero.png')}
                />
                <div className="hero-shade" />
                <div className="hero-frame" aria-hidden="true" />

                <div className="hero-inner">
                  <div className="hero-text">
                    <p className="hero-kicker">Timeless Indian elegance</p>
                    <h1>Tradition, <em>woven</em> with grace.</h1>
                    <p className="hero-sub">
                      Discover sarees and kurtis crafted for your most beautiful moments.
                    </p>
                    <div className="hero-actions">
                      <a className="btn btn-gold" href="#collections">Explore collection</a>
                      <a className="link-light" href="#products">Shop all pieces</a>
                    </div>
                  </div>

                  {insetImage && (
                    <figure className="hero-inset">
                      <img
                        src={insetImage}
                        alt="Featured weave detail"
                        onError={withFallback('/hero.png')}
                      />
                    </figure>
                  )}
                </div>
              </section>

              {/* ---------- Collections ---------- */}
              <section id="collections" className="section">
                <div className="section-head">
                  <div>
                    <span className="eyebrow">Curated edits</span>
                    <h2>The collections</h2>
                  </div>
                  <p>Two ways to dress for the moments that matter.</p>
                </div>

                <div className="collection-grid">
                  {collections.map((c) => (
                    <button
                      type="button"
                      key={c.id}
                      id={c.id}
                      className="collection-tile"
                      onClick={() => pickCollection(c.category)}
                    >
                      {c.image && (
                        <img
                          src={c.image}
                          alt={c.title}
                          loading="lazy"
                          onError={withFallback('/hero.png')}
                        />
                      )}
                      <span className="tile-label">
                        <span className="tile-copy">
                          <span className="tile-name">{c.title}</span>
                          <span className="tile-sub">{c.subtitle}</span>
                        </span>
                        <span className="tile-cta">Shop {c.title.toLowerCase()}</span>
                      </span>
                    </button>
                  ))}
                </div>
              </section>

              {/* ---------- Products ---------- */}
              <section id="products" className="section section-elevated">
                <div className="section-head">
                  <div>
                    <span className="eyebrow">Handpicked arrivals</span>
                    <h2>Featured pieces</h2>
                  </div>
                  <p>Woven textures, rich tones, and effortless everyday drape.</p>
                </div>

                <div className="categories" role="group" aria-label="Filter by category">
                  <button
                    type="button"
                    className={selectedCategory === 'All' ? 'chip active' : 'chip'}
                    onClick={() => setSelectedCategory('All')}
                  >
                    All
                  </button>
                  {categories.map((category) => (
                    <button
                      type="button"
                      key={category}
                      className={selectedCategory === category ? 'chip active' : 'chip'}
                      onClick={() => setSelectedCategory(category)}
                    >
                      {category}
                    </button>
                  ))}
                </div>

                {!productsLoaded && <p className="status-msg">Loading collection…</p>}
                {productsLoaded && filteredProducts.length === 0 && (
                  <p className="status-msg">
                    No pieces found here yet. Please check your internet connection 🌐.{' '}
                    <a href="https://google.com" className="learn-more">
                      Learn more
                    </a>
                  </p>
                )}

                <div className="product-grid">
                  {filteredProducts.map((product) => (
                    <article
                      className="product-card"
                      key={product._id}
                      onClick={() => openProduct(product._id)}
                    >
                      <div className="product-image">
                        <img
                          src={product.image}
                          alt={product.name}
                          loading="lazy"
                          onError={withFallback('/hero.png')}
                        />
                        {product.category && (
                          <span className="product-tag">{product.category}</span>
                        )}
                      </div>
                      <div className="product-info">
                        <h3>{product.name}</h3>
                        <div className="product-row">
                          <p className="product-price">{formatPrice(product.price)}</p>
                          <button
                            type="button"
                            className={addedId === product._id ? 'add-icon added' : 'add-icon'}
                            aria-label={
                              addedId === product._id
                                ? `${product.name} added to bag`
                                : `Add ${product.name} to bag`
                            }
                            onClick={(e) => handleQuickAdd(e, product._id)}
                          >
                            {addedId === product._id ? (
                              <svg
                                viewBox="0 0 24 24"
                                width="20"
                                height="20"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="2.4"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                aria-hidden="true"
                              >
                                <path d="M5 12.5l4.5 4.5L19 7.5" />
                              </svg>
                            ) : (
                              <svg
                                viewBox="0 0 24 24"
                                width="20"
                                height="20"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="2.2"
                                strokeLinecap="round"
                                aria-hidden="true"
                              >
                                <path d="M12 5v14M5 12h14" />
                              </svg>
                            )}
                          </button>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              </section>

              {/* ---------- Footer ---------- */}
              <footer id="contact" className="footer">
                <div>
                  <p className="footer-brand">SHREE JEE</p>
                  <p className="footer-note">Sarees and kurtis for your most beautiful moments.</p>
                </div>
                <div className="footer-contact">
                  {CONTACT.email && <a href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a>}
                  {CONTACT.phone && <a href={`tel:${CONTACT.phone}`}>{CONTACT.phone}</a>}
                </div>
                <p className="footer-legal">© {new Date().getFullYear()} Shree Jee</p>
              </footer>
            </main>
          }
        />

        <Route path="/product/:id" element={<ProductDetails addToCart={addToCart} />} />
        <Route
          path="/cart"
          element={
            <Cart
              cart={cart}
              products={products}
              updateQuantity={updateQuantity}
              removeFromCart={removeFromCart}
              addToCart={addToCart}
            />
          }
        />
        <Route path="/checkout" element={<Checkout cart={cart} products={products} />} />
        <Route path="/auth/register" element={<Register />} />
        <Route path="/auth/login" element={<Login />} />
        <Route path="/account" element={<Account />} />
        <Route path="/auth/adminlogin" element={<AdminLogin />} />
        <Route path="/admin/dashboard" element={<AdminDashboard />} />
        <Route path="/admin/products" element={<AdminProducts />} />
        <Route path="/admin/add-product" element={<AdminAddProduct />} />
        <Route path="/admin/orders" element={<AdminOrders />} />

       <Route path="/my-orders" element={<MyOrder />} />
      </Routes>
    </>
  );
}

export default App;