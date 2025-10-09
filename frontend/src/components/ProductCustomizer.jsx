import React, { useState } from 'react';
import { useEditorStore } from '../store/useEditorStore';
import EditorCanvas from './EditorCanvas';
import Toolbar from './Toolbar';
import ProductSelector from './ProductSelector';
import ColorPicker from './ColorPicker';
import ImageUpload from './ImageUpload';
import TextControls from './TextControls';
import LayerControls from './LayerControls';
import PreviewModal from './PreviewModal';

const ProductCustomizer = () => {
  const { isLoading, error, clearError } = useEditorStore();
  const [activeTab, setActiveTab] = useState('products');
  const [showPreview, setShowPreview] = useState(false);

  const tabs = [
    { id: 'products', label: 'Productos', icon: '👕' },
    { id: 'colors', label: 'Colores', icon: '🎨' },
    { id: 'images', label: 'Imágenes', icon: '🖼️' },
    { id: 'text', label: 'Texto', icon: '📝' },
    { id: 'layers', label: 'Capas', icon: '📚' },
    { id: 'tools', label: 'Herramientas', icon: '🔧' }
  ];

  const renderTabContent = () => {
    switch (activeTab) {
      case 'products':
        return <ProductSelector />;
      case 'colors':
        return <ColorPicker />;
      case 'images':
        return <ImageUpload />;
      case 'text':
        return <TextControls />;
      case 'layers':
        return <LayerControls />;
      case 'tools':
        return <Toolbar />;
      default:
        return <ProductSelector />;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-800">Editor de Personalización</h1>
            <p className="text-sm text-gray-600">Crea diseños únicos para tus productos</p>
          </div>
          
          <div className="flex items-center gap-3">
            <button
              onClick={() => setShowPreview(true)}
              className="px-4 py-2 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 transition-colors duration-200"
            >
              👁️ Previsualizar
            </button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex h-[calc(100vh-80px)]">
        {/* Sidebar */}
        <div className="w-80 bg-white border-r border-gray-200 overflow-y-auto">
          {/* Tabs */}
          <div className="border-b border-gray-200">
            <div className="flex overflow-x-auto">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-2 px-4 py-3 text-sm font-medium whitespace-nowrap border-b-2 transition-colors duration-200 ${
                    activeTab === tab.id
                      ? 'border-blue-500 text-blue-600 bg-blue-50'
                      : 'border-transparent text-gray-600 hover:text-gray-800 hover:border-gray-300'
                  }`}
                >
                  <span>{tab.icon}</span>
                  <span>{tab.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Tab Content */}
          <div className="p-4">
            {renderTabContent()}
          </div>
        </div>

        {/* Canvas Area */}
        <div className="flex-1 flex flex-col">
          {/* Canvas Header */}
          <div className="bg-white border-b border-gray-200 px-6 py-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <h2 className="text-lg font-semibold text-gray-800">Canvas de Diseño</h2>
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <span>300×300px</span>
                  <span>•</span>
                  <span>Área de impresión visible</span>
                </div>
              </div>
              
              <div className="flex items-center gap-2">
                <button className="px-3 py-1 text-sm bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors duration-200">
                  🔍 Zoom
                </button>
                <button className="px-3 py-1 text-sm bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors duration-200">
                  📐 Guías
                </button>
              </div>
            </div>
          </div>

          {/* Canvas */}
          <div className="flex-1 p-6 bg-gray-100 overflow-auto">
            <div className="flex justify-center items-center min-h-full">
              <EditorCanvas className="shadow-lg" />
            </div>
          </div>
        </div>
      </div>

      {/* Loading Overlay */}
      {isLoading && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
            <p className="text-gray-700">Procesando...</p>
          </div>
        </div>
      )}

      {/* Error Message */}
      {error && (
        <div className="fixed top-4 right-4 bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-lg shadow-lg z-50">
          <div className="flex items-center justify-between">
            <span>{error}</span>
            <button
              onClick={clearError}
              className="ml-4 text-red-500 hover:text-red-700"
            >
              <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
              </svg>
            </button>
          </div>
        </div>
      )}

      {/* Preview Modal */}
      {showPreview && (
        <PreviewModal
          isOpen={showPreview}
          onClose={() => setShowPreview(false)}
        />
      )}
    </div>
  );
};

export default ProductCustomizer;
