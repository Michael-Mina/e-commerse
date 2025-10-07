import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import ImageUpload from '../../components/ImageUpload';
import { useProducts } from '../../context/ProductsContextSimple';
import toast from 'react-hot-toast';
import BasicNotification from '../../components/BasicNotification';

interface ProductForm {
  name: string;
  description: string;
  category: string;
  features: string[];
  mainImages: string[]; // Imágenes principales del producto
  sizes: string[];
  hasSizes: boolean;
  colors: string[];
  hasColors: boolean;
  // Sistema de colores por talla
  selectedColorsBySize: {
    [size: string]: string[];
  };
  // Sistema de variantes
  variants: {
    [size: string]: {
      [color: string]: {
        price: string;
        stock: string;
        images: string[];
      }
    }
  };
}

const AddProduct: React.FC = () => {
  const { addProduct } = useProducts();
  const navigate = useNavigate();
  
  const [formData, setFormData] = useState<ProductForm>({
    name: '',
    description: '',
    category: '',
    features: [''],
    mainImages: [], // Inicializar con array vacío
    sizes: [],
    hasSizes: false,
    colors: [],
    hasColors: false,
    selectedColorsBySize: {},
    variants: {}
  });

  const [loading, setLoading] = useState(false);

  const categories = [
    'Camisetas',
    'Kimetsu no Yaiba',
    'Chainsaw Man',
    'Naruto',
    'One Piece',
    'Attack on Titan',
    'Jujutsu Kaisen'
  ];

  // Categorías que requieren tallas
  const categoriesWithSizes = ['Camisetas'];
  
  // Categorías que requieren colores
  const categoriesWithColors = ['Camisetas'];
  
  // Tallas disponibles
  const availableSizes = ['XS', 'S', 'M', 'L', 'XL', 'XXL', 'XXXL'];
  
  // Colores disponibles
  const availableColors = [
    'Negro', 'Blanco', 'Gris', 'Azul', 'Rojo', 'Verde', 'Amarillo', 
    'Rosa', 'Morado', 'Naranja', 'Marrón', 'Beige', 'Turquesa', 'Coral'
  ];

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => {
      const newData = {
        ...prev,
        [name]: value
      };
      
      // Si cambió la categoría, actualizar si necesita tallas y colores
      if (name === 'category') {
        const needsSizes = categoriesWithSizes.includes(value);
        const needsColors = categoriesWithColors.includes(value);
        newData.hasSizes = needsSizes;
        newData.hasColors = needsColors;
        if (!needsSizes) {
          newData.sizes = [];
          newData.variants = {};
        }
        if (!needsColors) {
          newData.colors = [];
          newData.variants = {};
        }
      }
      
      return newData;
    });
  };

  const handleFeatureChange = (index: number, value: string) => {
    const newFeatures = [...formData.features];
    newFeatures[index] = value;
    setFormData(prev => ({
      ...prev,
      features: newFeatures
    }));
  };

  const addFeatureField = () => {
    setFormData(prev => ({
      ...prev,
      features: [...prev.features, '']
    }));
  };

  const removeFeatureField = (index: number) => {
    if (formData.features.length > 1) {
      const newFeatures = formData.features.filter((_, i) => i !== index);
      setFormData(prev => ({
        ...prev,
        features: newFeatures
      }));
    }
  };

  // Función para manejar tallas con colores independientes
  const handleSizeToggle = (size: string) => {
    setFormData(prev => {
      const newSizes = prev.sizes.includes(size)
        ? prev.sizes.filter(s => s !== size)
        : [...prev.sizes, size];
      
      const newVariants = { ...prev.variants };
      const newSelectedColorsBySize = { ...prev.selectedColorsBySize };
      
      if (!prev.sizes.includes(size)) {
        // Agregar talla
        newVariants[size] = {};
        newSelectedColorsBySize[size] = [];
      } else {
        // Eliminar talla y todas sus variantes
        delete newVariants[size];
        delete newSelectedColorsBySize[size];
      }
      
      return {
        ...prev,
        sizes: newSizes,
        variants: newVariants,
        selectedColorsBySize: newSelectedColorsBySize
      };
    });
  };

  // Función para manejar colores por talla específica
  const handleSizeColorToggle = (size: string, color: string) => {
    setFormData(prev => {
      const currentColorsForSize = prev.selectedColorsBySize[size] || [];
      const isColorSelected = currentColorsForSize.includes(color);
      
      let newColorsForSize: string[];
      if (isColorSelected) {
        // Remover color
        newColorsForSize = currentColorsForSize.filter(c => c !== color);
      } else {
        // Agregar color
        newColorsForSize = [...currentColorsForSize, color];
      }
      
      const newSelectedColorsBySize = {
        ...prev.selectedColorsBySize,
        [size]: newColorsForSize
      };
      
      const newVariants = { ...prev.variants };
      
      if (!isColorSelected) {
        // Agregar variante para este color en esta talla
        if (!newVariants[size]) newVariants[size] = {};
        newVariants[size][color] = {
          price: '',
          stock: '',
          images: []
        };
      } else {
        // Eliminar variante para este color en esta talla
        if (newVariants[size]) {
          delete newVariants[size][color];
        }
      }
      
      return {
        ...prev,
        selectedColorsBySize: newSelectedColorsBySize,
        variants: newVariants
      };
    });
  };

  // Función para actualizar precio/stock de una variante
  const handleVariantChange = (size: string, color: string, field: 'price' | 'stock', value: string) => {
    setFormData(prev => ({
      ...prev,
      variants: {
        ...prev.variants,
        [size]: {
          ...prev.variants[size],
          [color]: {
            ...prev.variants[size][color],
            [field]: value
          }
        }
      }
    }));
  };


  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      // Filtrar características vacías
      const filteredFeatures = formData.features.filter(feature => feature.trim() !== '');

      // Calcular precio y stock por defecto
      let defaultPrice = 0;
      let defaultStock = 0;
      let defaultImages: string[] = [];

      // Usar imágenes principales si están disponibles, sino usar la primera variante
      if (formData.mainImages.length > 0) {
        defaultImages = formData.mainImages;
      } else if (Object.keys(formData.variants).length > 0) {
        const firstSize = Object.keys(formData.variants)[0];
        const firstColor = Object.keys(formData.variants[firstSize])[0];
        if (firstColor) {
          const firstVariant = formData.variants[firstSize][firstColor];
          defaultImages = firstVariant.images || [];
        }
      }

      // Si hay variantes, usar la primera como referencia para precio y stock
      if (Object.keys(formData.variants).length > 0) {
        const firstSize = Object.keys(formData.variants)[0];
        const firstColor = Object.keys(formData.variants[firstSize])[0];
        if (firstColor) {
          const firstVariant = formData.variants[firstSize][firstColor];
          defaultPrice = parseFloat(firstVariant.price) || 0;
          defaultStock = parseInt(firstVariant.stock) || 0;
        }
      }

      // Convertir variantes de string a number
      const convertedVariants: { [size: string]: { [color: string]: { price: number; stock: number; images: string[] } } } = {};
      
      Object.keys(formData.variants).forEach(size => {
        convertedVariants[size] = {};
        Object.keys(formData.variants[size]).forEach(color => {
          const variant = formData.variants[size][color];
          convertedVariants[size][color] = {
            price: parseFloat(variant.price) || 0,
            stock: parseInt(variant.stock) || 0,
            images: variant.images || []
          };
        });
      });

      // Crear el producto
      const productData = {
        name: formData.name,
        description: formData.description,
        category: formData.category,
        price: defaultPrice,
        stock: defaultStock,
        images: defaultImages,
        features: filteredFeatures,
        sizes: formData.sizes,
        hasSizes: formData.hasSizes,
        colors: formData.colors,
        hasColors: formData.hasColors,
        variants: convertedVariants
      };

      console.log('📦 Creando producto:', productData);
      
      await addProduct(productData);
      toast.success('Producto creado exitosamente');
      
      // Resetear formulario
      setFormData({
        name: '',
        description: '',
        category: '',
        features: [''],
        mainImages: [],
        sizes: [],
        hasSizes: false,
        colors: [],
        hasColors: false,
        selectedColorsBySize: {},
        variants: {}
      });

      // Redirigir a la lista de productos
      navigate('/admin/products');

    } catch (error) {
      console.error('Error creando producto:', error);
      toast.error('Error al crear el producto');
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
        <div className="absolute top-1/3 right-1/3 w-2.5 h-2.5 bg-cosmic rounded-full animate-float opacity-20"></div>
        <div className="absolute top-2/3 left-1/4 w-1.5 h-1.5 bg-cosmic-purple rounded-full animate-bounce opacity-30"></div>
        <div className="absolute top-1/6 right-1/4 w-1 h-1 bg-white rounded-full animate-float-slow opacity-40"></div>
      </div>

      <div className="container-custom py-8 relative z-20">
        {/* Header con título */}
        <div className="mb-6">
          <h1 className="text-3xl sm:text-4xl font-bold text-white mb-2 animate-fade-in-up">➕ Crear Producto</h1>
          <p className="text-white/80 text-sm sm:text-base animate-fade-in-up animation-delay-200">Agrega un nuevo producto a tu tienda</p>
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
            {/* Información Básica */}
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
                placeholder="Describe el producto, materiales, tallas disponibles, etc."
              />
            </div>

            {/* Características */}
            <div>
              <label className="block text-sm font-bold text-cosmic mb-2">
                ⭐ Características del Producto
              </label>
              <div className="space-y-3">
                {formData.features.map((feature, index) => (
                  <div key={index} className="flex items-center space-x-2">
                    <input
                      type="text"
                      value={feature}
                      onChange={(e) => handleFeatureChange(index, e.target.value)}
                      className="w-full px-4 py-3 bg-white/20 border border-cosmic/30 rounded-xl focus:outline-none focus:ring-2 focus:ring-cosmic focus:border-transparent text-white placeholder-white/60"
                      placeholder={`Característica ${index + 1}`}
                    />
                    {formData.features.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeFeatureField(index)}
                        className="px-4 py-3 bg-red-500/20 border border-red-500/30 rounded-xl text-red-400 hover:bg-red-500/30 transition-colors duration-300"
                      >
                        🗑️
                      </button>
                    )}
                  </div>
                ))}
                <button
                  type="button"
                  onClick={addFeatureField}
                  className="w-full px-4 py-3 bg-cosmic/20 border border-cosmic/30 rounded-xl text-cosmic hover:bg-cosmic/30 transition-colors duration-300 flex items-center justify-center space-x-2"
                >
                  <span>➕</span>
                  <span>Agregar Característica</span>
                </button>
              </div>
            </div>

            {/* Imágenes Principales del Producto */}
            <div>
              <label className="block text-sm font-bold text-cosmic mb-2">
                🖼️ Imágenes Principales del Producto
              </label>
              <p className="text-sm text-white/70 mb-4">
                Sube las imágenes principales que se mostrarán en la galería del producto. 
                Estas imágenes se usarán como fallback si no hay variantes específicas.
              </p>
              
              {/* Mostrar imágenes actuales */}
              {formData.mainImages.length > 0 && (
                <div className="mb-4">
                  <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
                    {formData.mainImages.map((image, index) => (
                      <div key={index} className="relative group">
                        <img
                          src={image}
                          alt={`Imagen principal ${index + 1}`}
                          className="w-full h-24 object-cover rounded-lg border border-cosmic"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            const newImages = formData.mainImages.filter((_, i) => i !== index);
                            setFormData(prev => ({ ...prev, mainImages: newImages }));
                          }}
                          className="absolute top-1 right-1 bg-red-500/80 hover:bg-red-600 text-white p-1 rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                        >
                          🗑️
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
              
              {/* Componente de carga de imágenes */}
              <ImageUpload
                onImageUpload={(imageUrl) => {
                  setFormData(prev => ({
                    ...prev,
                    mainImages: [...prev.mainImages, imageUrl]
                  }));
                }}
                onImageRemove={() => {}}
                folder="products/main"
                maxSize={5}
                acceptedTypes={['image/jpeg', 'image/png', 'image/webp']}
              />
            </div>

            {/* Tallas */}
            {formData.hasSizes && (
              <div>
                <label className="block text-sm font-bold text-cosmic mb-4">
                  📏 Tallas Disponibles
                </label>
                <div className="flex flex-wrap gap-2">
                  {availableSizes.map(size => (
                    <button
                      key={size}
                      type="button"
                      onClick={() => handleSizeToggle(size)}
                      className={`px-4 py-2 rounded-lg border transition-all duration-300 ${
                        formData.sizes.includes(size)
                          ? 'bg-cosmic text-white border-cosmic'
                          : 'bg-transparent text-white border-white/30 hover:border-cosmic'
                      }`}
                    >
                      {size}
                    </button>
                  ))}
                </div>
                {formData.sizes.length > 0 && (
                  <p className="text-sm text-white/70 mt-2">
                    Tallas seleccionadas: {formData.sizes.join(', ')}
                  </p>
                )}
              </div>
            )}

            {/* Colores por Talla */}
            {formData.hasColors && formData.sizes.length > 0 && (
              <div>
                <label className="block text-sm font-bold text-cosmic mb-6">
                  🎨 Selección de Colores por Talla
                </label>
                
                {formData.sizes.map(size => (
                  <div key={size} className="mb-8 p-6 border border-cosmic/30 rounded-xl bg-cosmic-surface/10">
                    <div className="flex items-center justify-between mb-6">
                      <h3 className="text-xl font-bold text-cosmic">📏 Talla: {size}</h3>
                      <div className="text-sm text-white/70">
                        {formData.selectedColorsBySize[size]?.length || 0} colores seleccionados
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-3">
                      {availableColors.map(color => {
                        const isSelected = formData.selectedColorsBySize[size]?.includes(color) || false;
                        return (
                          <button
                            key={color}
                            type="button"
                            onClick={() => handleSizeColorToggle(size, color)}
                            className={`px-3 py-2 rounded-lg border transition-all duration-300 text-sm ${
                              isSelected
                                ? 'bg-cosmic text-white border-cosmic'
                                : 'bg-transparent text-white border-white/30 hover:border-cosmic'
                            }`}
                          >
                            {isSelected ? '✅' : '➕'} {color}
                          </button>
                        );
                      })}
                    </div>
                    
                    {formData.selectedColorsBySize[size]?.length > 0 && (
                      <div className="mt-4 p-3 bg-cosmic/10 rounded-lg">
                        <p className="text-sm text-white/80">
                          <strong>Colores seleccionados para {size}:</strong> {formData.selectedColorsBySize[size].join(', ')}
                        </p>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}

            {/* Configuración de Variantes */}
            {formData.sizes.length > 0 && (
              <div>
                <label className="block text-sm font-medium text-white mb-6">
                  ⚙️ Configuración de Variantes
                </label>
                <div className="space-y-6">
                  {formData.sizes.map(size => {
                    const colorsForSize = formData.selectedColorsBySize[size] || [];
                    if (colorsForSize.length === 0) return null;
                    
                    return (
                      <div key={size} className="border border-cosmic/30 rounded-lg p-4">
                        <h4 className="text-lg font-semibold text-cosmic mb-4">
                          📏 Talla: {size}
                        </h4>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                          {colorsForSize.map(color => {
                            const variant = formData.variants[size]?.[color];
                            return (
                              <div key={`${size}-${color}`} className="border border-white/20 rounded-lg p-4 bg-cosmic-surface/20">
                                <h5 className="text-md font-semibold text-white mb-3">
                                  🎨 {color}
                                </h5>
                              
                                {/* Precio */}
                                <div className="mb-3">
                                  <label className="block text-sm text-white/80 mb-1">
                                    Precio:
                                  </label>
                                  <div className="flex items-center space-x-2">
                                    <span className="text-cosmic font-semibold">$</span>
                                    <input
                                      type="text"
                                      value={variant?.price || ''}
                                      onChange={(e) => handleVariantChange(size, color, 'price', e.target.value)}
                                      className="input-field flex-1"
                                      placeholder="Ingresa el precio"
                                    />
                                    <span className="text-white/60 text-sm">COP</span>
                                  </div>
                                </div>

                                {/* Stock */}
                                <div className="mb-3">
                                  <label className="block text-sm text-white/80 mb-1">
                                    Cantidad disponible:
                                  </label>
                                  <input
                                    type="text"
                                    value={variant?.stock || ''}
                                    onChange={(e) => handleVariantChange(size, color, 'stock', e.target.value)}
                                    className="input-field w-full"
                                    placeholder="Ingresa la cantidad"
                                  />
                                </div>

                              </div>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Botones */}
            <div className="flex justify-end space-x-4 pt-6 border-t border-cosmic">
              <Link
                to="/admin/products"
                className="px-6 py-3 bg-white/20 border border-cosmic/30 rounded-xl text-white hover:bg-white/30 transition-colors duration-300"
              >
                Cancelar
              </Link>
              <button
                type="submit"
                disabled={loading}
                className="px-6 py-3 bg-cosmic text-white rounded-xl hover:bg-cosmic-purple transition-colors duration-300 flex items-center space-x-2 disabled:opacity-50"
              >
                {loading ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                    <span>Creando...</span>
                  </>
                ) : (
                  <>
                    <span>💾</span>
                    <span>Crear Producto</span>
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

export default AddProduct;