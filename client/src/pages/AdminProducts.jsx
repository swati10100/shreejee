import './AdminProducts.css';
import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import LoadingSpinner from './LoadingSpinner.jsx';
import API_BASE_URL from "../utils/api.js";

const PRODUCTS_API_URL = `${API_BASE_URL}/products`;

const formatPrice = (value) => `₹${Number(value || 0).toLocaleString('en-IN')}`;

function AdminProducts() {
  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [editDraft, setEditDraft] = useState({
    name: '',
    category: '',
    price: '',
    stock: '',
  });
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [statusBanner, setStatusBanner] = useState({ type: '', text: '' });

  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem('adminToken');
    if (!token) {
      navigate('/auth/adminlogin', { replace: true });
      return;
    }

    let active = true;
    const fetchProducts = async () => {
      try {
        const response = await fetch(PRODUCTS_API_URL, {
          credentials: 'include',
        });
        const data = await response.json();

        if (active && Array.isArray(data.products)) {
          setProducts(data.products);
        }
      } catch (error) {
        console.error('Error fetching products:', error);
        if (active) {
          setStatusBanner({
            type: 'error',
            text: 'Could not load products from the server.',
          });
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    fetchProducts();
    return () => {
      active = false;
    };
  }, [navigate]);

  const startEditing = (product) => {
    setConfirmDeleteId(null);
    setStatusBanner({ type: '', text: '' });
    setEditingId(product._id);
    setEditDraft({
      name: product.name || '',
      category: product.category || 'Sarees',
      price: String(product.price ?? ''),
      stock: String(product.stock ?? ''),
    });
  };

  const cancelEditing = () => {
    setEditingId(null);
    setEditDraft({ name: '', category: '', price: '', stock: '' });
  };

  const handleDraftChange = (field, value) => {
    setEditDraft((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const updateProduct = async (id) => {
    const token = localStorage.getItem('adminToken');
    if (!token) {
      navigate('/auth/adminlogin', { replace: true });
      return;
    }

    const cleanName = editDraft.name.trim();
    const cleanCategory = editDraft.category.trim();
    const numericPrice = Number(editDraft.price);
    const numericStock = Number(editDraft.stock);

    if (!cleanName || !cleanCategory) {
      setStatusBanner({
        type: 'error',
        text: 'Product name and category cannot be empty.',
      });
      return;
    }

    if (Number.isNaN(numericPrice) || numericPrice < 0 || Number.isNaN(numericStock) || numericStock < 0) {
      setStatusBanner({
        type: 'error',
        text: 'Price and stock must be valid non-negative numbers.',
      });
      return;
    }

    try {
      setUpdating(true);
      setStatusBanner({ type: '', text: '' });

      const response = await fetch(`${PRODUCTS_API_URL}/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        credentials: 'include',
        body: JSON.stringify({
          name: cleanName,
          category: cleanCategory,
          price: numericPrice,
          stock: numericStock,
        }),
      });

      if (response.status === 401 || response.status === 403) {
        localStorage.removeItem('adminToken');
        navigate('/auth/adminlogin', { replace: true });
        return;
      }

      const data = await response.json().catch(() => ({}));

      if (response.ok && data.success !== false) {
        setProducts((prev) =>
          prev.map((item) =>
            item._id === id
              ? {
                  ...item,
                  name: cleanName,
                  category: cleanCategory,
                  price: numericPrice,
                  stock: numericStock,
                }
              : item
          )
        );
        setEditingId(null);
        setStatusBanner({
          type: 'success',
          text: `"${cleanName}" updated successfully.`,
        });
      } else {
        setStatusBanner({
          type: 'error',
          text: data.message || 'Failed to update product.',
        });
      }
    } catch (error) {
      console.error('Error updating product:', error);
      setStatusBanner({
        type: 'error',
        text: 'Network error while updating product.',
      });
    } finally {
      setUpdating(false);
    }
  };

  const deleteProduct = async (id, name) => {
    const token = localStorage.getItem('adminToken');
    if (!token) {
      navigate('/auth/adminlogin', { replace: true });
      return;
    }

    try {
      setDeletingId(id);
      setStatusBanner({ type: '', text: '' });

      const response = await fetch(`${PRODUCTS_API_URL}/${id}`, {
        method: 'DELETE',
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

      const data = await response.json().catch(() => ({}));

      if (response.ok && data.success !== false) {
        setProducts((prev) => prev.filter((product) => product._id !== id));
        setConfirmDeleteId(null);
        setStatusBanner({
          type: 'success',
          text: `"${name}" removed from catalog.`,
        });
      } else {
        setStatusBanner({
          type: 'error',
          text: data.message || 'Failed to delete product.',
        });
      }
    } catch (error) {
      console.error('Error deleting product:', error);
      setStatusBanner({
        type: 'error',
        text: 'Network error while deleting product.',
      });
    } finally {
      setDeletingId(null);
    }
  };

  const availableCategories = Array.from(
    new Set([
      'Sarees',
      'Kurtis',
      ...products.map((p) => (p.category || '').trim()).filter(Boolean),
    ])
  );

  const filteredProducts = products.filter((product) => {
    const matchesSearch = (product.name || '')
      .toLowerCase()
      .includes(search.trim().toLowerCase());
    const matchesCategory =
      category === '' || (product.category || '').trim() === category;
    return matchesSearch && matchesCategory;
  });

  if (loading) {
    return <LoadingSpinner />;
  }

  return (
    <div className="admin-layout">
      <Sidebar />

      <main className="admin-products">
        <header className="products-head">
          <div>
            <span className="products-eyebrow">Inventory & Pricing</span>
            <h1>Products Management</h1>
          </div>

          <Link to="/admin/add-product" className="add-product-btn">
            + Add Product
          </Link>
        </header>

        {statusBanner.text && (
          <div
            className={`products-banner ${statusBanner.type}`}
            role={statusBanner.type === 'error' ? 'alert' : 'status'}
          >
            {statusBanner.text}
          </div>
        )}

        <div className="products-toolbar">
          <input
            type="search"
            placeholder="Search sarees, kurtis, or piece names…"
            aria-label="Search products"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          <select
            aria-label="Filter by category"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          >
            <option value="">All Categories ({products.length})</option>
            {availableCategories.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>

        <div className="products-table">
          <table>
            <thead>
              <tr>
                <th>Image</th>
                <th>Product Name</th>
                <th>Category</th>
                <th>Price</th>
                <th>Stock</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {filteredProducts.length === 0 ? (
                <tr>
                  <td colSpan="6" className="products-empty-cell">
                    No matching products found in the catalog.
                  </td>
                </tr>
              ) : (
                filteredProducts.map((product) => {
                  const isEditing = editingId === product._id;
                  const isConfirmingDelete = confirmDeleteId === product._id;
                  const isLowStock = Number(product.stock) <= 3;

                  return (
                    <tr key={product._id} className={isEditing ? 'is-editing' : ''}>
                      <td className="product-thumb-cell">
                        <img
                          src={product.image || '/hero.png'}
                          alt={product.name}
                          onError={(e) => {
                            e.currentTarget.onerror = null;
                            e.currentTarget.src = '/hero.png';
                          }}
                        />
                      </td>

                      <td>
                        {isEditing ? (
                          <input
                            type="text"
                            className="inline-edit-input"
                            aria-label="Product name"
                            value={editDraft.name}
                            onChange={(e) => handleDraftChange('name', e.target.value)}
                          />
                        ) : (
                          <span className="product-name-text">{product.name}</span>
                        )}
                      </td>

                      <td>
                        {isEditing ? (
                          <select
                            className="inline-edit-input"
                            aria-label="Category"
                            value={editDraft.category}
                            onChange={(e) => handleDraftChange('category', e.target.value)}
                          >
                            {availableCategories.map((cat) => (
                              <option key={cat} value={cat}>
                                {cat}
                              </option>
                            ))}
                          </select>
                        ) : (
                          <span className="category-pill">{product.category}</span>
                        )}
                      </td>

                      <td>
                        {isEditing ? (
                          <input
                            type="number"
                            min="0"
                            className="inline-edit-input numeric"
                            aria-label="Price"
                            value={editDraft.price}
                            onChange={(e) => handleDraftChange('price', e.target.value)}
                          />
                        ) : (
                          <span className="price-text">{formatPrice(product.price)}</span>
                        )}
                      </td>

                      <td>
                        {isEditing ? (
                          <input
                            type="number"
                            min="0"
                            className="inline-edit-input numeric"
                            aria-label="Stock"
                            value={editDraft.stock}
                            onChange={(e) => handleDraftChange('stock', e.target.value)}
                          />
                        ) : (
                          <span className={isLowStock ? 'stock-badge low' : 'stock-badge'}>
                            {product.stock} in stock
                          </span>
                        )}
                      </td>

                      <td className="actions-cell">
                        <div className="row-actions">
                          {isEditing ? (
                            <>
                              <button
                                type="button"
                                className="tbl-btn save"
                                onClick={() => updateProduct(product._id)}
                                disabled={updating}
                              >
                                {updating ? 'Saving…' : 'Save'}
                              </button>
                              <button
                                type="button"
                                className="tbl-btn cancel"
                                onClick={cancelEditing}
                                disabled={updating}
                              >
                                Cancel
                              </button>
                            </>
                          ) : isConfirmingDelete ? (
                            <>
                              <button
                                type="button"
                                className="tbl-btn delete-confirm"
                                onClick={() => deleteProduct(product._id, product.name)}
                                disabled={deletingId === product._id}
                              >
                                {deletingId === product._id ? 'Deleting…' : 'Confirm'}
                              </button>
                              <button
                                type="button"
                                className="tbl-btn cancel"
                                onClick={() => setConfirmDeleteId(null)}
                                disabled={deletingId === product._id}
                              >
                                Cancel
                              </button>
                            </>
                          ) : (
                            <>
                              <button
                                type="button"
                                className="tbl-btn edit"
                                onClick={() => startEditing(product)}
                              >
                                Edit
                              </button>
                              <button
                                type="button"
                                className="tbl-btn delete"
                                onClick={() => setConfirmDeleteId(product._id)}
                              >
                                Delete
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </main>
    </div>
  );
}

export default AdminProducts;