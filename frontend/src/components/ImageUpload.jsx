import React, { useCallback, useState } from 'react';
import { useDropzone } from 'react-dropzone';
import { useEditorStore } from '../store/useEditorStore';
import { addImageToCanvas } from '../utils/fabricHelpers';
import { ALLOWED_FILE_TYPES, MAX_FILE_SIZE } from '../utils/constants';

const ImageUpload = () => {
  const { canvas, setLoading, setError, clearError } = useEditorStore();
  const [isUploading, setIsUploading] = useState(false);

  const onDrop = useCallback(async (acceptedFiles) => {
    if (acceptedFiles.length === 0) return;
    
    const file = acceptedFiles[0];
    setIsUploading(true);
    setLoading(true);
    clearError();

    try {
      // Crear URL temporal para la imagen
      const imageUrl = URL.createObjectURL(file);
      
      // Agregar imagen al canvas
      if (canvas) {
        await addImageToCanvas(canvas, imageUrl, {
          left: 100,
          top: 100,
          scaleX: 0.5,
          scaleY: 0.5
        });
      }
      
      // Limpiar URL temporal después de un tiempo
      setTimeout(() => {
        URL.revokeObjectURL(imageUrl);
      }, 10000);
      
    } catch (error) {
      console.error('Error al cargar imagen:', error);
      setError('Error al cargar la imagen. Inténtalo de nuevo.');
    } finally {
      setIsUploading(false);
      setLoading(false);
    }
  }, [canvas, setLoading, setError, clearError]);

  const { getRootProps, getInputProps, isDragActive, fileRejections } = useDropzone({
    onDrop,
    accept: {
      'image/*': ['.jpeg', '.jpg', '.png', '.svg']
    },
    maxSize: MAX_FILE_SIZE,
    multiple: false
  });

  const handleUrlUpload = async (url) => {
    if (!url.trim()) return;
    
    setIsUploading(true);
    setLoading(true);
    clearError();

    try {
      if (canvas) {
        await addImageToCanvas(canvas, url, {
          left: 100,
          top: 100,
          scaleX: 0.5,
          scaleY: 0.5
        });
      }
    } catch (error) {
      console.error('Error al cargar imagen desde URL:', error);
      setError('Error al cargar la imagen desde la URL. Verifica que sea válida.');
    } finally {
      setIsUploading(false);
      setLoading(false);
    }
  };

  return (
    <div className="bg-white border border-gray-200 rounded-lg p-4">
      <h3 className="text-lg font-semibold mb-4 text-gray-800">Subir Diseño</h3>
      
      {/* Zona de drop */}
      <div
        {...getRootProps()}
        className={`border-2 border-dashed rounded-lg p-6 text-center cursor-pointer transition-all duration-200 ${
          isDragActive
            ? 'border-blue-500 bg-blue-50'
            : 'border-gray-300 hover:border-gray-400'
        } ${isUploading ? 'opacity-50 cursor-not-allowed' : ''}`}
      >
        <input {...getInputProps()} disabled={isUploading} />
        
        <div className="flex flex-col items-center gap-3">
          {isUploading ? (
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
          ) : (
            <svg className="w-12 h-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
            </svg>
          )}
          
          <div>
            <p className="text-sm font-medium text-gray-700">
              {isUploading ? 'Cargando...' : isDragActive ? 'Suelta la imagen aquí' : 'Arrastra una imagen aquí'}
            </p>
            <p className="text-xs text-gray-500 mt-1">
              o haz clic para seleccionar
            </p>
          </div>
        </div>
      </div>

      {/* Errores de archivo */}
      {fileRejections.length > 0 && (
        <div className="mt-3 p-3 bg-red-50 border border-red-200 rounded-lg">
          <p className="text-sm text-red-700 font-medium">Error en el archivo:</p>
          <ul className="text-xs text-red-600 mt-1">
            {fileRejections.map(({ file, errors }) => (
              <li key={file.name}>
                {file.name}: {errors.map(e => e.message).join(', ')}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Subir desde URL */}
      <div className="mt-4">
        <h4 className="text-sm font-medium text-gray-700 mb-2">O subir desde URL</h4>
        <div className="flex gap-2">
          <input
            type="url"
            placeholder="https://ejemplo.com/imagen.png"
            className="flex-1 px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            onKeyPress={(e) => {
              if (e.key === 'Enter') {
                handleUrlUpload(e.target.value);
              }
            }}
          />
          <button
            onClick={(e) => {
              const input = e.target.previousElementSibling;
              handleUrlUpload(input.value);
            }}
            disabled={isUploading}
            className="px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-200"
          >
            Cargar
          </button>
        </div>
      </div>

      {/* Información de formatos soportados */}
      <div className="mt-4 p-3 bg-gray-50 rounded-lg">
        <h4 className="text-sm font-medium text-gray-700 mb-2">Formatos Soportados</h4>
        <div className="flex flex-wrap gap-2">
          {['PNG', 'JPG', 'JPEG', 'SVG'].map((format) => (
            <span
              key={format}
              className="px-2 py-1 bg-white border border-gray-200 rounded text-xs text-gray-600"
            >
              {format}
            </span>
          ))}
        </div>
        <p className="text-xs text-gray-500 mt-2">
          Tamaño máximo: {Math.round(MAX_FILE_SIZE / 1024 / 1024)}MB
        </p>
      </div>

      {/* Consejos de uso */}
      <div className="mt-4 p-3 bg-blue-50 rounded-lg">
        <h4 className="text-sm font-medium text-blue-800 mb-2">💡 Consejos</h4>
        <ul className="text-xs text-blue-700 space-y-1">
          <li>• Usa imágenes de alta calidad para mejor resultado</li>
          <li>• Los formatos PNG y SVG son ideales para diseños con transparencia</li>
          <li>• Evita imágenes muy pequeñas o muy grandes</li>
          <li>• El diseño se ajustará automáticamente al área de impresión</li>
        </ul>
      </div>
    </div>
  );
};

export default ImageUpload;
