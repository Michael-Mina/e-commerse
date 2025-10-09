import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from 'react-hot-toast';

// Components
import Navbar from './components/layout/Navbar';
import Footer from './components/layout/Footer';
import AnimeParticles from './components/AnimeParticles';
import ThemeProvider from './components/ThemeProvider';
import CartSyncIndicator from './components/CartSyncIndicator';

// Pages
import Home from './pages/Home';
import Products from './pages/Products';
import ProductDetail from './pages/ProductDetail';
import Cart from './pages/Cart';
import Checkout from './pages/Checkout';
import Login from './pages/Login';
import Register from './pages/Register';
import Profile from './pages/Profile';
import Orders from './pages/Orders';
import AdminDashboard from './pages/admin/Dashboard';
import AdminProducts from './pages/admin/Products';
import AdminOrders from './pages/admin/Orders';
import AddProduct from './pages/admin/AddProduct';
import EditProduct from './pages/admin/EditProduct';
import AdminSetup from './pages/admin/AdminSetup';
import ContentManagement from './pages/admin/ContentManagement';
import StorageTest from './pages/admin/StorageTest';
import TemplateManager from './pages/admin/TemplateManager';
import Editor2D from './pages/Editor2D';
import Preview from './pages/Preview';

// Context
import { AuthProvider } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import { ProductsProvider } from './context/ProductsContextSimple';
import { ContentProvider } from './context/ContentContext';
import { NotificationsProvider } from './context/NotificationsContext';

// Protected Route Component
import ProtectedRoute from './components/auth/ProtectedRoute';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <CartProvider>
          <ProductsProvider>
            <ContentProvider>
              <NotificationsProvider>
                <ThemeProvider>
                  <Router>
            <div className="min-h-screen flex flex-col relative">
              <AnimeParticles />
              <Navbar />
              <main className="flex-grow relative z-10">
                <Routes>
                  {/* Public Routes */}
                  <Route path="/" element={<Home />} />
                  <Route path="/products" element={<Products />} />
                  <Route path="/product/:id" element={<ProductDetail />} />
                  <Route path="/cart" element={<Cart />} />
                  <Route path="/login" element={<Login />} />
                  <Route path="/register" element={<Register />} />
                  
                  {/* Protected Routes */}
                  <Route path="/checkout" element={
                    <ProtectedRoute>
                      <Checkout />
                    </ProtectedRoute>
                  } />
                  <Route path="/profile" element={
                    <ProtectedRoute>
                      <Profile />
                    </ProtectedRoute>
                  } />
                  <Route path="/orders" element={
                    <ProtectedRoute>
                      <Orders />
                    </ProtectedRoute>
                  } />
                  <Route path="/editor-2d" element={<Editor2D />} />
                  <Route path="/preview" element={<Preview />} />
                  
                  {/* Admin Routes */}
                  <Route path="/admin" element={
                    <ProtectedRoute requireAdmin>
                      <AdminDashboard />
                    </ProtectedRoute>
                  } />
                  <Route path="/admin/products" element={
                    <ProtectedRoute requireAdmin>
                      <AdminProducts />
                    </ProtectedRoute>
                  } />
                  <Route path="/admin/products/new" element={
                    <ProtectedRoute requireAdmin>
                      <AddProduct />
                    </ProtectedRoute>
                  } />
                  <Route path="/admin/products/edit/:id" element={
                    <ProtectedRoute requireAdmin>
                      <EditProduct />
                    </ProtectedRoute>
                  } />
                  <Route path="/admin/orders" element={
                    <ProtectedRoute requireAdmin>
                      <AdminOrders />
                    </ProtectedRoute>
                  } />
                  <Route path="/admin/setup" element={
                    <ProtectedRoute>
                      <AdminSetup />
                    </ProtectedRoute>
                  } />
                  <Route path="/admin/content" element={
                    <ProtectedRoute requireAdmin>
                      <ContentManagement />
                    </ProtectedRoute>
                  } />
                  <Route path="/admin/storage-test" element={
                    <ProtectedRoute>
                      <StorageTest />
                    </ProtectedRoute>
                  } />
                  <Route path="/admin/templates" element={
                    <ProtectedRoute requireAdmin>
                      <TemplateManager />
                    </ProtectedRoute>
                  } />
                </Routes>
              </main>
              <Footer />
            </div>
            <CartSyncIndicator />
            <Toaster 
              position="top-right"
              toastOptions={{
                duration: 4000,
                style: {
                  background: '#363636',
                  color: '#fff',
                },
                success: {
                  duration: 3000,
                  iconTheme: {
                    primary: '#10B981',
                    secondary: '#fff',
                  },
                },
                error: {
                  duration: 5000,
                  iconTheme: {
                    primary: '#EF4444',
                    secondary: '#fff',
                  },
                },
              }}
            />
              </Router>
                </ThemeProvider>
              </NotificationsProvider>
            </ContentProvider>
        </ProductsProvider>
      </CartProvider>
    </AuthProvider>
  </QueryClientProvider>
  );
}

export default App;
