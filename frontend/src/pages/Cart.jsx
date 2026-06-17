import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import client from '../api/client';

function Cart() {
  const [cart, setCart] = useState(null);
  const [totals, setTotals] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      setError('');
      try {
        const res = await client.get('/cart');
        setCart(res.data.cart);
        setTotals(res.data.totals);
      } catch (err) {
        setError('Failed to load cart');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  if (loading) {
    return (
      <div className="page">
        <p className="muted">Loading...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="page">
        <p className="form-error">{error}</p>
      </div>
    );
  }

  if (!cart || cart.items.length === 0) {
    return (
      <div className="page">
        <h1>Your Cart</h1>
        <p className="muted">Your cart is empty. Start exploring eco-friendly products!</p>
      </div>
    );
  }

  return (
    <div className="page">
      <h1>Your Cart</h1>
      <div className="cart-layout">
        <div className="cart-items">
          {cart.items.map((item) => (
            <div key={item._id} className="cart-item">
              <div>
                <h3>{item.productId.name}</h3>
                <p className="muted">{item.productId.brand}</p>
                <p className="muted">EcoScore: {item.ecoScore}</p>
                <p>
                  Qty: <strong>{item.quantity}</strong>
                </p>
              </div>
              <div className="cart-item-pricing">
                <span className="price-original-small">₹{item.productId.price}</span>
                <span className="price-discounted-small">₹{item.finalPrice}</span>
                <span className="price-discount-label-small">-₹{item.discountApplied} / item</span>
              </div>
            </div>
          ))}
        </div>
        <aside className="cart-summary">
          <h2>Summary</h2>
          <p>
            Total Price: <strong>₹{totals.totalPrice}</strong>
          </p>
          <p>
            Total Discount: <strong>₹{totals.totalDiscount}</strong>
          </p>
          <p className="muted">
            EcoPoints will be calculated at checkout based on EcoScore and interaction type.
          </p>
          <button
            type="button"
            className="btn btn-primary full-width"
            onClick={() => navigate('/checkout')}
          >
            Proceed to Checkout
          </button>
        </aside>
      </div>
    </div>
  );
}

export default Cart;

