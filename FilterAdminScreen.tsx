// src/screens/FilterAdminScreen.tsx
import React, { useState } from 'react';
import { useMenu } from '../context/MenuContext';
import { MenuItem } from '../data/menuItems';
import './FilterAdminScreen.css';

const FilterAdminScreen: React.FC = () => {
  const { menuItems, addDish, updateDish, deleteDish } = useMenu();
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [showDeleteConfirm, setShowDeleteConfirm] = useState<string | null>(null);
  const [editingDish, setEditingDish] = useState<MenuItem | null>(null);
  const [showAddForm, setShowAddForm] = useState<boolean>(false);
  
  // New dish form state
  const [newDish, setNewDish] = useState<Omit<MenuItem, 'id'>>({
    name: '',
    description: '',
    price: 0,
    image: '',
    category: 'appetizers',
    ingredients: [''],
    prepTime: 10,
    spiceLevel: 1,
    isVegetarian: false,
    isVegan: false,
    isGlutenFree: false
  });

  // Filter dishes for the table
  const filteredDishes = menuItems.filter(dish => {
    const matchesCategory = selectedCategory === 'all' || dish.category === selectedCategory;
    const matchesSearch = dish.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         dish.description.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  // Categories for filtering
  const categories = ['all', 'appetizers', 'main-course', 'desserts', 'beverages'];

  const handleEdit = (dish: MenuItem) => {
    setEditingDish(dish);
    setShowAddForm(false);
  };

  const handleDelete = (dishId: string) => {
    deleteDish(dishId);
    setShowDeleteConfirm(null);
  };

  const handleSaveEdit = () => {
    if (editingDish) {
      updateDish(editingDish);
      setEditingDish(null);
      alert('Dish updated successfully!');
    }
  };

  const handleAddDish = () => {
    const dishToAdd: MenuItem = {
      ...newDish,
      id: Date.now().toString(),
      ingredients: newDish.ingredients.filter(ing => ing.trim() !== '')
    };
    
    addDish(dishToAdd);
    setNewDish({
      name: '',
      description: '',
      price: 0,
      image: '',
      category: 'appetizers',
      ingredients: [''],
      prepTime: 10,
      spiceLevel: 1,
      isVegetarian: false,
      isVegan: false,
      isGlutenFree: false
    });
    setShowAddForm(false);
    alert('Dish added successfully!');
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>, isEdit: boolean = false) => {
    const { name, value, type } = e.target;
    
    if (isEdit && editingDish) {
      setEditingDish(prev => ({
        ...prev!,
        [name]: type === 'number' ? Number(value) : 
                type === 'checkbox' ? (e.target as HTMLInputElement).checked : 
                value
      }));
    } else {
      setNewDish(prev => ({
        ...prev,
        [name]: type === 'number' ? Number(value) : 
                type === 'checkbox' ? (e.target as HTMLInputElement).checked : 
                value
      }));
    }
  };

  const handleIngredientChange = (index: number, value: string, isEdit: boolean = false) => {
    if (isEdit && editingDish) {
      const newIngredients = [...editingDish.ingredients];
      newIngredients[index] = value;
      setEditingDish(prev => ({ ...prev!, ingredients: newIngredients }));
    } else {
      const newIngredients = [...newDish.ingredients];
      newIngredients[index] = value;
      setNewDish(prev => ({ ...prev, ingredients: newIngredients }));
    }
  };

  const addIngredient = (isEdit: boolean = false) => {
    if (isEdit && editingDish) {
      setEditingDish(prev => ({ ...prev!, ingredients: [...prev!.ingredients, ''] }));
    } else {
      setNewDish(prev => ({ ...prev, ingredients: [...prev.ingredients, ''] }));
    }
  };

  const removeIngredient = (index: number, isEdit: boolean = false) => {
    if (isEdit && editingDish) {
      setEditingDish(prev => ({
        ...prev!,
        ingredients: prev!.ingredients.filter((_, i) => i !== index)
      }));
    } else {
      setNewDish(prev => ({
        ...prev,
        ingredients: prev.ingredients.filter((_, i) => i !== index)
      }));
    }
  };

  const getCategoryDisplayName = (category: string) => {
    const names: { [key: string]: string } = {
      'appetizers': '🥗 Appetizers',
      'main-course': '🍝 Main Course',
      'desserts': '🍰 Desserts',
      'beverages': '🥤 Beverages'
    };
    return names[category] || category;
  };

  return (
    <div className="filter-admin-screen">
      {/* Header */}
      <div className="admin-header">
        <h1>🍳 Chef's Dashboard</h1>
        <p>Manage your menu items and categories</p>
      </div>

      {/* Controls */}
      <div className="admin-controls">
        <div className="control-group">
          <div className="search-box">
            <input
              type="text"
              placeholder="Search dishes..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="search-input"
            />
            <span className="search-icon">🔍</span>
          </div>

          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="category-filter"
          >
            {categories.map(category => (
              <option key={category} value={category}>
                {category === 'all' ? 'All Categories' : getCategoryDisplayName(category)}
              </option>
            ))}
          </select>

          <button 
            className="add-dish-btn"
            onClick={() => {
              setShowAddForm(true);
              setEditingDish(null);
            }}
          >
            + Add New Dish
          </button>
        </div>
      </div>

      {/* Add/Edit Form */}
      {(showAddForm || editingDish) && (
        <div className="form-modal-overlay">
          <div className="form-modal">
            <div className="form-header">
              <h2>{editingDish ? 'Edit Dish' : 'Add New Dish'}</h2>
              <button 
                className="close-form-btn"
                onClick={() => {
                  setShowAddForm(false);
                  setEditingDish(null);
                }}
              >
                ✕
              </button>
            </div>

            <div className="form-content">
              <div className="form-grid">
                <div className="form-group">
                  <label>Dish Name *</label>
                  <input
                    type="text"
                    name="name"
                    value={editingDish ? editingDish.name : newDish.name}
                    onChange={(e) => handleInputChange(e, !!editingDish)}
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Category *</label>
                  <select
                    name="category"
                    value={editingDish ? editingDish.category : newDish.category}
                    onChange={(e) => handleInputChange(e, !!editingDish)}
                    required
                  >
                    <option value="appetizers">🥗 Appetizers</option>
                    <option value="main-course">🍝 Main Course</option>
                    <option value="desserts">🍰 Desserts</option>
                    <option value="beverages">🥤 Beverages</option>
                  </select>
                </div>

                <div className="form-group">
                  <label>Price ($) *</label>
                  <input
                    type="number"
                    name="price"
                    value={editingDish ? editingDish.price : newDish.price}
                    onChange={(e) => handleInputChange(e, !!editingDish)}
                    min="0"
                    step="0.01"
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Prep Time (min) *</label>
                  <input
                    type="number"
                    name="prepTime"
                    value={editingDish ? editingDish.prepTime : newDish.prepTime}
                    onChange={(e) => handleInputChange(e, !!editingDish)}
                    min="1"
                    required
                  />
                </div>
              </div>

              <div className="form-group">
                <label>Description *</label>
                <textarea
                  name="description"
                  value={editingDish ? editingDish.description : newDish.description}
                  onChange={(e) => handleInputChange(e, !!editingDish)}
                  required
                  rows={3}
                />
              </div>

              <div className="form-group">
                <label>Image URL</label>
                <input
                  type="url"
                  name="image"
                  value={editingDish ? editingDish.image : newDish.image}
                  onChange={(e) => handleInputChange(e, !!editingDish)}
                  placeholder="https://example.com/image.jpg"
                />
              </div>

              <div className="form-group">
                <label>Ingredients</label>
                {(editingDish ? editingDish.ingredients : newDish.ingredients).map((ingredient, index) => (
                  <div key={index} className="ingredient-row">
                    <input
                      type="text"
                      value={ingredient}
                      onChange={(e) => handleIngredientChange(index, e.target.value, !!editingDish)}
                      placeholder={`Ingredient ${index + 1}`}
                    />
                    {(editingDish ? editingDish.ingredients : newDish.ingredients).length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeIngredient(index, !!editingDish)}
                        className="remove-ingredient"
                      >
                        Remove
                      </button>
                    )}
                  </div>
                ))}
                <button type="button" onClick={() => addIngredient(!!editingDish)} className="add-ingredient">
                  + Add Ingredient
                </button>
              </div>

              <div className="form-actions">
                <button 
                  type="button" 
                  onClick={() => {
                    setShowAddForm(false);
                    setEditingDish(null);
                  }} 
                  className="cancel-btn"
                >
                  Cancel
                </button>
                <button 
                  type="button" 
                  onClick={editingDish ? handleSaveEdit : handleAddDish}
                  className="submit-btn"
                >
                  {editingDish ? 'Update Dish' : 'Add Dish'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Statistics */}
      <div className="admin-stats">
        <div className="stat-card">
          <h3>Total Dishes</h3>
          <span className="stat-number">{menuItems.length}</span>
        </div>
        <div className="stat-card">
          <h3>Filtered</h3>
          <span className="stat-number">{filteredDishes.length}</span>
        </div>
        <div className="stat-card">
          <h3>Categories</h3>
          <span className="stat-number">{categories.length - 1}</span>
        </div>
      </div>

      {/* Dishes Table */}
      <div className="dishes-table-container">
        <h2>Menu Items ({filteredDishes.length})</h2>
        
        {filteredDishes.length > 0 ? (
          <div className="dishes-table">
            <div className="table-header">
              <div className="col-name">Dish Name</div>
              <div className="col-category">Category</div>
              <div className="col-price">Price</div>
              <div className="col-prep">Prep Time</div>
              <div className="col-actions">Actions</div>
            </div>

            <div className="table-body">
              {filteredDishes.map(dish => (
                <div key={dish.id} className="table-row">
                  <div className="col-name">
                    <img src={dish.image} alt={dish.name} className="dish-thumbnail" />
                    <div className="dish-info">
                      <strong>{dish.name}</strong>
                      <p className="dish-desc">{dish.description}</p>
                    </div>
                  </div>
                  
                  <div className="col-category">
                    <span className={`category-tag ${dish.category}`}>
                      {getCategoryDisplayName(dish.category)}
                    </span>
                  </div>
                  
                  <div className="col-price">
                    ${dish.price.toFixed(2)}
                  </div>
                  
                  <div className="col-prep">
                    {dish.prepTime} min
                  </div>
                  
                  <div className="col-actions">
                    <button 
                      className="edit-btn"
                      onClick={() => handleEdit(dish)}
                    >
                      ✏️ Edit
                    </button>
                    <button 
                      className="delete-btn"
                      onClick={() => setShowDeleteConfirm(dish.id)}
                    >
                      🗑️ Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="no-dishes">
            <div className="no-dishes-icon">🍽️</div>
            <h3>No dishes found</h3>
            <p>Try changing your search or filter criteria</p>
            <button 
              className="add-first-dish"
              onClick={() => setShowAddForm(true)}
            >
              Add Your First Dish
            </button>
          </div>
        )}
      </div>

      {/* Delete Confirmation Modal */}
      {showDeleteConfirm && (
        <div className="modal-overlay">
          <div className="delete-modal">
            <h3>Confirm Delete</h3>
            <p>Are you sure you want to delete this dish? This action cannot be undone.</p>
            <div className="modal-actions">
              <button 
                className="cancel-btn"
                onClick={() => setShowDeleteConfirm(null)}
              >
                Cancel
              </button>
              <button 
                className="confirm-delete-btn"
                onClick={() => handleDelete(showDeleteConfirm)}
              >
                Yes, Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default FilterAdminScreen;