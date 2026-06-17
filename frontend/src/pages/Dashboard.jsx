import React, { useEffect, useState } from 'react';
import client from '../api/client';
import { useNavigate } from 'react-router-dom';

function EcoBadge({ score }) {
  const level =
    score > 85 ? 'badge-green-strong' : score > 70 ? 'badge-green' : score > 50 ? 'badge-amber' : 'badge-red';

  return (
    <span className={`eco-badge ${level}`}>
      EcoScore: {score}
    </span>
  );
}

function ProductCard({ product, onAddToCart, onView, added }) {
  const { name, brand, price, imageUrl, ecoScore, discount, finalPrice, discountPercentage, greenTag } = product;
  return (
    <div className="product-card">
      <div className="product-image-placeholder">
        {imageUrl ? <img src={imageUrl} alt={name} /> : <span>No Image</span>}
      </div>
      <div className="product-info">
        <h3 className="product-title">{name}</h3>
        {brand && <p className="product-brand">{brand}</p>}
        <EcoBadge score={ecoScore} />
        {greenTag && <span className="green-tag">Green Choice</span>}
        <div className="product-pricing">
          {discountPercentage > 0 ? (
            <>
              <span className="price-original">₹{price}</span>
              <span className="price-discounted">₹{finalPrice}</span>
              <span className="price-discount-label">-{discountPercentage}%</span>
            </>
          ) : (
            <span className="price-normal">₹{price}</span>
          )}
        </div>
      </div>
      <div className="product-actions">
        <button type="button" className="btn btn-secondary" onClick={onView}>
          View
        </button>
        <button
          type="button"
          className="btn btn-primary"
          onClick={onAddToCart}
          disabled={added}
          style={
            added
              ? { backgroundColor: '#4caf50', borderColor: '#4caf50' }
              : undefined
          }
        >
          {added ? 'Added' : 'Add to Cart'}
        </button>
      </div>
    </div>
  );
}

function Dashboard() {
  const [summary, setSummary] = useState(null);
  const [feed, setFeed] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [barcode, setBarcode] = useState('');
  const [scanResult, setScanResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [addedIds, setAddedIds] = useState([]);

  const navigate = useNavigate();

  useEffect(() => {
    const load = async () => {
      try {
        const [summaryRes, feedRes] = await Promise.all([
          client.get('/dashboard/summary'),
          client.get('/products/feed')
        ]);
        setSummary(summaryRes.data);
        setFeed(feedRes.data);
      } catch (err) {
        console.error(err);
      }
    };
    load();
  }, []);

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    setLoading(true);
    setError('');
    setScanResult(null);
    try {
      const res = await client.get('/products/search', { params: { q: searchQuery } });
      setSearchResults(res.data);
    } catch (err) {
      setError('Search failed');
    } finally {
      setLoading(false);
    }
  };

  const handleScan = async (e) => {
    e.preventDefault();
    if (!barcode.trim()) return;
    setLoading(true);
    setError('');
    setSearchResults([]);
    try {
      const res = await client.get('/products/scan', { params: { barcode } });
      setScanResult(res.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Scan failed');
      setScanResult(null);
    } finally {
      setLoading(false);
    }
  };

  const addToCart = async (productId) => {
    try {
      await client.post('/cart/add', { productId, quantity: 1 });
      setAddedIds((prev) => (prev.includes(productId) ? prev : [...prev, productId]));
    } catch (err) {
      console.error(err);
      alert('Failed to add to cart');
    }
  };

  const viewProduct = (id) => {
    navigate(`/products/${id}`);
  };

  const listToRender = searchResults.length ? searchResults : feed;

  return (
    <div className="page">
      <section className="dashboard-header">
        <div>
          <h1>Welcome to Verde Sphere</h1>
          <p className="muted">
            Discover eco-friendly products, earn EcoPoints, and track your carbon savings.
          </p>
        </div>
        {summary && (
          <div className="summary-cards">
            <div className="summary-card">
              <h3>EcoPoints</h3>
              <p className="summary-value">{summary.ecoPoints}</p>
              <p className="summary-label">Total points earned</p>
            </div>
            <div className="summary-card">
              <h3>Total Carbon Saved</h3>
              <p className="summary-value">{summary.totalCarbonSaved.toFixed(2)} kg (est.)</p>
              <p className="summary-label">Cumulative across all orders</p>
            </div>
            <div className="summary-card">
              <h3>Orders</h3>
              <p className="summary-value">{summary.totalOrders}</p>
              <p className="summary-label">Total green purchases</p>
            </div>
          </div>
        )}
      </section>

      <section className="search-section">
        <div className="search-card">
          <form onSubmit={handleSearch} className="search-form">
            <label className="form-label">
              Keyword Search
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="e.g. Shampoo"
                className="form-input"
              />
            </label>
            <button type="submit" className="btn btn-primary">
              Search
            </button>
          </form>
          <form onSubmit={handleScan} className="search-form">
            <label className="form-label">
              Barcode
              <input
                type="text"
                value={barcode}
                onChange={(e) => setBarcode(e.target.value)}
                placeholder="Enter or scan barcode"
                className="form-input"
              />
            </label>
            <button type="submit" className="btn btn-secondary">
              Scan
            </button>
          </form>
        </div>
        {error && <div className="form-error">{error}</div>}
      </section>

      {scanResult && (
        <section className="section">
          <h2>Scanned Product</h2>
          <div className="card-grid">
            <ProductCard
              product={scanResult}
              onAddToCart={() => addToCart(scanResult._id)}
              onView={() => viewProduct(scanResult._id)}
              added={addedIds.includes(scanResult._id)}
            />
          </div>
        </section>
      )}

      <section className="section">
        <div className="section-header">
          <h2>{searchResults.length ? 'Search Results' : 'Explore Products'}</h2>
          {loading && <span className="muted">Loading...</span>}
        </div>
        {listToRender.length === 0 ? (
          <p className="muted">No products to show yet.</p>
        ) : (
          <div className="card-grid">
            {listToRender.map((p) => (
              <ProductCard
                key={p._id}
                product={p}
                onAddToCart={() => addToCart(p._id)}
                onView={() => viewProduct(p._id)}
                added={addedIds.includes(p._id)}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

export default Dashboard;

