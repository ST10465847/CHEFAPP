// src/screens/MenuScreen.tsx
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import DishCard from '../components/DishCard';
import { menuItems } from '../data/menuItems';
import './MenuScreen.css';

const MenuScreen: React.FC = () => {
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [sortBy, setSortBy] = useState('name');

  // Get unique categories
  const categories = ['all', 'appetizers', 'main-course', 'desserts', 'beverages'];

  // Filter and sort dishes
  const filteredItems = menuItems
    .filter(item => {
      const matchesSearch = item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         item.description.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesCategory = selectedCategory === 'all' || item.category === selectedCategory;
      return matchesSearch && matchesCategory;
    })
    .sort((a, b) => {
      switch (sortBy) {
        case 'price-low':
          return a.price - b.price;
        case 'price-high':
          return b.price - a.price;
        case 'prep-time':
          return a.prepTime - b.prepTime;
        case 'name':
        default:
          return a.name.localeCompare(b.name);
      }
    });

  const handleDishClick = (dishId: string) => {
    navigate(`/dish/${dishId}`);
  };

  const getCategoryDisplayName = (category: string) => {
    const names: { [key: string]: string } = {
      'appetizers': '🥗 Artisan Appetizers',
      'main-course': '🍝 Main Course',
      'desserts': '🍰 Decadent Desserts',
      'beverages': '🥤 Premium Beverages'
    };
    return names[category] || category;
  };

  return (
    <div className="menu-screen">
      {/* Header Section */}
      <div className="menu-header">
        <h1 className="menu-title">Our Culinary Collection</h1>
        <p className="menu-subtitle">Discover masterfully crafted dishes by our expert chefs</p>
        <div className="menu-decoration">
          <div className="decoration-line"></div>
          <div className="decoration-star">✦</div>
          <div className="decoration-line"></div>
        </div>
      </div>

      {/* Controls Section */}
      <div className="menu-controls">
        {/* Search Input */}
        <div className="search-container">
          <input
            type="text"
            placeholder="Search our exquisite dishes..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="search-input"
          />
          <span className="search-icon">🔍</span>
        </div>

        {/* Filter and Sort Controls */}
        <div className="filter-controls">
          <div className="filter-group">
            <label htmlFor="category-filter">
              <span className="filter-icon">🗂️</span>
              Category
            </label>
            <select 
              id="category-filter"
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="category-filter"
            >
              {categories.map(category => (
                <option key={category} value={category}>
                  {category === 'all' ? 'All Collections' : getCategoryDisplayName(category)}
                </option>
              ))}
            </select>
          </div>

          <div className="filter-group">
            <label htmlFor="sort-filter">
              <span className="filter-icon">↕️</span>
              Sort by
            </label>
            <select 
              id="sort-filter"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="sort-filter"
            >
              <option value="name">Name (A-Z)</option>
              <option value="price-low">Price (Low to High)</option>
              <option value="price-high">Price (High to Low)</option>
              <option value="prep-time">Preparation Time</option>
            </select>
          </div>
        </div>
      </div>

      {/* Quick Category Buttons */}
      <div className="quick-categories">
        <div className="categories-header">
          <h3>Signature Collections</h3>
          <p>Explore our curated culinary categories</p>
        </div>
        <div className="category-buttons">
          {categories.filter(cat => cat !== 'all').map(category => (
            <button
              key={category}
              className={`category-btn ${selectedCategory === category ? 'active' : ''}`}
              onClick={() => setSelectedCategory(category)}
            >
              <span className="btn-icon">
                {category === 'appetizers' && '🥗'}
                {category === 'main-course' && '🍝'}
                {category === 'desserts' && '🍰'}
                {category === 'beverages' && '🥤'}
              </span>
              <span className="btn-text">
                {getCategoryDisplayName(category)}
              </span>
            </button>
          ))}
          <button
            className="category-btn view-all"
            onClick={() => setSelectedCategory('all')}
          >
            <span className="btn-icon">📋</span>
            <span className="btn-text">View All Collections</span>
          </button>
        </div>
      </div>

      {/* Results Count */}
      <div className="results-info">
        <div className="results-count">
          <span className="count-number">{filteredItems.length}</span>
          <span className="count-text">
            {filteredItems.length === 1 ? 'exquisite dish' : 'exquisite dishes'} 
            {searchTerm && ` for "${searchTerm}"`}
            {selectedCategory !== 'all' && ` in ${getCategoryDisplayName(selectedCategory)}`}
          </span>
        </div>
        {filteredItems.length > 0 && (
          <div className="results-stats">
            <span className="stat-item">
              <strong>Total:</strong> {menuItems.length}
            </span>
            <span className="stat-item">
              <strong>Showing:</strong> {filteredItems.length}
            </span>
          </div>
        )}
      </div>

      {/* Dishes Grid */}
      <div className="dishes-section">
        {filteredItems.length > 0 ? (
          <div className="dishes-grid">
            {filteredItems.map(dish => (
              <DishCard
                key={dish.id}
                dish={dish}
                onClick={() => handleDishClick(dish.id)}
              />
            ))}
          </div>
        ) : (
          <div className="no-results">
            <div className="no-results-content">
              <div className="no-results-icon">🍽️</div>
              <h2>No Culinary Creations Found</h2>
              <p>We couldn't find any dishes matching your criteria. Try broadening your search or explore our full collection.</p>
              <div className="no-results-actions">
                <button 
                  className="reset-filters-btn"
                  onClick={() => {
                    setSearchTerm('');
                    setSelectedCategory('all');
                    setSortBy('name');
                  }}
                >
                  Reset All Filters
                </button>
                <button 
                  className="explore-all-btn"
                  onClick={() => navigate('/')}
                >
                  Return to Home
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Dietary Legend */}
      <div className="dietary-legend">
        <div className="legend-header">
          <h4>Dietary Information</h4>
          <p>Understanding our culinary symbols</p>
        </div>
        <div className="legend-items">
          <div className="legend-item">
            <span className="legend-dot veg-dot"></span>
            <div className="legend-info">
              <strong>Vegetarian</strong>
              <span>Plant-based ingredients</span>
            </div>
          </div>
          <div className="legend-item">
            <span className="legend-dot vegan-dot"></span>
            <div className="legend-info">
              <strong>Vegan</strong>
              <span>No animal products</span>
            </div>
          </div>
          <div className="legend-item">
            <span className="legend-dot gf-dot"></span>
            <div className="legend-info">
              <strong>Gluten Free</strong>
              <span>No gluten ingredients</span>
            </div>
          </div>
        </div>
      </div>

      {/* Call to Action */}
      <div className="menu-cta">
        <div className="cta-content">
          <h3>Can't Find What You're Looking For?</h3>
          <p>Our chefs can create custom dishes tailored to your preferences</p>
          <button className="cta-button" onClick={() => navigate('/contact')}>
            Contact Our Chefs
          </button>
        </div>
      </div>
    </div>
  );
};

export default MenuScreen;