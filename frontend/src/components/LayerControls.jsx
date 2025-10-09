import React from 'react';
import { useEditorStore } from '../store/useEditorStore';
import { duplicateObject, deleteObject, centerObject, fitObjectToPrintArea } from '../utils/fabricHelpers';

const LayerControls = () => {
  const { canvas, selectedObject, objects } = useEditorStore();

  const handleDuplicate = () => {
    if (canvas) {
      duplicateObject(canvas);
    }
  };

  const handleDelete = () => {
    if (canvas) {
      deleteObject(canvas);
    }
  };

  const handleBringToFront = () => {
    if (selectedObject && canvas) {
      canvas.bringToFront(selectedObject);
      canvas.renderAll();
    }
  };

  const handleSendToBack = () => {
    if (selectedObject && canvas) {
      canvas.sendToBack(selectedObject);
      canvas.renderAll();
    }
  };

  const handleBringForward = () => {
    if (selectedObject && canvas) {
      canvas.bringForward(selectedObject);
      canvas.renderAll();
    }
  };

  const handleSendBackward = () => {
    if (selectedObject && canvas) {
      canvas.sendBackward(selectedObject);
      canvas.renderAll();
    }
  };

  const handleCenter = () => {
    if (canvas) {
      centerObject(canvas);
    }
  };

  const handleFitToArea = () => {
    if (canvas) {
      fitObjectToPrintArea(canvas);
    }
  };

  const handleClearAll = () => {
    if (canvas) {
      canvas.clear();
      canvas.renderAll();
    }
  };

  const isObjectSelected = selectedObject && selectedObject.name !== 'printArea';

  return (
    <div className="bg-white border border-gray-200 rounded-lg p-4">
      <h3 className="text-lg font-semibold mb-4 text-gray-800">Controles de Capas</h3>
      
      {/* Información del objeto seleccionado */}
      {isObjectSelected && (
        <div className="mb-4 p-3 bg-blue-50 rounded-lg">
          <h4 className="text-sm font-medium text-blue-800 mb-2">Objeto Seleccionado</h4>
          <div className="text-sm text-blue-700">
            <p><strong>Tipo:</strong> {selectedObject.type}</p>
            {selectedObject.type === 'textbox' || selectedObject.type === 'text' ? (
              <p><strong>Texto:</strong> {selectedObject.text || 'Sin texto'}</p>
            ) : (
              <p><strong>Imagen:</strong> {selectedObject.name || 'Imagen'}</p>
            )}
            <p><strong>Posición:</strong> ({Math.round(selectedObject.left)}, {Math.round(selectedObject.top)})</p>
            <p><strong>Tamaño:</strong> {Math.round(selectedObject.width * selectedObject.scaleX)} × {Math.round(selectedObject.height * selectedObject.scaleY)}</p>
          </div>
        </div>
      )}

      {/* Controles de capas */}
      <div className="space-y-3">
        <h4 className="text-sm font-medium text-gray-700">Orden de Capas</h4>
        
        <div className="grid grid-cols-2 gap-2">
          <button
            onClick={handleBringToFront}
            disabled={!isObjectSelected}
            className="py-2 px-3 bg-gray-100 hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed text-sm font-medium rounded-lg transition-colors duration-200"
          >
            Traer al Frente
          </button>
          <button
            onClick={handleSendToBack}
            disabled={!isObjectSelected}
            className="py-2 px-3 bg-gray-100 hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed text-sm font-medium rounded-lg transition-colors duration-200"
          >
            Enviar Atrás
          </button>
          <button
            onClick={handleBringForward}
            disabled={!isObjectSelected}
            className="py-2 px-3 bg-gray-100 hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed text-sm font-medium rounded-lg transition-colors duration-200"
          >
            Traer Adelante
          </button>
          <button
            onClick={handleSendBackward}
            disabled={!isObjectSelected}
            className="py-2 px-3 bg-gray-100 hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed text-sm font-medium rounded-lg transition-colors duration-200"
          >
            Enviar Atrás
          </button>
        </div>
      </div>

      {/* Controles de objeto */}
      <div className="mt-4 space-y-3">
        <h4 className="text-sm font-medium text-gray-700">Acciones del Objeto</h4>
        
        <div className="grid grid-cols-2 gap-2">
          <button
            onClick={handleDuplicate}
            disabled={!isObjectSelected}
            className="py-2 px-3 bg-blue-100 hover:bg-blue-200 disabled:opacity-50 disabled:cursor-not-allowed text-sm font-medium text-blue-700 rounded-lg transition-colors duration-200"
          >
            Duplicar
          </button>
          <button
            onClick={handleDelete}
            disabled={!isObjectSelected}
            className="py-2 px-3 bg-red-100 hover:bg-red-200 disabled:opacity-50 disabled:cursor-not-allowed text-sm font-medium text-red-700 rounded-lg transition-colors duration-200"
          >
            Eliminar
          </button>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <button
            onClick={handleCenter}
            disabled={!isObjectSelected}
            className="py-2 px-3 bg-green-100 hover:bg-green-200 disabled:opacity-50 disabled:cursor-not-allowed text-sm font-medium text-green-700 rounded-lg transition-colors duration-200"
          >
            Centrar
          </button>
          <button
            onClick={handleFitToArea}
            disabled={!isObjectSelected}
            className="py-2 px-3 bg-purple-100 hover:bg-purple-200 disabled:opacity-50 disabled:cursor-not-allowed text-sm font-medium text-purple-700 rounded-lg transition-colors duration-200"
          >
            Ajustar al Área
          </button>
        </div>
      </div>

      {/* Lista de objetos */}
      <div className="mt-4">
        <h4 className="text-sm font-medium text-gray-700 mb-2">Objetos en el Canvas</h4>
        
        {objects.length === 0 ? (
          <p className="text-sm text-gray-500 italic">No hay objetos en el canvas</p>
        ) : (
          <div className="space-y-2 max-h-32 overflow-y-auto">
            {objects.map((obj, index) => (
              <div
                key={index}
                className={`flex items-center justify-between p-2 rounded-lg border ${
                  selectedObject === obj
                    ? 'border-blue-500 bg-blue-50'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
                onClick={() => {
                  if (canvas) {
                    canvas.setActiveObject(obj);
                    canvas.renderAll();
                  }
                }}
              >
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-gray-400"></div>
                  <span className="text-sm text-gray-700">
                    {obj.type === 'textbox' || obj.type === 'text' 
                      ? `Texto: ${obj.text || 'Sin texto'}`
                      : `Imagen ${index + 1}`
                    }
                  </span>
                </div>
                
                <div className="flex gap-1">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      if (canvas) {
                        canvas.bringToFront(obj);
                        canvas.renderAll();
                      }
                    }}
                    className="w-6 h-6 bg-gray-100 hover:bg-gray-200 rounded text-xs"
                    title="Traer al frente"
                  >
                    ↑
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      if (canvas) {
                        canvas.sendToBack(obj);
                        canvas.renderAll();
                      }
                    }}
                    className="w-6 h-6 bg-gray-100 hover:bg-gray-200 rounded text-xs"
                    title="Enviar atrás"
                  >
                    ↓
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      if (canvas) {
                        canvas.remove(obj);
                        canvas.renderAll();
                      }
                    }}
                    className="w-6 h-6 bg-red-100 hover:bg-red-200 rounded text-xs text-red-600"
                    title="Eliminar"
                  >
                    ×
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Acciones globales */}
      <div className="mt-4 pt-4 border-t">
        <button
          onClick={handleClearAll}
          className="w-full py-2 px-4 bg-red-600 text-white font-medium rounded-lg hover:bg-red-700 transition-colors duration-200"
        >
          Limpiar Todo
        </button>
      </div>

      {/* Consejos */}
      <div className="mt-4 p-3 bg-gray-50 rounded-lg">
        <h4 className="text-sm font-medium text-gray-700 mb-2">💡 Consejos</h4>
        <ul className="text-xs text-gray-600 space-y-1">
          <li>• Haz clic en un objeto para seleccionarlo</li>
          <li>• Usa los controles de capas para cambiar el orden</li>
          <li>• Duplica objetos para crear variaciones</li>
          <li>• Centra objetos para alinearlos perfectamente</li>
        </ul>
      </div>
    </div>
  );
};

export default LayerControls;
