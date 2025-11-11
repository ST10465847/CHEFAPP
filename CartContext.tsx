// src/context/CartContext.tsx
import React, { createContext, useContext, useReducer, ReactNode, useEffect } from 'react';
import { MenuItem } from '../data/menuItems';

// Enhanced CartItem interface with modifiers and special instructions
interface CartItem {
  dish: MenuItem;
  quantity: number;
  modifiers?: string[];
  specialInstructions?: string;
  addedAt: Date;
}

// Enhanced CartContextType with more features
interface CartContextType {
  cartItems: CartItem[];
  addToCart: (dish: MenuItem, quantity: number, modifiers?: string[], specialInstructions?: string) => void;
  removeFromCart: (dishId: string) => void;
  updateQuantity: (dishId: string, quantity: number) => void;
  updateModifiers: (dishId: string, modifiers: string[]) => void;
  updateSpecialInstructions: (dishId: string, instructions: string) => void;
  clearCart: () => void;
  getTotalPrice: () => number;
  getTotalItems: () => number;
  getItemCount: (dishId: string) => number;
  isInCart: (dishId: string) => boolean;
  applyDiscount: (percentage: number) => number;
  getCartSummary: () => {
    totalItems: number;
    totalPrice: number;
    itemCount: number;
  };
}

const CartContext = createContext<CartContextType | undefined>(undefined);

type CartAction = 
  | { type: 'ADD_TO_CART'; payload: { dish: MenuItem; quantity: number; modifiers?: string[]; specialInstructions?: string } }
  | { type: 'REMOVE_FROM_CART'; payload: string }
  | { type: 'UPDATE_QUANTITY'; payload: { dishId: string; quantity: number } }
  | { type: 'UPDATE_MODIFIERS'; payload: { dishId: string; modifiers: string[] } }
  | { type: 'UPDATE_INSTRUCTIONS'; payload: { dishId: string; instructions: string } }
  | { type: 'CLEAR_CART' }
  | { type: 'LOAD_CART'; payload: CartItem[] };

// Save cart to localStorage
const saveCartToStorage = (cartItems: CartItem[]) => {
  try {
    localStorage.setItem('chefApp_cart', JSON.stringify(cartItems));
  } catch (error) {
    console.warn('Could not save cart to localStorage:', error);
  }
};

// Load cart from localStorage
const loadCartFromStorage = (): CartItem[] => {
  try {
    const savedCart = localStorage.getItem('chefApp_cart');
    if (savedCart) {
      const parsedCart = JSON.parse(savedCart);
      // Convert date strings back to Date objects
      return parsedCart.map((item: any) => ({
        ...item,
        addedAt: new Date(item.addedAt)
      }));
    }
  } catch (error) {
    console.warn('Could not load cart from localStorage:', error);
  }
  return [];
};

const cartReducer = (state: CartItem[], action: CartAction): CartItem[] => {
  let newState: CartItem[];
  
  switch (action.type) {
    case 'ADD_TO_CART':
      const existingItemIndex = state.findIndex(
        item => item.dish.id === action.payload.dish.id &&
        JSON.stringify(item.modifiers) === JSON.stringify(action.payload.modifiers) &&
        item.specialInstructions === action.payload.specialInstructions
      );

      if (existingItemIndex > -1) {
        // Update existing item with same modifiers and instructions
        newState = state.map((item, index) =>
          index === existingItemIndex
            ? { 
                ...item, 
                quantity: item.quantity + action.payload.quantity 
              }
            : item
        );
      } else {
        // Add new item
        newState = [...state, { 
          ...action.payload, 
          addedAt: new Date() 
        }];
      }
      break;
    
    case 'REMOVE_FROM_CART':
      newState = state.filter(item => item.dish.id !== action.payload);
      break;
    
    case 'UPDATE_QUANTITY':
      newState = state.map(item =>
        item.dish.id === action.payload.dishId
          ? { ...item, quantity: Math.max(0, action.payload.quantity) }
          : item
      ).filter(item => item.quantity > 0);
      break;
    
    case 'UPDATE_MODIFIERS':
      newState = state.map(item =>
        item.dish.id === action.payload.dishId
          ? { ...item, modifiers: action.payload.modifiers }
          : item
      );
      break;
    
    case 'UPDATE_INSTRUCTIONS':
      newState = state.map(item =>
        item.dish.id === action.payload.dishId
          ? { ...item, specialInstructions: action.payload.instructions }
          : item
      );
      break;
    
    case 'CLEAR_CART':
      newState = [];
      break;
    
    case 'LOAD_CART':
      newState = action.payload;
      break;
    
    default:
      newState = state;
  }

  // Auto-save to localStorage whenever cart changes
  saveCartToStorage(newState);
  return newState;
};

export const CartProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [cartItems, dispatch] = useReducer(cartReducer, []);

  // Load cart from localStorage on mount
  useEffect(() => {
    const savedCart = loadCartFromStorage();
    if (savedCart.length > 0) {
      dispatch({ type: 'LOAD_CART', payload: savedCart });
    }
  }, []);

  const addToCart = (dish: MenuItem, quantity: number, modifiers?: string[], specialInstructions?: string) => {
    dispatch({ 
      type: 'ADD_TO_CART', 
      payload: { dish, quantity, modifiers, specialInstructions } 
    });
  };

  const removeFromCart = (dishId: string) => {
    dispatch({ type: 'REMOVE_FROM_CART', payload: dishId });
  };

  const updateQuantity = (dishId: string, quantity: number) => {
    dispatch({ type: 'UPDATE_QUANTITY', payload: { dishId, quantity } });
  };

  const updateModifiers = (dishId: string, modifiers: string[]) => {
    dispatch({ type: 'UPDATE_MODIFIERS', payload: { dishId, modifiers } });
  };

  const updateSpecialInstructions = (dishId: string, instructions: string) => {
    dispatch({ type: 'UPDATE_INSTRUCTIONS', payload: { dishId, instructions } });
  };

  const clearCart = () => {
    dispatch({ type: 'CLEAR_CART' });
  };

  const getTotalPrice = (): number => {
    return cartItems.reduce((total, item) => total + (item.dish.price * item.quantity), 0);
  };

  const getTotalItems = (): number => {
    return cartItems.reduce((total, item) => total + item.quantity, 0);
  };

  const getItemCount = (dishId: string): number => {
    const item = cartItems.find(item => item.dish.id === dishId);
    return item ? item.quantity : 0;
  };

  const isInCart = (dishId: string): boolean => {
    return cartItems.some(item => item.dish.id === dishId);
  };

  const applyDiscount = (percentage: number): number => {
    const total = getTotalPrice();
    return total - (total * percentage / 100);
  };

  const getCartSummary = () => {
    return {
      totalItems: getTotalItems(),
      totalPrice: getTotalPrice(),
      itemCount: cartItems.length
    };
  };

  return (
    <CartContext.Provider value={{
      cartItems,
      addToCart,
      removeFromCart,
      updateQuantity,
      updateModifiers,
      updateSpecialInstructions,
      clearCart,
      getTotalPrice,
      getTotalItems,
      getItemCount,
      isInCart,
      applyDiscount,
      getCartSummary,
    }}>
      {children}
    </CartContext.Provider>
  );
};

export const useCart = (): CartContextType => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};