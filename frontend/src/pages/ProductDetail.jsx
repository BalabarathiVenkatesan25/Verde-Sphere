import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import client from '../api/client';

function ProductDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      setError('');
      try {
        const res = await client.get(`/products/${id}`);
        setProduct(res.data);
      } catch (err) {
        setError('Failed to load product');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [id]);

  const addToCart = async () => {
    try {
      await client.post('/cart/add', { productId: id, quantity: 1 });
      navigate('/cart');
    } catch (err) {
      console.error(err);
      alert('Failed to add to cart');
    }
  };

  if (loading) {
    return (
      <div className="page">
        <p className="muted">Loading...</p>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="page">
        <p className="form-error">{error || 'Product not found'}</p>
      </div>
    );
  }

  return (
    <div className="page">
      <button type="button" className="btn btn-secondary" onClick={() => navigate(-1)}>
        Back
      </button>
      <div className="product-detail">
        <div className="product-detail-image">
          {product.imageUrl ? (
            <img src={product.imageUrl} alt={product.name} />
          ) : (
            <div className="product-image-placeholder large">No Image</div>
          )}
        </div>
        <div className="product-detail-info">
          <h1>{product.name}</h1>
          {product.brand && <p className="product-brand">{product.brand}</p>}
          <p className="muted">{product.category}</p>

          <div className="product-detail-ecoscore">
            <span className="eco-badge badge-green">EcoScore: {product.ecoScore}</span>
            {product.greenTag && <span className="green-tag">Green Choice</span>}
          </div>

          <div className="product-pricing large">
            {product.discountPercentage > 0 ? (
              <>
                <span className="price-original">₹{product.price}</span>
                <span className="price-discounted">₹{product.finalPrice}</span>
                <span className="price-discount-label">-{product.discountPercentage}% Green Discount</span>
              </>
            ) : (
              <span className="price-normal">₹{product.price}</span>
            )}
          </div>

          <div className="eco-metrics">
            <h3>Environmental Impact</h3>
            <ul>
              <li>Carbon Footprint: {product.carbonFootprint} kg CO₂e</li>
              <li>Water Usage: {product.waterUsage} L</li>
              <li>Plastic Impact: {product.plasticImpact} g</li>
            </ul>
          </div>

          <button type="button" className="btn btn-primary" onClick={addToCart}>
            Add to Cart
          </button>
        </div>
      </div>
    </div>
  );
}

export default ProductDetail;

