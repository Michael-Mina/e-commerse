import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import { useContent } from '../../context/ContentContext';
import { FaShoppingCart, FaUser, FaBars, FaTimes, FaSearch } from 'react-icons/fa';

const Navbar: React.FC = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const { user, logout } = useAuth();
  const { totalItems } = useCart();
  const { categories } = useContent();
  const navigate = useNavigate();

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/products?search=${encodeURIComponent(searchQuery.trim())}`);
      setSearchQuery('');
    }
  };

  const handleLogout = async () => {
    try {
      await logout();
      navigate('/');
    } catch (error) {
      console.error('Error al cerrar sesión:', error);
    }
  };

  return (
    <nav className="backdrop-blur-cosmic border-b border-cosmic sticky top-0 z-50">
      <div className="container-custom">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center space-x-2">
            <div className="w-8 h-8 bg-cosmic rounded-lg flex items-center justify-center glow-cosmic">
              <span className="text-white font-bold text-lg">A</span>
            </div>
            <span className="text-xl font-bold text-white">AnimeWear</span>
          </Link>

          {/* Search Bar - Desktop */}
          <form onSubmit={handleSearch} className="hidden md:flex flex-1 max-w-lg mx-8">
            <div className="relative w-full">
              <input
                type="text"
                placeholder="Buscar productos..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="input-field w-full pl-10 pr-4 py-2"
              />
              <FaSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-cosmic" />
            </div>
          </form>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-6">
            <div className="relative group">
              <button className="text-white hover:text-cosmic font-medium flex items-center">
                Anime
                <svg className="ml-1 h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              </button>
              <div className="absolute left-0 mt-2 w-48 backdrop-blur-cosmic rounded-md shadow-cosmic border border-cosmic opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-50">
                <div className="py-2">
                  {categories.length > 0 ? (
                    categories.map((category, index) => (
                      <Link 
                        key={index}
                        to={category.link || `/products?category=${category.name.toLowerCase().replace(/\s+/g, '-')}`} 
                        className="block px-4 py-2 text-sm text-white hover:bg-cosmic hover:text-white transition-colors duration-200"
                      >
                        {category.name}
                      </Link>
                    ))
                  ) : (
                    <div className="px-4 py-2 text-sm text-white/70">
                      No hay categorías disponibles
                    </div>
                  )}
                </div>
              </div>
            </div>
            
            <Link to="/editor-2d" className="text-white hover:text-cosmic font-medium">
              🎨 Editor 2D
            </Link>
            
            <Link to="/cart" className="relative p-2 text-white hover:text-cosmic">
                <FaShoppingCart className="h-6 w-6" />
              {totalItems > 0 && (
                <span className="absolute -top-1 -right-1 bg-cosmic text-white text-xs rounded-full h-5 w-5 flex items-center justify-center glow-cosmic">
                  {totalItems}
                </span>
              )}
            </Link>

            {user ? (
              <div className="relative group">
                <button className="flex items-center space-x-2 text-white hover:text-cosmic">
                  <FaUser className="h-6 w-6" />
                  <span className="font-medium">{user.displayName || user.email}</span>
                </button>
                
                <div className="absolute right-0 mt-2 w-48 backdrop-blur-cosmic rounded-lg shadow-cosmic border border-cosmic opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200">
                  <div className="py-2">
                    <Link to="/profile" className="block px-4 py-2 text-sm text-white hover:bg-cosmic hover:text-white">
                      Mi Perfil
                    </Link>
                    <Link to="/orders" className="block px-4 py-2 text-sm text-white hover:bg-cosmic hover:text-white">
                      Mis Pedidos
                    </Link>
                    {user.email === 'admin@example.com' && (
                      <Link to="/admin" className="block px-4 py-2 text-sm text-white hover:bg-cosmic hover:text-white">
                        Administración
                      </Link>
                    )}
                    <button
                      onClick={handleLogout}
                      className="block w-full text-left px-4 py-2 text-sm text-white hover:bg-cosmic hover:text-white"
                    >
                      Cerrar Sesión
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <div className="flex items-center space-x-4">
                <Link to="/login" className="text-white hover:text-cosmic font-medium">
                  Iniciar Sesión
                </Link>
                <Link to="/register" className="btn-primary">
                  Registrarse
                </Link>
              </div>
            )}
          </div>

          {/* Mobile menu button */}
          <button
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            className="md:hidden p-2 text-white hover:text-cosmic"
          >
            {isMenuOpen ? (
              <FaTimes className="h-6 w-6" />
            ) : (
              <FaBars className="h-6 w-6" />
            )}
          </button>
        </div>

        {/* Mobile Navigation */}
        {isMenuOpen && (
          <div className="md:hidden border-t border-cosmic py-4">
            {/* Mobile Search */}
            <form onSubmit={handleSearch} className="mb-4">
              <div className="relative">
                <input
                  type="text"
                  placeholder="Buscar productos..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="input-field w-full pl-10 pr-4 py-2"
                />
                <FaSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-cosmic" />
              </div>
            </form>

            <div className="space-y-2">
              <Link
                to="/products"
                className="block px-4 py-2 text-white hover:bg-cosmic hover:text-white rounded-lg"
                onClick={() => setIsMenuOpen(false)}
              >
                Productos
              </Link>
              
              <Link
                to="/editor-2d"
                className="block px-4 py-2 text-white hover:bg-cosmic hover:text-white rounded-lg"
                onClick={() => setIsMenuOpen(false)}
              >
                🎨 Editor 2D
              </Link>
              
              {/* Categorías dinámicas en móvil */}
              {categories.length > 0 && (
                <div className="space-y-1">
                  <div className="px-4 py-2 text-cosmic font-semibold text-sm">Categorías</div>
                  {categories.map((category, index) => (
                    <Link
                      key={index}
                      to={category.link || `/products?category=${category.name.toLowerCase().replace(/\s+/g, '-')}`}
                      className="block px-6 py-2 text-sm text-white/80 hover:bg-cosmic hover:text-white rounded-lg transition-colors duration-200"
                      onClick={() => setIsMenuOpen(false)}
                    >
                      {category.name}
                    </Link>
                  ))}
                </div>
              )}
              
              <Link
                to="/cart"
                className="flex items-center justify-between px-4 py-2 text-white hover:bg-cosmic hover:text-white rounded-lg"
                onClick={() => setIsMenuOpen(false)}
              >
                <span>Carrito</span>
                {totalItems > 0 && (
                  <span className="bg-cosmic text-white text-xs rounded-full h-5 w-5 flex items-center justify-center glow-cosmic">
                    {totalItems}
                  </span>
                )}
              </Link>

              {user ? (
                <>
                  <Link
                    to="/profile"
                    className="block px-4 py-2 text-white hover:bg-cosmic hover:text-white rounded-lg"
                    onClick={() => setIsMenuOpen(false)}
                  >
                    Mi Perfil
                  </Link>
                  <Link
                    to="/orders"
                    className="block px-4 py-2 text-white hover:bg-cosmic hover:text-white rounded-lg"
                    onClick={() => setIsMenuOpen(false)}
                  >
                    Mis Pedidos
                  </Link>
                  {user.email === 'admin@example.com' && (
                    <Link
                      to="/admin"
                      className="block px-4 py-2 text-white hover:bg-cosmic hover:text-white rounded-lg"
                      onClick={() => setIsMenuOpen(false)}
                    >
                      Administración
                    </Link>
                  )}
                  <button
                    onClick={() => {
                      handleLogout();
                      setIsMenuOpen(false);
                    }}
                    className="block w-full text-left px-4 py-2 text-white hover:bg-cosmic hover:text-white rounded-lg"
                  >
                    Cerrar Sesión
                  </button>
                </>
              ) : (
                <>
                  <Link
                    to="/login"
                    className="block px-4 py-2 text-white hover:bg-cosmic hover:text-white rounded-lg"
                    onClick={() => setIsMenuOpen(false)}
                  >
                    Iniciar Sesión
                  </Link>
                  <Link
                    to="/register"
                    className="block px-4 py-2 text-cosmic hover:bg-cosmic hover:text-white rounded-lg"
                    onClick={() => setIsMenuOpen(false)}
                  >
                    Registrarse
                  </Link>
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
