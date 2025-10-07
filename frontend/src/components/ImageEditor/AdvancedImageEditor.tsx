import React, { useState, useRef, useCallback } from 'react';
import ReactCrop, { Crop, PixelCrop, centerCrop, makeAspectCrop } from 'react-image-crop';
import 'react-image-crop/dist/ReactCrop.css';

interface DesignImage {
  id: string;
  file: File;
  preview: string;
  croppedImage?: string;
  backgroundRemoved?: string;
  crop?: Crop;
  pixelCrop?: PixelCrop;
}

interface AdvancedImageEditorProps {
  onImagesChange: (images: DesignImage[]) => void;
  maxImages?: number;
}

const AdvancedImageEditor: React.FC<AdvancedImageEditorProps> = ({
  onImagesChange,
  maxImages = 3
}) => {
  const [images, setImages] = useState<DesignImage[]>([]);
  const [selectedImageId, setSelectedImageId] = useState<string | null>(null);
  const [crop, setCrop] = useState<Crop>();
  const [completedCrop, setCompletedCrop] = useState<PixelCrop>();
  const [isProcessing, setIsProcessing] = useState(false);
  const [activeTab, setActiveTab] = useState<'upload' | 'crop' | 'background'>('upload');
  
  const imgRef = useRef<HTMLImageElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Generar ID único
  const generateId = () => Math.random().toString(36).substr(2, 9);

  // Manejar subida de archivos
  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (!files) return;

    const newImages: DesignImage[] = [];
    
    Array.from(files).forEach((file) => {
      if (images.length + newImages.length >= maxImages) return;
      
      if (file.type.startsWith('image/')) {
        const reader = new FileReader();
        reader.onload = (e) => {
          const newImage: DesignImage = {
            id: generateId(),
            file,
            preview: e.target?.result as string,
            crop: undefined,
            pixelCrop: undefined
          };
          
          newImages.push(newImage);
          
          if (newImages.length === Array.from(files).length || newImages.length === maxImages - images.length) {
            const updatedImages = [...images, ...newImages];
            setImages(updatedImages);
            onImagesChange(updatedImages);
            
            // Seleccionar la primera imagen para editar
            if (newImages.length > 0) {
              setSelectedImageId(newImages[0].id);
              setActiveTab('crop');
            }
          }
        };
        reader.readAsDataURL(file);
      }
    });
  };

  // Obtener imagen seleccionada
  const selectedImage = images.find(img => img.id === selectedImageId);

  // Manejar selección de imagen
  const handleImageSelect = (imageId: string) => {
    setSelectedImageId(imageId);
    setActiveTab('crop');
  };

  // Eliminar imagen
  const handleRemoveImage = (imageId: string) => {
    const updatedImages = images.filter(img => img.id !== imageId);
    setImages(updatedImages);
    onImagesChange(updatedImages);
    
    if (selectedImageId === imageId) {
      setSelectedImageId(updatedImages.length > 0 ? updatedImages[0].id : null);
    }
  };

  // Manejar crop
  const onImageLoad = useCallback((img: HTMLImageElement) => {
    imgRef.current = img;
    const { width, height } = img;
    const crop = centerCrop(
      makeAspectCrop(
        {
          unit: '%',
          width: 90,
        },
        1,
        width,
        height
      ),
      width,
      height
    );
    setCrop(crop);
  }, []);

  // Generar imagen recortada
  const generateCroppedImage = useCallback(async () => {
    if (!selectedImage || !completedCrop || !canvasRef.current || !imgRef.current) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const image = imgRef.current;
    const scaleX = image.naturalWidth / image.width;
    const scaleY = image.naturalHeight / image.height;

    canvas.width = completedCrop.width;
    canvas.height = completedCrop.height;

    ctx.drawImage(
      image,
      completedCrop.x * scaleX,
      completedCrop.y * scaleY,
      completedCrop.width * scaleX,
      completedCrop.height * scaleY,
      0,
      0,
      completedCrop.width,
      completedCrop.height
    );

    const croppedDataUrl = canvas.toDataURL('image/png');
    
    const updatedImages = images.map(img => 
      img.id === selectedImageId 
        ? { ...img, croppedImage: croppedDataUrl, pixelCrop: completedCrop }
        : img
    );
    
    setImages(updatedImages);
    onImagesChange(updatedImages);
    setIsProcessing(false);
  }, [selectedImage, completedCrop, images, selectedImageId, onImagesChange]);

  // Simular eliminación de fondo (en producción usar API real)
  const handleRemoveBackground = async () => {
    if (!selectedImage) return;
    
    setIsProcessing(true);
    
    // Simular procesamiento
    setTimeout(() => {
      // En producción, aquí se haría la llamada a la API de eliminación de fondo
      const updatedImages = images.map(img => 
        img.id === selectedImageId 
          ? { ...img, backgroundRemoved: img.croppedImage || img.preview }
          : img
      );
      
      setImages(updatedImages);
      onImagesChange(updatedImages);
      setIsProcessing(false);
    }, 2000);
  };

  return (
    <div className="w-full max-w-6xl mx-auto">
      {/* Header */}
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-white mb-2">🎨 Editor Avanzado de Diseños</h2>
        <p className="text-white/70">
          Sube hasta {maxImages} diseños, recorta y elimina fondos automáticamente
        </p>
      </div>

      {/* Tabs */}
      <div className="flex space-x-1 mb-6 bg-cosmic-deep rounded-lg p-1">
        <button
          onClick={() => setActiveTab('upload')}
          className={`px-4 py-2 rounded-md transition-all duration-300 ${
            activeTab === 'upload'
              ? 'bg-cosmic text-white animate-pulse-soft'
              : 'text-white/70 hover:text-white hover:bg-cosmic/20'
          }`}
        >
          📤 Subir ({images.length}/{maxImages})
        </button>
        <button
          onClick={() => setActiveTab('crop')}
          disabled={!selectedImage}
          className={`px-4 py-2 rounded-md transition-all duration-300 ${
            activeTab === 'crop'
              ? 'bg-cosmic text-white animate-pulse-soft'
              : selectedImage
              ? 'text-white/70 hover:text-white hover:bg-cosmic/20'
              : 'text-white/30 cursor-not-allowed'
          }`}
        >
          ✂️ Recortar
        </button>
        <button
          onClick={() => setActiveTab('background')}
          disabled={!selectedImage}
          className={`px-4 py-2 rounded-md transition-all duration-300 ${
            activeTab === 'background'
              ? 'bg-cosmic text-white animate-pulse-soft'
              : selectedImage
              ? 'text-white/70 hover:text-white hover:bg-cosmic/20'
              : 'text-white/30 cursor-not-allowed'
          }`}
        >
          🎭 Sin Fondo
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Panel de imágenes */}
        <div className="lg:col-span-1">
          <div className="bg-cosmic-deep rounded-xl p-6 border border-cosmic-indigo">
            <h3 className="text-lg font-semibold text-white mb-4">📁 Mis Diseños</h3>
            
            {/* Subida de archivos */}
            {activeTab === 'upload' && (
              <div className="mb-6">
                <div className="border-2 border-dashed border-cosmic-indigo rounded-xl p-6 text-center hover:border-cosmic transition-colors duration-300">
                  <input
                    type="file"
                    multiple
                    accept="image/*"
                    onChange={handleFileUpload}
                    className="hidden"
                    id="file-upload"
                    disabled={images.length >= maxImages}
                  />
                  <label
                    htmlFor="file-upload"
                    className={`cursor-pointer ${images.length >= maxImages ? 'opacity-50 cursor-not-allowed' : ''}`}
                  >
                    <div className="text-4xl mb-3">📤</div>
                    <h4 className="text-lg font-semibold text-white mb-2">
                      {images.length >= maxImages ? 'Límite alcanzado' : 'Arrastra tus diseños aquí'}
                    </h4>
                    <p className="text-white/70 text-sm mb-4">
                      Máximo {maxImages} imágenes • PNG, JPG, SVG
                    </p>
                    <button
                      className="bg-cosmic hover:bg-cosmic-purple text-white px-4 py-2 rounded-lg font-semibold transition-all duration-300 hover:animate-bounce-gentle disabled:opacity-50 disabled:cursor-not-allowed"
                      disabled={images.length >= maxImages}
                    >
                      Seleccionar Archivos
                    </button>
                  </label>
                </div>
              </div>
            )}

            {/* Lista de imágenes */}
            <div className="space-y-3">
              {images.map((image, index) => (
                <div
                  key={image.id}
                  className={`p-3 rounded-lg border-2 transition-all duration-300 cursor-pointer ${
                    selectedImageId === image.id
                      ? 'border-cosmic bg-cosmic/20 animate-pulse-soft'
                      : 'border-cosmic-indigo hover:border-cosmic hover:bg-cosmic/10'
                  }`}
                  onClick={() => handleImageSelect(image.id)}
                >
                  <div className="flex items-center space-x-3">
                    <img
                      src={image.preview}
                      alt={`Diseño ${index + 1}`}
                      className="w-12 h-12 object-cover rounded-lg"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-semibold text-white truncate">
                        Diseño {index + 1}
                      </div>
                      <div className="text-xs text-white/70">
                        {image.croppedImage ? '✅ Recortado' : '⏳ Sin recortar'}
                        {image.backgroundRemoved && ' • 🎭 Sin fondo'}
                      </div>
                    </div>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleRemoveImage(image.id);
                      }}
                      className="text-red-400 hover:text-red-300 transition-colors"
                    >
                      🗑️
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {images.length === 0 && (
              <div className="text-center py-8 text-white/50">
                <div className="text-4xl mb-2">🎨</div>
                <p>No hay diseños cargados</p>
              </div>
            )}
          </div>
        </div>

        {/* Editor principal */}
        <div className="lg:col-span-2">
          <div className="bg-cosmic-deep rounded-xl p-6 border border-cosmic-indigo">
            {selectedImage ? (
              <>
                {/* Editor de recorte */}
                {activeTab === 'crop' && (
                  <div>
                    <h3 className="text-lg font-semibold text-white mb-4">✂️ Recortar Imagen</h3>
                    <div className="relative">
                      <ReactCrop
                        crop={crop}
                        onChange={(_: any, percentCrop: any) => setCrop(percentCrop)}
                        onComplete={(c) => setCompletedCrop(c)}
                        aspect={1}
                        className="max-w-full"
                      >
                        <img
                          ref={imgRef}
                          src={selectedImage.preview}
                          alt="Crop me"
                          onLoad={(e) => onImageLoad(e.currentTarget)}
                          className="max-w-full max-h-96 object-contain"
                        />
                      </ReactCrop>
                      
                      <canvas
                        ref={canvasRef}
                        style={{ display: 'none' }}
                      />
                    </div>
                    
                    <div className="mt-4 flex space-x-3">
                      <button
                        onClick={generateCroppedImage}
                        disabled={!completedCrop}
                        className="bg-cosmic hover:bg-cosmic-purple text-white px-4 py-2 rounded-lg font-semibold transition-all duration-300 hover:animate-bounce-gentle disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        ✂️ Aplicar Recorte
                      </button>
                    </div>
                  </div>
                )}

                {/* Eliminación de fondo */}
                {activeTab === 'background' && (
                  <div>
                    <h3 className="text-lg font-semibold text-white mb-4">🎭 Eliminar Fondo</h3>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      {/* Imagen original */}
                      <div>
                        <h4 className="text-sm font-semibold text-white mb-2">Original</h4>
                        <div className="bg-white rounded-lg p-4">
                          <img
                            src={selectedImage.croppedImage || selectedImage.preview}
                            alt="Original"
                            className="w-full h-auto max-h-64 object-contain"
                          />
                        </div>
                      </div>

                      {/* Imagen sin fondo */}
                      <div>
                        <h4 className="text-sm font-semibold text-white mb-2">Sin Fondo</h4>
                        <div className="bg-gradient-to-br from-cosmic to-cosmic-purple rounded-lg p-4">
                          <img
                            src={selectedImage.backgroundRemoved || selectedImage.croppedImage || selectedImage.preview}
                            alt="Sin fondo"
                            className="w-full h-auto max-h-64 object-contain"
                          />
                        </div>
                      </div>
                    </div>

                    <div className="mt-4 flex space-x-3">
                      <button
                        onClick={handleRemoveBackground}
                        disabled={isProcessing}
                        className="bg-cosmic hover:bg-cosmic-purple text-white px-4 py-2 rounded-lg font-semibold transition-all duration-300 hover:animate-bounce-gentle disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        {isProcessing ? '⏳ Procesando...' : '🎭 Eliminar Fondo'}
                      </button>
                    </div>
                  </div>
                )}
              </>
            ) : (
              <div className="text-center py-12 text-white/50">
                <div className="text-6xl mb-4">🎨</div>
                <h3 className="text-xl font-semibold mb-2">Selecciona un diseño</h3>
                <p>Elige una imagen de la lista para comenzar a editarla</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Resumen */}
      {images.length > 0 && (
        <div className="mt-6 bg-cosmic/10 rounded-xl p-4 border border-cosmic/30">
          <h3 className="text-lg font-semibold text-cosmic mb-3">📊 Resumen de Diseños</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {images.map((image, index) => (
              <div key={image.id} className="bg-cosmic-deep rounded-lg p-3 border border-cosmic-indigo">
                <div className="text-sm font-semibold text-white mb-2">Diseño {index + 1}</div>
                <div className="space-y-1 text-xs text-white/70">
                  <div>✅ Subido</div>
                  <div>{image.croppedImage ? '✅ Recortado' : '⏳ Sin recortar'}</div>
                  <div>{image.backgroundRemoved ? '✅ Sin fondo' : '⏳ Con fondo'}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default AdvancedImageEditor;
