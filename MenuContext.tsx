// src/context/MenuContext.tsx
import React, { createContext, useContext, useReducer, ReactNode, useEffect, useCallback } from 'react';
import { MenuItem, MenuCategory, luxuryMenuItems, categoryDisplayNames, getMenuItemsByCategory, getChefRecommendedItems, getSignatureDishes, getVegetarianItems, getVeganItems, getGlutenFreeItems } from '../data/menuItems';

// Enhanced state interface
interface MenuState {
  menuItems: MenuItem[];
  featuredItems: MenuItem[];
  seasonalItems: MenuItem[];
  filters: {
    category: MenuCategory | 'all';
    dietary: ('vegetarian' | 'vegan' | 'glutenFree')[];
    priceRange: [number, number];
    spiceLevel: number;
    searchQuery: string;
    sortBy: 'name' | 'price' | 'prepTime' | 'rating';
    sortOrder: 'asc' | 'desc';
  };
  categories: {
    name: MenuCategory;
    displayName: string;
    count: number;
  }[];
}

// Enhanced action types
type MenuAction = 
  | { type: 'ADD_DISH'; payload: MenuItem }
  | { type: 'UPDATE_DISH'; payload: MenuItem }
  | { type: 'DELETE_DISH'; payload: string }
  | { type: 'SET_MENU'; payload: MenuItem[] }
  | { type: 'SET_FILTER_CATEGORY'; payload: MenuCategory | 'all' }
  | { type: 'SET_FILTER_DIETARY'; payload: ('vegetarian' | 'vegan' | 'glutenFree')[] }
  | { type: 'SET_FILTER_PRICE_RANGE'; payload: [number, number] }
  | { type: 'SET_FILTER_SPICE_LEVEL'; payload: number }
  | { type: 'SET_FILTER_SEARCH_QUERY'; payload: string }
  | { type: 'SET_SORT_BY'; payload: 'name' | 'price' | 'prepTime' | 'rating' }
  | { type: 'SET_SORT_ORDER'; payload: 'asc' | 'desc' }
  | { type: 'RESET_FILTERS' }
  | { type: 'LOAD_FROM_STORAGE'; payload: MenuItem[] };

// Enhanced context interface
interface MenuContextType {
  // State
  menuItems: MenuItem[];
  featuredItems: MenuItem[];
  seasonalItems: MenuItem[];
  filters: MenuState['filters'];
  categories: MenuState['categories'];
  
  // Core actions
  addDish: (dish: MenuItem) => void;
  updateDish: (dish: MenuItem) => void;
  deleteDish: (dishId: string) => void;
  
  // Filter actions
  setFilterCategory: (category: MenuCategory | 'all') => void;
  setFilterDietary: (dietary: ('vegetarian' | 'vegan' | 'glutenFree')[]) => void;
  setFilterPriceRange: (range: [number, number]) => void;
  setFilterSpiceLevel: (level: number) => void;
  setFilterSearchQuery: (query: string) => void;
  setSortBy: (sortBy: 'name' | 'price' | 'prepTime' | 'rating') => void;
  setSortOrder: (order: 'asc' | 'desc') => void;
  resetFilters: () => void;
  
  // Utility functions
  getFilteredMenuItems: () => MenuItem[];
  getChefRecommended: () => MenuItem[];
  getSignatureDishes: () => MenuItem[];
  getVegetarianItems: () => MenuItem[];
  getVeganItems: () => MenuItem[];
  getGlutenFreeItems: () => MenuItem[];
  getItemsByCategory: (category: MenuCategory) => MenuItem[];
  getDishById: (id: string) => MenuItem | undefined;
  
  // Statistics
  getMenuStats: () => {
    totalDishes: number;
    totalCategories: number;
    averagePrice: number;
    averageRating: number;
    dietaryStats: {
      vegetarian: number;
      vegan: number;
      glutenFree: number;
    };
  };
}

const MenuContext = createContext<MenuContextType | undefined>(undefined);

// Local storage keys
const STORAGE_KEYS = {
  MENU_ITEMS: 'luxury_restaurant_menu_items',
  MENU_FILTERS: 'luxury_restaurant_menu_filters'
};

