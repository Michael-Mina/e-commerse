import React, { useState } from 'react';
import { useEditorStore } from '../store/useEditorStore';
import { exportCanvasAsImage } from '../utils/fabricHelpers';
import { EXPORT_FORMATS, EXPORT_QUALITY } from '../utils/constants';

const PreviewModal = ({ isOpen, onClose }) => {
  const { canvas, currentProduct } = useEditorStore();
  const [exportFormat, setExportFormat] = useState(EXPORT_FORMATS.PNG);
  const [exportQuality, setExportQuality] = useState(EXPORT_QUALITY.HIGH);
  const [isExporting, setIsExporting] = useState(false);
  const [exportedImage, setExportedImage] = useState(null);

  const handleExport = async () => {
    if (!canvas) return;
    
    setIsExporting(true);
    
    try {
      const imageData = exportCanvasAsImage(canvas, exportFormat, exportQuality);
      setExportedImage(imageData);
    } catch (error) {
      console.error('Error al exportar:', error);
    } finally {
      setIsExporting(false);
    }
  };

  const handleDownload = () => {
    if (!exportedImage) return;
    
    const link = document.createElement('a');
    link.download = `diseño-${currentProduct?.name || 'producto'}-${Date.now()}.${exportFormat}`;
    link.href = exportedImage;
    link.click();
  };

  const handleSaveDesign = async () => {
    if (!canvas) return;
    
    try {
      const canvasJSON = canvas.toJSON();
      const imageData = exportCanvasAsImage(canvas, exportFormat, exportQuality);
      
      // Aquí enviarías los datos al backend
      console.log('Guardando diseño:', { canvasJSON, imageData });
      
      // Simular guardado
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      alert('Diseño guardado exitosamente');
    } catch (error) {
      console.error('Error al guardar diseño:', error);
      alert('Error al guardar el diseño');
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg max-w-4xl w-full mx-4 max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <h2 className="text-2xl font-bold text-gray-800">Previsualización del Diseño</h2>
          <button
            onClick={onClose}
            className="w-8 h-8 bg-gray-100 hover:bg-gray-200 rounded-full flex items-center justify-center"
          >
            <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto max-h-[calc(90vh-120px)]">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Previsualización */}
            <div>
              <h3 className="text-lg font-semibold mb-4 text-gray-800">Previsualización</h3>
              
              <div className="bg-gray-100 border border-gray-200 rounded-lg p-4">
                <div className="flex justify-center">
                  <img
                    src={currentProduct?.image}
                    alt={currentProduct?.name}
                    className="max-w-full h-auto"
                    style={{ maxHeight: '400px' }}
                  />
                </div>
                
                {/* Información del producto */}
                <div className="mt-4 p-3 bg-white rounded-lg">
                  <h4 className="font-medium text-gray-800">{currentProduct?.name}</h4>
                  <p className="text-sm text-gray-600">Color: {currentProduct?.color}</p>
                  <p className="text-sm text-gray-600">
                    Área de impresión: {currentProduct?.printArea.width}×{currentProduct?.printArea.height}px
                  </p>
                </div>
              </div>
            </div>

            {/* Controles de exportación */}
            <div>
              <h3 className="text-lg font-semibold mb-4 text-gray-800">Exportar Diseño</h3>
              
              <div className="space-y-4">
                {/* Formato de exportación */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Formato de Exportación
                  </label>
                  <select
                    value={exportFormat}
                    onChange={(e) => setExportFormat(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value={EXPORT_FORMATS.PNG}>PNG (Transparencia)</option>
                    <option value={EXPORT_FORMATS.JPEG}>JPEG (Comprimido)</option>
                  </select>
                </div>

                {/* Calidad de exportación */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Calidad: {Math.round(exportQuality * 100)}%
                  </label>
                  <input
                    type="range"
                    min="0.1"
                    max="1"
                    step="0.1"
                    value={exportQuality}
                    onChange={(e) => setExportQuality(parseFloat(e.target.value))}
                    className="w-full"
                  />
                  <div className="flex justify-between text-xs text-gray-500 mt-1">
                    <span>Baja (10%)</span>
                    <span>Alta (100%)</span>
                  </div>
                </div>

                {/* Botones de acción */}
                <div className="space-y-2">
                  <button
                    onClick={handleExport}
                    disabled={isExporting}
                    className="w-full py-2 px-4 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-200"
                  >
                    {isExporting ? 'Exportando...' : 'Generar Previsualización'}
                  </button>

                  {exportedImage && (
                    <div className="space-y-2">
                      <button
                        onClick={handleDownload}
                        className="w-full py-2 px-4 bg-green-600 text-white font-medium rounded-lg hover:bg-green-700 transition-colors duration-200"
                      >
                        Descargar Imagen
                      </button>
                      
                      <button
                        onClick={handleSaveDesign}
                        className="w-full py-2 px-4 bg-purple-600 text-white font-medium rounded-lg hover:bg-purple-700 transition-colors duration-200"
                      >
                        Guardar Diseño
                      </button>
                    </div>
                  )}
                </div>

                {/* Imagen exportada */}
                {exportedImage && (
                  <div className="mt-4">
                    <h4 className="text-sm font-medium text-gray-700 mb-2">Imagen Exportada</h4>
                    <div className="border border-gray-200 rounded-lg p-2">
                      <img
                        src={exportedImage}
                        alt="Diseño exportado"
                        className="max-w-full h-auto rounded"
                        style={{ maxHeight: '200px' }}
                      />
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Información adicional */}
          <div className="mt-6 p-4 bg-blue-50 rounded-lg">
            <h4 className="text-sm font-medium text-blue-800 mb-2">💡 Información del Diseño</h4>
            <div className="text-sm text-blue-700 space-y-1">
              <p>• El diseño se exportará con la resolución seleccionada</p>
              <p>• PNG mantiene la transparencia, JPEG es más pequeño</p>
              <p>• La calidad alta es recomendada para impresión</p>
              <p>• Puedes guardar el diseño para editarlo más tarde</p>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-3 p-6 border-t border-gray-200">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-gray-100 text-gray-700 font-medium rounded-lg hover:bg-gray-200 transition-colors duration-200"
          >
            Cerrar
          </button>
        </div>
      </div>
    </div>
  );
};

export default PreviewModal;
