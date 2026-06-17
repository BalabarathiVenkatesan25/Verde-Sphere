import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

function AdminDashboard() {
  const { user } = useAuth();

  return (
    <div className="page">
      <h1>Admin Dashboard</h1>
      <p className="muted">
        Welcome {user?.name || 'Admin'}. Manage products and monitor eco-friendly orders.
      </p>
      <div className="card-grid">
        <Link to="/admin/products" className="product-card">
          <h3>Manage Products</h3>
          <p className="muted">Add, edit, and delete products with EcoScore-based discounts.</p>
        </Link>
        <Link to="/admin/orders" className="product-card">
          <h3>Manage Orders</h3>
          <p className="muted">Accept, dispatch, and deliver orders for your products.</p>
        </Link>
      </div>
    </div>
  );
}

export default AdminDashboard;

