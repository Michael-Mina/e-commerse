import React, { useState, useRef } from 'react';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { storage } from '../config/firebase';
import { FaUpload, FaSpinner } from 'react-icons/fa';
import toast from 'react-hot-toast';

interface ImageUploadProps {
  onImageUpload: (url: string) => void;
  onImageRemove: () => void;
  currentImage?: string;
  folder?: string;
  maxSize?: number; // en MB
  acceptedTypes?: string[];
}

const ImageUpload: React.FC<ImageUploadProps> = ({
  onImageUpload,
  onImageRemove,
  currentImage,
  folder = 'products',
  maxSize = 5,
  acceptedTypes = ['image/jpeg', 'image/png', 'image/webp']
}) => {
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    // Validar tipo de archivo
    if (!acceptedTypes.includes(file.type)) {
      toast.error(`Tipo de archivo no válido. Tipos permitidos: ${acceptedTypes.join(', ')}`);
      return;
    }

    // Validar tamaño
    const fileSizeMB = file.size / (1024 * 1024);
    if (fileSizeMB > maxSize) {
      toast.error(`El archivo es demasiado grande. Tamaño máximo: ${maxSize}MB`);
      return;
    }

    // Subir archivo directamente
    uploadFile(file);
  };

  const uploadFile = async (file: File) => {
    setUploading(true);
    
    try {
      console.log('Iniciando subida de imagen...', { fileName: file.name, fileSize: file.size });
      
      // Verificar que storage esté disponible
      if (!storage) {
        throw new Error('Firebase Storage no está configurado');
      }

      // Generar nombre único para el archivo
      const timestamp = Date.now();
      const fileName = `${timestamp}_${file.name}`;
      const storageRef = ref(storage, `${folder}/${fileName}`);

      console.log('Referencia de storage creada:', storageRef.fullPath);

      // Subir archivo
      console.log('Iniciando uploadBytes...');
      const snapshot = await uploadBytes(storageRef, file);
      console.log('Upload completado:', snapshot);
      
      // Obtener URL de descarga
      console.log('Obteniendo URL de descarga...');
      const downloadURL = await getDownloadURL(snapshot.ref);
      console.log('URL obtenida:', downloadURL);
      
      // Notificar al componente padre
      onImageUpload(downloadURL);
      
      
      // Limpiar el input file
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
      
      toast.success('Imagen subida exitosamente');
    } catch (error: any) {
      console.error('Error subiendo imagen:', error);
      
      // Mostrar error específico
      let errorMessage = 'Error al subir la imagen';
      if (error.code === 'storage/unauthorized') {
        errorMessage = 'No tienes permisos para subir imágenes. Verifica la configuración de Firebase Storage.';
      } else if (error.code === 'storage/object-not-found') {
        errorMessage = 'El archivo no se encontró. Intenta nuevamente.';
      } else if (error.code === 'storage/quota-exceeded') {
        errorMessage = 'Se ha excedido la cuota de almacenamiento.';
      } else if (error.message) {
        errorMessage = error.message;
      }
      
      toast.error(errorMessage);
    } finally {
      setUploading(false);
    }
  };


  const handleClick = () => {
    fileInputRef.current?.click();
  };

  return (
    <div className="space-y-4">
      {/* Input oculto */}
      <input
        ref={fileInputRef}
        type="file"
        accept={acceptedTypes.join(',')}
        onChange={handleFileSelect}
        className="hidden"
        disabled={uploading}
      />

      {/* Botón simple para subir imagen */}
      <button
        type="button"
        onClick={handleClick}
        disabled={uploading}
        className="btn-primary flex items-center justify-center space-x-2 px-6 py-3 rounded-xl shadow-lg hover:shadow-cosmic-strong transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {uploading ? (
          <>
            <FaSpinner className="h-4 w-4 animate-spin" />
            <span>Subiendo...</span>
          </>
        ) : (
          <>
            <FaUpload className="h-4 w-4" />
            <span>Subir Imagen</span>
          </>
        )}
      </button>


      {/* Información adicional */}
      <div className="text-xs text-white/60 space-y-1">
        <p>• La imagen se almacenará en Firebase Storage</p>
        <p>• Se generará una URL pública para acceder a la imagen</p>
        <p>• La imagen se optimizará automáticamente</p>
      </div>
    </div>
  );
};

export default ImageUpload;
