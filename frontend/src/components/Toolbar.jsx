import React, { useState } from 'react';
import { useEditorStore } from '../store/useEditorStore';
import { exportCanvasAsImage, exportCanvasAsJSON } from '../utils/fabricHelpers';

const Toolbar = () => {
  const { 
    canvas, 
    undo, 
    redo, 
    clearCanvas, 
    history, 
    historyIndex,
    exportCanvas,
    exportJSON
  } = useEditorStore();
  
  const [showPreview, setShowPreview] = useState(false);

  const handleUndo = () => {
    undo();
  };

  const handleRedo = () => {
    redo();
  };

  const handleClear = () => {
    if (window.confirm('¿Estás seguro de que quieres limpiar todo el canvas?')) {
      clearCanvas();
    }
  };

  const handleExport = () => {
    if (!canvas) return;
    
    try {
      const imageData = exportCanvasAsImage(canvas, 'png', 1);
      const link = document.createElement('a');
      link.download = `diseño-${Date.now()}.png`;
      link.href = imageData;
      link.click();
    } catch (error) {
      console.error('Error al exportar:', error);
      alert('Error al exportar el diseño');
    }
  };

  const handleSave = () => {
    if (!canvas) return;
    
    try {
      const canvasJSON = exportCanvasAsJSON(canvas);
      const dataStr = JSON.stringify(canvasJSON, null, 2);
      const dataBlob = new Blob([dataStr], { type: 'application/json' });
      
      const link = document.createElement('a');
      link.download = `diseño-${Date.now()}.json`;
      link.href = URL.createObjectURL(dataBlob);
      link.click();
    } catch (error) {
      console.error('Error al guardar:', error);
      alert('Error al guardar el diseño');
    }
  };

  const handleLoad = (event) => {
    const file = event.target.files[0];
    if (!file) return;
    
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const canvasJSON = JSON.parse(e.target.result);
        canvas.loadFromJSON(canvasJSON, () => {
          canvas.renderAll();
        });
      } catch (error) {
        console.error('Error al cargar el diseño:', error);
        alert('Error al cargar el diseño');
      }
    };
    reader.readAsText(file);
  };

  const canUndo = historyIndex > 0;
  const canRedo = historyIndex < history.length - 1;

  return (
    <div className="bg-white border border-gray-200 rounded-lg p-4">
      <h3 className="text-lg font-semibold mb-4 text-gray-800">Herramientas</h3>
      
      {/* Controles de historial */}
      <div className="mb-4">
        <h4 className="text-sm font-medium text-gray-700 mb-2">Historial</h4>
        <div className="flex gap-2">
          <button
            onClick={handleUndo}
            disabled={!canUndo}
            className="flex-1 py-2 px-3 bg-gray-100 hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed text-sm font-medium rounded-lg transition-colors duration-200"
          >
            ↶ Deshacer
          </button>
          <button
            onClick={handleRedo}
            disabled={!canRedo}
            className="flex-1 py-2 px-3 bg-gray-100 hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed text-sm font-medium rounded-lg transition-colors duration-200"
          >
            ↷ Rehacer
          </button>
        </div>
        
        <div className="mt-2 text-xs text-gray-500">
          {historyIndex + 1} de {history.length} acciones
        </div>
      </div>

      {/* Controles de canvas */}
      <div className="mb-4">
        <h4 className="text-sm font-medium text-gray-700 mb-2">Canvas</h4>
        <div className="space-y-2">
          <button
            onClick={handleClear}
            className="w-full py-2 px-3 bg-red-100 hover:bg-red-200 text-red-700 text-sm font-medium rounded-lg transition-colors duration-200"
          >
            🗑️ Limpiar Todo
          </button>
        </div>
      </div>

      {/* Controles de exportación */}
      <div className="mb-4">
        <h4 className="text-sm font-medium text-gray-700 mb-2">Exportar</h4>
        <div className="space-y-2">
          <button
            onClick={handleExport}
            className="w-full py-2 px-3 bg-blue-100 hover:bg-blue-200 text-blue-700 text-sm font-medium rounded-lg transition-colors duration-200"
          >
            📸 Exportar Imagen
          </button>
          
          <button
            onClick={() => setShowPreview(true)}
            className="w-full py-2 px-3 bg-green-100 hover:bg-green-200 text-green-700 text-sm font-medium rounded-lg transition-colors duration-200"
          >
            👁️ Previsualizar
          </button>
        </div>
      </div>

      {/* Controles de archivo */}
      <div className="mb-4">
        <h4 className="text-sm font-medium text-gray-700 mb-2">Archivo</h4>
        <div className="space-y-2">
          <button
            onClick={handleSave}
            className="w-full py-2 px-3 bg-purple-100 hover:bg-purple-200 text-purple-700 text-sm font-medium rounded-lg transition-colors duration-200"
          >
            💾 Guardar Diseño
          </button>
          
          <label className="w-full py-2 px-3 bg-orange-100 hover:bg-orange-200 text-orange-700 text-sm font-medium rounded-lg transition-colors duration-200 cursor-pointer block text-center">
            📁 Cargar Diseño
            <input
              type="file"
              accept=".json"
              onChange={handleLoad}
              className="hidden"
            />
          </label>
        </div>
      </div>

      {/* Atajos de teclado */}
      <div className="mt-4 p-3 bg-gray-50 rounded-lg">
        <h4 className="text-sm font-medium text-gray-700 mb-2">⌨️ Atajos de Teclado</h4>
        <div className="text-xs text-gray-600 space-y-1">
          <div className="flex justify-between">
            <span>Deshacer:</span>
            <span className="font-mono">Ctrl+Z</span>
          </div>
          <div className="flex justify-between">
            <span>Rehacer:</span>
            <span className="font-mono">Ctrl+Y</span>
          </div>
          <div className="flex justify-between">
            <span>Eliminar:</span>
            <span className="font-mono">Delete</span>
          </div>
          <div className="flex justify-between">
            <span>Duplicar:</span>
            <span className="font-mono">Ctrl+D</span>
          </div>
          <div className="flex justify-between">
            <span>Seleccionar todo:</span>
            <span className="font-mono">Ctrl+A</span>
          </div>
        </div>
      </div>

      {/* Información del canvas */}
      <div className="mt-4 p-3 bg-blue-50 rounded-lg">
        <h4 className="text-sm font-medium text-blue-800 mb-2">📊 Información</h4>
        <div className="text-xs text-blue-700 space-y-1">
          <p>• Usa el mouse para mover y redimensionar objetos</p>
          <p>• Haz clic en un objeto para seleccionarlo</p>
          <p>• Usa las esquinas para escalar, el centro para mover</p>
          <p>• Mantén presionado Shift para mantener proporciones</p>
        </div>
      </div>

      {/* Modal de previsualización */}
      {showPreview && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg max-w-2xl w-full mx-4 max-h-[90vh] overflow-hidden">
            <div className="flex items-center justify-between p-6 border-b border-gray-200">
              <h2 className="text-xl font-bold text-gray-800">Previsualización</h2>
              <button
                onClick={() => setShowPreview(false)}
                className="w-8 h-8 bg-gray-100 hover:bg-gray-200 rounded-full flex items-center justify-center"
              >
                <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            
            <div className="p-6">
              <div className="bg-gray-100 border border-gray-200 rounded-lg p-4">
                <div className="flex justify-center">
                  <img
                    src={exportCanvasAsImage(canvas, 'png', 1)}
                    alt="Previsualización del diseño"
                    className="max-w-full h-auto"
                    style={{ maxHeight: '400px' }}
                  />
                </div>
              </div>
              
              <div className="mt-4 flex gap-2">
                <button
                  onClick={handleExport}
                  className="flex-1 py-2 px-4 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 transition-colors duration-200"
                >
                  Descargar Imagen
                </button>
                <button
                  onClick={() => setShowPreview(false)}
                  className="flex-1 py-2 px-4 bg-gray-100 text-gray-700 font-medium rounded-lg hover:bg-gray-200 transition-colors duration-200"
                >
                  Cerrar
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Toolbar;
