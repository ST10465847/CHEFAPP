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
  const { menuItems, getMenuStats } = useMenu(); // Use menuItems directly for safety
  
  // Safely convert categoryName to MenuCategory
  const validCategory = (categoryName as MenuCategory) || 'appetizers';
  
  // Filter dishes by category directly from menuItems
  const categoryDishes = useMemo(() => {
    return menuItems.filter(item => item.category === validCategory);
  }, [menuItems, validCategory]);

  const [sortBy, setSortBy] = useState<'name' | 'price' | 'prepTime' | 'rating'>('name');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');
  const [filterVegetarian, setFilterVegetarian] = useState(false);
  const [filterVegan, setFilterVegan] = useState(false);
  const [filterGlutenFree, setFilterGlutenFree] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  // Enhanced filtering
  const filteredDishes = useMemo(() => {
    let filtered = [...categoryDishes];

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

    // Apply search filter
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(dish =>
        dish.name.toLowerCase().includes(query) ||
        dish.description.toLowerCase().includes(query) ||
        dish.ingredients.some(ingredient => ingredient.toLowerCase().includes(query)) ||
        (dish.tags && dish.tags.some(tag => tag.toLowerCase().includes(query)))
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
  }, [categoryDishes, filterVegetarian, filterVegan, filterGlutenFree, searchQuery, sortBy, sortOrder]);

  const stats = getMenuStats();
  const title = categoryDisplayNames[validCategory] || validCategory;
  const description = categoryDescriptions[validCategory] || '';

  // Calculate category statistics safely
  const categoryStatistics = useMemo(() => {
    const total = categoryDishes.length;
    const totalPrice = categoryDishes.reduce((sum, d) => sum + d.price, 0);
    const totalRating = categoryDishes.reduce((sum, d) => sum + (d.rating || 0), 0);
    
    return {
      total,
      vegetarian: categoryDishes.filter(d => d.isVegetarian).length,
      vegan: categoryDishes.filter(d => d.isVegan).length,
      glutenFree: categoryDishes.filter(d => d.isGlutenFree).length,
      averagePrice: total > 0 ? totalPrice / total : 0,
      averageRating: total > 0 ? totalRating / total : 0
    };
  }, [categoryDishes]);

  const hasActiveFilters = filterVegetarian || filterVegan || filterGlutenFree || searchQuery;

  const clearAllFilters = () => {
    setFilterVegetarian(false);
    setFilterVegan(false);
    setFilterGlutenFree(false);
    setSearchQuery('');
    setSortBy('name');
    setSortOrder('asc');
  };

  return (
    <div className="category-screen">
      <div className="category-header">
        <button 
          className="back-button"
          onClick={() => navigate('/menu')}
        >
          ← Back to Menu
        </button>
        <h1 className="category-title">{title}</h1>
        <p className="category-description">{description}</p>
        <p className="dish-count">{filteredDishes.length} {filteredDishes.length === 1 ? 'dish' : 'dishes'} available</p>
      </div>

      {/* Simple Filters */}
      <div className="category-controls">
        <div className="search-box">
          <input
            type="text"
            placeholder="Search dishes..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="search-input"
          />
        </div>

        <div className="filter-group">
          <label className="filter-checkbox">
            <input
              type="checkbox"
              checked={filterVegetarian}
              onChange={(e) => setFilterVegetarian(e.target.checked)}
            />
            <span className="checkmark"></span>
            🌱 Vegetarian
          </label>
          <label className="filter-checkbox">
            <input
              type="checkbox"
              checked={filterVegan}
              onChange={(e) => setFilterVegan(e.target.checked)}
            />
            <span className="checkmark"></span>
            💚 Vegan
          </label>
          <label className="filter-checkbox">
            <input
              type="checkbox"
              checked={filterGlutenFree}
              onChange={(e) => setFilterGlutenFree(e.target.checked)}
            />
            <span className="checkmark"></span>
            🌾 Gluten Free
          </label>
        </div>

        <div className="sort-group">
          <label>Sort by:</label>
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
          <button className="clear-filters" onClick={clearAllFilters}>
            Clear Filters
          </button>
        )}
      </div>

      <div className="category-content">
        {filteredDishes.length > 0 ? (
          <div className="dishes-grid">
            {filteredDishes.map((dish, index) => (
              <DishCard
                key={dish.id}
                dish={dish}
                onClick={() => navigate(`/dish/${dish.id}`)}
              />
            ))}
          </div>
        ) : (
          <div className="empty-category">
            <div className="empty-icon">🍽️</div>
            <h2>No dishes found</h2>
            <p>
              {hasActiveFilters 
                ? "Try adjusting your filters to see more results."
                : "There are no dishes in this category yet."
              }
            </p>
            <div className="empty-actions">
              {hasActiveFilters && (
                <button onClick={clearAllFilters}>
                  Clear Filters
                </button>
              )}
              <button onClick={() => navigate('/menu')}>
                Browse All Menu
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default CategoryScreen;