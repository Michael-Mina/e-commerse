import React, { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { FaSearch, FaFilter, FaTh, FaList, FaStar } from 'react-icons/fa';
import { useCart } from '../context/CartContext';
import { useProducts } from '../context/ProductsContextSimple';
import { formatCurrency } from '../utils/currency';

interface Product {
  id: string;
  name: string;
  price: number;
  image: string;
  category: string;
  rating: number;
  stock: number;
}

const Products: React.FC = () => {
  const { products: contextProducts } = useProducts();
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [showFilters, setShowFilters] = useState(false);
  const { addItem } = useCart();

  // Filtros
  const [filters, setFilters] = useState({
    search: searchParams.get('search') || '',
    category: searchParams.get('category') || '',
    minPrice: '',
    maxPrice: '',
    sortBy: 'name'
  });


  const categories = [
    'Todos', 
    'Camisetas', 
    'Kimetsu no Yaiba', 
    'Chainsaw Man',
    'Naruto',
    'One Piece',
    'Attack on Titan',
    'Jujutsu Kaisen'
  ];

  useEffect(() => {
    setLoading(true);
    
    // Usar solo productos reales de la base de datos
    let allProducts: Product[] = [];
    
    if (contextProducts && contextProducts.length > 0) {
      // Filtrar solo productos activos (no deshabilitados)
      const activeProducts = contextProducts.filter(product => product.isActive !== false);
      
      allProducts = activeProducts.map(product => ({
        id: product.id,
        name: product.name,
        price: product.price,
        image: product.images[0] || 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAwIiBoZWlnaHQ9IjQwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZGVmcz48bGluZWFyR3JhZGllbnQgaWQ9ImciIHgxPSIwJSIgeTE9IjAlIiB4Mj0iMTAwJSIgeTI9IjEwMCUiPjxzdG9wIG9mZnNldD0iMCUiIHN0b3AtY29sb3I9IiM2MzY2ZjEiLz48c3RvcCBvZmZzZXQ9IjEwMCUiIHN0b3AtY29sb3I9IiM4YjVjZjYiLz48L2xpbmVhckdyYWRpZW50PjwvZGVmcz48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSJ1cmwoI2cpIi8+PHRleHQgeD0iNTAlIiB5PSI1MCUiIGZvbnQtZmFtaWx5PSJBcmlhbCIgZm9udC1zaXplPSIxOCIgZmlsbD0iI2ZmZiIgdGV4dC1hbmNob3I9Im1pZGRsZSIgZHk9Ii4zZW0iPkFuaW1lPC90ZXh0Pjwvc3ZnPg==',
        category: product.category,
        rating: product.rating || 4.5,
        stock: product.stock
      }));
      
      console.log('🛍️ Productos activos cargados:', allProducts);
      console.log('📂 Categorías de productos activos:', allProducts.map(p => p.category));
      console.log('🚫 Productos deshabilitados excluidos:', contextProducts.length - activeProducts.length);
    }

    // Aplicar filtros
    let filteredProducts = [...allProducts];

    if (filters.search) {
      filteredProducts = filteredProducts.filter(product =>
        product.name.toLowerCase().includes(filters.search.toLowerCase())
      );
    }

    if (filters.category && filters.category !== 'Todos') {
      console.log('🔍 Filtrando por categoría:', filters.category);
      const beforeFilter = filteredProducts.length;
      filteredProducts = filteredProducts.filter(product => {
        const matches = product.category.toLowerCase() === filters.category.toLowerCase() ||
          product.category.toLowerCase().includes(filters.category.toLowerCase()) ||
          filters.category.toLowerCase().includes(product.category.toLowerCase());
        
        if (matches) {
          console.log('✅ Producto coincide:', product.name, 'Categoría:', product.category);
        }
        return matches;
      });
      console.log(`📊 Filtro aplicado: ${beforeFilter} → ${filteredProducts.length} productos`);
    }

    if (filters.minPrice) {
      filteredProducts = filteredProducts.filter(product =>
        product.price >= parseFloat(filters.minPrice)
      );
    }

    if (filters.maxPrice) {
      filteredProducts = filteredProducts.filter(product =>
        product.price <= parseFloat(filters.maxPrice)
      );
    }

    // Ordenar productos
    filteredProducts.sort((a, b) => {
      switch (filters.sortBy) {
        case 'price-low':
          return a.price - b.price;
        case 'price-high':
          return b.price - a.price;
        case 'rating':
          return b.rating - a.rating;
        default:
          return a.name.localeCompare(b.name);
      }
    });

    setProducts(filteredProducts);
    setLoading(false);
  }, [filters, contextProducts]);

  const handleFilterChange = (key: string, value: string) => {
    setFilters(prev => ({ ...prev, [key]: value }));
    
    // Actualizar URL
    const newParams = new URLSearchParams(searchParams);
    if (value) {
      newParams.set(key, value);
    } else {
      newParams.delete(key);
    }
    setSearchParams(newParams);
  };

  const handleAddToCart = (product: Product) => {
    addItem({
      id: product.id,
      name: product.name,
      price: product.price,
      quantity: 1,
      image: product.image
    });
  };

  return (
    <div className="min-h-screen backdrop-blur-cosmic">
      <div className="container-custom py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-white mb-4">Productos</h1>
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
            {/* Search */}
            <div className="relative flex-1 max-w-md">
              <FaSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-cosmic" />
              <input
                type="text"
                placeholder="Buscar productos..."
                value={filters.search}
                onChange={(e) => handleFilterChange('search', e.target.value)}
                className="input-field w-full pl-10 pr-4 py-2"
              />
            </div>

            {/* Controls */}
            <div className="flex items-center space-x-4">
              <button
                onClick={() => setShowFilters(!showFilters)}
                className="flex items-center space-x-2 px-4 py-2 border border-cosmic rounded-lg hover:bg-cosmic text-white"
              >
                <FaFilter className="h-5 w-5" />
                <span>Filtros</span>
              </button>

              <div className="flex border border-cosmic rounded-lg">
                <button
                  onClick={() => setViewMode('grid')}
                  className={`p-2 ${viewMode === 'grid' ? 'bg-cosmic text-white' : 'text-white/70 hover:bg-cosmic-surface'}`}
                >
                  <FaTh className="h-5 w-5" />
                </button>
                <button
                  onClick={() => setViewMode('list')}
                  className={`p-2 ${viewMode === 'list' ? 'bg-cosmic text-white' : 'text-white/70 hover:bg-cosmic-surface'}`}
                >
                  <FaList className="h-5 w-5" />
                </button>
              </div>
            </div>
          </div>
        </div>

        <div className="flex flex-col lg:flex-row gap-8">
          {/* Filters Sidebar */}
          {showFilters && (
            <div className="lg:w-64 card">
              <h3 className="text-lg font-semibold mb-4 text-white">Filtros</h3>
              
              {/* Category Filter */}
              <div className="mb-6">
                <h4 className="font-medium text-white mb-3">Categoría</h4>
                <div className="space-y-2">
                  {categories.map((category) => (
                    <label key={category} className="flex items-center">
                      <input
                        type="radio"
                        name="category"
                        value={category}
                        checked={filters.category === category}
                        onChange={(e) => handleFilterChange('category', e.target.value)}
                        className="mr-2"
                      />
                      <span className="text-sm text-white/80">{category}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Price Filter */}
              <div className="mb-6">
                <h4 className="font-medium text-white mb-3">Precio</h4>
                <div className="space-y-3">
                  <div>
                    <label className="block text-sm text-white/80 mb-1">Precio mínimo</label>
                    <input
                      type="number"
                      placeholder="0"
                      value={filters.minPrice}
                      onChange={(e) => handleFilterChange('minPrice', e.target.value)}
                      className="input-field w-full px-3 py-2"
                    />
                  </div>
                  <div>
                    <label className="block text-sm text-white/80 mb-1">Precio máximo</label>
                    <input
                      type="number"
                      placeholder="500000"
                      value={filters.maxPrice}
                      onChange={(e) => handleFilterChange('maxPrice', e.target.value)}
                      className="input-field w-full px-3 py-2"
                    />
                  </div>
                </div>
              </div>

              {/* Sort Filter */}
              <div>
                <h4 className="font-medium text-white mb-3">Ordenar por</h4>
                <select
                  value={filters.sortBy}
                  onChange={(e) => handleFilterChange('sortBy', e.target.value)}
                  className="input-field w-full px-3 py-2"
                >
                  <option value="name">Nombre</option>
                  <option value="price-low">Precio: Menor a Mayor</option>
                  <option value="price-high">Precio: Mayor a Menor</option>
                  <option value="rating">Mejor Calificados</option>
                </select>
              </div>
            </div>
          )}

          {/* Products Grid */}
          <div className="flex-1">
            {loading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {[...Array(6)].map((_, i) => (
                  <div key={i} className="card animate-pulse">
                    <div className="h-48 bg-gray-200 rounded-lg mb-4"></div>
                    <div className="h-4 bg-gray-200 rounded mb-2"></div>
                    <div className="h-4 bg-gray-200 rounded w-2/3"></div>
                  </div>
                ))}
              </div>
            ) : products.length > 0 ? (
              <div className={viewMode === 'grid' 
                ? 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6'
                : 'space-y-4'
              }>
                {products.map((product) => (
                  <div key={product.id} className={viewMode === 'grid' ? 'card group hover:shadow-lg transition-shadow duration-300' : 'card flex items-center space-x-4'}>
                    <Link to={`/product/${product.id}`} className={viewMode === 'grid' ? 'block' : 'flex-shrink-0'}>
                      <img
                        src={product.image}
                        alt={product.name}
                        className={viewMode === 'grid' 
                          ? 'w-full h-48 object-cover rounded-lg group-hover:scale-105 transition-transform duration-300'
                          : 'w-20 h-20 object-cover rounded-lg'
                        }
                      />
                    </Link>
                    
                    <div className={viewMode === 'grid' ? 'mt-4' : 'flex-1'}>
                      <Link to={`/product/${product.id}`}>
                        <h3 className="text-lg font-semibold text-white group-hover:text-cosmic mb-2">
                          {product.name}
                        </h3>
                      </Link>
                      
                      <div className="flex items-center mb-2">
                        <div className="flex items-center">
                          {[...Array(5)].map((_, i) => (
                            <FaStar
                              key={i}
                              className={`h-4 w-4 ${
                                i < Math.floor(product.rating)
                                  ? 'text-yellow-400 fill-current'
                                  : 'text-gray-300'
                              }`}
                            />
                          ))}
                        </div>
                        <span className="text-sm text-white/70 ml-2">({product.rating})</span>
                      </div>
                      
                      <div className="flex items-center justify-between">
                        <p className="text-2xl font-bold text-cosmic">{formatCurrency(product.price)}</p>
                        <button
                          onClick={() => handleAddToCart(product)}
                          className="btn-primary"
                          disabled={product.stock === 0}
                        >
                          {product.stock === 0 ? 'Sin Stock' : 'Agregar'}
                        </button>
                      </div>
                      
                      {product.stock < 5 && product.stock > 0 && (
                        <p className="text-sm text-orange-600 mt-1">
                          ¡Solo quedan {product.stock} disponibles!
                        </p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <div className="w-24 h-24 bg-cosmic-surface rounded-full flex items-center justify-center mx-auto mb-4">
                  <FaSearch className="h-12 w-12 text-cosmic" />
                </div>
                <h3 className="text-lg font-semibold text-white mb-2">No se encontraron productos</h3>
                <p className="text-white/70 mb-4">Intenta ajustar tus filtros de búsqueda</p>
                <button
                  onClick={() => {
                    setFilters({
                      search: '',
                      category: '',
                      minPrice: '',
                      maxPrice: '',
                      sortBy: 'name'
                    });
                    setSearchParams({});
                  }}
                  className="btn-primary"
                >
                  Limpiar Filtros
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Products;
