import React, { useState } from 'react';
import { useEditorStore } from '../store/useEditorStore';
import { addTextToCanvas } from '../utils/fabricHelpers';
import { FONT_OPTIONS, FONT_SIZES, COLORS } from '../utils/constants';

const TextControls = () => {
  const { canvas, selectedObject } = useEditorStore();
  const [text, setText] = useState('');
  const [fontSize, setFontSize] = useState(20);
  const [fontFamily, setFontFamily] = useState('Arial');
  const [textColor, setTextColor] = useState('#000000');
  const [textAlign, setTextAlign] = useState('left');

  const handleAddText = () => {
    if (!text.trim() || !canvas) return;
    
    addTextToCanvas(canvas, text, {
      fontSize,
      fontFamily,
      fill: textColor,
      textAlign
    });
    
    setText('');
  };

  const handleUpdateText = () => {
    if (!selectedObject || !canvas) return;
    
    if (selectedObject.type === 'textbox' || selectedObject.type === 'text') {
      selectedObject.set({
        text: text,
        fontSize: fontSize,
        fontFamily: fontFamily,
        fill: textColor,
        textAlign: textAlign
      });
      
      canvas.renderAll();
    }
  };

  const handleDeleteText = () => {
    if (!selectedObject || !canvas) return;
    
    if (selectedObject.type === 'textbox' || selectedObject.type === 'text') {
      canvas.remove(selectedObject);
      canvas.renderAll();
    }
  };

  const isTextSelected = selectedObject && (selectedObject.type === 'textbox' || selectedObject.type === 'text');

  return (
    <div className="bg-white border border-gray-200 rounded-lg p-4">
      <h3 className="text-lg font-semibold mb-4 text-gray-800">Controles de Texto</h3>
      
      {/* Agregar nuevo texto */}
      <div className="mb-6">
        <h4 className="text-sm font-medium text-gray-700 mb-3">Agregar Texto</h4>
        
        <div className="space-y-3">
          {/* Campo de texto */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Texto
            </label>
            <input
              type="text"
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Escribe tu texto aquí..."
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {/* Tamaño de fuente */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Tamaño: {fontSize}px
            </label>
            <input
              type="range"
              min="8"
              max="72"
              value={fontSize}
              onChange={(e) => setFontSize(parseInt(e.target.value))}
              className="w-full"
            />
            <div className="flex justify-between text-xs text-gray-500 mt-1">
              <span>8px</span>
              <span>72px</span>
            </div>
          </div>

          {/* Familia de fuente */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Fuente
            </label>
            <select
              value={fontFamily}
              onChange={(e) => setFontFamily(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              {FONT_OPTIONS.map((font) => (
                <option key={font.value} value={font.value}>
                  {font.label}
                </option>
              ))}
            </select>
          </div>

          {/* Color del texto */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Color
            </label>
            <div className="flex items-center gap-2">
              <input
                type="color"
                value={textColor}
                onChange={(e) => setTextColor(e.target.value)}
                className="w-10 h-10 border border-gray-300 rounded cursor-pointer"
              />
              <input
                type="text"
                value={textColor}
                onChange={(e) => setTextColor(e.target.value)}
                className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="#000000"
              />
            </div>
            
            {/* Colores predefinidos */}
            <div className="flex gap-1 mt-2">
              {COLORS.slice(0, 8).map((color) => (
                <button
                  key={color}
                  onClick={() => setTextColor(color)}
                  className={`w-6 h-6 rounded border-2 ${
                    textColor === color ? 'border-blue-500 ring-2 ring-blue-200' : 'border-gray-300'
                  }`}
                  style={{ backgroundColor: color }}
                  title={color}
                />
              ))}
            </div>
          </div>

          {/* Alineación */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Alineación
            </label>
            <div className="flex gap-2">
              {[
                { value: 'left', icon: '⬅️', label: 'Izquierda' },
                { value: 'center', icon: '↔️', label: 'Centro' },
                { value: 'right', icon: '➡️', label: 'Derecha' }
              ].map((align) => (
                <button
                  key={align.value}
                  onClick={() => setTextAlign(align.value)}
                  className={`flex-1 py-2 px-3 border rounded-lg text-sm font-medium transition-colors duration-200 ${
                    textAlign === align.value
                      ? 'border-blue-500 bg-blue-50 text-blue-700'
                      : 'border-gray-300 hover:border-gray-400'
                  }`}
                  title={align.label}
                >
                  {align.icon}
                </button>
              ))}
            </div>
          </div>

          {/* Botón para agregar texto */}
          <button
            onClick={handleAddText}
            disabled={!text.trim()}
            className="w-full py-2 px-4 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-200"
          >
            Agregar Texto
          </button>
        </div>
      </div>

      {/* Editar texto seleccionado */}
      {isTextSelected && (
        <div className="border-t pt-4">
          <h4 className="text-sm font-medium text-gray-700 mb-3">Editar Texto Seleccionado</h4>
          
          <div className="space-y-3">
            {/* Texto actual */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Texto Actual
              </label>
              <input
                type="text"
                value={selectedObject.text || ''}
                onChange={(e) => {
                  selectedObject.set('text', e.target.value);
                  canvas.renderAll();
                }}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            {/* Controles de estilo */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Tamaño
                </label>
                <input
                  type="number"
                  value={selectedObject.fontSize || 20}
                  onChange={(e) => {
                    selectedObject.set('fontSize', parseInt(e.target.value));
                    canvas.renderAll();
                  }}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  min="8"
                  max="72"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Color
                </label>
                <input
                  type="color"
                  value={selectedObject.fill || '#000000'}
                  onChange={(e) => {
                    selectedObject.set('fill', e.target.value);
                    canvas.renderAll();
                  }}
                  className="w-full h-10 border border-gray-300 rounded cursor-pointer"
                />
              </div>
            </div>

            {/* Botones de acción */}
            <div className="flex gap-2">
              <button
                onClick={handleUpdateText}
                className="flex-1 py-2 px-3 bg-green-600 text-white text-sm font-medium rounded-lg hover:bg-green-700 transition-colors duration-200"
              >
                Actualizar
              </button>
              <button
                onClick={handleDeleteText}
                className="flex-1 py-2 px-3 bg-red-600 text-white text-sm font-medium rounded-lg hover:bg-red-700 transition-colors duration-200"
              >
                Eliminar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Consejos */}
      <div className="mt-4 p-3 bg-yellow-50 rounded-lg">
        <h4 className="text-sm font-medium text-yellow-800 mb-2">💡 Consejos</h4>
        <ul className="text-xs text-yellow-700 space-y-1">
          <li>• Haz clic en el texto para seleccionarlo y editarlo</li>
          <li>• Usa las esquinas para redimensionar el texto</li>
          <li>• Arrastra desde el centro para mover el texto</li>
          <li>• Usa la rueda del mouse sobre el texto para rotarlo</li>
        </ul>
      </div>
    </div>
  );
};

export default TextControls;
