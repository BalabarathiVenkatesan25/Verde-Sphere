import React from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

function Navbar() {
  const { isAuthenticated, isAdmin, logout } = useAuth();
  const location = useLocation();

  const isAuthPage = ['/login', '/register', '/admin/login'].includes(location.pathname);

  return (
    <header className="navbar">
      <div className="navbar-left">
        <Link to={isAdmin ? '/admin/dashboard' : '/'} className="brand">
          <span className="brand-logo">🌍</span>
          <span className="brand-text">Verde Sphere</span>
        </Link>
      </div>
      {isAuthenticated && !isAuthPage && (
        <nav className="navbar-nav">
          {isAdmin ? (
            <>
              <NavLink to="/admin/dashboard" end className="nav-link">
                Admin Dashboard
              </NavLink>
              <NavLink to="/admin/products" className="nav-link">
                Products
              </NavLink>
              <NavLink to="/admin/orders" className="nav-link">
                Orders
              </NavLink>
            </>
          ) : (
            <>
              <NavLink to="/" end className="nav-link">
                Dashboard
              </NavLink>
              <NavLink to="/products" className="nav-link">
                Products
              </NavLink>
              <NavLink to="/cart" className="nav-link">
                Cart
              </NavLink>
              <NavLink to="/orders" className="nav-link">
                Orders
              </NavLink>
            </>
          )}
        </nav>
      )}
      <div className="navbar-right">
        {isAuthenticated ? (
          <button type="button" className="btn btn-secondary" onClick={logout}>
            Logout
          </button>
        ) : (
          !isAuthPage && (
            <>
              <Link to="/login" className="btn btn-secondary" style={{ marginRight: '0.5rem' }}>
                User Login
              </Link>
              <Link to="/admin/login" className="btn btn-primary">
                Admin Login
              </Link>
            </>
          )
        )}
      </div>
    </header>
  );
}

export default Navbar;

