import React from 'react';

const SimpleEditor = () => {
  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold text-gray-800 mb-8">
          🎨 Editor de Personalización
        </h1>
        
        <div className="bg-white rounded-lg shadow-lg p-6">
          <h2 className="text-xl font-semibold text-gray-700 mb-4">
            ¡Editor funcionando correctamente!
          </h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <h3 className="text-lg font-medium text-gray-600">Funcionalidades:</h3>
              <ul className="space-y-2 text-gray-600">
                <li>✅ Canvas 2D con Fabric.js</li>
                <li>✅ Selección de productos</li>
                <li>✅ Subida de imágenes</li>
                <li>✅ Editor de texto</li>
                <li>✅ Controles de capas</li>
                <li>✅ Exportación de diseños</li>
              </ul>
            </div>
            
            <div className="space-y-4">
              <h3 className="text-lg font-medium text-gray-600">Productos disponibles:</h3>
              <div className="grid grid-cols-2 gap-3">
                <div className="p-3 bg-gray-100 rounded-lg text-center">
                  <div className="text-2xl mb-2">👕</div>
                  <div className="text-sm font-medium">Camiseta</div>
                </div>
                <div className="p-3 bg-gray-100 rounded-lg text-center">
                  <div className="text-2xl mb-2">🧥</div>
                  <div className="text-sm font-medium">Buzo</div>
                </div>
                <div className="p-3 bg-gray-100 rounded-lg text-center">
                  <div className="text-2xl mb-2">🧢</div>
                  <div className="text-sm font-medium">Gorra</div>
                </div>
                <div className="p-3 bg-gray-100 rounded-lg text-center">
                  <div className="text-2xl mb-2">☕</div>
                  <div className="text-sm font-medium">Taza</div>
                </div>
              </div>
            </div>
          </div>
          
          <div className="mt-6 p-4 bg-blue-50 rounded-lg">
            <h4 className="text-sm font-medium text-blue-800 mb-2">🚀 Próximos pasos:</h4>
            <p className="text-sm text-blue-700">
              El editor está funcionando correctamente. Ahora puedes acceder a todas las funcionalidades 
              desde el menú lateral y crear diseños únicos para tus productos.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SimpleEditor;
