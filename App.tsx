// src/App.tsx
import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { CartProvider } from './context/CartContext'; 
import { MenuProvider } from './context/MenuContext'; // ADD THIS IMPORT
import Header from './components/Header';
import HomeScreen from './screens/HomeScreen';
import MenuScreen from './screens/MenuScreen';
import CategoryScreen from './screens/CategoryScreen';
import DishDetailScreen from './screens/DishDetailScreen';
import CartScreen from './screens/CartScreen';
import FilterAdminScreen from './screens/FilterAdminScreen'; // ADD THIS IMPORT
import './App.css';

function App() {
  return (
    <MenuProvider> {/* ADD THIS PROVIDER */}
      <CartProvider>
        <Router>
          <div className="App">
            <Header />
            <main className="main-content">
              <Routes>
                <Route path="/" element={<HomeScreen />} />
                <Route path="/menu" element={<MenuScreen />} />
                <Route path="/category/:categoryName" element={<CategoryScreen />} />
                <Route path="/dish/:dishId" element={<DishDetailScreen />} />
                <Route path="/admin/filter" element={<FilterAdminScreen />} />
                <Route path="/cart" element={<CartScreen />} />
                <Route path="/category/:categoryName" element={<CategoryScreen />} />
              </Routes>
            </main>
          </div>
        </Router>
      </CartProvider>
    </MenuProvider>
  );
}

export default App;