// Enhanced reducer with persistence
const menuReducer = (state: MenuState, action: MenuAction): MenuState => {
  let newState: MenuState;
  
  switch (action.type) {
    case 'ADD_DISH':
      newState = { 
        ...state, 
        menuItems: [...state.menuItems, action.payload] 
      };
      break;
    
    case 'UPDATE_DISH':
      newState = {
        ...state,
        menuItems: state.menuItems.map(item =>
          item.id === action.payload.id ? action.payload : item
        )
      };
      break;
    
    case 'DELETE_DISH':
      newState = {
        ...state,
        menuItems: state.menuItems.filter(item => item.id !== action.payload)
      };
      break;
    
    case 'SET_MENU':
      newState = { ...state, menuItems: action.payload };
      break;
    
    case 'SET_FILTER_CATEGORY':
      newState = {
        ...state,
        filters: { ...state.filters, category: action.payload }
      };
      break;
    
    case 'SET_FILTER_DIETARY':
      newState = {
        ...state,
        filters: { ...state.filters, dietary: action.payload }
      };
      break;
    
    case 'SET_FILTER_PRICE_RANGE':
      newState = {
        ...state,
        filters: { ...state.filters, priceRange: action.payload }
      };
      break;
    
    case 'SET_FILTER_SPICE_LEVEL':
      newState = {
        ...state,
        filters: { ...state.filters, spiceLevel: action.payload }
      };
      break;
    
    case 'SET_FILTER_SEARCH_QUERY':
      newState = {
        ...state,
        filters: { ...state.filters, searchQuery: action.payload }
      };
      break;
    
    case 'SET_SORT_BY':
      newState = {
        ...state,
        filters: { ...state.filters, sortBy: action.payload }
      };
      break;
    
    case 'SET_SORT_ORDER':
      newState = {
        ...state,
        filters: { ...state.filters, sortOrder: action.payload }
      };
      break;
    
    case 'RESET_FILTERS':
      newState = {
        ...state,
        filters: {
          category: 'all',
          dietary: [],
          priceRange: [0, 1000],
          spiceLevel: 0,
          searchQuery: '',
          sortBy: 'name',
          sortOrder: 'asc'
        }
      };
      break;
    
    case 'LOAD_FROM_STORAGE':
      newState = {
        ...state,
        menuItems: action.payload
      };
      break;
    
    default:
      return state;
  }

  // Auto-save to localStorage
  if (action.type !== 'LOAD_FROM_STORAGE') {
    localStorage.setItem(STORAGE_KEYS.MENU_ITEMS, JSON.stringify(newState.menuItems));
    localStorage.setItem(STORAGE_KEYS.MENU_FILTERS, JSON.stringify(newState.filters));
  }

  return newState;
};

// Initial state with luxury defaults
const initialState: MenuState = {
  menuItems: luxuryMenuItems,
  featuredItems: luxuryMenuItems.filter(item => item.isChefRecommended || item.isSignatureDish),
  seasonalItems: luxuryMenuItems.filter(item => 
    item.tags?.some(tag => ['Seasonal', 'Market Fresh'].includes(tag))
  ),
  filters: {
    category: 'all',
    dietary: [],
    priceRange: [0, 1000],
    spiceLevel: 0,
    searchQuery: '',
    sortBy: 'name',
    sortOrder: 'asc'
  },
  categories: Object.entries(categoryDisplayNames).map(([key, displayName]) => ({
    name: key as MenuCategory,
    displayName,
    count: luxuryMenuItems.filter(item => item.category === key).length
  }))
};

