import React from 'react';
import { useNavigate } from 'react-router-dom';
import './HomeScreen.css';

const HomeScreen: React.FC = () => {
  const navigate = useNavigate();

  return (
    <div className="home-screen">
      <header className="hero-section">
        <h1 className="restaurant-name">🍽️ Christoffels</h1>
        <p className="tagline">Exquisite Cuisine, Unforgettable Experience</p>
        <button 
          className="cta-button"
          onClick={() => navigate('/menu')}
        >
          View Our Menu
        </button>
      </header>

      <section className="features-section">
        <div className="feature-card">
          <div className="feature-icon">✨</div>
          <h3>Fresh Ingredients</h3>
          <p>Locally sourced, daily prepared with the finest quality</p>
        </div>
        <div className="feature-card">
          <div className="feature-icon">👑</div>
          <h3>Expert Chefs</h3>
          <p>Master chefs with 20+ years of culinary excellence</p>
        </div>
        <div className="feature-card">
          <div className="feature-icon">⚡</div>
          <h3>Fast Service</h3>
          <p>30-minute premium delivery guarantee</p>
        </div>
        <div className="feature-card">
          <div className="feature-icon">🌿</div>
          <h3>Organic & Sustainable</h3>
          <p>Ethically sourced, environmentally conscious dining</p>
        </div>
      </section>

      <section className="quick-categories">
        <div className="categories-header">
          <h2>Signature Collections</h2>
          <p>Discover our curated culinary experiences</p>
        </div>
        <div className="category-grid">
          <div 
            className="category-item luxury-appetizers" 
            onClick={() => navigate('/category/appetizers')}
          >
            <div className="category-icon">🥗</div>
            <h3>Artisan Appetizers</h3>
            <p>Exquisite starters to awaken your palate</p>
            <div className="category-overlay"></div>
          </div>
          <div 
            className="category-item luxury-main" 
            onClick={() => navigate('/category/main-course')}
          >
            <div className="category-icon">🍝</div>
            <h3>Main Course</h3>
            <p>Masterfully crafted main dishes</p>
            <div className="category-overlay"></div>
          </div>
          <div 
            className="category-item luxury-desserts" 
            onClick={() => navigate('/category/desserts')}
          >
            <div className="category-icon">🍰</div>
            <h3>Decadent Desserts</h3>
            <p>Sweet indulgences for every occasion</p>
            <div className="category-overlay"></div>
          </div>
          <div 
            className="category-item luxury-beverages" 
            onClick={() => navigate('/category/beverages')}
          >
            <div className="category-icon">🥤</div>
            <h3>Premium Beverages</h3>
            <p>Curated drinks to complement your meal</p>
            <div className="category-overlay"></div>
          </div>
        </div>
      </section>

      <footer className="luxury-footer">
        <div className="footer-content">
          <div className="footer-section">
            <h4>Christoffels</h4>
            <p>Where culinary art meets exceptional taste</p>
          </div>
          <div className="footer-section">
            <h4>Hours</h4>
            <p>Monday - Sunday: 11AM - 11PM</p>
          </div>
          <div className="footer-section">
            <h4>Contact</h4>
            <p>reservations@christoffels.com</p>
            <p>+1 (555) 123-4567</p>
          </div>
        </div>
        <div className="footer-bottom">
          <p>&copy; 2024 Christoffels. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
};

export default HomeScreen;