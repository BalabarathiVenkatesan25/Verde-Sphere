import React, { useEffect, useState } from 'react';
import client from '../api/client';

function AdminProducts() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [editingId, setEditingId] = useState(null);

  const [form, setForm] = useState({
    name: '',
    description: '',
    imageUrl: '',
    colorVariants: '',
    barcode: '',
    category: '',
    price: '',
    stock: '',
    carbonFootprint: '',
    waterUsage: '',
    plasticImpact: ''
  });

  const loadProducts = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await client.get('/admin/products');
      setProducts(res.data);
    } catch (err) {
      setError('Failed to load products');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProducts();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const payload = {
        ...form,
        price: Number(form.price),
        stock: Number(form.stock),
        carbonFootprint: Number(form.carbonFootprint),
        waterUsage: Number(form.waterUsage),
        plasticImpact: Number(form.plasticImpact)
      };
      if (editingId) {
        await client.put(`/admin/products/${editingId}`, payload);
      } else {
        await client.post('/admin/products', payload);
      }
      setForm({
        name: '',
        description: '',
        imageUrl: '',
        colorVariants: '',
        barcode: '',
        category: '',
        price: '',
        stock: '',
        carbonFootprint: '',
        waterUsage: '',
        plasticImpact: ''
      });
      setEditingId(null);
      await loadProducts();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to add product');
    }
  };

  const startEdit = (product) => {
    setEditingId(product._id);
    setForm({
      name: product.name || '',
      description: product.description || '',
      imageUrl: product.imageUrl || '',
      colorVariants: product.colorVariants || '',
      barcode: product.barcode || '',
      category: product.category || '',
      price: String(product.price ?? ''),
      stock: String(product.stock ?? ''),
      carbonFootprint: String(product.carbonFootprint ?? ''),
      waterUsage: String(product.waterUsage ?? ''),
      plasticImpact: String(product.plasticImpact ?? '')
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const cancelEdit = () => {
    setEditingId(null);
    setForm({
      name: '',
      description: '',
      imageUrl: '',
      colorVariants: '',
      barcode: '',
      category: '',
      price: '',
      stock: '',
      carbonFootprint: '',
      waterUsage: '',
      plasticImpact: ''
    });
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this product?')) return;
    try {
      await client.delete(`/admin/products/${id}`);
      await loadProducts();
    } catch (err) {
      alert('Failed to delete product');
    }
  };

  return (
    <div className="page">
      <div className="section-header">
        <h1>Manage Products</h1>
        {loading && <span className="muted">Loading...</span>}
      </div>
      <section className="section">
        <h2>{editingId ? 'Edit Product' : 'Add Product'}</h2>
        <form className="form" onSubmit={handleSubmit}>
          <div className="card-grid">
            <label className="form-label">
              Name
              <input
                name="name"
                value={form.name}
                onChange={handleChange}
                className="form-input"
                required
              />
            </label>
            <label className="form-label">
              Category
              <input
                name="category"
                value={form.category}
                onChange={handleChange}
                className="form-input"
              />
            </label>
            <label className="form-label">
              Barcode
              <input
                name="barcode"
                value={form.barcode}
                onChange={handleChange}
                className="form-input"
                placeholder="Unique code for barcode scan"
              />
            </label>
            <label className="form-label">
              Image URL
              <input
                name="imageUrl"
                value={form.imageUrl}
                onChange={handleChange}
                className="form-input"
                placeholder="https://example.com/product-image.jpg"
              />
            </label>
            <label className="form-label">
              Price (₹)
              <input
                type="number"
                name="price"
                value={form.price}
                onChange={handleChange}
                className="form-input"
                required
              />
            </label>
            <label className="form-label">
              Stock
              <input
                type="number"
                name="stock"
                value={form.stock}
                onChange={handleChange}
                className="form-input"
                required
              />
            </label>
          </div>
          <label className="form-label">
            Description
            <textarea
              name="description"
              value={form.description}
              onChange={handleChange}
              className="form-input"
              rows={3}
            />
          </label>
          <label className="form-label">
            Colour Variations
            <input
              name="colorVariants"
              value={form.colorVariants}
              onChange={handleChange}
              className="form-input"
              placeholder="e.g. Red, Blue, Green"
            />
          </label>
          <div className="card-grid">
            <label className="form-label">
              Carbon Footprint (kg CO₂e)
              <input
                type="number"
                name="carbonFootprint"
                value={form.carbonFootprint}
                onChange={handleChange}
                className="form-input"
                required
              />
            </label>
            <label className="form-label">
              Water Usage (L)
              <input
                type="number"
                name="waterUsage"
                value={form.waterUsage}
                onChange={handleChange}
                className="form-input"
                required
              />
            </label>
            <label className="form-label">
              Plastic Impact (g)
              <input
                type="number"
                name="plasticImpact"
                value={form.plasticImpact}
                onChange={handleChange}
                className="form-input"
                required
              />
            </label>
          </div>
          {error && <div className="form-error">{error}</div>}
          <div style={{ marginTop: '0.5rem', display: 'flex', gap: '0.5rem' }}>
            <button type="submit" className="btn btn-primary">
              {editingId ? 'Save Changes' : 'Add Product'}
            </button>
            {editingId && (
              <button type="button" className="btn btn-secondary" onClick={cancelEdit}>
                Cancel
              </button>
            )}
          </div>
        </form>
      </section>

      <section className="section">
        <h2>Your Products</h2>
        {products.length === 0 ? (
          <p className="muted">No products yet.</p>
        ) : (
          <div className="card-grid">
            {products.map((p) => (
              <div key={p._id} className="product-card">
                {p.imageUrl && (
                  <div className="product-image-wrapper">
                    <img src={p.imageUrl} alt={p.name} className="product-image" />
                  </div>
                )}
                <div className="product-info">
                  <h3 className="product-title">{p.name}</h3>
                  <p className="product-brand">{p.category}</p>
                  {p.colorVariants && (
                    <p className="muted text-sm">Colours: {p.colorVariants}</p>
                  )}
                  <p className="muted text-sm">
                    Stock: <strong>{p.stock}</strong>
                  </p>
                  <p>
                    Price: <strong>₹{p.price}</strong> | Final: <strong>₹{p.finalPrice}</strong>
                  </p>
                  <p className="muted">
                    EcoScore: {p.ecoScore} | Discount: {p.discountPercentage}%
                  </p>
                </div>
                <div className="product-actions">
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={() => startEdit(p)}
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    className="btn btn-primary"
                    onClick={() => handleDelete(p._id)}
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

export default AdminProducts;

