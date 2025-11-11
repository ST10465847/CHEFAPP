// src/components/Header.tsx
import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useMenu } from '../context/MenuContext';
import './Header.css';

const Header: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { cartItems, getTotalPrice } = useCart();
  const { getMenuStats } = useMenu();
  const [isScrolled, setIsScrolled] = useState(false);
  const [showCartPreview, setShowCartPreview] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const totalItems = cartItems.reduce((total, item) => total + item.quantity, 0);
  const totalPrice = getTotalPrice();
  const stats = getMenuStats();

  // Handle scroll effect
  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Close mobile menu on route change
  useEffect(() => {
    setIsMobileMenuOpen(false);
  }, [location]);

  const navigationItems = [
    { path: '/', label: 'Home', icon: '🏠' },
    { path: '/menu', label: 'Menu', icon: '📖' },
    { path: '/admin/filter', label: 'Chef Admin', icon: '⚙️', admin: true }
  ];

  const isActiveRoute = (path: string) => location.pathname === path;

  const handleLogoClick = () => {
    navigate('/');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCartClick = () => {
    navigate('/cart');
    setShowCartPreview(false);
  };

  const CartPreview = () => (
    <div className="cart-preview">
      <div className="cart-preview-header">
        <h4>Your Selection</h4>
        <span className="cart-items-count">{totalItems} items</span>
      </div>
      
      {cartItems.length > 0 ? (
        <>
          <div className="cart-preview-items">
            {cartItems.slice(0, 3).map(item => (
              <div key={item.dish.id} className="preview-item">
                <img 
                  src={item.dish.image} 
                  alt={item.dish.name}
                  className="preview-item-image"
                />
                <div className="preview-item-details">
                  <span className="preview-item-name">{item.dish.name}</span>
                  <span className="preview-item-quantity">Qty: {item.quantity}</span>
                </div>
                <span className="preview-item-price">
                  ${(item.dish.price * item.quantity).toFixed(2)}
                </span>
              </div>
            ))}
            {cartItems.length > 3 && (
              <div className="preview-more-items">
                +{cartItems.length - 3} more items
              </div>
            )}
          </div>
          
          <div className="cart-preview-total">
            <span>Subtotal:</span>
            <span className="total-price">${totalPrice.toFixed(2)}</span>
          </div>
          
          <button 
            className="luxury-btn primary preview-checkout-btn"
            onClick={handleCartClick}
          >
            View Full Cart
          </button>
        </>
      ) : (
        <div className="empty-preview">
          <div className="empty-preview-icon">🛒</div>
          <p>Your cart is empty</p>
          <button 
            className="luxury-btn secondary"
            onClick={() => navigate('/menu')}
          >
            Browse Menu
          </button>
        </div>
      )}
    </div>
  );

  return (
    <>
      <header className={`app-header luxury-header ${isScrolled ? 'scrolled' : ''}`}>
        <div className="header-background"></div>
        
        <div className="header-content">
          {/* Logo Section */}
          <div className="logo-section" onClick={handleLogoClick}>
            <div className="logo-icon">🍽️</div>
            <div className="logo-content">
              <h1 className="logo">Christoffels</h1>
              <p className="logo-subtitle">Luxury Dining Experience</p>
            </div>
          </div>

          {/* Desktop Navigation */}
          <nav className="desktop-navigation">
            {navigationItems.map(item => (
              <button
                key={item.path}
                className={`nav-item ${isActiveRoute(item.path) ? 'active' : ''}`}
                onClick={() => navigate(item.path)}
              >
                <span className="nav-icon">{item.icon}</span>
                <span className="nav-label">{item.label}</span>
                {isActiveRoute(item.path) && <div className="nav-indicator"></div>}
              </button>
            ))}
          </nav>

          {/* Header Actions */}
          <div className="header-actions">
            {/* Cart with Preview */}
            <div 
              className="cart-container"
              onMouseEnter={() => setShowCartPreview(true)}
              onMouseLeave={() => setShowCartPreview(false)}
            >
              <button 
                className={`cart-button luxury-cart-btn ${totalItems > 0 ? 'has-items' : ''}`}
                onClick={handleCartClick}
              >
                <span className="cart-icon">🛒</span>
                <span className="cart-text">order</span>
                {totalItems > 0 && (
                  <span className="cart-count-badge">
                    {totalItems > 99 ? '99+' : totalItems}
                  </span>
                )}
                {totalItems > 0 && (
                  <span className="cart-price">${totalPrice.toFixed(2)}</span>
                )}
              </button>
              
              {showCartPreview && <CartPreview />}
            </div>

            {/* Mobile Menu Toggle */}
            <button 
              className="mobile-menu-toggle"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            >
              <span></span>
              <span></span>
              <span></span>
            </button>
          </div>
        </div>

        {/* Stats Bar */}
        <div className="header-stats">
          <div className="stats-container">
            <div className="stat-item">
              <span className="stat-number">{stats.totalDishes}</span>
              <span className="stat-label">Premium Dishes</span>
            </div>
            <div className="stat-item">
              <span className="stat-number">{stats.totalCategories}</span>
              <span className="stat-label">Exclusive Categories</span>
            </div>
            <div className="stat-item">
              <span className="stat-number">⭐ {stats.averageRating.toFixed(1)}</span>
              <span className="stat-label">Average Rating</span>
            </div>
            <div className="stat-item">
              <span className="stat-number">👨‍🍳</span>
              <span className="stat-label">Master Chefs</span>
            </div>
          </div>
        </div>
      </header>

      {/* Mobile Navigation */}
      <div className={`mobile-navigation ${isMobileMenuOpen ? 'open' : ''}`}>
        <div className="mobile-nav-backdrop" onClick={() => setIsMobileMenuOpen(false)}></div>
        <div className="mobile-nav-content">
          <div className="mobile-nav-header">
            <h3>Navigation</h3>
            <button 
              className="mobile-nav-close"
              onClick={() => setIsMobileMenuOpen(false)}
            >
              ✕
            </button>
          </div>
          
          <nav className="mobile-nav-items">
            {navigationItems.map(item => (
              <button
                key={item.path}
                className={`mobile-nav-item ${isActiveRoute(item.path) ? 'active' : ''}`}
                onClick={() => navigate(item.path)}
              >
                <span className="mobile-nav-icon">{item.icon}</span>
                <span className="mobile-nav-label">{item.label}</span>
              </button>
            ))}
          </nav>

          <div className="mobile-cart-info">
            <div className="mobile-cart-summary">
              <span className="cart-items-mobile">{totalItems} items in cart</span>
              <span className="cart-price-mobile">${totalPrice.toFixed(2)}</span>
            </div>
            <button 
              className="luxury-btn primary full-width"
              onClick={handleCartClick}
            >
              View Cart
            </button>
          </div>
        </div>
      </div>

      {/* Scroll Progress Bar */}
      <div className="scroll-progress">
        <div 
          className="scroll-progress-bar"
          style={{
            width: `${(window.scrollY / (document.documentElement.scrollHeight - window.innerHeight)) * 100}%`
          }}
        ></div>
      </div>
    </>
  );
};

export default Header;