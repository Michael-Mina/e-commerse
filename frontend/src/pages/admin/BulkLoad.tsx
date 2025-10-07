import React, { useState } from 'react';
import { FaUpload, FaDownload, FaTrash, FaCheck, FaTimes } from 'react-icons/fa';

const BulkLoad: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const [products, setProducts] = useState<any[]>([]);
  const [selectedProducts, setSelectedProducts] = useState<Set<number>>(new Set());
  const [uploadStatus, setUploadStatus] = useState<'idle' | 'uploading' | 'success' | 'error'>('idle');

  const handleSelectAll = () => {
    if (selectedProducts.size === products.length) {
      setSelectedProducts(new Set());
    } else {
      setSelectedProducts(new Set(products.map((_, index) => index)));
    }
  };

  const handleSelectProduct = (index: number) => {
    const newSelected = new Set(selectedProducts);
    if (newSelected.has(index)) {
      newSelected.delete(index);
    } else {
      newSelected.add(index);
    }
    setSelectedProducts(newSelected);
  };

  const handleRemoveProduct = (index: number) => {
    const newProducts = products.filter((_, i) => i !== index);
    setProducts(newProducts);
    
    // Ajustar selecciones
    const newSelected = new Set<number>();
    selectedProducts.forEach(selectedIndex => {
      if (selectedIndex < index) {
        newSelected.add(selectedIndex);
      } else if (selectedIndex > index) {
        newSelected.add(selectedIndex - 1);
      }
    });
    setSelectedProducts(newSelected);
  };

  const handleUploadSelected = async () => {
    if (selectedProducts.size === 0) {
      alert('Selecciona al menos un producto para cargar');
      return;
    }

    setLoading(true);
    setUploadStatus('uploading');

    try {
      const selectedProductsData = Array.from(selectedProducts).map(index => products[index]);
      
      // Simular carga a Firebase
      for (const product of selectedProductsData) {
        console.log(`📦 Cargando: ${product.name}`);
        await new Promise(resolve => setTimeout(resolve, 1000));
      }

      setUploadStatus('success');
      setTimeout(() => setUploadStatus('idle'), 3000);
      
    } catch (error) {
      console.error('Error cargando productos:', error);
      setUploadStatus('error');
      setTimeout(() => setUploadStatus('idle'), 3000);
    } finally {
      setLoading(false);
    }
  };

  const handleUploadAll = async () => {
    setLoading(true);
    setUploadStatus('uploading');

    try {
      // Simular carga de productos
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      setUploadStatus('success');
      setTimeout(() => setUploadStatus('idle'), 3000);
    } catch (error) {
      console.error('Error cargando productos:', error);
      setUploadStatus('error');
      setTimeout(() => setUploadStatus('idle'), 3000);
    } finally {
      setLoading(false);
    }
  };

  const getStatusIcon = () => {
    switch (uploadStatus) {
      case 'uploading':
        return <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>;
      case 'success':
        return <FaCheck className="h-5 w-5 text-green-400" />;
      case 'error':
        return <FaTimes className="h-5 w-5 text-red-400" />;
      default:
        return <FaUpload className="h-5 w-5" />;
    }
  };

  const getStatusText = () => {
    switch (uploadStatus) {
      case 'uploading':
        return 'Cargando productos...';
      case 'success':
        return '¡Productos cargados exitosamente!';
      case 'error':
        return 'Error al cargar productos';
      default:
        return 'Listo para cargar';
    }
  };

  return (
    <div className="min-h-screen backdrop-blur-cosmic">
      <div className="container-custom py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-white">Carga Masiva de Productos</h1>
          <p className="text-white/70 mt-2">Gestiona y carga múltiples productos de anime</p>
        </div>

        {/* Controles */}
        <div className="card mb-8">
          <div className="p-6">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center space-y-4 sm:space-y-0">
              <div className="flex items-center space-x-4">
                <button
                  onClick={handleSelectAll}
                  className="btn-outline"
                >
                  {selectedProducts.size === products.length ? 'Deseleccionar Todo' : 'Seleccionar Todo'}
                </button>
                <span className="text-white/70">
                  {selectedProducts.size} de {products.length} productos seleccionados
                </span>
              </div>
              
              <div className="flex items-center space-x-4">
                <div className="flex items-center space-x-2">
                  {getStatusIcon()}
                  <span className="text-white/70">{getStatusText()}</span>
                </div>
                
                <button
                  onClick={handleUploadSelected}
                  disabled={loading || selectedProducts.size === 0}
                  className="btn-primary flex items-center space-x-2"
                >
                  <FaUpload className="h-4 w-4" />
                  <span>Cargar Seleccionados</span>
                </button>
                
                <button
                  onClick={handleUploadAll}
                  disabled={loading}
                  className="btn-secondary flex items-center space-x-2"
                >
                  <FaUpload className="h-4 w-4" />
                  <span>Cargar Todos</span>
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Lista de Productos */}
        <div className="card">
          <div className="p-6">
            <h2 className="text-xl font-semibold text-white mb-6">Productos Disponibles</h2>
            
            <div className="space-y-4">
              {products.map((product, index) => (
                <div
                  key={index}
                  className={`p-4 rounded-lg border transition-all duration-200 ${
                    selectedProducts.has(index)
                      ? 'border-cosmic bg-cosmic/10'
                      : 'border-cosmic/30 bg-cosmic-surface/30'
                  }`}
                >
                  <div className="flex items-center space-x-4">
                    <input
                      type="checkbox"
                      checked={selectedProducts.has(index)}
                      onChange={() => handleSelectProduct(index)}
                      className="w-5 h-5 text-cosmic rounded border-cosmic focus:ring-cosmic"
                    />
                    
                    <img
                      src={product.images[0]}
                      alt={product.name}
                      className="w-16 h-16 object-cover rounded-lg border border-cosmic"
                    />
                    
                    <div className="flex-1 min-w-0">
                      <h3 className="text-lg font-semibold text-white truncate">
                        {product.name}
                      </h3>
                      <p className="text-sm text-white/70 truncate">
                        {product.description}
                      </p>
                      <div className="flex items-center space-x-4 mt-2">
                        <span className="text-cosmic font-semibold">
                          ${product.price.toLocaleString('es-CO')}
                        </span>
                        <span className="text-white/70 text-sm">
                          {product.category}
                        </span>
                        <span className="text-white/70 text-sm">
                          Stock: {product.stock}
                        </span>
                        {product.anime && (
                          <span className="text-cosmic text-sm">
                            {product.anime}
                          </span>
                        )}
                      </div>
                    </div>
                    
                    <button
                      onClick={() => handleRemoveProduct(index)}
                      className="p-2 text-red-400 hover:text-red-300 hover:bg-red-900/20 rounded-lg transition-colors"
                    >
                      <FaTrash className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BulkLoad;
