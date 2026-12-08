import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import './AdminAddProduct.css';
import API_BASE_URL from "../utils/api.js";

const PRODUCTS_API_URL = `${API_BASE_URL}/products`;

const INITIAL_FORM = {
  name: '',
  price: '',
  stock: '',
  category: '',
  image: '',
  description: '',
};

function AdminAddProduct() {
  const [formData, setFormData] = useState(INITIAL_FORM);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem('adminToken');
    if (!token) {
      navigate('/auth/adminlogin', { replace: true });
    }
  }, [navigate]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
    if (errorMsg) setErrorMsg('');
    if (successMsg) setSuccessMsg('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    const token = localStorage.getItem('adminToken');
    if (!token) {
      navigate('/auth/adminlogin', { replace: true });
      return;
    }

    const cleanName = formData.name.trim();
    const numericPrice = Number(formData.price);
    const numericStock = Number(formData.stock);
    const cleanImage = formData.image.trim();
    const cleanDescription = formData.description.trim();

    if (!cleanName || !formData.category || !cleanImage || !cleanDescription) {
      setErrorMsg('Please fill out all required product fields.');
      return;
    }

    if (Number.isNaN(numericPrice) || numericPrice < 0) {
      setErrorMsg('Please enter a valid non-negative price.');
      return;
    }

    if (Number.isNaN(numericStock) || numericStock < 0) {
      setErrorMsg('Please enter a valid non-negative stock quantity.');
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch(PRODUCTS_API_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        credentials: 'include',
        body: JSON.stringify({
          name: cleanName,
          price: numericPrice,
          stock: numericStock,
          category: formData.category,
          image: cleanImage,
          description: cleanDescription,
        }),
      });

      if (response.status === 401 || response.status === 403) {
        localStorage.removeItem('adminToken');
        navigate('/auth/adminlogin', { replace: true });
        return;
      }

      const data = await response.json().catch(() => ({}));

      if (!response.ok || data.success === false) {
        setErrorMsg(data.message || 'Could not add product. Please try again.');
        return;
      }

      setSuccessMsg('Product added to the Shree Jee catalog.');
      setFormData(INITIAL_FORM);
      navigate('/admin/products', { replace: true });
    } catch (error) {
      console.error('Error adding product:', error);
      setErrorMsg('Could not reach the server. Please check your connection and try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const previewPrice = Number(formData.price);
  const formattedPreviewPrice =
    formData.price !== '' && !Number.isNaN(previewPrice)
      ? `₹${previewPrice.toLocaleString('en-IN')}`
      : '₹0';

  return (
    <div className="admin-layout">
      <Sidebar />

      <main className="admin-add-product">
        <header className="add-product-head">
          <div>
            <span className="add-product-eyebrow">Catalog Studio</span>
            <h2>Add New Product</h2>
          </div>
          <Link to="/admin/products" className="add-product-back-link">
            Back to Products
          </Link>
        </header>

        {errorMsg && (
          <div className="add-product-banner error" role="alert">
            {errorMsg}
          </div>
        )}

        {successMsg && (
          <div className="add-product-banner success" role="status">
            {successMsg}
          </div>
        )}

        <div className="add-product-workspace">
          <form onSubmit={handleSubmit} noValidate>
            <div className="form-group">
              <label htmlFor="product-name">Product Name</label>
              <input
                id="product-name"
                type="text"
                name="name"
                placeholder="e.g., Banarasi Crimson Silk Saree"
                value={formData.name}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="product-category">Category</label>
              <select
                id="product-category"
                name="category"
                value={formData.category}
                onChange={handleChange}
                required
              >
                <option value="">Select Category</option>
                <option value="Sarees">Sarees</option>
                <option value="Kurtis">Kurtis</option>
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="product-price">Price (₹)</label>
              <input
                id="product-price"
                type="number"
                name="price"
                placeholder="Enter price in INR"
                value={formData.price}
                onChange={handleChange}
                min="0"
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="product-stock">Stock</label>
              <input
                id="product-stock"
                type="number"
                name="stock"
                placeholder="Enter available quantity"
                value={formData.stock}
                onChange={handleChange}
                min="0"
                required
              />
            </div>

            <div className="form-group full-span">
              <label htmlFor="product-image">Image URL</label>
              <input
                id="product-image"
                type="url"
                name="image"
                placeholder="https://example.com/saree-image.jpg"
                value={formData.image}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group full-span">
              <label htmlFor="product-description">Description</label>
              <textarea
                id="product-description"
                name="description"
                placeholder="Describe fabric, weave, embroidery, and occasion fit"
                value={formData.description}
                onChange={handleChange}
                required
              />
            </div>

            <button type="submit" className="add-product-submit" disabled={submitting}>
              {submitting ? 'Adding Product…' : 'Add Product'}
            </button>
          </form>

          <aside className="product-preview-card" aria-label="Live product preview">
            <span className="preview-tag">Card Preview</span>
            <div className="preview-media">
              <img
                src={formData.image.trim() || '/hero.png'}
                alt={formData.name.trim() || 'Product preview'}
                onError={(e) => {
                  e.currentTarget.onerror = null;
                  e.currentTarget.src = '/hero.png';
                }}
              />
              {formData.category && (
                <span className="preview-category-pill">{formData.category}</span>
              )}
            </div>
            <div className="preview-body">
              <h3>{formData.name.trim() || 'Untitled Shree Jee Piece'}</h3>
              <p className="preview-price">{formattedPreviewPrice}</p>
              <p className="preview-stock">
                Stock: {formData.stock !== '' ? `${Number(formData.stock) || 0} units` : 'Not set'}
              </p>
              <p className="preview-desc">
                {formData.description.trim() ||
                  'Fabric details and styling notes will appear here as you type.'}
              </p>
            </div>
          </aside>
        </div>
      </main>
    </div>
  );
}

export default AdminAddProduct;