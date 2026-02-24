import React, { useEffect, useState } from 'react';
import client from '../api/client';

function Orders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const statusColor = (status) => {
    if (status === 'Pending') return '#ff9800';
    if (status === 'Accepted') return '#2196f3';
    if (status === 'Dispatched') return '#9c27b0';
    if (status === 'Delivered') return '#4caf50';
    return '#666';
  };

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      setError('');
      try {
        const res = await client.get('/orders/history');
        setOrders(res.data);
      } catch (err) {
        setError('Failed to load orders');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  return (
    <div className="page">
      <div className="section-header">
        <h1>Your Orders</h1>
        {loading && <span className="muted">Loading...</span>}
      </div>
      {error && <div className="form-error">{error}</div>}
      {orders.length === 0 ? (
        <p className="muted">No orders yet. Your green journey starts with your first purchase!</p>
      ) : (
        <div className="orders-list">
          {orders.map((order) => (
            <div key={order._id} className="order-card">
              <div className="order-header">
                <div>
                  <h3>Order #{order._id.slice(-6)}</h3>
                  <span className="muted">
                    {new Date(order.createdAt).toLocaleString()}
                  </span>
                </div>
                <div>
                  <p className="muted text-sm">Status</p>
                  <span
                    style={{
                      display: 'inline-block',
                      padding: '0.1rem 0.5rem',
                      borderRadius: '999px',
                      backgroundColor: statusColor(order.status),
                      color: '#fff',
                      fontSize: '0.8rem',
                      minWidth: '4.5rem',
                      textAlign: 'center'
                    }}
                  >
                    {order.status}
                  </span>
                </div>
              </div>
              <div className="order-body">
                <ul>
                  {order.products.map((item) => (
                    <li key={item._id} className="order-item">
                      <div>
                        <strong>{item.productId?.name || 'Product'}</strong> x{item.quantity}
                        <p className="muted">EcoScore: {item.ecoScore}</p>
                      </div>
                      <div>
                        <span className="price-discounted-small">
                          ₹{item.price * item.quantity}
                        </span>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="order-footer">
                <p>
                  Total Paid: <strong>₹{order.totalAmount}</strong>
                </p>
                <p>
                  EcoPoints (on delivery): <strong>{order.totalEcoPoints}</strong>
                </p>
                <p>
                  Carbon Saved: <strong>{order.carbonSaved.toFixed(2)} kg</strong>
                </p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default Orders;

