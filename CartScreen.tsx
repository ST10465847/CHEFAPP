import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import './CartScreen.css';

const CartScreen: React.FC = () => {
  const { cartItems, removeFromCart, updateQuantity, clearCart, getTotalPrice } = useCart();
  const navigate = useNavigate();
  const [showClearConfirm, setShowClearConfirm] = useState(false);
  const [deliveryOption, setDeliveryOption] = useState<'standard' | 'express' | 'luxury'>('standard');
  const [specialInstructions, setSpecialInstructions] = useState('');

  const deliveryOptions = {
    standard: { price: 2.99, time: '30-45 min', name: 'Standard Delivery' },
    express: { price: 5.99, time: '15-25 min', name: 'Express Delivery' },
    luxury: { price: 12.99, time: '10-15 min', name: 'Luxury Concierge' }
  };

  const deliveryFee = deliveryOptions[deliveryOption].price;
  const totalPrice = getTotalPrice() + deliveryFee;

  if (cartItems.length === 0) {
    return (
      <div className="cart-screen luxury-cart">
        <div className="luxury-background"></div>
        <div className="empty-cart luxury-empty">
          <div className="empty-cart-icon"></div>
          <h2>Your Cart Awaits Culinary Treasures</h2>
          <p>Discover our exquisite dishes and craft your perfect dining experience</p>
          <div className="empty-cart-actions">
            <button 
              className="luxury-btn primary"
              onClick={() => navigate('/menu')}
            >
              Explore Our Menu
            </button>
            <button 
              className="luxury-btn secondary"
              onClick={() => navigate('/')}
            >
              Return Home
            </button>
          </div>
          <div className="empty-features">
            <div className="feature">
              <span className="feature-icon">⭐</span>
              <span>Premium Ingredients</span>
            </div>
            <div className="feature">
              <span className="feature-icon">🚚</span>
              <span>Luxury Delivery</span>
            </div>
            <div className="feature">
              <span className="feature-icon">👨‍🍳</span>
              <span>Master Chefs</span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const handleClearCart = () => {
    clearCart();
    setShowClearConfirm(false);
  };

  const handleCheckout = () => {
    // In a real app, this would integrate with payment processing
    alert('Proceeding to luxury checkout experience...');
  };

  return (
    <div className="cart-screen luxury-cart">
      {/* Background Elements */}
      <div className="luxury-background"></div>
      
      {/* Header */}
      <header className="cart-header luxury-header">
        <div className="header-content">
          <div className="title-section">
            <h1>Your Culinary Selection</h1>
            <p className="cart-subtitle">Review and perfect your order</p>
          </div>
          <div className="header-actions">
            <button 
              className="luxury-btn secondary"
              onClick={() => navigate('/menu')}
            >
              Continue Shopping
            </button>
            <button 
              className="luxury-btn danger"
              onClick={() => setShowClearConfirm(true)}
            >
              Clear Cart
            </button>
          </div>
        </div>
        <div className="cart-stats">
          <div className="stat">
            <span className="stat-number">{cartItems.length}</span>
            <span className="stat-label">Items</span>
          </div>
          <div className="stat">
            <span className="stat-number">${getTotalPrice().toFixed(2)}</span>
            <span className="stat-label">Subtotal</span>
          </div>
        </div>
      </header>

      <div className="cart-content">
        {/* Main Cart Items */}
        <main className="cart-items-section">
          <div className="section-header">
            <h2>Selected Dishes</h2>
            <span className="item-count">{cartItems.length} items</span>
          </div>

          <div className="cart-items luxury-items">
            {cartItems.map((item, index) => (
              <div 
                key={item.dish.id} 
                className="cart-item luxury-item"
                style={{ animationDelay: `${index * 100}ms` }}
              >
                <div className="item-image-container">
                  <img 
                    src={item.dish.image} 
                    alt={item.dish.name} 
                    className="cart-item-image"
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = '/luxury-dish-placeholder.jpg';
                    }}
                  />
                  <div className="item-overlay">
                    <button 
                      className="quick-view-btn"
                      onClick={() => navigate(`/dish/${item.dish.id}`)}
                      title="View details"
                    >
                      👁️
                    </button>
                  </div>
                </div>

                <div className="cart-item-details">
                  <div className="item-header">
                    <h3 className="item-name">{item.dish.name}</h3>
                    <div className="item-category">{item.dish.category}</div>
                  </div>
                  
                  <p className="item-description">{item.dish.description}</p>
                  
                  <div className="item-dietary">
                    {item.dish.isVegetarian && <span className="dietary-tag">🌱 Vegetarian</span>}
                    {item.dish.isVegan && <span className="dietary-tag">💚 Vegan</span>}
                    {item.dish.isGlutenFree && <span className="dietary-tag">🌾 Gluten Free</span>}
                  </div>

                  <div className="item-price">${item.dish.price.toFixed(2)}</div>
                </div>

                <div className="quantity-section">
                  <div className="quantity-controls luxury-quantity">
                    <button 
                      className="quantity-btn"
                      onClick={() => updateQuantity(item.dish.id, item.quantity - 1)}
                      disabled={item.quantity <= 1}
                    >
                      −
                    </button>
                    <span className="quantity-display">{item.quantity}</span>
                    <button 
                      className="quantity-btn"
                      onClick={() => updateQuantity(item.dish.id, item.quantity + 1)}
                    >
                      +
                    </button>
                  </div>
                  <div className="item-total">
                    ${(item.dish.price * item.quantity).toFixed(2)}
                  </div>
                </div>

                <button 
                  className="remove-btn luxury-remove"
                  onClick={() => removeFromCart(item.dish.id)}
                  title="Remove item"
                >
                  <span className="remove-icon">×</span>
                </button>
              </div>
            ))}
          </div>
        </main>

        {/* Order Summary Sidebar */}
        <aside className="cart-summary luxury-summary">
          <div className="summary-card">
            <h3 className="summary-title">Order Summary</h3>
            
            {/* Delivery Options */}
            <div className="delivery-section">
              <h4>Delivery Option</h4>
              <div className="delivery-options">
                {Object.entries(deliveryOptions).map(([key, option]) => (
                  <label 
                    key={key}
                    className={`delivery-option ${deliveryOption === key ? 'selected' : ''}`}
                  >
                    <input
                      type="radio"
                      name="delivery"
                      value={key}
                      checked={deliveryOption === key}
                      onChange={(e) => setDeliveryOption(e.target.value as any)}
                    />
                    <div className="option-content">
                      <div className="option-name">{option.name}</div>
                      <div className="option-details">
                        <span className="option-time">{option.time}</span>
                        <span className="option-price">${option.price.toFixed(2)}</span>
                      </div>
                    </div>
                  </label>
                ))}
              </div>
            </div>

            {/* Special Instructions */}
            <div className="instructions-section">
              <h4>Special Instructions</h4>
              <textarea
                value={specialInstructions}
                onChange={(e) => setSpecialInstructions(e.target.value)}
                placeholder="Any special requests or dietary requirements for the chef..."
                className="instructions-input"
                rows={3}
              />
            </div>

            {/* Price Breakdown */}
            <div className="price-breakdown">
              <div className="price-row">
                <span>Subtotal</span>
                <span>${getTotalPrice().toFixed(2)}</span>
              </div>
              <div className="price-row">
                <span>Delivery Fee</span>
                <span>${deliveryFee.toFixed(2)}</span>
              </div>
              <div className="price-row">
                <span>Service Fee</span>
                <span>$1.99</span>
              </div>
              <div className="price-row total">
                <span>Total</span>
                <span>${(totalPrice + 1.99).toFixed(2)}</span>
              </div>
            </div>

            {/* Checkout Button */}
            <button 
              className="checkout-btn luxury-checkout"
              onClick={handleCheckout}
            >
              <span className="btn-content">
                <span className="btn-text">Proceed to Checkout</span>
                <span className="btn-arrow">→</span>
              </span>
              <span className="btn-total">${(totalPrice + 1.99).toFixed(2)}</span>
            </button>

            {/* Security Badges */}
            <div className="security-badges">
              <div className="badge">🔒 Secure Checkout</div>
              <div className="badge">💳 Multiple Payment Options</div>
              <div className="badge">⭐ Premium Service</div>
            </div>
          </div>

          {/* Promotional Banner */}
          <div className="promo-banner">
            <div className="promo-icon">🎁</div>
            <div className="promo-content">
              <div className="promo-title">Free Luxury Delivery</div>
              <div className="promo-subtitle">On orders over $50</div>
            </div>
          </div>
        </aside>
      </div>

      {/* Clear Cart Confirmation Modal */}
      {showClearConfirm && (
        <div className="modal-overlay luxury-modal">
          <div className="confirmation-modal">
            <div className="modal-icon">⚠️</div>
            <h3>Clear Your Cart?</h3>
            <p>This will remove all items from your cart. This action cannot be undone.</p>
            <div className="modal-actions">
              <button 
                className="luxury-btn secondary"
                onClick={() => setShowClearConfirm(false)}
              >
                Keep Items
              </button>
              <button 
                className="luxury-btn danger"
                onClick={handleClearCart}
              >
                Clear Cart
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CartScreen;