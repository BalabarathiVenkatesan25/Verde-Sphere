import React, { useEffect, useState } from 'react';
import client from '../api/client';

function AdminOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const loadOrders = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await client.get('/admin/orders');
      setOrders(res.data);
    } catch (err) {
      setError('Failed to load orders');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOrders();
  }, []);

  const updateStatus = async (id, status) => {
    try {
      await client.patch(`/admin/orders/${id}/status`, { status });
      await loadOrders();
    } catch (err) {
      alert('Failed to update status');
    }
  };

  const summary = orders.reduce(
    (acc, order) => {
      acc.total += 1;
      acc[order.status] = (acc[order.status] || 0) + 1;
      return acc;
    },
    { total: 0 }
  );

  const statusColor = (status) => {
    if (status === 'Pending') return '#ff9800';
    if (status === 'Accepted') return '#2196f3';
    if (status === 'Dispatched') return '#9c27b0';
    if (status === 'Delivered') return '#4caf50';
    return '#666';
  };

  return (
    <div className="page">
      <div className="section-header">
        <h1>Manage Orders</h1>
        {loading && <span className="muted">Loading...</span>}
      </div>
      {error && <div className="form-error">{error}</div>}
      {orders.length === 0 ? (
        <p className="muted">No orders yet for your products.</p>
      ) : (
        <>
          <div
            className="card"
            style={{
              marginBottom: '1rem',
              padding: '0.75rem 1rem',
              display: 'flex',
              flexWrap: 'wrap',
              gap: '1rem',
              justifyContent: 'space-between'
            }}
          >
            <div>
              <p className="muted text-sm">Overall</p>
              <p>
                <strong>{summary.total}</strong> orders
              </p>
            </div>
            <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
              {['Pending', 'Accepted', 'Dispatched', 'Delivered'].map((st) => (
                <div key={st}>
                  <p className="muted text-sm">{st}</p>
                  <p>
                    <span
                      style={{
                        display: 'inline-block',
                        padding: '0.1rem 0.4rem',
                        borderRadius: '999px',
                        backgroundColor: statusColor(st),
                        color: '#fff',
                        fontSize: '0.8rem',
                        minWidth: '1.8rem',
                        textAlign: 'center'
                      }}
                    >
                      {summary[st] || 0}
                    </span>
                  </p>
                </div>
              ))}
            </div>
          </div>
          <div className="orders-list">
          {orders.map((order) => (
            <div key={order._id} className="order-card">
              <div className="order-header">
                <div>
                  <h3>Order #{order._id.slice(-6)}</h3>
                  {order.userId && (
                    <p className="muted">{order.userId.name} ({order.userId.email})</p>
                  )}
                  {(order.address || order.location || order.mobileNumber) && (
                    <div className="muted" style={{ marginTop: '0.35rem', fontSize: '0.85rem' }}>
                      <p style={{ margin: '0.15rem 0' }}><strong>Delivery</strong></p>
                      {order.mobileNumber && <p style={{ margin: '0.15rem 0' }}>Mobile: {order.mobileNumber}</p>}
                      {order.address && <p style={{ margin: '0.15rem 0' }}>Address: {order.address}</p>}
                      {order.location && <p style={{ margin: '0.15rem 0' }}>Location: {order.location}</p>}
                    </div>
                  )}
                </div>
                <div>
                        <span className="muted">{new Date(order.createdAt).toLocaleString()}</span>
                  <p>
                    Status:{' '}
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
                  </p>
                </div>
              </div>
              <div className="order-body">
                <ul>
                  {order.products.map((item) => (
                    <li key={item._id} className="order-item">
                      <div>
                        <strong>{item.productId?.name}</strong> x{item.quantity}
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
                  Total Amount: <strong>₹{order.totalAmount}</strong>
                </p>
                <p>
                  Total EcoPoints (on delivery): <strong>{order.totalEcoPoints}</strong>
                </p>
                <div style={{ marginTop: '0.4rem', display: 'flex', gap: '0.5rem' }}>
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={() => updateStatus(order._id, 'Accepted')}
                    disabled={order.status !== 'Pending'}
                  >
                    Accept
                  </button>
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={() => updateStatus(order._id, 'Dispatched')}
                    disabled={order.status !== 'Accepted'}
                  >
                    Dispatch
                  </button>
                  <button
                    type="button"
                    className="btn btn-primary"
                    onClick={() => updateStatus(order._id, 'Delivered')}
                    disabled={order.status === 'Delivered'}
                  >
                    Mark Delivered
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
        </>
      )}
    </div>
  );
}

export default AdminOrders;

