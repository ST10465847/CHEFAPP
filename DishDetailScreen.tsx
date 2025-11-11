// src/screens/DishDetailScreen.tsx (FIXED)
import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { menuItems } from '../data/menuItems'; 
import { useCart } from '../context/CartContext';
import './DishDetailScreen.css';

const DishDetailScreen: React.FC = () => {
  const { dishId } = useParams<{ dishId: string }>();
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const [quantity, setQuantity] = useState(1);

  const dish = menuItems.find(item => item.id === dishId);

  if (!dish) {
    return (
      <div className="dish-detail-screen">
        <div className="error-message">
          <h2>Dish not found</h2>
          <button onClick={() => navigate('/menu')}>Back to Menu</button>
        </div>
      </div>
    );
  }

  const handleAddToCart = () => {
    // This should work now with the fixed CartContext
    addToCart(dish, quantity);
    alert(`${quantity} ${dish.name}(s) added to cart!`);
    navigate('/cart');
  };

  return (
    <div className="dish-detail-screen">
      <button 
        className="back-button"
        onClick={() => navigate(-1)}
      >
        ← Back
      </button>

      <div className="dish-detail-content">
        <div className="dish-image-section">
          <img src={dish.image} alt={dish.name} className="dish-image" />
        </div>

        <div className="dish-info-section">
          <h1 className="dish-name">{dish.name}</h1>
          <p className="dish-description">{dish.description}</p>
          
          <div className="dish-price">${dish.price.toFixed(2)}</div>
          
          <div className="dish-details">
            <div className="detail-item">
              <strong>Category:</strong> {dish.category}
            </div>
            <div className="detail-item">
              <strong>Preparation Time:</strong> {dish.prepTime} mins
            </div>
            <div className="detail-item">
              <strong>Spice Level:</strong> {dish.spiceLevel}/5
            </div>
          </div>

          <div className="ingredients-section">
            <h3>Ingredients</h3>
            <ul className="ingredients-list">
              {dish.ingredients.map((ingredient: string, index: number) => (
                <li key={index}>{ingredient}</li>
              ))}
            </ul>
          </div>

          <div className="order-controls">
            <div className="quantity-selector">
              <label>Quantity:</label>
              <div className="quantity-buttons">
                <button 
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  disabled={quantity <= 1}
                >
                  -
                </button>
                <span>{quantity}</span>
                <button onClick={() => setQuantity(quantity + 1)}>+</button>
              </div>
            </div>

            <button 
              className="add-to-cart-btn"
              onClick={handleAddToCart}
            >
              Add to Cart - ${(dish.price * quantity).toFixed(2)}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DishDetailScreen;