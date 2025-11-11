// src/screens/CategoryScreen.tsx
import React, { useState, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import DishCard from '../components/DishCard';
import { useMenu } from '../context/MenuContext';
import { MenuCategory, categoryDisplayNames, categoryDescriptions } from '../data/menuItems';
import './CategoryScreen.css';

const CategoryScreen: React.FC = () => {
  const { categoryName } = useParams<{ categoryName: string }>();
  const navigate = useNavigate();
  const { menuItems, getItemsByCategory, getMenuStats } = useMenu();
  
  const [sortBy, setSortBy] = useState<'name' | 'price' | 'prepTime' | 'rating'>('name');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');
  const [filterVegetarian, setFilterVegetarian] = useState(false);
  const [filterVegan, setFilterVegan] = useState(false);
  const [filterGlutenFree, setFilterGlutenFree] = useState(false);
  const [priceRange, setPriceRange] = useState<[number, number]>([0, 1000]);
  const [searchQuery, setSearchQuery] = useState('');

  // Get category dishes with enhanced filtering
  const categoryDishes = useMemo(() => {
    let filtered = getItemsByCategory(categoryName as MenuCategory);

    // Apply dietary filters
    if (filterVegetarian) {
      filtered = filtered.filter(dish => dish.isVegetarian);
    }
    if (filterVegan) {
      filtered = filtered.filter(dish => dish.isVegan);
    }
    if (filterGlutenFree) {
      filtered = filtered.filter(dish => dish.isGlutenFree);
    }

    // Apply price range filter
    filtered = filtered.filter(dish => 
      dish.price >= priceRange[0] && dish.price <= priceRange[1]
    );

    // Apply search filter
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(dish =>
        dish.name.toLowerCase().includes(query) ||
        dish.description.toLowerCase().includes(query) ||
        dish.ingredients.some(ingredient => ingredient.toLowerCase().includes(query)) ||
        dish.tags?.some(tag => tag.toLowerCase().includes(query))
      );
    }

    // Apply sorting
    filtered.sort((a, b) => {
      let aValue: any, bValue: any;
      
      switch (sortBy) {
        case 'price':
          aValue = a.price;
          bValue = b.price;
          break;
        case 'prepTime':
          aValue = a.prepTime;
          bValue = b.prepTime;
          break;
        case 'rating':
          aValue = a.rating || 0;
          bValue = b.rating || 0;
          break;
        case 'name':
        default:
          aValue = a.name;
          bValue = b.name;
      }

      if (aValue < bValue) {
        return sortOrder === 'asc' ? -1 : 1;
      }
      if (aValue > bValue) {
        return sortOrder === 'asc' ? 1 : -1;
      }
      return 0;
    });

    return filtered;
  }, [categoryName, getItemsByCategory, filterVegetarian, filterVegan, filterGlutenFree, priceRange, searchQuery, sortBy, sortOrder]);

  const stats = getMenuStats();
  const title = categoryDisplayNames[categoryName as MenuCategory] || categoryName;
  const description = categoryDescriptions[categoryName as MenuCategory] || '';
  const categoryStats = menuItems.filter(item => item.category === categoryName);

  // Calculate category statistics
  const categoryStatistics = useMemo(() => {
    const dishes = getItemsByCategory(categoryName as MenuCategory);
    return {
      total: dishes.length,
      vegetarian: dishes.filter(d => d.isVegetarian).length,
      vegan: dishes.filter(d => d.isVegan).length,
      glutenFree: dishes.filter(d => d.isGlutenFree).length,
      averagePrice: dishes.reduce((sum, d) => sum + d.price, 0) / dishes.length,
      averageRating: dishes.reduce((sum, d) => sum + (d.rating || 0), 0) / dishes.length
    };
  }, [categoryName, getItemsByCategory]);

  const hasActiveFilters = filterVegetarian || filterVegan || filterGlutenFree || searchQuery || priceRange[0] > 0 || priceRange[1] < 1000;

  const clearAllFilters = () => {
    setFilterVegetarian(false);
    setFilterVegan(false);
    setFilterGlutenFree(false);
    setPriceRange([0, 1000]);
    setSearchQuery('');
    setSortBy('name');
    setSortOrder('asc');
  };

  const getCategoryIcon = (category: string) => {
    const icons: { [key: string]: string } = {
      'appetizers': '🥗',
      'main-course': '🍝',
      'desserts': '🍰',
      'beverages': '🥤',
      'signature': '💎',
      'chef-special': '👨‍🍳'
    };
    return icons[category] || '🍽️';
  };

  return (
    <div className="category-screen luxury-category">
      {/* Background Elements */}
      <div className="luxury-background"></div>
      
      {/* Header Section */}
      <header className="category-header luxury-header">
        <nav className="breadcrumb-nav">
          <button 
            className="back-button luxury-back"
            onClick={() => navigate('/menu')}
          >
            <span className="back-arrow">←</span>
            <span className="back-text">All Categories</span>
          </button>
          <span className="breadcrumb-separator">/</span>
          <span className="current-category">{title}</span>
        </nav>

        <div className="header-content">
          <div className="title-section">
            <div className="category-icon">{getCategoryIcon(categoryName || '')}</div>
            <div className="title-content">
              <h1 className="category-title">{title}</h1>
              <p className="category-description">{description}</p>
            </div>
          </div>
          
          <div className="header-stats">
            <div className="stat-card">
              <div className="stat-number">{categoryDishes.length}</div>
              <div className="stat-label">Available</div>
            </div>
            <div className="stat-card">
              <div className="stat-number">${categoryStatistics.averagePrice.toFixed(0)}</div>
              <div className="stat-label">Avg Price</div>
            </div>
            <div className="stat-card">
              <div className="stat-number">⭐ {categoryStatistics.averageRating.toFixed(1)}</div>
              <div className="stat-label">Rating</div>
            </div>
          </div>
        </div>
      </header>

      {/* Filters & Controls Section */}
      <section className="category-controls luxury-controls">
        <div className="controls-grid">
          {/* Search Box */}
          <div className="search-section">
            <div className="luxury-search-box">
              <input
                type="text"
                placeholder="Search within category..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="search-input"
              />
              <span className="search-icon">🔍</span>
              {searchQuery && (
                <button 
                  className="clear-search"
                  onClick={() => setSearchQuery('')}
                >
                  ✕
                </button>
              )}
            </div>
          </div>

          {/* Dietary Filters */}
          <div className="dietary-filters">
            <label className="filter-checkbox luxury-checkbox">
              <input
                type="checkbox"
                checked={filterVegetarian}
                onChange={(e) => setFilterVegetarian(e.target.checked)}
              />
              <span className="checkmark"></span>
              <span className="filter-label">🌱 Vegetarian</span>
            </label>
            
            <label className="filter-checkbox luxury-checkbox">
              <input
                type="checkbox"
                checked={filterVegan}
                onChange={(e) => setFilterVegan(e.target.checked)}
              />
              <span className="checkmark"></span>
              <span className="filter-label">💚 Vegan</span>
            </label>
            
            <label className="filter-checkbox luxury-checkbox">
              <input
                type="checkbox"
                checked={filterGlutenFree}
                onChange={(e) => setFilterGlutenFree(e.target.checked)}
              />
              <span className="checkmark"></span>
              <span className="filter-label">🌾 Gluten Free</span>
            </label>
          </div>

          {/* Sort Controls */}
          <div className="sort-controls">
            <div className="sort-group">
              <label className="sort-label">Sort by:</label>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as any)}
                className="sort-select"
              >
                <option value="name">Name</option>
                <option value="price">Price</option>
                <option value="prepTime">Prep Time</option>
                <option value="rating">Rating</option>
              </select>
            </div>
            
            <div className="sort-group">
              <label className="sort-label">Order:</label>
              <select
                value={sortOrder}
                onChange={(e) => setSortOrder(e.target.value as any)}
                className="sort-select"
              >
                <option value="asc">Ascending</option>
                <option value="desc">Descending</option>
              </select>
            </div>

            {hasActiveFilters && (
              <button 
                className="clear-filters-btn"
                onClick={clearAllFilters}
              >
                Clear All
              </button>
            )}
          </div>
        </div>

        {/* Price Range Filter */}
        <div className="price-filter-section">
          <label className="price-filter-label">
            Price Range: ${priceRange[0]} - ${priceRange[1]}
          </label>
          <div className="price-slider-container">
            <input
              type="range"
              min="0"
              max="1000"
              value={priceRange[0]}
              onChange={(e) => setPriceRange([Number(e.target.value), priceRange[1]])}
              className="price-slider"
            />
            <input
              type="range"
              min="0"
              max="1000"
              value={priceRange[1]}
              onChange={(e) => setPriceRange([priceRange[0], Number(e.target.value)])}
              className="price-slider"
            />
          </div>
        </div>
      </section>

      {/* Active Filters Display */}
      {hasActiveFilters && (
        <div className="active-filters-bar">
          <div className="active-filters-list">
            {filterVegetarian && <span className="active-filter-tag">🌱 Vegetarian</span>}
            {filterVegan && <span className="active-filter-tag">💚 Vegan</span>}
            {filterGlutenFree && <span className="active-filter-tag">🌾 Gluten Free</span>}
            {searchQuery && <span className="active-filter-tag">Search: "{searchQuery}"</span>}
            {(priceRange[0] > 0 || priceRange[1] < 1000) && (
              <span className="active-filter-tag">
                Price: ${priceRange[0]} - ${priceRange[1]}
              </span>
            )}
          </div>
        </div>
      )}

      {/* Main Content */}
      <main className="category-content luxury-content">
        {categoryDishes.length > 0 ? (
          <>
            {/* Results Summary */}
            <div className="results-summary">
              <h2 className="results-title">
                {categoryDishes.length} {categoryDishes.length === 1 ? 'Dish' : 'Dishes'} Available
              </h2>
              <div className="results-stats">
                <span className="stat-item">{categoryStatistics.vegetarian} Vegetarian</span>
                <span className="stat-item">{categoryStatistics.vegan} Vegan</span>
                <span className="stat-item">{categoryStatistics.glutenFree} Gluten Free</span>
              </div>
            </div>

            {/* Dishes Grid */}
            <div className="dishes-grid luxury-grid">
              {categoryDishes.map((dish, index) => (
                <DishCard
                  key={dish.id}
                  dish={dish}
                  onClick={() => navigate(`/dish/${dish.id}`)}
                  animationDelay={index * 100}
                  showBadges={true}
                />
              ))}
            </div>
          </>
        ) : (
          /* Empty State */
          <div className="empty-category luxury-empty">
            <div className="empty-icon">🍽️</div>
            <h2 className="empty-title">
              {hasActiveFilters ? 'No Matching Dishes' : 'Category Under Development'}
            </h2>
            <p className="empty-description">
              {hasActiveFilters 
                ? 'Try adjusting your filters to see more results.'
                : 'Our chefs are crafting new culinary masterpieces for this category.'
              }
            </p>
            <div className="empty-actions">
              {hasActiveFilters ? (
                <button 
                  className="luxury-btn primary"
                  onClick={clearAllFilters}
                >
                  Clear All Filters
                </button>
              ) : null}
              <button 
                className="luxury-btn secondary"
                onClick={() => navigate('/menu')}
              >
                Explore All Categories
              </button>
            </div>
            
            {/* Category Statistics */}
            <div className="category-stats-overview">
              <div className="stat-overview">
                <div className="overview-icon">{getCategoryIcon(categoryName || '')}</div>
                <div className="overview-content">
                  <div className="overview-number">{categoryStatistics.total}</div>
                  <div className="overview-label">Total Dishes</div>
                </div>
              </div>
              <div className="stat-overview">
                <div className="overview-icon">🌱</div>
                <div className="overview-content">
                  <div className="overview-number">{categoryStatistics.vegetarian}</div>
                  <div className="overview-label">Vegetarian</div>
                </div>
              </div>
              <div className="stat-overview">
                <div className="overview-icon">⭐</div>
                <div className="overview-content">
                  <div className="overview-number">{categoryStatistics.averageRating.toFixed(1)}</div>
                  <div className="overview-label">Avg Rating</div>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Floating Action Button */}
      {categoryDishes.length > 0 && (
        <button 
          className="floating-action-btn"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
        >
          ↑
        </button>
      )}

      {/* Category Features Footer */}
      <footer className="category-features">
        <div className="features-container">
          <h3 className="features-title">Why Choose Our {title}?</h3>
          <div className="features-grid">
            <div className="feature-card">
              <div className="feature-icon">⭐</div>
              <h4>Premium Quality</h4>
              <p>Only the finest ingredients selected by our master chefs</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">👨‍🍳</div>
              <h4>Expert Preparation</h4>
              <p>Each dish crafted with precision and culinary expertise</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">🚚</div>
              <h4>Luxury Delivery</h4>
              <p>Temperature-controlled delivery to preserve perfection</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">💎</div>
              <h4>Exclusive Recipes</h4>
              <p>Unique creations you won't find anywhere else</p>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default CategoryScreen;