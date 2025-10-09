import React, { useState } from 'react';
import { HexColorPicker } from 'react-colorful';
import { useEditorStore } from '../store/useEditorStore';
import { COLORS } from '../utils/constants';

const ColorPicker = () => {
  const { currentProduct, setCurrentProduct } = useEditorStore();
  const [isOpen, setIsOpen] = useState(false);
  const [customColor, setCustomColor] = useState(currentProduct?.color || '#FFFFFF');

  const handleColorChange = (color) => {
    if (currentProduct) {
      setCurrentProduct({
        ...currentProduct,
        color: color
      });
    }
  };

  const handlePresetColorClick = (color) => {
    handleColorChange(color);
    setCustomColor(color);
  };

  const handleCustomColorChange = (color) => {
    setCustomColor(color);
    handleColorChange(color);
  };

  return (
    <div className="bg-white border border-gray-200 rounded-lg p-4">
      <h3 className="text-lg font-semibold mb-4 text-gray-800">Color del Producto</h3>
      
      {/* Color actual */}
      <div className="mb-4">
        <div className="flex items-center gap-3">
          <div
            className="w-12 h-12 rounded-lg border-2 border-gray-300 shadow-sm"
            style={{ backgroundColor: currentProduct?.color || '#FFFFFF' }}
          />
          <div>
            <p className="font-medium text-sm text-gray-800">Color Actual</p>
            <p className="text-xs text-gray-500">{currentProduct?.color || '#FFFFFF'}</p>
          </div>
        </div>
      </div>

      {/* Colores predefinidos */}
      <div className="mb-4">
        <h4 className="text-sm font-medium text-gray-700 mb-2">Colores Predefinidos</h4>
        <div className="grid grid-cols-5 gap-2">
          {COLORS.map((color) => (
            <button
              key={color}
              onClick={() => handlePresetColorClick(color)}
              className={`w-8 h-8 rounded-lg border-2 transition-all duration-200 ${
                currentProduct?.color === color
                  ? 'border-blue-500 ring-2 ring-blue-200'
                  : 'border-gray-300 hover:border-gray-400'
              }`}
              style={{ backgroundColor: color }}
              title={color}
            />
          ))}
        </div>
      </div>

      {/* Selector de color personalizado */}
      <div className="mb-4">
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="w-full py-2 px-3 bg-gray-100 hover:bg-gray-200 rounded-lg text-sm font-medium text-gray-700 transition-colors duration-200"
        >
          {isOpen ? 'Ocultar' : 'Mostrar'} Selector Personalizado
        </button>
        
        {isOpen && (
          <div className="mt-3 p-3 bg-gray-50 rounded-lg">
            <div className="flex flex-col items-center gap-3">
              <HexColorPicker
                color={customColor}
                onChange={handleCustomColorChange}
              />
              
              <div className="flex items-center gap-2">
                <label className="text-sm font-medium text-gray-700">
                  Código HEX:
                </label>
                <input
                  type="text"
                  value={customColor}
                  onChange={(e) => {
                    const value = e.target.value;
                    if (/^#[0-9A-Fa-f]{6}$/.test(value)) {
                      setCustomColor(value);
                      handleColorChange(value);
                    }
                  }}
                  className="w-20 px-2 py-1 text-sm border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="#FFFFFF"
                />
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Colores recientes (simulado) */}
      <div>
        <h4 className="text-sm font-medium text-gray-700 mb-2">Colores Recientes</h4>
        <div className="flex gap-2">
          {['#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', '#FFEAA7'].map((color) => (
            <button
              key={color}
              onClick={() => handlePresetColorClick(color)}
              className={`w-6 h-6 rounded border-2 transition-all duration-200 ${
                currentProduct?.color === color
                  ? 'border-blue-500 ring-2 ring-blue-200'
                  : 'border-gray-300 hover:border-gray-400'
              }`}
              style={{ backgroundColor: color }}
              title={color}
            />
          ))}
        </div>
      </div>

      {/* Información adicional */}
      <div className="mt-4 p-3 bg-blue-50 rounded-lg">
        <p className="text-xs text-blue-700">
          💡 El color seleccionado se aplicará como fondo del producto. 
          Asegúrate de que tu diseño sea visible sobre este color.
        </p>
      </div>
    </div>
  );
};

export default ColorPicker;
