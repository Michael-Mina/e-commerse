import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useProducts } from '../../context/ProductsContextSimple';
import { formatCurrency } from '../../utils/currency';
import toast from 'react-hot-toast';
import { doc, updateDoc } from 'firebase/firestore';
import { db } from '../../config/firebase';
import BasicNotification from '../../components/BasicNotification';

const AdminProducts: React.FC = () => {
  const { products: contextProducts, loading } = useProducts();
  const navigate = useNavigate();

  // Funciones simples para reemplazar el hook eliminado
  const getTotalStock = (product: any) => {
    if (product.variants) {
      return Object.values(product.variants).reduce((total: number, variant: any) => {
        if (typeof variant === 'object' && variant !== null) {
          return total + Object.values(variant).reduce((variantTotal: number, colorVariant: any) => {
            return variantTotal + (colorVariant?.stock || 0);
          }, 0);
        }
        return total;
      }, 0);
    }
    return product.stock || 0;
  };


  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [showDisabled, setShowDisabled] = useState(false);
  const [updatingProduct, setUpdatingProduct] = useState<string | null>(null);

  // Obtener categorías únicas
  const categories = ['all', ...Array.from(new Set(contextProducts.map(p => p.category).filter(Boolean)))];

  // Filtrar productos
  const filteredProducts = contextProducts.filter(product => {
    const matchesSearch = product.name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || product.category === selectedCategory;
    const matchesStatus = showDisabled ? product.isActive === false : product.isActive !== false;
    return matchesSearch && matchesCategory && matchesStatus;
  });

  // Función para calcular rango de precios
  const getPriceRange = (product: any) => {
    if (!product.variants || Object.keys(product.variants).length === 0) {
      return formatCurrency(product.price || 0);
    }
    const allPrices: number[] = [];
    Object.keys(product.variants).forEach(size => {
      Object.keys(product.variants[size]).forEach(color => {
        const price = product.variants[size][color].price;
        if (price && price > 0) {
          allPrices.push(price);
        }
      });
    });
    if (allPrices.length === 0) {
      return formatCurrency(product.price || 0);
    }
    const minPrice = Math.min(...allPrices);
    const maxPrice = Math.max(...allPrices);
    if (minPrice === maxPrice) {
      return formatCurrency(minPrice);
    }
    return `${formatCurrency(minPrice)} - ${formatCurrency(maxPrice)}`;
  };

  const handleViewProduct = (productId: string) => {
    navigate(`/products/${productId}`);
  };

  const handleEditProduct = (productId: string) => {
    navigate(`/admin/products/edit/${productId}`);
  };

  const handleDisableProduct = async (productId: string, productName: string) => {
    try {
      setUpdatingProduct(productId);
      const productRef = doc(db, 'products', productId);
      await updateDoc(productRef, {
        isActive: false,
        disabledAt: new Date().toISOString()
      });
      toast.success(`Producto "${productName}" deshabilitado`);
    } catch (error) {
      console.error('Error deshabilitando producto:', error);
      toast.error('Error al deshabilitar el producto');
    } finally {
      setUpdatingProduct(null);
    }
  };

  const handleEnableProduct = async (productId: string, productName: string) => {
    try {
      setUpdatingProduct(productId);
      const productRef = doc(db, 'products', productId);
      await updateDoc(productRef, {
        isActive: true,
        enabledAt: new Date().toISOString()
      });
      toast.success(`Producto "${productName}" habilitado`);
    } catch (error) {
      console.error('Error habilitando producto:', error);
      toast.error('Error al habilitar el producto');
    } finally {
      setUpdatingProduct(null);
    }
  };

  return (
    <div className="min-h-screen backdrop-blur-cosmic cosmic-background relative overflow-hidden">
      <BasicNotification />
      <div className="container-custom py-8 relative z-20">
        {/* Header con título */}
        <div className="mb-6">
          <h1 className="text-3xl sm:text-4xl font-bold text-white mb-2">🛍️ Gestionar Productos</h1>
          <p className="text-white/80 text-sm sm:text-base">Administra tu inventario de productos anime</p>
        </div>

        {/* Botón Agregar Producto - Posicionado por debajo de la burbuja de notificaciones */}
        <div className="mb-8 flex justify-end">
          <Link 
            to="/admin/products/new" 
            className="btn-primary flex items-center space-x-2 text-sm sm:text-base px-4 py-2 sm:px-6 sm:py-3"
          >
            <span className="text-lg sm:text-xl">➕</span>
            <span className="hidden sm:inline">Agregar Producto</span>
            <span className="sm:hidden">Agregar</span>
          </Link>
        </div>

        {/* Filtros */}
        <div className="bg-white/10 backdrop-blur-sm rounded-2xl border border-cosmic-surface p-6 mb-8">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between space-y-4 md:space-y-0 md:space-x-4">
            <div className="flex-1 max-w-md">
              <div className="relative">
                <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-cosmic text-lg">🔍</span>
                <input
                  type="text"
                  placeholder="Buscar productos anime..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 bg-white/20 border border-cosmic/30 rounded-xl focus:outline-none focus:ring-2 focus:ring-cosmic focus:border-transparent text-white placeholder-white/60"
                />
              </div>
            </div>
            <div className="flex space-x-4">
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="px-4 py-3 bg-white/20 border border-cosmic/30 rounded-xl focus:outline-none focus:ring-2 focus:ring-cosmic text-white"
              >
                {categories.map(category => (
                  <option key={category} value={category} className="bg-cosmic-dark text-white">
                    {category === 'all' ? 'Todas las categorías' : category}
                  </option>
                ))}
              </select>
              
              <select
                value={showDisabled ? 'disabled' : 'active'}
                onChange={(e) => setShowDisabled(e.target.value === 'disabled')}
                className="px-4 py-3 bg-white/20 border border-cosmic/30 rounded-xl focus:outline-none focus:ring-2 focus:ring-cosmic text-white"
              >
                <option value="active" className="bg-cosmic-dark text-white">Productos Activos</option>
                <option value="disabled" className="bg-cosmic-dark text-white">Productos Deshabilitados</option>
              </select>
            </div>
          </div>
        </div>

        {/* Tabla de productos */}
        {loading ? (
          <div className="text-center py-12">
            <div className="animate-spin text-6xl mb-4">⏳</div>
            <p className="text-white/80 text-lg">Cargando productos...</p>
          </div>
        ) : filteredProducts.length > 0 ? (
          <div className="bg-white/10 backdrop-blur-sm rounded-2xl border border-cosmic-surface overflow-hidden">
            <div className="overflow-x-auto">
              <table className="min-w-full">
                <thead className="bg-cosmic/20">
                  <tr>
                    <th className="px-6 py-4 text-left text-sm font-bold text-cosmic uppercase tracking-wider">🛍️ Producto</th>
                    <th className="px-6 py-4 text-left text-sm font-bold text-cosmic uppercase tracking-wider">📂 Categoría</th>
                    <th className="px-6 py-4 text-left text-sm font-bold text-cosmic uppercase tracking-wider">💰 Precio</th>
                    <th className="px-6 py-4 text-left text-sm font-bold text-cosmic uppercase tracking-wider">📦 Stock</th>
                    <th className="px-6 py-4 text-left text-sm font-bold text-cosmic uppercase tracking-wider">✅ Estado</th>
                    <th className="px-6 py-4 text-right text-sm font-bold text-cosmic uppercase tracking-wider">⚙️ Acciones</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-cosmic/20">
                  {filteredProducts.map((product, index) => (
                    <tr key={product.id} className="hover:bg-white/10 transition-all duration-300">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <div className="w-16 h-16 bg-white/20 rounded-xl overflow-hidden flex items-center justify-center">
                            {product.images && product.images.length > 0 ? (
                              <img
                                src={product.images[0]}
                                alt={product.name}
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              <span className="text-2xl">📷</span>
                            )}
                          </div>
                          <div className="ml-4">
                            <div className="text-sm font-bold text-white">{product.name}</div>
                            <div className="text-xs text-white/60">ID: {product.id}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-cosmic/20 text-cosmic">
                          {product.category}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="text-sm font-bold text-cosmic">
                          {getPriceRange(product)}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center gap-2">
                          <span className={`text-sm font-bold ${
                            getTotalStock(product) < 10 ? 'text-red-400' : 'text-white'
                          }`}>
                            {getTotalStock(product)} unidades
                          </span>
                          {getTotalStock(product) === 0 && (
                            <span className="text-xs bg-red-500/20 text-red-400 px-2 py-1 rounded-full border border-red-500/30">
                              🚨 Sin stock
                            </span>
                          )}
                          {getTotalStock(product) > 0 && getTotalStock(product) < 10 && (
                            <span className="text-xs bg-yellow-500/20 text-yellow-400 px-2 py-1 rounded-full border border-yellow-500/30">
                              ⚠️ Stock bajo
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${
                          product.isActive !== false 
                            ? 'bg-green-500/20 text-green-400' 
                            : 'bg-red-500/20 text-red-400'
                        }`}>
                          {product.isActive !== false ? '✅ Activo' : '❌ Deshabilitado'}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                        <div className="flex items-center justify-end space-x-3">
                          <button 
                            onClick={() => handleViewProduct(product.id)}
                            className="text-cosmic hover:text-cosmic-purple transition-colors duration-300 p-2 rounded-lg hover:bg-white/10"
                            title="Ver detalles del producto"
                          >
                            👁️
                          </button>
                          <button 
                            onClick={() => handleEditProduct(product.id)}
                            className="text-blue-400 hover:text-blue-300 transition-colors duration-300 p-2 rounded-lg hover:bg-white/10"
                            title="Editar producto"
                          >
                            ✏️
                          </button>
                          {product.isActive !== false ? (
                            <button 
                              onClick={() => handleDisableProduct(product.id, product.name)}
                              disabled={updatingProduct === product.id}
                              className={`transition-colors duration-300 p-2 rounded-lg hover:bg-white/10 ${
                                updatingProduct === product.id 
                                  ? 'text-gray-400 cursor-not-allowed' 
                                  : 'text-orange-400 hover:text-orange-300'
                              }`}
                              title="Deshabilitar producto"
                            >
                              {updatingProduct === product.id ? '⏳' : '⏸️'}
                            </button>
                          ) : (
                            <button 
                              onClick={() => handleEnableProduct(product.id, product.name)}
                              disabled={updatingProduct === product.id}
                              className={`transition-colors duration-300 p-2 rounded-lg hover:bg-white/10 ${
                                updatingProduct === product.id 
                                  ? 'text-gray-400 cursor-not-allowed' 
                                  : 'text-green-400 hover:text-green-300'
                              }`}
                              title="Habilitar producto"
                            >
                              {updatingProduct === product.id ? '⏳' : '▶️'}
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ) : (
          <div className="text-center py-12">
            <div className="w-24 h-24 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-4">
              <span className="text-4xl">🔍</span>
            </div>
            <h3 className="text-xl font-bold text-white mb-2">No se encontraron productos</h3>
            <p className="text-white/70 mb-6">Intenta ajustar tus filtros de búsqueda</p>
            <button
              onClick={() => {
                setSearchTerm('');
                setSelectedCategory('all');
                setShowDisabled(false);
              }}
              className="btn-primary"
            >
              🧹 Limpiar Filtros
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminProducts;
