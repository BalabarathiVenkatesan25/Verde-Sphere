import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import client from '../api/client';

function Checkout() {
  const [cart, setCart] = useState(null);
  const [totals, setTotals] = useState(null);
  const [loading, setLoading] = useState(false);
  const [placing, setPlacing] = useState(false);
  const [error, setError] = useState('');
  const [address, setAddress] = useState('');
  const [location, setLocation] = useState('');
  const [mobileNumber, setMobileNumber] = useState('');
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
        setError('Failed to load checkout data');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const placeOrder = async () => {
    setPlacing(true);
    setError('');
    try {
      const res = await client.post('/orders', {
        address,
        location,
        mobileNumber
      });
      const order = res.data.order;
      alert(
        `Order placed successfully! EcoPoints earned: ${order.totalEcoPoints}, Carbon saved: ${order.carbonSaved.toFixed(
          2
        )} kg`
      );
      navigate('/orders');
    } catch (err) {
      setError('Failed to place order');
    } finally {
      setPlacing(false);
    }
  };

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
        <h1>Checkout</h1>
        <p className="muted">Your cart is empty.</p>
      </div>
    );
  }

  return (
    <div className="page">
      <h1>Checkout</h1>
      <div className="checkout-layout">
        <div>
          <h2>Order Summary</h2>
          <ul className="checkout-items">
            {cart.items.map((item) => (
              <li key={item._id} className="checkout-item">
                <div>
                  <strong>{item.productId.name}</strong> (x{item.quantity})
                  <p className="muted">EcoScore: {item.ecoScore}</p>
                </div>
                <div>
                  <span className="price-discounted-small">₹{item.finalPrice * item.quantity}</span>
                </div>
              </li>
            ))}
          </ul>
        </div>
        <aside className="checkout-summary">
          <h2>Eco Summary</h2>
          <p>
            Total Price: <strong>₹{totals.totalPrice}</strong>
          </p>
          <p>
            Total Discount: <strong>₹{totals.totalDiscount}</strong>
          </p>
          <p className="muted">
            EcoPoints and estimated carbon saved will be applied when you place the order.
          </p>
          <div className="card" style={{ marginTop: '0.75rem' }}>
            <h3>Delivery Details</h3>
            <label className="form-label">
              Mobile Number
              <input
                type="tel"
                value={mobileNumber}
                onChange={(e) => setMobileNumber(e.target.value)}
                className="form-input"
                placeholder="10-digit mobile number"
                required
              />
            </label>
            <label className="form-label">
              Address
              <textarea
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="form-input"
                rows={2}
                placeholder="House / flat, street, area"
                required
              />
            </label>
            <label className="form-label">
              Location (City, Pincode)
              <input
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="form-input"
                placeholder="e.g. Chennai, 600001"
                required
              />
            </label>
          </div>
          <button
            type="button"
            className="btn btn-primary full-width"
            onClick={placeOrder}
            disabled={placing}
          >
            {placing ? 'Placing order...' : 'Place Order'}
          </button>
        </aside>
      </div>
    </div>
  );
}

export default Checkout;

