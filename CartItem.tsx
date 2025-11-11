// src/screens/CartScreen.tsx
import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import './CartScreen.css';

const CartScreen: React.FC = () => {
  const { cartItems, removeFromCart, updateQuantity, clearCart, getTotalPrice } = useCart();
  const navigate = useNavigate();

  const deliveryFee = 2.99;
  const totalAmount = getTotalPrice() + deliveryFee;

  if (cartItems.length === 0) {
    return (
      <div className="cart-screen">
        <div className="empty-cart">
          <div className="empty-cart-icon"></div>
          <h2>Your cart is empty</h2>
          <p>Looks like you haven't added any delicious dishes yet!</p>
          <button 
            className="browse-menu-btn"
            onClick={() => navigate('/menu')}
          >
            Browse Our Menu
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="cart-screen">
      <div className="cart-header">
        <h1>Your Order</h1>
        <button 
          className="clear-cart-btn"
          onClick={() => {
            if (window.confirm('Are you sure you want to clear your cart?')) {
              clearCart();
            }
          }}
        >
          Clear Cart
        </button>
      </div>

      <div className="cart-items-section">
        <h2>Cart Items ({cartItems.reduce((total, item) => total + item.quantity, 0)})</h2>
        
        <div className="cart-items">
          {cartItems.map(item => (
            <div key={item.dish.id} className="cart-item">
              <img 
                src={item.dish.image} 
                alt={item.dish.name} 
                className="cart-item-image" 
              />
              
              <div className="cart-item-info">
                <h3 className="item-name">{item.dish.name}</h3>
                <p className="item-description">{item.dish.description}</p>
                <p className="item-price">${item.dish.price.toFixed(2)}</p>
                
                <div className="item-tags">
                  {item.dish.isVegetarian && <span className="tag veg">🌱 Veg</span>}
                  {item.dish.isVegan && <span className="tag vegan">💚 Vegan</span>}
                  {item.dish.isGlutenFree && <span className="tag gf">🌾 GF</span>}
                </div>
              </div>

              <div className="quantity-controls">
                <button 
                  className="quantity-btn"
                  onClick={() => updateQuantity(item.dish.id, item.quantity - 1)}
                  disabled={item.quantity <= 1}
                >
                  -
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

              <button 
                className="remove-btn"
                onClick={() => removeFromCart(item.dish.id)}
                aria-label={`Remove ${item.dish.name} from cart`}
              >
                🗑️
              </button>
            </div>
          ))}
        </div>
      </div>

      <div className="cart-summary">
        <div className="summary-card">
          <h3>Order Summary</h3>
          
          <div className="summary-row">
            <span>Subtotal:</span>
            <span>${getTotalPrice().toFixed(2)}</span>
          </div>
          
          <div className="summary-row">
            <span>Delivery Fee:</span>
            <span>${deliveryFee.toFixed(2)}</span>
          </div>
          
          <div className="summary-row tax">
            <span>Tax (8.5%):</span>
            <span>${(getTotalPrice() * 0.085).toFixed(2)}</span>
          </div>
          
          <div className="summary-row total">
            <span>Total:</span>
            <span>${(totalAmount + (getTotalPrice() * 0.085)).toFixed(2)}</span>
          </div>

          <div className="action-buttons">
            <button 
              className="checkout-btn"
              onClick={() => {
                alert('Checkout functionality would be implemented here!');
                // In a real app: navigate('/checkout');
              }}
            >
              Proceed to Checkout
            </button>
            
            <button 
              className="continue-shopping-btn"
              onClick={() => navigate('/menu')}
            >
              Continue Shopping
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CartScreen;