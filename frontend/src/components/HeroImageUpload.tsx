import React, { useState } from 'react';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { storage } from '../config/firebase';
import toast from 'react-hot-toast';

interface HeroImageUploadProps {
  currentImage?: string;
  onImageUpload: (imageUrl: string) => void;
  buttonText?: string;
}

const HeroImageUpload: React.FC<HeroImageUploadProps> = ({
  currentImage,
  onImageUpload,
  buttonText = "Subir Imagen Principal"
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

    // Validar tamaño (máximo 5MB)
    if (file.size > 5 * 1024 * 1024) {
      toast.error('La imagen debe ser menor a 5MB');
      return;
    }

    setUploading(true);
    toast.loading('Subiendo imagen...', { id: 'heroImageUpload' });

    try {
      // Crear referencia única para la imagen
      const timestamp = Date.now();
      const fileName = `hero-images/hero-${timestamp}-${file.name}`;
      const imageRef = ref(storage, fileName);

      // Subir archivo
      await uploadBytes(imageRef, file);
      
      // Obtener URL de descarga
      const downloadURL = await getDownloadURL(imageRef);
      
      // Actualizar preview
      setPreview(downloadURL);
      
      // Notificar al componente padre
      onImageUpload(downloadURL);
      
      toast.success('Imagen subida exitosamente!', { id: 'heroImageUpload' });
    } catch (error) {
      console.error('Error subiendo imagen:', error);
      toast.error('Error al subir la imagen', { id: 'heroImageUpload' });
    } finally {
      setUploading(false);
    }
  };

  const handleRemoveImage = () => {
    setPreview(null);
    onImageUpload('');
  };

  return (
    <div className="space-y-4">
      {/* Preview de la imagen */}
      {preview && (
        <div className="relative group">
          <img
            src={preview}
            alt="Preview de imagen principal"
            className="w-full h-64 object-cover rounded-xl border border-cosmic-surface shadow-lg group-hover:shadow-cosmic-strong transition-all duration-300"
          />
          <button
            onClick={handleRemoveImage}
            className="absolute top-2 right-2 bg-red-600/80 hover:bg-red-600 text-white rounded-full p-2 text-sm transition-colors duration-300 opacity-0 group-hover:opacity-100"
            title="Eliminar imagen"
          >
            ✖️
          </button>
        </div>
      )}

      {/* Botón de carga */}
      <div className="flex flex-col items-center space-y-3">
        <label className="cursor-pointer">
          <div className="bg-gradient-to-r from-cosmic to-cosmic-purple hover:from-cosmic-purple hover:to-cosmic text-white px-6 py-3 rounded-lg font-semibold transition-all duration-300 hover:animate-bounce-gentle shadow-lg hover:shadow-cosmic-strong border border-cosmic/30 flex items-center space-x-2">
            {uploading ? (
              <>
                <span className="animate-spin text-lg">⏳</span>
                <span>Subiendo...</span>
              </>
            ) : (
              <>
                <span className="text-lg">📸</span>
                <span>{buttonText}</span>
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
          Formatos soportados: JPG, PNG, GIF, WebP<br />
          Tamaño máximo: 5MB<br />
          Resolución recomendada: 1920x1080px
        </p>
      </div>
    </div>
  );
};

export default HeroImageUpload;
