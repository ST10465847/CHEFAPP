// src/components/DishCard.tsx
import React from 'react';
import { MenuItem } from '../data/menuItems';
import './DishCard.css';

interface DishCardProps {
  dish: MenuItem;
  onClick: () => void;
  animationDelay?: number;
  showBadges?: boolean;
}

const DishCard: React.FC<DishCardProps> = ({ 
  dish, 
  onClick, 
  animationDelay = 0,
  showBadges = false 
}) => {
  return (
    <div 
      className="dish-card luxury-dish-card"
      onClick={onClick}
      style={{ animationDelay: `${animationDelay}ms` }}
    >
      <div className="dish-image-container">
        <img 
          src={dish.image} 
          alt={dish.name}
          className="dish-image"
          onError={(e) => {
            (e.target as HTMLImageElement).src = '/luxury-dish-placeholder.jpg';
          }}
        />
        <div className="dish-overlay">
          {showBadges && (
            <div className="dish-badges">
              {dish.isChefRecommended && <span className="badge chef-recommended">👨‍🍳</span>}
              {dish.isSignatureDish && <span className="badge signature">💎</span>}
              {dish.rating && <span className="badge rating">⭐ {dish.rating}</span>}
            </div>
          )}
        </div>
      </div>

      <div className="dish-content">
        <div className="dish-header">
          <h3 className="dish-name">{dish.name}</h3>
          <div className="dish-price">${dish.price.toFixed(2)}</div>
        </div>
        
        <p className="dish-description">{dish.description}</p>
        
        <div className="dish-meta">
          <span className="prep-time">⏱️ {dish.prepTime} min</span>
          <span className="spice-level">
            {Array.from({ length: 5 }).map((_, i) => (
              <span 
                key={i} 
                className={`spice-dot ${i < dish.spiceLevel ? 'active' : ''}`}
              ></span>
            ))}
          </span>
        </div>

        <div className="dietary-tags">
          {dish.isVegetarian && <span className="dietary-tag vegetarian">🌱</span>}
          {dish.isVegan && <span className="dietary-tag vegan">💚</span>}
          {dish.isGlutenFree && <span className="dietary-tag gluten-free">🌾</span>}
        </div>

        {dish.tags && dish.tags.length > 0 && (
          <div className="dish-tags">
            {dish.tags.slice(0, 2).map((tag, index) => (
              <span key={index} className="dish-tag">{tag}</span>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default DishCard;