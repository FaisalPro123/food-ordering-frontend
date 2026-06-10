import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { FiShoppingCart, FiUser, FiLogOut, FiPackage } from 'react-icons/fi';
import { MdAdminPanelSettings } from 'react-icons/md';
import './Navbar.css';

const Navbar = () => {
  const { user, logout, isAdmin } = useAuth();
  const { getTotalItems } = useCart();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="navbar">
      <div className="navbar-container">
        <Link to="/" className="navbar-logo">
          <span>SantapKu</span>
        </Link>

        <div className="navbar-menu">
          <Link to="/" className="navbar-link">Home</Link>
          
          {user && (
            <>
              <Link to="/orders" className="navbar-link">
                <FiPackage /> My Orders
              </Link>
              
              {isAdmin() && (
                <Link to="/admin" className="navbar-link admin-link">
                  <MdAdminPanelSettings /> Admin Panel
                </Link>
              )}
            </>
          )}
        </div>

        <div className="navbar-actions">
          {user && (
            <Link to="/cart" className="navbar-cart">
              <FiShoppingCart />
              {getTotalItems() > 0 && (
                <span className="cart-badge">{getTotalItems()}</span>
              )}
            </Link>
          )}

          {user ? (
            <div className="navbar-user">
              <FiUser />
              <span>{user.name}</span>
              <button onClick={handleLogout} className="logout-btn">
                <FiLogOut />
              </button>
            </div>
          ) : (
            <div className="navbar-auth">
              <Link to="/login" className="btn btn-login">Login</Link>
              <Link to="/register" className="btn btn-register">Register</Link>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;