export const MenuProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [state, dispatch] = useReducer(menuReducer, initialState);

  // Load from localStorage on mount
  useEffect(() => {
    const savedMenuItems = localStorage.getItem(STORAGE_KEYS.MENU_ITEMS);
    const savedFilters = localStorage.getItem(STORAGE_KEYS.MENU_FILTERS);
    
    if (savedMenuItems) {
      try {
        const parsedItems = JSON.parse(savedMenuItems);
        dispatch({ type: 'LOAD_FROM_STORAGE', payload: parsedItems });
      } catch (error) {
        console.warn('Failed to load menu items from storage:', error);
      }
    }
    
    if (savedFilters) {
      // Note: Filter restoration would need additional dispatch actions
      // For simplicity, we're just loading menu items
    }
  }, []);

  // Core actions
  const addDish = useCallback((dish: MenuItem) => {
    dispatch({ type: 'ADD_DISH', payload: dish });
  }, []);

  const updateDish = useCallback((dish: MenuItem) => {
    dispatch({ type: 'UPDATE_DISH', payload: dish });
  }, []);

  const deleteDish = useCallback((dishId: string) => {
    dispatch({ type: 'DELETE_DISH', payload: dishId });
  }, []);

  // Filter actions
  const setFilterCategory = useCallback((category: MenuCategory | 'all') => {
    dispatch({ type: 'SET_FILTER_CATEGORY', payload: category });
  }, []);

  const setFilterDietary = useCallback((dietary: ('vegetarian' | 'vegan' | 'glutenFree')[]) => {
    dispatch({ type: 'SET_FILTER_DIETARY', payload: dietary });
  }, []);

  const setFilterPriceRange = useCallback((range: [number, number]) => {
    dispatch({ type: 'SET_FILTER_PRICE_RANGE', payload: range });
  }, []);

  const setFilterSpiceLevel = useCallback((level: number) => {
    dispatch({ type: 'SET_FILTER_SPICE_LEVEL', payload: level });
  }, []);

  const setFilterSearchQuery = useCallback((query: string) => {
    dispatch({ type: 'SET_FILTER_SEARCH_QUERY', payload: query });
  }, []);

  const setSortBy = useCallback((sortBy: 'name' | 'price' | 'prepTime' | 'rating') => {
    dispatch({ type: 'SET_SORT_BY', payload: sortBy });
  }, []);

  const setSortOrder = useCallback((order: 'asc' | 'desc') => {
    dispatch({ type: 'SET_SORT_ORDER', payload: order });
  }, []);

  const resetFilters = useCallback(() => {
    dispatch({ type: 'RESET_FILTERS' });
  }, []);

  // Utility functions
  const getFilteredMenuItems = useCallback((): MenuItem[] => {
    let filtered = state.menuItems;

    // Category filter
    if (state.filters.category !== 'all') {
      filtered = filtered.filter(item => item.category === state.filters.category);
    }

    // Dietary filters
    if (state.filters.dietary.length > 0) {
      filtered = filtered.filter(item => {
        if (state.filters.dietary.includes('vegetarian') && !item.isVegetarian) return false;
        if (state.filters.dietary.includes('vegan') && !item.isVegan) return false;
        if (state.filters.dietary.includes('glutenFree') && !item.isGlutenFree) return false;
        return true;
      });
    }

    // Price range filter
    filtered = filtered.filter(item => 
      item.price >= state.filters.priceRange[0] && 
      item.price <= state.filters.priceRange[1]
    );

    // Spice level filter
    if (state.filters.spiceLevel > 0) {
      filtered = filtered.filter(item => item.spiceLevel <= state.filters.spiceLevel);
    }

    // Search query filter
    if (state.filters.searchQuery) {
      const query = state.filters.searchQuery.toLowerCase();
      filtered = filtered.filter(item =>
        item.name.toLowerCase().includes(query) ||
        item.description.toLowerCase().includes(query) ||
        item.ingredients.some(ingredient => ingredient.toLowerCase().includes(query)) ||
        item.tags?.some(tag => tag.toLowerCase().includes(query))
      );
    }

    // Sorting
    filtered.sort((a, b) => {
      let aValue: any, bValue: any;
      
      switch (state.filters.sortBy) {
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
        return state.filters.sortOrder === 'asc' ? -1 : 1;
      }
      if (aValue > bValue) {
        return state.filters.sortOrder === 'asc' ? 1 : -1;
      }
      return 0;
    });

    return filtered;
  }, [state.menuItems, state.filters]);

  // Pre-computed getters
  const getChefRecommended = useCallback(() => 
    getChefRecommendedItems(), []
  );

  const getItemsByCategory = useCallback((category: MenuCategory) => 
    getMenuItemsByCategory(category), []
  );

  const getDishById = useCallback((id: string) => 
    state.menuItems.find(item => item.id === id), 
    [state.menuItems]
  );

  // Statistics
  const getMenuStats = useCallback(() => {
    const totalDishes = state.menuItems.length;
    const totalCategories = new Set(state.menuItems.map(item => item.category)).size;
    const averagePrice = state.menuItems.reduce((sum, item) => sum + item.price, 0) / totalDishes;
    const averageRating = state.menuItems.reduce((sum, item) => sum + (item.rating || 0), 0) / totalDishes;
    
    const dietaryStats = {
      vegetarian: state.menuItems.filter(item => item.isVegetarian).length,
      vegan: state.menuItems.filter(item => item.isVegan).length,
      glutenFree: state.menuItems.filter(item => item.isGlutenFree).length
    };

    return {
      totalDishes,
      totalCategories,
      averagePrice,
      averageRating,
      dietaryStats
    };
  }, [state.menuItems]);

  const value: MenuContextType = {
    // State
    menuItems: state.menuItems,
    featuredItems: state.featuredItems,
    seasonalItems: state.seasonalItems,
    filters: state.filters,
    categories: state.categories,
    
    // Core actions
    addDish,
    updateDish,
    deleteDish,
    
    // Filter actions
    setFilterCategory,
    setFilterDietary,
    setFilterPriceRange,
    setFilterSpiceLevel,
    setFilterSearchQuery,
    setSortBy,
    setSortOrder,
    resetFilters,
    
    // Utility functions
    getFilteredMenuItems,
    getChefRecommended,
    getSignatureDishes,
    getVegetarianItems,
    getVeganItems,
    getGlutenFreeItems,
    getItemsByCategory,
    getDishById,
    
    // Statistics
    getMenuStats
  };

  return (
    <MenuContext.Provider value={value}>
      {children}
    </MenuContext.Provider>
  );
};

export const useMenu = (): MenuContextType => {
  const context = useContext(MenuContext);
  if (!context) {
    throw new Error('useMenu must be used within a MenuProvider');
  }
  return context;
};