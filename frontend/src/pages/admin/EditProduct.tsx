import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useProducts } from '../../context/ProductsContextSimple';
// import { formatCurrency } from '../../utils/currency';
import toast from 'react-hot-toast';
import ImageUpload from '../../components/ImageUpload';
import { doc, updateDoc } from 'firebase/firestore';
import { db } from '../../config/firebase';
import BasicNotification from '../../components/BasicNotification';

const EditProduct: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { products } = useProducts();
  
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    category: '',
    images: [''],
    features: [''],
    // Sistema de variantes
    sizes: [] as string[],
    hasSizes: false,
    variants: {} as {
      [size: string]: {
        [color: string]: {
          price: string;
          stock: string;
          images: string[];
        }
      }
    }
  });

  const [loading, setLoading] = useState(false);
  // const [uploadedImages, setUploadedImages] = useState<string[]>([]);

  const categories = [
    'Camisetas',
    'Kimetsu no Yaiba',
    'Chainsaw Man',
    'Naruto',
    'One Piece',
    'Attack on Titan',
    'Jujutsu Kaisen'
  ];

  // Cargar datos del producto
  useEffect(() => {
    if (id && products.length > 0) {
      const product = products.find(p => p.id === id);
      if (product) {
        console.log('🛍️ Producto encontrado para editar:', product);
        console.log('🖼️ Imágenes del producto:', product.images);
        
        setFormData({
          name: product.name,
          description: product.description,
          category: product.category,
          images: product.images.length > 0 ? product.images : [''],
          features: product.features.length > 0 ? product.features : [''],
          // Sistema de variantes
          sizes: product.sizes || [],
          hasSizes: product.hasSizes || false,
          variants: product.variants ? Object.keys(product.variants).reduce((acc, size) => {
            if (product.variants && product.variants[size]) {
              acc[size] = Object.keys(product.variants[size]).reduce((colorAcc, color) => {
                if (product.variants && product.variants[size] && product.variants[size][color]) {
                  colorAcc[color] = {
                    price: product.variants[size][color].price.toString(),
                    stock: product.variants[size][color].stock.toString(),
                    images: product.variants[size][color].images
                  };
                }
                return colorAcc;
              }, {} as any);
            }
            return acc;
          }, {} as any) : {}
        });
      } else {
        console.log('❌ Producto no encontrado con ID:', id);
        toast.error('Producto no encontrado');
        navigate('/admin/products');
      }
    }
  }, [id, products, navigate]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleArrayChange = (field: 'images' | 'features', index: number, value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: prev[field].map((item, i) => i === index ? value : item)
    }));
  };

  const addArrayItem = (field: 'images' | 'features') => {
    setFormData(prev => ({
      ...prev,
      [field]: [...prev[field], '']
    }));
  };

  const removeArrayItem = (field: 'images' | 'features', index: number) => {
    setFormData(prev => ({
      ...prev,
      [field]: prev[field].filter((_, i) => i !== index)
    }));
  };

  // Función para manejar la carga de imágenes
  const handleImageUpload = (imageUrl: string) => {
    setFormData(prev => ({
      ...prev,
      images: [...prev.images, imageUrl]
    }));
  };

  // Función para eliminar imagen cargada
  const removeUploadedImage = (index: number) => {
    setFormData(prev => ({
      ...prev,
      images: prev.images.filter((_, i) => i !== index)
    }));
  };

  // Funciones para manejar tallas y colores
  const handleSizeToggle = (size: string) => {
    setFormData(prev => ({
      ...prev,
      sizes: prev.sizes.includes(size)
        ? prev.sizes.filter(s => s !== size)
        : [...prev.sizes, size],
      hasSizes: true
    }));
  };


  // Función para manejar colores por talla específica
  const handleSizeColorToggle = (size: string, color: string) => {
    setFormData(prev => {
      const currentColors = prev.variants[size] ? Object.keys(prev.variants[size]) : [];
      const newColors = currentColors.includes(color)
        ? currentColors.filter(c => c !== color)
        : [...currentColors, color];

      // Crear nueva estructura de variantes
      const newVariants = { ...prev.variants };
      
      if (newColors.length > 0) {
        newVariants[size] = {};
        newColors.forEach(col => {
          newVariants[size][col] = prev.variants[size]?.[col] || {
            price: '0',
            stock: '0',
            images: []
          };
        });
      } else {
        delete newVariants[size];
      }

      return {
        ...prev,
        variants: newVariants
      };
    });
  };

  const handleVariantChange = (size: string, color: string, field: 'price' | 'stock', value: string) => {
    setFormData(prev => ({
      ...prev,
      variants: {
        ...prev.variants,
        [size]: {
          ...prev.variants[size],
          [color]: {
            ...prev.variants[size]?.[color],
            [field]: value,
            images: prev.variants[size]?.[color]?.images || []
          }
        }
      }
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const filteredImages = formData.images.filter(img => img.trim() !== '');
      const filteredFeatures = formData.features.filter(feature => feature.trim() !== '');

      const productData = {
        name: formData.name,
        description: formData.description,
        category: formData.category,
        images: filteredImages,
        features: filteredFeatures,
        rating: 0,
        // Sistema de variantes
        sizes: formData.sizes,
        hasSizes: formData.hasSizes,
        variants: Object.keys(formData.variants).reduce((acc, size) => {
          acc[size] = Object.keys(formData.variants[size]).reduce((colorAcc, color) => {
            colorAcc[color] = {
              price: parseFloat(formData.variants[size][color].price) || 0,
              stock: parseInt(formData.variants[size][color].stock) || 0,
              images: formData.variants[size][color].images
            };
            return colorAcc;
          }, {} as any);
          return acc;
        }, {} as any)
      };

      // Actualizar el producto en Firestore
      if (!id) {
        throw new Error('ID del producto no encontrado');
      }
      
      const productRef = doc(db, 'products', id);
      await updateDoc(productRef, productData);
      
      console.log('Producto actualizado exitosamente:', productData);
      toast.success('Producto actualizado exitosamente!');
      navigate('/admin/products');

    } catch (error) {
      console.error('Error actualizando producto:', error);
      toast.error('Error al actualizar el producto');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen backdrop-blur-cosmic cosmic-background relative overflow-hidden">
      <BasicNotification />
      {/* Partículas de fondo */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute top-1/4 left-1/6 w-2 h-2 bg-cosmic rounded-full animate-float opacity-30"></div>
        <div className="absolute top-3/4 right-1/6 w-1.5 h-1.5 bg-white rounded-full animate-float-slow opacity-40"></div>
        <div className="absolute top-1/2 left-1/3 w-1 h-1 bg-cosmic-purple rounded-full animate-pulse opacity-50"></div>
      </div>

      <div className="container-custom py-8 relative z-20">
        {/* Header con título */}
        <div className="mb-6">
          <h1 className="text-3xl sm:text-4xl font-bold text-white mb-2 animate-fade-in-up">✏️ Editar Producto</h1>
          <p className="text-white/80 text-sm sm:text-base animate-fade-in-up animation-delay-200">Modifica la información del producto</p>
        </div>

        {/* Botón Volver - Posicionado por debajo de la burbuja de notificaciones */}
        <div className="mb-8 flex justify-end">
          <Link 
            to="/admin/products" 
            className="btn-primary flex items-center space-x-2 text-sm sm:text-base px-4 py-2 sm:px-6 sm:py-3 hover:animate-bounce-gentle transition-all duration-300 cosmic-glow"
          >
            <span className="text-lg sm:text-xl">🔙</span>
            <span className="hidden sm:inline">Volver a Productos</span>
            <span className="sm:hidden">Volver</span>
          </Link>
        </div>

        <div className="bg-white/10 backdrop-blur-sm rounded-2xl border border-cosmic-surface p-8 animate-fade-in-up animation-delay-400">
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Información básica */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-bold text-cosmic mb-2">
                  🏷️ Nombre del Producto
                </label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  required
                  className="w-full px-4 py-3 bg-white/20 border border-cosmic/30 rounded-xl focus:outline-none focus:ring-2 focus:ring-cosmic focus:border-transparent text-white placeholder-white/60"
                  placeholder="Ej: Hoodie Tanjiro Kimetsu no Yaiba"
                />
              </div>

              <div>
                <label className="block text-sm font-bold text-cosmic mb-2">
                  📂 Categoría
                </label>
                <select
                  name="category"
                  value={formData.category}
                  onChange={handleInputChange}
                  required
                  className="w-full px-4 py-3 bg-white/20 border border-cosmic/30 rounded-xl focus:outline-none focus:ring-2 focus:ring-cosmic text-white"
                >
                  <option value="" className="bg-cosmic-dark text-white">Selecciona una categoría</option>
                  {categories.map(category => (
                    <option key={category} value={category} className="bg-cosmic-dark text-white">
                      {category}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Sistema de Variantes */}
            <div className="space-y-6">
              <h3 className="text-xl font-bold text-cosmic mb-4">🎯 Sistema de Variantes</h3>
              
              {/* Tallas */}
              <div>
                <label className="block text-sm font-bold text-cosmic mb-3">
                  📏 Tallas Disponibles
                </label>
                <div className="flex flex-wrap gap-2">
                  {['XS', 'S', 'M', 'L', 'XL', 'XXL'].map(size => (
                    <button
                      key={size}
                      type="button"
                      onClick={() => handleSizeToggle(size)}
                      className={`px-4 py-2 rounded-lg border-2 transition-all duration-300 ${
                        formData.sizes.includes(size)
                          ? 'bg-cosmic border-cosmic text-white'
                          : 'bg-white/10 border-cosmic/30 text-white hover:border-cosmic'
                      }`}
                    >
                      {size}
                    </button>
                  ))}
                </div>
              </div>


              {/* Configuración de Variantes */}
              {formData.sizes.length > 0 && (
                <div>
                  <label className="block text-sm font-bold text-cosmic mb-3">
                    ⚙️ Configuración por Variante
                  </label>
                  <div className="space-y-6">
                    {formData.sizes.map(size => (
                      <div key={size} className="border border-cosmic/30 rounded-lg p-6">
                        <div className="flex items-center justify-between mb-4">
                          <h4 className="text-xl font-semibold text-cosmic">Talla: {size}</h4>
                          <div className="text-sm text-white/70">
                            {formData.variants[size] ? Object.keys(formData.variants[size]).length : 0} colores configurados
                          </div>
                        </div>
                        
                        {/* Selección de colores para esta talla específica */}
                        <div className="mb-6">
                          <label className="block text-sm font-bold text-cosmic mb-3">
                            🎨 Colores para esta talla
                          </label>
                          <div className="flex flex-wrap gap-2">
                            {['Negro', 'Blanco', 'Rojo', 'Azul', 'Verde', 'Rosa', 'Gris', 'Amarillo'].map(color => {
                              const isSelected = formData.variants[size] && formData.variants[size][color];
                              return (
                                <button
                                  key={color}
                                  type="button"
                                  onClick={() => handleSizeColorToggle(size, color)}
                                  className={`px-4 py-2 rounded-lg border-2 transition-all duration-300 ${
                                    isSelected
                                      ? 'bg-cosmic border-cosmic text-white'
                                      : 'bg-white/10 border-cosmic/30 text-white hover:border-cosmic'
                                  }`}
                                >
                                  {color}
                                </button>
                              );
                            })}
                          </div>
                        </div>

                        {/* Configuración de precio y stock por color */}
                        {formData.variants[size] && Object.keys(formData.variants[size]).length > 0 && (
                          <div className="space-y-3">
                            {Object.keys(formData.variants[size]).map(color => {
                              const variant = formData.variants[size][color];
                              return (
                                <div key={color} className="bg-white/5 rounded-lg p-3 border border-cosmic/20 flex items-center gap-4">
                                  {/* Indicador de color */}
                                  <div className="flex items-center gap-2 min-w-0 flex-shrink-0">
                                    <span className="w-3 h-3 rounded-full bg-cosmic"></span>
                                    <span className="text-white font-medium text-sm">{color}</span>
                                  </div>
                                  
                                  {/* Campos de precio y stock en línea */}
                                  <div className="flex gap-3 flex-1">
                                    <div className="flex-1">
                                      <label className="block text-xs text-white/70 mb-1">Precio (COP)</label>
                                      <input
                                        type="text"
                                        value={variant?.price || ''}
                                        onChange={(e) => handleVariantChange(size, color, 'price', e.target.value)}
                                        className="w-full px-2 py-1 bg-white/20 border border-cosmic/30 rounded text-white text-sm focus:outline-none focus:ring-1 focus:ring-cosmic"
                                        placeholder="Precio"
                                      />
                                    </div>
                                    <div className="flex-1">
                                      <label className="block text-xs text-white/70 mb-1">Stock</label>
                                      <input
                                        type="text"
                                        value={variant?.stock || ''}
                                        onChange={(e) => handleVariantChange(size, color, 'stock', e.target.value)}
                                        className="w-full px-2 py-1 bg-white/20 border border-cosmic/30 rounded text-white text-sm focus:outline-none focus:ring-1 focus:ring-cosmic"
                                        placeholder="Cantidad"
                                      />
                                    </div>
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Descripción */}
            <div>
              <label className="block text-sm font-bold text-cosmic mb-2">
                📝 Descripción
              </label>
              <textarea
                name="description"
                value={formData.description}
                onChange={handleInputChange}
                required
                rows={4}
                className="w-full px-4 py-3 bg-white/20 border border-cosmic/30 rounded-xl focus:outline-none focus:ring-2 focus:ring-cosmic focus:border-transparent text-white placeholder-white/60"
                placeholder="Describe el producto en detalle..."
              />
            </div>

            {/* Imágenes */}
            <div>
              <label className="block text-sm font-bold text-cosmic mb-2">
                🖼️ Imágenes del Producto
              </label>
              
              {/* Botón simple para subir imagen */}
              <div className="mb-6">
                <ImageUpload 
                  onImageUpload={handleImageUpload} 
                  onImageRemove={() => {}} 
                />
              </div>

              {/* Mostrar imágenes actuales con miniaturas */}
              {formData.images.length > 0 && (
                <div className="space-y-3">
                  <h4 className="text-sm font-semibold text-white/80 mb-3">Imágenes actuales:</h4>
                  <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                    {formData.images.map((image, index) => (
                      <div key={index} className="relative group">
                        <img 
                          src={image} 
                          alt={`Imagen ${index + 1}`}
                          className="w-full h-24 object-cover rounded-lg border border-white/20"
                        />
                        {/* Botón de eliminar */}
                        <button
                          type="button"
                          onClick={() => removeUploadedImage(index)}
                          className="absolute -top-2 -right-2 w-6 h-6 bg-red-500 text-white rounded-full flex items-center justify-center text-xs hover:bg-red-600 transition-colors duration-300 opacity-0 group-hover:opacity-100"
                          title="Eliminar imagen"
                        >
                          ×
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Características */}
            <div>
              <label className="block text-sm font-bold text-cosmic mb-2">
                ⭐ Características
              </label>
              {formData.features.map((feature, index) => (
                <div key={index} className="flex items-center space-x-2 mb-2">
                  <input
                    type="text"
                    value={feature}
                    onChange={(e) => handleArrayChange('features', index, e.target.value)}
                    className="flex-1 px-4 py-3 bg-white/20 border border-cosmic/30 rounded-xl focus:outline-none focus:ring-2 focus:ring-cosmic focus:border-transparent text-white placeholder-white/60"
                    placeholder="Característica del producto"
                  />
                  {formData.features.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeArrayItem('features', index)}
                      className="px-3 py-3 bg-red-500/20 text-red-400 rounded-xl hover:bg-red-500/30 transition-colors duration-300"
                    >
                      🗑️
                    </button>
                  )}
                </div>
              ))}
              <button
                type="button"
                onClick={() => addArrayItem('features')}
                className="mt-2 px-4 py-2 bg-cosmic/20 text-cosmic rounded-xl hover:bg-cosmic/30 transition-colors duration-300"
              >
                ➕ Agregar Característica
              </button>
            </div>

            {/* Botones */}
            <div className="flex justify-end space-x-4 pt-6">
              <Link
                to="/admin/products"
                className="px-6 py-3 bg-white/20 text-white rounded-xl hover:bg-white/30 transition-colors duration-300"
              >
                Cancelar
              </Link>
              <button
                type="submit"
                disabled={loading}
                className="btn-primary flex items-center space-x-2 hover:animate-bounce-gentle transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? (
                  <>
                    <span className="animate-spin">⏳</span>
                    <span>Actualizando...</span>
                  </>
                ) : (
                  <>
                    <span>💾</span>
                    <span>Actualizar Producto</span>
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default EditProduct;
