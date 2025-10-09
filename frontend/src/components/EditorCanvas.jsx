import React, { useEffect, useRef, useState } from 'react';
import { fabric } from 'fabric';
import { useEditorStore } from '../store/useEditorStore';
import { createCanvas, setupCanvasEvents, createPrintArea } from '../utils/fabricHelpers';
import { CANVAS_CONFIG } from '../utils/constants';

const EditorCanvas = ({ className = '' }) => {
  const canvasRef = useRef(null);
  const canvasInstance = useRef(null);
  const [isInitialized, setIsInitialized] = useState(false);
  
  const {
    canvas,
    setCanvas,
    currentProduct,
    settings,
    selectedObject,
    setSelectedObject,
    saveState
  } = useEditorStore();

  // Inicializar canvas
  useEffect(() => {
    if (canvasRef.current && !isInitialized) {
      const newCanvas = createCanvas(canvasRef.current);
      canvasInstance.current = newCanvas;
      setCanvas(newCanvas);
      setIsInitialized(true);
    }
  }, [setCanvas, isInitialized]);

  // Configurar canvas cuando se inicializa
  useEffect(() => {
    if (canvas && isInitialized) {
      setupCanvasEvents(canvas);
      
      // Configurar eventos de selección
      canvas.on('selection:created', (e) => {
        setSelectedObject(e.selected[0]);
      });
      
      canvas.on('selection:updated', (e) => {
        setSelectedObject(e.selected[0]);
      });
      
      canvas.on('selection:cleared', () => {
        setSelectedObject(null);
      });
      
      // Guardar estado en cada cambio
      canvas.on('object:added', () => {
        saveState();
      });
      
      canvas.on('object:removed', () => {
        saveState();
      });
      
      canvas.on('object:modified', () => {
        saveState();
      });
    }
  }, [canvas, isInitialized, setSelectedObject, saveState]);

  // Actualizar producto actual
  useEffect(() => {
    if (canvas && currentProduct) {
      // Limpiar canvas
      canvas.clear();
      
      // Establecer imagen de fondo
      canvas.setBackgroundImage(
        currentProduct.image,
        () => {
          canvas.renderAll();
        },
        {
          scaleX: CANVAS_CONFIG.width / 300,
          scaleY: CANVAS_CONFIG.height / 300,
          originX: 'left',
          originY: 'top'
        }
      );
      
      // Crear área de impresión
      if (settings.showPrintArea) {
        createPrintArea(canvas, currentProduct.id);
      }
    }
  }, [canvas, currentProduct, settings.showPrintArea]);

  // Actualizar configuración del canvas
  useEffect(() => {
    if (canvas) {
      // Configurar zoom
      canvas.setZoom(settings.zoom);
      
      // Configurar grid si está habilitado
      if (settings.snapToGrid) {
        canvas.set('snapToGrid', true);
        canvas.set('gridSize', settings.gridSize);
      } else {
        canvas.set('snapToGrid', false);
      }
    }
  }, [canvas, settings]);

  // Manejar redimensionamiento
  useEffect(() => {
    const handleResize = () => {
      if (canvas) {
        canvas.setDimensions({
          width: CANVAS_CONFIG.width,
          height: CANVAS_CONFIG.height
        });
        canvas.renderAll();
      }
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [canvas]);

  // Funciones de utilidad del canvas
  const handleZoomIn = () => {
    if (canvas) {
      const currentZoom = canvas.getZoom();
      const newZoom = Math.min(currentZoom * 1.2, 4);
      canvas.setZoom(newZoom);
      useEditorStore.getState().updateSettings({ zoom: newZoom });
    }
  };

  const handleZoomOut = () => {
    if (canvas) {
      const currentZoom = canvas.getZoom();
      const newZoom = Math.max(currentZoom / 1.2, 0.1);
      canvas.setZoom(newZoom);
      useEditorStore.getState().updateSettings({ zoom: newZoom });
    }
  };

  const handleZoomReset = () => {
    if (canvas) {
      canvas.setZoom(1);
      useEditorStore.getState().updateSettings({ zoom: 1 });
    }
  };

  const handleFitToScreen = () => {
    if (canvas) {
      const container = canvasRef.current?.parentElement;
      if (container) {
        const containerWidth = container.clientWidth;
        const containerHeight = container.clientHeight;
        const canvasWidth = CANVAS_CONFIG.width;
        const canvasHeight = CANVAS_CONFIG.height;
        
        const scaleX = containerWidth / canvasWidth;
        const scaleY = containerHeight / canvasHeight;
        const scale = Math.min(scaleX, scaleY, 1);
        
        canvas.setZoom(scale);
        useEditorStore.getState().updateSettings({ zoom: scale });
      }
    }
  };

  return (
    <div className={`relative bg-gray-100 border-2 border-gray-300 rounded-lg overflow-hidden ${className}`}>
      {/* Controles de zoom */}
      <div className="absolute top-2 right-2 z-10 flex flex-col gap-1">
        <button
          onClick={handleZoomIn}
          className="w-8 h-8 bg-white border border-gray-300 rounded hover:bg-gray-50 flex items-center justify-center text-sm font-bold"
          title="Zoom In"
        >
          +
        </button>
        <button
          onClick={handleZoomOut}
          className="w-8 h-8 bg-white border border-gray-300 rounded hover:bg-gray-50 flex items-center justify-center text-sm font-bold"
          title="Zoom Out"
        >
          -
        </button>
        <button
          onClick={handleZoomReset}
          className="w-8 h-8 bg-white border border-gray-300 rounded hover:bg-gray-50 flex items-center justify-center text-xs"
          title="Reset Zoom"
        >
          1:1
        </button>
        <button
          onClick={handleFitToScreen}
          className="w-8 h-8 bg-white border border-gray-300 rounded hover:bg-gray-50 flex items-center justify-center text-xs"
          title="Fit to Screen"
        >
          ⧉
        </button>
      </div>

      {/* Información del zoom */}
      <div className="absolute bottom-2 left-2 z-10 bg-white border border-gray-300 rounded px-2 py-1 text-xs">
        {Math.round((settings.zoom || 1) * 100)}%
      </div>

      {/* Canvas */}
      <div className="flex justify-center items-center min-h-[400px]">
        <canvas
          ref={canvasRef}
          className="border border-gray-200 shadow-lg"
          style={{
            maxWidth: '100%',
            maxHeight: '100%'
          }}
        />
      </div>

      {/* Overlay de carga */}
      {!isInitialized && (
        <div className="absolute inset-0 bg-white bg-opacity-75 flex items-center justify-center">
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-2"></div>
            <p className="text-sm text-gray-600">Inicializando editor...</p>
          </div>
        </div>
      )}

      {/* Guías del área de impresión */}
      {settings.showPrintArea && currentProduct && (
        <div className="absolute pointer-events-none">
          <div
            className="border-2 border-red-500 border-dashed opacity-50"
            style={{
              left: currentProduct.printArea.x,
              top: currentProduct.printArea.y,
              width: currentProduct.printArea.width,
              height: currentProduct.printArea.height,
              position: 'absolute'
            }}
          />
        </div>
      )}
    </div>
  );
};

export default EditorCanvas;
