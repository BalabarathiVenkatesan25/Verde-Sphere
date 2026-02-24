import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import client from '../api/client';

function Products() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [addedIds, setAddedIds] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      setError('');
      try {
        const res = await client.get('/products/feed');
        setProducts(res.data);
      } catch (err) {
        setError('Failed to load products');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const addToCart = async (productId) => {
    try {
      await client.post('/cart/add', { productId, quantity: 1 });
      setAddedIds((prev) => (prev.includes(productId) ? prev : [...prev, productId]));
    } catch (err) {
      console.error(err);
      alert('Failed to add to cart');
    }
  };

  return (
    <div className="page">
      <div className="section-header">
        <h1>All Products</h1>
        {loading && <span className="muted">Loading...</span>}
      </div>
      {error && <div className="form-error">{error}</div>}
      {products.length === 0 ? (
        <p className="muted">No products yet.</p>
      ) : (
        <div className="card-grid">
          {products.map((p) => (
            <div key={p._id} className="product-card">
              <div className="product-image-placeholder">
                {p.imageUrl ? <img src={p.imageUrl} alt={p.name} /> : <span>No Image</span>}
              </div>
              <div className="product-info">
                <h3 className="product-title">{p.name}</h3>
                <p className="product-brand">{p.brand}</p>
                <span className="eco-badge badge-green">EcoScore: {p.ecoScore}</span>
                {p.greenTag && <span className="green-tag">Green Choice</span>}
                <div className="product-pricing">
                  {p.discountPercentage > 0 ? (
                    <>
                      <span className="price-original">₹{p.price}</span>
                      <span className="price-discounted">₹{p.finalPrice}</span>
                      <span className="price-discount-label">-{p.discountPercentage}%</span>
                    </>
                  ) : (
                    <span className="price-normal">₹{p.price}</span>
                  )}
                </div>
              </div>
              <div className="product-actions">
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => navigate(`/products/${p._id}`)}
                >
                  View
                </button>
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => addToCart(p._id)}
                  disabled={addedIds.includes(p._id)}
                  style={
                    addedIds.includes(p._id)
                      ? { backgroundColor: '#4caf50', borderColor: '#4caf50' }
                      : undefined
                  }
                >
                  {addedIds.includes(p._id) ? 'Added' : 'Add to Cart'}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default Products;

