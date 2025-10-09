import React from 'react';
import { useEditorStore } from '../store/useEditorStore';

const ProductSelector = () => {
  const { products, currentProduct, setCurrentProduct } = useEditorStore();

  const handleProductChange = (productId) => {
    const product = products.find(p => p.id === productId);
    if (product) {
      setCurrentProduct(product);
    }
  };

  return (
    <div className="bg-white border border-gray-200 rounded-lg p-4">
      <h3 className="text-lg font-semibold mb-4 text-gray-800">Seleccionar Producto</h3>
      
      <div className="grid grid-cols-2 gap-3">
        {products.map((product) => (
          <div
            key={product.id}
            className={`relative cursor-pointer rounded-lg border-2 transition-all duration-200 ${
              currentProduct?.id === product.id
                ? 'border-blue-500 ring-2 ring-blue-200'
                : 'border-gray-200 hover:border-gray-300'
            }`}
            onClick={() => handleProductChange(product.id)}
          >
            {/* Imagen del producto */}
            <div className="aspect-square p-4 bg-gray-50 rounded-t-lg">
              <img
                src={product.image}
                alt={product.name}
                className="w-full h-full object-contain"
                onError={(e) => {
                  e.target.src = '/assets/products/placeholder.png';
                }}
              />
            </div>
            
            {/* Información del producto */}
            <div className="p-3 bg-white rounded-b-lg">
              <h4 className="font-medium text-sm text-gray-800 truncate">
                {product.name}
              </h4>
              
              {/* Color del producto */}
              <div className="flex items-center gap-2 mt-2">
                <div
                  className="w-4 h-4 rounded-full border border-gray-300"
                  style={{ backgroundColor: product.color }}
                />
                <span className="text-xs text-gray-500">
                  {product.color}
                </span>
              </div>
              
              {/* Área de impresión */}
              <div className="mt-2 text-xs text-gray-500">
                Área: {product.printArea.width}×{product.printArea.height}px
              </div>
            </div>
            
            {/* Indicador de selección */}
            {currentProduct?.id === product.id && (
              <div className="absolute top-2 right-2">
                <div className="w-6 h-6 bg-blue-500 rounded-full flex items-center justify-center">
                  <svg className="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                  </svg>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
      
      {/* Información del producto seleccionado */}
      {currentProduct && (
        <div className="mt-4 p-3 bg-blue-50 rounded-lg">
          <h4 className="font-medium text-sm text-blue-800 mb-2">
            Producto Seleccionado
          </h4>
          <div className="text-sm text-blue-700">
            <p><strong>Nombre:</strong> {currentProduct.name}</p>
            <p><strong>Color:</strong> {currentProduct.color}</p>
            <p><strong>Área de impresión:</strong> {currentProduct.printArea.width}×{currentProduct.printArea.height}px</p>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProductSelector;
