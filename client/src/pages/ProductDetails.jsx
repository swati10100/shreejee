import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import './ProductDetails.css';
import API_BASE_URL from "../utils/api.js";

const GET_PRODUCTS_API_URL = `${API_BASE_URL}/products`;

const formatPrice = (value) => `₹${Number(value || 0).toLocaleString('en-IN')}`;

function ProductDetails({ addToCart }) {
  const { id } = useParams();
  const navigate = useNavigate();

  const [product, setProduct] = useState(null);
  const [related, setRelated] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeImage, setActiveImage] = useState(0);
  const [added, setAdded] = useState(false);

  // id badalti hai to product dobara load hota hai
  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError('');
    setActiveImage(0);
    setAdded(false);
    window.scrollTo(0, 0);

    fetch(GET_PRODUCTS_API_URL)
      .then((res) => res.json())
      .then((data) => {
        if (cancelled) return;
        const all = data.products || [];
        const selected = all.find((item) => item._id === id) || null;
        setProduct(selected);
        setRelated(
          selected
            ? all
                .filter((item) => item._id !== id && item.category === selected.category)
                .slice(0, 4)
            : []
        );
        setLoading(false);
      })
      .catch((err) => {
        if (cancelled) return;
        console.error('Product fetch nahi hua:', err);
        setError('Product cannot be loaded. Please try again.');
        setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [id]);

  /* ---------- Loading / error / not found ---------- */

  if (loading) {
    return (
      <main className="pd-page">
        <div className="pd-layout" aria-busy="true" aria-label="Loading product">
          <div className="pd-skeleton pd-skeleton-image" />
          <div className="pd-skeleton-col">
            <div className="pd-skeleton pd-skeleton-line short" />
            <div className="pd-skeleton pd-skeleton-line title" />
            <div className="pd-skeleton pd-skeleton-line short" />
            <div className="pd-skeleton pd-skeleton-line" />
            <div className="pd-skeleton pd-skeleton-line" />
          </div>
        </div>
      </main>
    );
  }

  if (error || !product) {
    return (
      <main className="pd-page">
        <section className="pd-state">
          <h1>{error ? 'Something went wrong' : 'Product not found'}</h1>
          <p>{error || 'This piece may have been removed or the link is incorrect.'}</p>
          <Link className="pd-btn pd-btn-primary" to="/">Back to shop</Link>
        </section>
      </main>
    );
  }

  /* ---------- Derived values ---------- */

  // Agar API se `images` ka array aaye to gallery bante hai, warna ek hi image
  const gallery =
    Array.isArray(product.images) && product.images.length > 0
      ? product.images
      : [product.image];

  const hasStock =
    product.stock !== undefined && product.stock !== null && product.stock !== '';
  const stockNumber = Number(product.stock);
  const outOfStock = hasStock && stockNumber <= 0;
  const lowStock = hasStock && stockNumber > 0 && stockNumber <= 5;

  let stockLabel = '';
  let stockClass = 'in';
  if (outOfStock) {
    stockLabel = 'Currently out of stock';
    stockClass = 'out';
  } else if (lowStock) {
    stockLabel = `Only ${stockNumber} left`;
    stockClass = 'low';
  } else if (hasStock) {
    stockLabel = 'In stock';
  }

  function handleAdd() {
    addToCart(product._id);
    setAdded(true);
    setTimeout(() => setAdded(false), 1800);
  }

  // Checkout abhi bana nahi hai, isliye Buy Now bag mein daal kar cart page khol deta hai
  function handleBuyNow() {
    navigate('/checkout',{
      state:{
        productId:product._id,
        quantity:1
      }
    });
  }

  return (
    <main className="pd-page">
      <nav className="pd-breadcrumb" aria-label="Breadcrumb">
        <Link to="/">Home</Link>
        <span aria-hidden="true">/</span>
        {product.category && (
          <>
            <span>{product.category}</span>
            <span aria-hidden="true">/</span>
          </>
        )}
        <span aria-current="page">{product.name}</span>
      </nav>

      <div className="pd-layout">
        {/* ---------- Gallery ---------- */}
        <section className="pd-gallery" aria-label="Product images">
          <div className="pd-main-image">
            <img src={gallery[activeImage]} alt={product.name} />
          </div>

          {gallery.length > 1 && (
            <div className="pd-thumbs">
              {gallery.map((src, index) => (
                <button
                  type="button"
                  key={src + index}
                  className={index === activeImage ? 'pd-thumb active' : 'pd-thumb'}
                  onClick={() => setActiveImage(index)}
                  aria-label={`Show image ${index + 1}`}
                >
                  <img src={src} alt="" loading="lazy" />
                </button>
              ))}
            </div>
          )}
        </section>

        {/* ---------- Info ---------- */}
        <section className="pd-info">
          {product.category && <span className="pd-tag">{product.category}</span>}

          <h1>{product.name}</h1>
          <p className="pd-price">{formatPrice(product.price)}</p>

          {stockLabel && (
            <p className={`pd-stock ${stockClass}`}>
              <span className="pd-dot" aria-hidden="true" />
              {stockLabel}
            </p>
          )}

          {product.description && <p className="pd-desc">{product.description}</p>}

          <div className="pd-actions">
            <button
              type="button"
              className={added ? 'pd-btn pd-btn-primary added' : 'pd-btn pd-btn-primary'}
              onClick={handleAdd}
              disabled={outOfStock}
            >
              {added ? 'Added to bag ✓' : 'Add to bag'}
            </button>
            <button
              type="button"
              className="pd-btn pd-btn-gold"
              onClick={handleBuyNow}
              disabled={outOfStock}
            >
              Buy now
            </button>
          </div>

          {added && (
            <Link className="pd-viewbag" to="/cart">View your bag</Link>
          )}

          <dl className="pd-meta">
            {product.category && (
              <div>
                <dt>Category</dt>
                <dd>{product.category}</dd>
              </div>
            )}
            {hasStock && (
              <div>
                <dt>Availability</dt>
                <dd>{outOfStock ? 'Out of stock' : `${stockNumber} in stock`}</dd>
              </div>
            )}
          </dl>
        </section>
      </div>

      {/* ---------- Related ---------- */}
      {related.length > 0 && (
        <section className="pd-related" aria-label="More pieces">
          <h2>More from {product.category}</h2>
          <div className="pd-related-grid">
            {related.map((item) => (
              <Link key={item._id} to={`/product/${item._id}`} className="pd-related-card">
                <span className="pd-related-image">
                  <img src={item.image} alt={item.name} loading="lazy" />
                </span>
                <span className="pd-related-name">{item.name}</span>
                <span className="pd-related-price">{formatPrice(item.price)}</span>
              </Link>
            ))}
          </div>
        </section>
      )}
    </main>
  );
}

export default ProductDetails;