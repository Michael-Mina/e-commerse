import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-hot-toast';

interface Template {
  id: string;
  name: string;
  category: string;
  svgPath: string;
  color: string;
  price: number;
  priceBySize?: {
    XS?: number;
    S?: number;
    M?: number;
    L?: number;
    XL?: number;
    XXL?: number;
  };
  createdAt: string;
  isActive: boolean;
}

const TemplateManager = () => {
  const navigate = useNavigate();
  const [templates, setTemplates] = useState<Template[]>([]);
  const [showAddModal, setShowAddModal] = useState(false);
  const [loading, setLoading] = useState(false);

  // Formulario para nueva plantilla
  const [newTemplate, setNewTemplate] = useState({
    name: '',
    category: 'clothing',
    color: '#FFFFFF',
    price: '',
    useSizePricing: false,
    priceBySize: {
      XS: '',
      S: '',
      M: '',
      L: '',
      XL: '',
      XXL: ''
    }
  });

  const [uploadedFile, setUploadedFile] = useState<File | null>(null);

  // Cargar plantillas existentes
  useEffect(() => {
    loadTemplates();
  }, []);

  // Prevenir scroll del fondo cuando el modal está abierto
  useEffect(() => {
    if (showAddModal) {
      // Prevenir scroll del body
      document.body.style.overflow = 'hidden';
      document.body.style.paddingRight = '15px'; // Compensar la barra de scroll
    } else {
      // Restaurar scroll del body
      document.body.style.overflow = 'unset';
      document.body.style.paddingRight = '0px';
    }

    // Cleanup al desmontar el componente
    return () => {
      document.body.style.overflow = 'unset';
      document.body.style.paddingRight = '0px';
    };
  }, [showAddModal]);

  const loadTemplates = async () => {
    try {
      setLoading(true);
      const response = await fetch('http://localhost:5000/api/templates');
      if (response.ok) {
        const data = await response.json();
        setTemplates(data);
      }
    } catch (error) {
      console.error('Error cargando plantillas:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      if (file.size > 10 * 1024 * 1024) { // 10MB limit
        toast.error('El archivo no debe exceder los 10MB.');
        setUploadedFile(null);
        return;
      }
      
      const allowedTypes = [
        'image/svg+xml',
        'image/png',
        'image/jpeg',
        'image/jpg',
        'image/webp',
        'image/gif'
      ];
      
      if (!allowedTypes.includes(file.type)) {
        toast.error('Solo se permiten archivos de imagen (SVG, PNG, JPG, WEBP, GIF).');
        setUploadedFile(null);
        return;
      }
      
      setUploadedFile(file);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!uploadedFile) {
      toast.error('Por favor selecciona un archivo de imagen.');
      return;
    }

    // Validar que se hayan ingresado precios
    if (newTemplate.useSizePricing) {
      const hasAnyPrice = Object.values(newTemplate.priceBySize).some(price => price && parseFloat(price) > 0);
      if (!hasAnyPrice) {
        toast.error('Por favor ingresa al menos un precio para alguna talla.');
        return;
      }
    } else if (!newTemplate.price || parseFloat(newTemplate.price) <= 0) {
      toast.error('Por favor ingresa un precio válido.');
      return;
    }

    try {
      setLoading(true);
      const formData = new FormData();
      formData.append('svgFile', uploadedFile);
      formData.append('name', newTemplate.name);
      formData.append('category', newTemplate.category);
      formData.append('color', newTemplate.color);
      formData.append('price', newTemplate.useSizePricing ? '0' : newTemplate.price.toString());
      formData.append('useSizePricing', newTemplate.useSizePricing.toString());
      
      // Agregar precios por talla si están habilitados
      if (newTemplate.useSizePricing) {
        Object.entries(newTemplate.priceBySize).forEach(([size, price]) => {
          if (price) {
            formData.append(`priceBySize_${size}`, price.toString());
          }
        });
      }

      const response = await fetch('http://localhost:5000/api/templates', {
        method: 'POST',
        body: formData,
      });

      if (response.ok) {
        const result = await response.json();
        toast.success('Plantilla creada exitosamente!');
        setTemplates([...templates, result]);
        setShowAddModal(false);
        setNewTemplate({
          name: '',
          category: 'clothing',
          color: '#FFFFFF',
          price: '',
          useSizePricing: false,
          priceBySize: {
            XS: '',
            S: '',
            M: '',
            L: '',
            XL: '',
            XXL: ''
          }
        });
        setUploadedFile(null);
      } else {
        const errorData = await response.json();
        toast.error(`Error al crear plantilla: ${errorData.message || response.statusText}`);
      }
    } catch (error) {
      console.error('Error:', error);
      toast.error('Error de red al crear la plantilla.');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('¿Estás seguro de que quieres eliminar esta plantilla?')) {
      return;
    }

    try {
      const response = await fetch(`http://localhost:5000/api/templates/${id}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        setTemplates(templates.filter(t => t.id !== id));
      } else {
        alert('Error al eliminar la plantilla');
      }
    } catch (error) {
      console.error('Error:', error);
      alert('Error al eliminar la plantilla');
    }
  };

  const handleToggleActive = async (id: string, isActive: boolean) => {
    try {
      const response = await fetch(`http://localhost:5000/api/templates/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ isActive: !isActive }),
      });

      if (response.ok) {
        setTemplates(templates.map(t => 
          t.id === id ? { ...t, isActive: !isActive } : t
        ));
      }
    } catch (error) {
      console.error('Error:', error);
    }
  };

  const categories = [
    { value: 'clothing', label: 'Ropa' },
    { value: 'accessories', label: 'Accesorios' },
    { value: 'home', label: 'Hogar' },
    { value: 'custom', label: 'Personalizado' }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-cosmic-dark via-cosmic-deep to-cosmic-indigo">
      {/* Header */}
      <div className="bg-white/10 backdrop-blur-lg border-b border-white/20 px-3 sm:px-4 lg:px-6 py-4 sm:py-5 lg:py-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex-1">
            <h1 className="text-lg sm:text-xl lg:text-2xl font-bold text-white mb-1">🎨 Gestión de Plantillas</h1>
            <p className="text-white/90 text-xs sm:text-sm lg:text-base">Administra las plantillas para el editor 2D</p>
          </div>
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 sm:gap-3 w-full sm:w-auto">
            <button
              onClick={() => navigate('/admin')}
              className="px-2 sm:px-3 lg:px-4 py-1.5 sm:py-2 bg-white/20 text-white font-medium rounded-md sm:rounded-lg hover:bg-white/30 transition-all duration-300 border border-white/30 backdrop-blur-sm text-xs sm:text-sm"
            >
              ← Volver al Admin
            </button>
            <button
              onClick={() => setShowAddModal(true)}
              className="px-2 sm:px-3 lg:px-4 py-1.5 sm:py-2 bg-gradient-to-r from-cosmic to-cosmic-purple text-white font-bold rounded-md sm:rounded-lg hover:from-cosmic-purple hover:to-cosmic transition-all duration-300 shadow-lg hover:shadow-cosmic/25 hover:scale-105 text-xs sm:text-sm"
            >
              ✨ Nueva Plantilla
            </button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="p-3 sm:p-4 lg:p-6">
        {loading && (
          <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50">
            <div className="bg-white/10 backdrop-blur-lg border border-white/20 rounded-2xl p-8">
              <div className="flex items-center gap-4">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-cosmic"></div>
                <span className="text-white text-lg font-semibold">Cargando plantillas cósmicas...</span>
              </div>
            </div>
          </div>
        )}

        {/* Templates Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-2 sm:gap-3 lg:gap-4">
          {templates.map((template) => (
            <div key={template.id} className="bg-white/10 backdrop-blur-lg border border-white/20 rounded-md sm:rounded-lg overflow-hidden shadow-lg hover:shadow-cosmic/25 transition-all duration-300 hover:scale-105 hover:bg-white/15">
              {/* Template Preview */}
              <div className="aspect-square p-2 sm:p-3 lg:p-4 bg-gradient-to-br from-white/20 to-white/10 relative overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-br from-cosmic/20 to-cosmic-purple/20 opacity-50"></div>
                <img
                  src={template.svgPath}
                  alt={template.name}
                  className="w-full h-full object-contain relative z-10"
                  style={{ filter: `hue-rotate(${template.color === '#000000' ? '0deg' : '180deg'})` }}
                />
                <div className="absolute top-2 right-2">
                  <span className={`px-3 py-1 text-xs font-bold rounded-full backdrop-blur-sm ${
                    template.isActive 
                      ? 'bg-green-500/80 text-white border border-green-400' 
                      : 'bg-red-500/80 text-white border border-red-400'
                  }`}>
                    {template.isActive ? '✨ Activa' : '💤 Inactiva'}
                  </span>
                </div>
              </div>

              {/* Template Info */}
              <div className="p-2 sm:p-3 lg:p-4">
                <div className="flex items-center justify-between mb-1 sm:mb-2">
                  <h3 className="font-bold text-white text-sm sm:text-base truncate">{template.name}</h3>
                </div>

                <div className="space-y-1 sm:space-y-2 text-xs">
                  <div className="flex items-center gap-1 sm:gap-2">
                    <span className="font-semibold text-white/80 text-xs">Categoría:</span>
                    <span className="px-1.5 sm:px-2 py-0.5 bg-cosmic/30 text-cosmic-light rounded-full text-xs font-medium capitalize">
                      {template.category}
                    </span>
                  </div>
                  <div className="flex items-center gap-1 sm:gap-2">
                    <span className="font-semibold text-white/80 text-xs">Color:</span>
                    <div className="flex items-center gap-1">
                      <div
                        className="w-3 h-3 sm:w-4 sm:h-4 rounded-full border border-white/30 shadow-sm"
                        style={{ backgroundColor: template.color }}
                      />
                      <span className="text-white/90 font-mono text-xs">{template.color}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <span className="text-white/90 font-bold text-xs">💰 ${template.price?.toFixed(2) || '0.00'}</span>
                    </div>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex items-center gap-1.5 mt-2 sm:mt-3">
                  <button
                    onClick={() => handleToggleActive(template.id, template.isActive)}
                    className={`flex-1 py-1.5 sm:py-2 px-2 sm:px-3 text-xs font-bold rounded-md sm:rounded-lg transition-all duration-300 ${
                      template.isActive
                        ? 'bg-red-500/80 text-white hover:bg-red-600/80 border border-red-400'
                        : 'bg-green-500/80 text-white hover:bg-green-600/80 border border-green-400'
                    }`}
                  >
                    {template.isActive ? '💤 Desactivar' : '✨ Activar'}
                  </button>
                  <button
                    onClick={() => handleDelete(template.id)}
                    className="py-1.5 sm:py-2 px-2 sm:px-3 bg-red-500/80 text-white text-xs font-bold rounded-md sm:rounded-lg hover:bg-red-600/80 transition-all duration-300 border border-red-400"
                  >
                    🗑️
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {templates.length === 0 && !loading && (
          <div className="text-center py-6 sm:py-8 lg:py-12">
            <div className="text-3xl sm:text-4xl lg:text-6xl mb-3 sm:mb-4">🎨</div>
            <h3 className="text-lg sm:text-xl font-bold text-white mb-2 sm:mb-3">No hay plantillas cósmicas</h3>
            <p className="text-white/80 text-sm sm:text-base mb-4 sm:mb-6">Crea tu primera plantilla SVG para el editor 2D</p>
            <button
              onClick={() => setShowAddModal(true)}
              className="px-3 sm:px-4 lg:px-6 py-1.5 sm:py-2 lg:py-3 bg-gradient-to-r from-cosmic to-cosmic-purple text-white font-bold rounded-md sm:rounded-lg hover:from-cosmic-purple hover:to-cosmic transition-all duration-300 shadow-lg hover:shadow-cosmic/25 hover:scale-105 text-xs sm:text-sm lg:text-base"
            >
              ✨ Crear Primera Plantilla
            </button>
          </div>
        )}
      </div>

      {/* Add Template Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 overflow-hidden p-1">
          <div className="bg-white/10 backdrop-blur-lg border border-white/20 rounded-md max-w-xs sm:max-w-sm w-full max-h-[98vh] flex flex-col shadow-2xl">
            <div className="flex items-center justify-between p-2 sm:p-3 border-b border-white/20">
              <div>
                        <h2 className="text-sm sm:text-base font-bold text-white mb-0.5">✨ Nueva Plantilla</h2>
                        <p className="text-white/80 text-xs">Crea una plantilla personalizada para el editor 2D</p>
              </div>
              <button
                onClick={() => setShowAddModal(false)}
                className="w-10 h-10 bg-white/20 hover:bg-white/30 rounded-full flex items-center justify-center transition-all duration-300 border border-white/30"
              >
                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            <div className="flex-1 overflow-y-auto">
              <form onSubmit={handleSubmit} className="p-2 sm:p-3 space-y-2 sm:space-y-3">
                {/* Template Name and Category - Side by Side */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <div>
                    <label className="block text-xs font-bold text-white mb-1">
                      🎨 Nombre *
                    </label>
                    <input
                      type="text"
                      value={newTemplate.name}
                      onChange={(e) => setNewTemplate({...newTemplate, name: e.target.value})}
                      className="w-full px-2 py-1 bg-white/20 border border-white/30 rounded-md focus:outline-none focus:ring-1 focus:ring-cosmic focus:border-cosmic text-white placeholder-white/60 backdrop-blur-sm text-xs"
                      placeholder="Ej: Camiseta"
                      required
                    />
                  </div>
                  <div>
                  <label className="block text-xs font-bold text-white mb-1">
                    📂 Categoría *
                  </label>
                  <select
                    value={newTemplate.category}
                    onChange={(e) => setNewTemplate({...newTemplate, category: e.target.value})}
                    className="w-full px-2 py-1 bg-white/20 border border-white/30 rounded-md focus:outline-none focus:ring-1 focus:ring-cosmic focus:border-cosmic text-white placeholder-white/60 backdrop-blur-sm text-xs"
                  >
                    {categories.map(cat => (
                      <option 
                        key={cat.value} 
                        value={cat.value} 
                        className="bg-gray-800 text-white"
                      >
                        {cat.label}
                      </option>
                    ))}
                  </select>
              </div>
              </div>

              {/* Image File Upload */}
              <div>
                <label className="block text-xs font-bold text-white mb-1">
                  📁 Archivo *
                </label>
                <div className="border-2 border-dashed border-white/30 rounded-md p-2 text-center bg-white/10 backdrop-blur-sm hover:bg-white/20 transition-all duration-300">
                  <input
                    type="file"
                    accept=".svg,.png,.jpg,.jpeg,.webp,.gif"
                    onChange={handleFileUpload}
                    className="hidden"
                    id="image-upload"
                  />
                  <label
                    htmlFor="image-upload"
                    className="cursor-pointer block"
                  >
                    <div className="text-lg mb-1">
                      {uploadedFile ? 
                        (uploadedFile.type === 'image/svg+xml' ? '🎨' : 
                         uploadedFile.type.startsWith('image/') ? '🖼️' : '📁') 
                        : '🎨'
                      }
                    </div>
                    <p className="text-xs font-bold text-white mb-0.5">
                      {uploadedFile ? uploadedFile.name : 'Subir imagen'}
                    </p>
                    <p className="text-xs text-white/80">
                      SVG, PNG, JPG - 10MB
                    </p>
                    {uploadedFile && (
                      <div className="mt-3 px-3 py-1 bg-cosmic/30 text-cosmic-light rounded-full text-xs font-medium">
                        {uploadedFile.type === 'image/svg+xml' ? 'SVG' :
                         uploadedFile.type === 'image/png' ? 'PNG' :
                         uploadedFile.type === 'image/jpeg' || uploadedFile.type === 'image/jpg' ? 'JPG' :
                         uploadedFile.type === 'image/webp' ? 'WEBP' :
                         uploadedFile.type === 'image/gif' ? 'GIF' : 'Imagen'}
                      </div>
                    )}
                  </label>
                </div>
              </div>

              {/* Color */}
              <div>
                <label className="block text-xs font-bold text-white mb-1">
                  🎨 Color Base
                </label>
                <div className="flex items-center space-x-2">
                  <input
                    type="color"
                    value={newTemplate.color}
                    onChange={(e) => setNewTemplate({...newTemplate, color: e.target.value})}
                    className="w-8 h-8 border-2 border-white/30 rounded-md cursor-pointer shadow-lg"
                  />
                  <input
                    type="text"
                    value={newTemplate.color}
                    onChange={(e) => setNewTemplate({...newTemplate, color: e.target.value})}
                    className="flex-1 px-2 py-1 bg-white/20 border border-white/30 rounded-md focus:outline-none focus:ring-1 focus:ring-cosmic focus:border-cosmic text-white placeholder-white/60 backdrop-blur-sm text-xs font-mono"
                    placeholder="#FFFFFF"
                  />
                </div>
              </div>

              {/* Precio */}
              <div className="space-y-3">
                {/* Opción de precios por talla */}
                <div>
                  <label className="flex items-center gap-2 text-xs font-bold text-white mb-2">
                    <input
                      type="checkbox"
                      checked={newTemplate.useSizePricing}
                      onChange={(e) => setNewTemplate({...newTemplate, useSizePricing: e.target.checked})}
                      className="w-3 h-3 text-cosmic bg-white/20 border-white/30 rounded focus:ring-cosmic focus:ring-1"
                    />
                    📏 Precios diferentes por talla
                  </label>
                  
                  {newTemplate.useSizePricing ? (
                    <div className="grid grid-cols-2 gap-2 mt-2">
                      {['XS', 'S', 'M', 'L', 'XL', 'XXL'].map((size) => (
                        <div key={size}>
                          <label className="block text-xs text-white/80 mb-1">{size}</label>
                          <input
                            type="text"
                            value={newTemplate.priceBySize[size as keyof typeof newTemplate.priceBySize]}
                            onChange={(e) => setNewTemplate({
                              ...newTemplate,
                              priceBySize: {
                                ...newTemplate.priceBySize,
                                [size]: e.target.value
                              }
                            })}
                            className="w-full px-2 py-1 bg-white/20 border border-white/30 rounded-md focus:outline-none focus:ring-1 focus:ring-cosmic focus:border-cosmic text-white placeholder-white/60 backdrop-blur-sm text-xs"
                            placeholder="0.00"
                          />
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div>
                      <label className="block text-xs font-bold text-white mb-1">
                        💰 Precio *
                      </label>
                      <input
                        type="text"
                        value={newTemplate.price}
                        onChange={(e) => setNewTemplate({...newTemplate, price: e.target.value})}
                        className="w-full px-2 py-1 bg-white/20 border border-white/30 rounded-md focus:outline-none focus:ring-1 focus:ring-cosmic focus:border-cosmic text-white placeholder-white/60 backdrop-blur-sm text-xs"
                        placeholder="0.00"
                        required
                      />
                    </div>
                  )}
                </div>
              </div>

              </form>
            </div>

            {/* Actions - Fixed at bottom */}
            <div className="border-t border-white/20 p-2 bg-white/5">
              <div className="flex flex-col sm:flex-row gap-1">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="flex-1 py-1.5 px-2 bg-white/20 text-white font-bold rounded-md hover:bg-white/30 transition-all duration-300 border border-white/30 backdrop-blur-sm text-xs"
                >
                  ❌ Cancelar
                </button>
                <button
                  type="submit"
                  disabled={loading || !uploadedFile}
                  onClick={handleSubmit}
                  className="flex-1 py-1.5 px-2 bg-gradient-to-r from-cosmic to-cosmic-purple text-white font-bold rounded-md hover:from-cosmic-purple hover:to-cosmic transition-all duration-300 shadow-lg hover:shadow-cosmic/25 disabled:opacity-50 disabled:cursor-not-allowed text-xs"
                >
                  {loading ? '✨ Creando...' : '🚀 Crear Plantilla'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default TemplateManager;
