import React, { useState } from 'react';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { storage } from '../config/firebase';
import toast from 'react-hot-toast';

interface CategoryImageUploadProps {
  currentImage?: string;
  onImageUpload: (imageUrl: string) => void;
  categoryName?: string;
}

const CategoryImageUpload: React.FC<CategoryImageUploadProps> = ({
  currentImage,
  onImageUpload,
  categoryName = "categoría"
}) => {
  const [uploading, setUploading] = useState(false);
  const [preview, setPreview] = useState<string | null>(currentImage || null);

  const handleFileSelect = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    // Validar tipo de archivo
    if (!file.type.startsWith('image/')) {
      toast.error('Por favor selecciona un archivo de imagen válido');
      return;
    }

    // Validar tamaño (máximo 3MB)
    if (file.size > 3 * 1024 * 1024) {
      toast.error('La imagen debe ser menor a 3MB');
      return;
    }

    setUploading(true);
    toast.loading('Subiendo imagen...', { id: 'categoryImageUpload' });

    try {
      // Crear referencia única para la imagen
      const timestamp = Date.now();
      const fileName = `category-images/${categoryName.toLowerCase().replace(/\s+/g, '-')}-${timestamp}-${file.name}`;
      const imageRef = ref(storage, fileName);

      // Subir archivo
      await uploadBytes(imageRef, file);
      
      // Obtener URL de descarga
      const downloadURL = await getDownloadURL(imageRef);
      
      // Actualizar preview
      setPreview(downloadURL);
      
      // Notificar al componente padre
      onImageUpload(downloadURL);
      
      toast.success('Imagen de categoría subida exitosamente!', { id: 'categoryImageUpload' });
    } catch (error) {
      console.error('Error subiendo imagen:', error);
      toast.error('Error al subir la imagen', { id: 'categoryImageUpload' });
    } finally {
      setUploading(false);
    }
  };

  const handleRemoveImage = () => {
    setPreview(null);
    onImageUpload('');
  };

  return (
    <div className="space-y-3">
      {/* Preview de la imagen */}
      {preview && (
        <div className="relative group">
          <img
            src={preview}
            alt={`Preview de imagen de ${categoryName}`}
            className="w-full h-32 object-cover rounded-lg border border-cosmic-surface shadow-lg group-hover:shadow-cosmic-strong transition-all duration-300"
          />
          <button
            onClick={handleRemoveImage}
            className="absolute top-1 right-1 bg-red-600/80 hover:bg-red-600 text-white rounded-full p-1 text-xs transition-colors duration-300 opacity-0 group-hover:opacity-100"
            title="Eliminar imagen"
          >
            ✖️
          </button>
        </div>
      )}

      {/* Botón de carga */}
      <div className="flex flex-col items-center space-y-2">
        <label className="cursor-pointer">
          <div className="bg-cosmic/20 hover:bg-cosmic/30 text-cosmic px-4 py-2 rounded-lg font-medium transition-all duration-300 hover:animate-bounce-gentle flex items-center space-x-2 text-sm">
            {uploading ? (
              <>
                <span className="animate-spin text-sm">⏳</span>
                <span>Subiendo...</span>
              </>
            ) : (
              <>
                <span className="text-sm">📸</span>
                <span>Subir Imagen</span>
              </>
            )}
          </div>
          <input
            type="file"
            accept="image/*"
            onChange={handleFileSelect}
            disabled={uploading}
            className="hidden"
          />
        </label>
        
        <p className="text-xs text-white/60 text-center">
          JPG, PNG, GIF • Máx. 3MB
        </p>
      </div>
    </div>
  );
};

export default CategoryImageUpload;
