import { useState } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import './App.css';
import Header from './components/Header';
import Sidebar from './components/Sidebar';
import Banner from './components/Banner';
import ProductList from './components/ProductList';
import Login from './components/Login';
import ClientForm from './components/ClientForm';
import Cart from './components/Cart';
import AdminPanel from './components/AdminPanel';
import UserManagement from './components/UserManagement';
import SalesHistory from './components/SalesHistory';
import ProductsPage from './components/ProductsPage';
import SearchProducts from './components/SearchProducts';
import CategoryManagement from './components/CategoryManagement';
import ProductManagement from './components/ProductManagement';
import UserProfile from './components/UserProfile';
import { AuthProvider } from './context/AuthContext';
import { CartProvider } from './context/CartContext';

export default function App() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const toggleSidebar = (forceClose = false) => {
    console.log('Toggling sidebar, forceClose:', forceClose);
    setIsSidebarOpen(forceClose ? false : !isSidebarOpen);
  };

  return (
    <AuthProvider>
      <CartProvider>
        <Router>
          <div className="app">
            <Header toggleSidebar={toggleSidebar} />
            <Sidebar isOpen={isSidebarOpen} toggleSidebar={toggleSidebar} />
            <main>
              <Routes>
                <Route
                  path="/"
                  element={
                    <>
                      <Banner />
                      <ProductList />
                    </>
                  }
                />
                <Route path="/productos" element={<ProductsPage />} />
                <Route path="/login" element={<Login />} />
                <Route path="/registro" element={<ClientForm />} />
                <Route path="/administrar" element={<AdminPanel />} />
                <Route path="/administrar/ventas" element={<SalesHistory />} />
                <Route path="/administrar/usuarios" element={<UserManagement />} />
                <Route path="/administrar/categorias" element={<CategoryManagement />} />
                <Route path="/administrar/productos" element={<ProductManagement />} />
                <Route path="/carrito" element={<Cart />} />
                <Route path="/buscar" element={<SearchProducts />} />
                <Route path="/perfil" element={<UserProfile />} />
              </Routes>
            </main>
            <footer />
            <ToastContainer />
          </div>
        </Router>
      </CartProvider>
    </AuthProvider>
  );
}