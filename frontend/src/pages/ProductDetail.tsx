import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useProducts } from '../context/ProductsContextSimple';
import { formatCurrency } from '../utils/currency';
import toast from 'react-hot-toast';
// Iconos reemplazados con emojis para evitar errores de react-icons

interface Product {
  id: string;
  name: string;
  price: number;
  images: string[];
  category: string;
  rating: number;
  reviews: number;
  stock: number;
  description: string;
  features: string[];
  sizes?: string[];
  hasSizes?: boolean;
  colors?: string[];
  hasColors?: boolean;
  variants?: {
    [size: string]: {
      [color: string]: {
        price: number;
        stock: number;
        images: string[];
      }
    }
  };
}

const ProductDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { products, loading: contextLoading } = useProducts();
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedImage, setSelectedImage] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [isFavorite, setIsFavorite] = useState(false);
  const [selectedSize, setSelectedSize] = useState<string>('');
  const [selectedColor, setSelectedColor] = useState<string>('');
  const { addItem } = useCart();

  useEffect(() => {
    if (id && products.length > 0) {
      // Solo buscar productos activos (no deshabilitados)
      const foundProduct = products.find(p => p.id === id && p.isActive !== false);
      if (foundProduct) {
        // Convertir el producto de Firestore al formato esperado
        const productData: Product = {
          id: foundProduct.id,
          name: foundProduct.name,
          price: foundProduct.price,
          images: foundProduct.images.length > 0 ? foundProduct.images : [
            'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAwIiBoZWlnaHQ9IjYwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZGVmcz48bGluZWFyR3JhZGllbnQgaWQ9ImciIHgxPSIwJSIgeTE9IjAlIiB4Mj0iMTAwJSIgeTI9IjEwMCUiPjxzdG9wIG9mZnNldD0iMCUiIHN0b3AtY29sb3I9IiM2MzY2ZjEiLz48c3RvcCBvZmZzZXQ9IjEwMCUiIHN0b3AtY29sb3I9IiM4YjVjZjYiLz48L2xpbmVhckdyYWRpZW50PjwvZGVmcz48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSJ1cmwoI2cpIi8+PHRleHQgeD0iNTAlIiB5PSI1MCUiIGZvbnQtZmFtaWx5PSJBcmlhbCIgZm9udC1zaXplPSIyNCIgZmlsbD0iI2ZmZiIgdGV4dC1hbmNob3I9Im1pZGRsZSIgZHk9Ii4zZW0iPkFuaW1lIFByb2R1Y3Q8L3RleHQ+PC9zdmc+'
          ],
          category: foundProduct.category,
          rating: foundProduct.rating || 4.5,
          reviews: Math.floor(Math.random() * 1000) + 100, // Simulado
          stock: foundProduct.stock,
          description: foundProduct.description,
          features: foundProduct.features.length > 0 ? foundProduct.features : [
            'Algodón 100% premium',
            'Estampado de alta calidad',
            'Corte cómodo y moderno',
            'Diseño exclusivo',
            'Resistente al lavado',
            'Tallas disponibles S-XXL',
            'Envío gratis'
          ],
          sizes: foundProduct.sizes || [],
          hasSizes: foundProduct.hasSizes || false,
          colors: foundProduct.colors || [],
          hasColors: foundProduct.hasColors || false,
          variants: foundProduct.variants || {}
        };
        setProduct(productData);
        setLoading(false);
      } else {
        setLoading(false);
      }
    } else if (contextLoading) {
      setLoading(true);
    } else {
      setLoading(false);
    }
  }, [id, products, contextLoading]);

  // Función para obtener el precio actual basado en la variante seleccionada
  const getCurrentPrice = () => {
    if (!product) return 0;
    if (selectedSize && selectedColor && product.variants && product.variants[selectedSize] && product.variants[selectedSize][selectedColor]) {
      return product.variants[selectedSize][selectedColor].price;
    }
    return product.price;
  };

  // Función para obtener las imágenes actuales basadas en la variante seleccionada
  const getCurrentImages = () => {
    if (!product) return [];
    if (selectedSize && selectedColor && product.variants && product.variants[selectedSize] && product.variants[selectedSize][selectedColor]) {
      const variantImages = product.variants[selectedSize][selectedColor].images;
      return variantImages.length > 0 ? variantImages : product.images;
    }
    return product.images;
  };

  // Función para verificar si el producto requiere selección de color
  const requiresColorSelection = () => {
    if (!product) return false;
    return (product.colors && product.colors.length > 0) || product.hasColors === true;
  };

  // Función para verificar si el producto requiere selección de talla
  const requiresSizeSelection = () => {
    if (!product) return false;
    return (product.sizes && product.sizes.length > 0) || product.hasSizes === true;
  };

  const handleAddToCart = () => {
    if (product) {
      // Validar talla
      if (requiresSizeSelection() && !selectedSize) {
        toast.error('Por favor selecciona una talla');
        return;
      }

      // Validar color
      if (requiresColorSelection() && !selectedColor) {
        toast.error('Por favor selecciona un color para continuar');
        return;
      }

      // Validar stock disponible
      if (selectedSize && selectedColor && product.variants && product.variants[selectedSize] && product.variants[selectedSize][selectedColor]) {
        const variant = product.variants[selectedSize][selectedColor];
        if (variant.stock < quantity) {
          toast.error(`Solo hay ${variant.stock} unidades disponibles en stock`);
          return;
        }
      }

      // Calcular el precio correcto según la talla seleccionada
      const finalPrice = getCurrentPrice();

      // Obtener la imagen correcta según la variante seleccionada
      const currentImages = getCurrentImages();
      const finalImage = currentImages[0] || product.images[0];

      for (let i = 0; i < quantity; i++) {
        addItem({
          id: product.id,
          name: product.name,
          price: finalPrice,
          quantity: 1,
          image: finalImage,
          size: selectedSize || undefined,
          color: selectedColor || undefined
        });
      }
      
      let itemText = '';
      if (selectedSize) itemText += ` (Talla: ${selectedSize})`;
      if (selectedColor) itemText += ` (Color: ${selectedColor})`;
      toast.success(`${quantity} ${quantity === 1 ? 'producto' : 'productos'} agregado${quantity === 1 ? '' : 's'} al carrito${itemText}`);
    }
  };

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: product?.name,
          text: product?.description,
          url: window.location.href,
        });
      } catch (error) {
        console.log('Error sharing:', error);
      }
    } else {
      // Fallback para navegadores que no soportan Web Share API
      navigator.clipboard.writeText(window.location.href);
      alert('Enlace copiado al portapapeles');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen backdrop-blur-cosmic">
        <div className="container-custom py-8">
          <div className="animate-pulse">
            <div className="h-8 bg-cosmic-surface rounded w-32 mb-8"></div>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <div className="space-y-4">
                <div className="h-96 bg-cosmic-surface rounded-lg"></div>
                <div className="flex space-x-2">
                  {[...Array(4)].map((_, i) => (
                    <div key={i} className="h-20 bg-cosmic-surface rounded-lg w-20"></div>
                  ))}
                </div>
              </div>
              <div className="space-y-4">
                <div className="h-8 bg-cosmic-surface rounded w-3/4"></div>
                <div className="h-4 bg-cosmic-surface rounded w-1/2"></div>
                <div className="h-6 bg-cosmic-surface rounded w-1/4"></div>
                <div className="h-32 bg-cosmic-surface rounded"></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen backdrop-blur-cosmic flex items-center justify-center">
        <div className="text-center">
          <div className="text-6xl mb-4">🚫</div>
          <h2 className="text-2xl font-bold text-white mb-4">Producto no disponible</h2>
          <p className="text-white/70 mb-6">Este producto no está disponible en este momento</p>
          <Link to="/products" className="btn-primary hover:animate-bounce-gentle transition-all duration-300">
            🛍️ Ver Otros Productos
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen backdrop-blur-cosmic relative overflow-hidden">
      {/* Partículas de fondo cósmicas */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {/* Partículas grandes */}
        <div className="absolute top-20 left-1/6 w-4 h-4 bg-cosmic rounded-full animate-float opacity-70"></div>
        <div className="absolute top-40 right-1/5 w-3 h-3 bg-cosmic-purple rounded-full animate-float-slow opacity-60"></div>
        <div className="absolute top-60 left-1/3 w-2.5 h-2.5 bg-white rounded-full animate-pulse opacity-50"></div>
        <div className="absolute top-80 right-1/3 w-3.5 h-3.5 bg-cosmic rounded-full animate-ping opacity-80"></div>
        <div className="absolute top-100 left-1/2 w-2 h-2 bg-cosmic-purple rounded-full animate-bounce opacity-60"></div>
        
        {/* Partículas medianas */}
        <div className="absolute top-32 left-1/4 w-1.5 h-1.5 bg-cosmic rounded-full animate-float opacity-40"></div>
        <div className="absolute top-52 right-1/4 w-2 h-2 bg-white rounded-full animate-float-slow opacity-50"></div>
        <div className="absolute top-72 left-2/3 w-1 h-1 bg-cosmic-purple rounded-full animate-bounce opacity-30"></div>
        <div className="absolute top-92 right-1/6 w-1.5 h-1.5 bg-cosmic rounded-full animate-pulse opacity-45"></div>
        
        {/* Partículas pequeñas */}
        <div className="absolute top-24 left-1/5 w-1 h-1 bg-cosmic rounded-full animate-float opacity-30"></div>
        <div className="absolute top-44 right-1/7 w-0.5 h-0.5 bg-white rounded-full animate-float-slow opacity-40"></div>
        <div className="absolute top-64 left-3/4 w-1 h-1 bg-cosmic-purple rounded-full animate-bounce opacity-35"></div>
        <div className="absolute top-84 right-1/8 w-0.5 h-0.5 bg-cosmic rounded-full animate-pulse opacity-25"></div>
        
        {/* Partículas adicionales para más dinamismo */}
        <div className="absolute top-120 left-1/8 w-2 h-2 bg-cosmic rounded-full animate-float opacity-50" style={{animationDuration: '8s'}}></div>
        <div className="absolute top-140 right-1/8 w-1.5 h-1.5 bg-white rounded-full animate-float-slow opacity-60" style={{animationDuration: '12s'}}></div>
        <div className="absolute top-160 left-1/9 w-1 h-1 bg-cosmic-purple rounded-full animate-bounce opacity-40" style={{animationDuration: '6s'}}></div>
        <div className="absolute top-180 right-1/9 w-2.5 h-2.5 bg-cosmic rounded-full animate-pulse opacity-35" style={{animationDuration: '10s'}}></div>
        <div className="absolute top-200 left-1/10 w-1.5 h-1.5 bg-white rounded-full animate-float opacity-45" style={{animationDuration: '14s'}}></div>
        
        {/* Partículas micro para textura */}
        <div className="absolute top-36 left-1/12 w-0.5 h-0.5 bg-cosmic rounded-full animate-float opacity-80" style={{animationDuration: '15s'}}></div>
        <div className="absolute top-56 right-1/12 w-0.5 h-0.5 bg-white rounded-full animate-pulse opacity-90" style={{animationDuration: '18s'}}></div>
        <div className="absolute top-76 left-1/11 w-0.5 h-0.5 bg-cosmic-purple rounded-full animate-float-slow opacity-70" style={{animationDuration: '20s'}}></div>
        <div className="absolute top-96 right-1/11 w-0.5 h-0.5 bg-cosmic rounded-full animate-bounce opacity-85" style={{animationDuration: '16s'}}></div>
        <div className="absolute top-116 left-1/13 w-0.5 h-0.5 bg-white rounded-full animate-float opacity-75" style={{animationDuration: '22s'}}></div>
        <div className="absolute top-136 right-1/13 w-0.5 h-0.5 bg-cosmic-purple rounded-full animate-pulse opacity-65" style={{animationDuration: '24s'}}></div>
        
        {/* Partículas con formas variadas */}
        <div className="absolute top-48 left-1/6 w-3 h-1 bg-cosmic rounded-full animate-float opacity-30" style={{animationDuration: '9s'}}></div>
        <div className="absolute top-68 right-1/6 w-1 h-3 bg-white rounded-full animate-float-slow opacity-40" style={{animationDuration: '11s'}}></div>
        <div className="absolute top-88 left-1/7 w-2 h-2 bg-cosmic-purple rounded-full animate-bounce opacity-50" style={{animationDuration: '7s'}}></div>
        <div className="absolute top-108 right-1/7 w-1.5 h-1.5 bg-cosmic rounded-full animate-pulse opacity-35" style={{animationDuration: '13s'}}></div>
        
        {/* Efectos de resplandor cósmico mejorado */}
        <div className="absolute inset-0 bg-gradient-to-r from-cosmic/5 via-cosmic-purple/3 to-cosmic/5 animate-pulse-soft"></div>
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-cosmic/2 to-transparent animate-float-slow"></div>
      </div>
      
      <div className="container-custom py-12 pt-16 relative z-10">
        {/* Breadcrumb con animaciones */}
        <div className="flex items-center space-x-2 text-sm text-white/70 mb-8 animate-fade-in-up">
          <Link to="/" className="hover:text-cosmic transition-colors duration-300 hover:animate-pulse-soft">🏠 Inicio</Link>
          <span className="animate-pulse">/</span>
          <Link to="/products" className="hover:text-cosmic transition-colors duration-300 hover:animate-pulse-soft">🛍️ Productos</Link>
          <span className="animate-pulse">/</span>
          <span className="text-white font-semibold text-glow-cosmic">{product.name}</span>
        </div>

        {/* Back Button con efectos */}
        <button
          onClick={() => window.history.back()}
          className="flex items-center space-x-2 text-white/70 hover:text-cosmic mb-8 group transition-all duration-300 hover:animate-bounce-gentle"
        >
          <span className="text-lg group-hover:animate-bounce">🔙</span>
          <span className="group-hover:animate-pulse-soft">Volver</span>
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-12 animate-fade-in-up animation-delay-200">
          {/* Product Images Gallery con efectos espectaculares */}
          <div className="relative group">
            {/* Imagen principal con efectos anime */}
            <div className="aspect-w-1 aspect-h-1 mb-4 relative overflow-hidden rounded-2xl shadow-2xl group-hover:shadow-cosmic-strong transition-all duration-700">
              <img
                src={getCurrentImages()[selectedImage] || getCurrentImages()[0]}
                alt={product.name}
                className="w-full h-64 sm:h-80 md:h-96 object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
              />
              
              {/* Efecto sutil de resplandor en hover */}
              <div className="absolute inset-0 bg-gradient-to-t from-cosmic/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
              
              {/* Partículas flotantes en hover */}
              <div className="absolute top-4 right-4 w-3 h-3 bg-cosmic rounded-full opacity-0 group-hover:opacity-100 group-hover:animate-float transition-all duration-500"></div>
              <div className="absolute bottom-4 left-4 w-2 h-2 bg-white rounded-full opacity-0 group-hover:opacity-100 group-hover:animate-float-slow transition-all duration-700"></div>
              <div className="absolute top-1/2 left-4 w-1.5 h-1.5 bg-cosmic-purple rounded-full opacity-0 group-hover:opacity-100 group-hover:animate-bounce transition-all duration-600"></div>
              
              {/* Indicador de imagen actual con efectos */}
              <div className="absolute top-4 right-4 bg-black/70 backdrop-blur-sm text-white px-3 py-2 rounded-lg text-sm font-semibold animate-pulse-soft border border-cosmic/30">
                <span className="text-glow-cosmic">{selectedImage + 1}</span> / <span className="text-cosmic">{getCurrentImages().length}</span>
              </div>
            </div>
            
            {/* Galería de miniaturas mejorada con efectos anime espectaculares */}
            <div className="relative">
              {/* Contenedor principal con scroll suave y padding para el resplandor */}
              <div className="flex space-x-2 sm:space-x-3 md:space-x-4 overflow-x-auto py-4 sm:py-6 px-1 sm:px-2 scrollbar-hide" style={{scrollBehavior: 'smooth'}}>
                {getCurrentImages().map((image, index) => (
                  <div key={index} className="flex-shrink-0 relative group" style={{zIndex: selectedImage === index ? 10 : 1}}>
                    <button
                      onClick={() => setSelectedImage(index)}
                      className={`w-16 h-16 sm:w-20 sm:h-20 md:w-24 md:h-24 rounded-xl sm:rounded-2xl overflow-hidden border-2 sm:border-3 flex-shrink-0 transition-all duration-700 group relative ${
                        selectedImage === index
                          ? 'border-cosmic shadow-cosmic-strong scale-110 sm:scale-115 animate-pulse-soft ring-2 sm:ring-4 ring-cosmic/30'
                          : 'border-white/40 hover:border-cosmic/70 hover:scale-105 sm:hover:scale-110 hover:shadow-cosmic'
                      }`}
                      style={{
                        animationDelay: `${index * 0.1}s`,
                        zIndex: selectedImage === index ? 20 : 2
                      }}
                    >
                      <img
                        src={image}
                        alt={`${product.name} ${index + 1}`}
                        className="w-full h-full object-cover group-hover:scale-115 transition-transform duration-700 ease-out"
                      />
                      
                      {/* Overlay mejorado con gradiente cósmico */}
                      <div className="absolute inset-0 bg-gradient-to-t from-cosmic/20 via-transparent to-cosmic/10 opacity-0 group-hover:opacity-100 transition-all duration-500"></div>
                      
                      {/* Efecto de brillo cósmico en hover */}
                      <div className="absolute inset-0 bg-gradient-to-r from-transparent via-cosmic/30 to-transparent opacity-0 group-hover:opacity-100 group-hover:animate-pulse transition-all duration-300"></div>
                      
                      {/* Partículas flotantes mejoradas */}
                      <div className="absolute top-1 right-1 sm:top-2 sm:right-2 w-1 h-1 sm:w-1.5 sm:h-1.5 bg-cosmic rounded-full opacity-0 group-hover:opacity-100 group-hover:animate-float transition-all duration-600"></div>
                      <div className="absolute bottom-1 left-1 sm:bottom-2 sm:left-2 w-0.5 h-0.5 sm:w-1 sm:h-1 bg-white rounded-full opacity-0 group-hover:opacity-100 group-hover:animate-float-slow transition-all duration-800"></div>
                      <div className="absolute top-1/2 left-1/2 w-0.5 h-0.5 bg-cosmic-purple rounded-full opacity-0 group-hover:opacity-100 group-hover:animate-bounce transition-all duration-700"></div>
                      
                      {/* Indicador de selección */}
                      {selectedImage === index && (
                        <div className="absolute top-0.5 left-0.5 sm:top-1 sm:left-1 w-2 h-2 sm:w-3 sm:h-3 bg-cosmic rounded-full animate-pulse flex items-center justify-center z-30">
                          <span className="text-white text-xs font-bold">✓</span>
                        </div>
                      )}
                      
                      {/* Número de imagen */}
                      <div className="absolute bottom-0.5 right-0.5 sm:bottom-1 sm:right-1 bg-black/70 backdrop-blur-sm text-white text-xs px-1 sm:px-1.5 py-0.5 rounded-full font-semibold z-30">
                        {index + 1}
                      </div>
                    </button>
                    
                    {/* Efecto de resplandor exterior mejorado para la imagen seleccionada */}
                    {selectedImage === index && (
                      <div 
                        className="absolute bg-gradient-to-r from-cosmic/60 via-cosmic-purple/40 to-cosmic/60 rounded-2xl blur-md animate-pulse-soft"
                        style={{
                          top: '-8px',
                          left: '-8px',
                          right: '-8px',
                          bottom: '-8px',
                          zIndex: 1
                        }}
                      ></div>
                    )}
                  </div>
                ))}
              </div>
              
              {/* Controles de navegación si hay muchas imágenes */}
              {getCurrentImages().length > 4 && (
                <div className="flex justify-center mt-3 sm:mt-4 space-x-2">
                  <button
                    onClick={() => {
                      const container = document.querySelector('.scrollbar-hide');
                      if (container) {
                        container.scrollBy({ left: -100, behavior: 'smooth' });
                      }
                    }}
                    className="w-6 h-6 sm:w-8 sm:h-8 bg-cosmic/20 hover:bg-cosmic/40 border border-cosmic/30 rounded-full flex items-center justify-center text-white hover:text-cosmic transition-all duration-300 hover:scale-110 text-sm sm:text-base"
                  >
                    ←
                  </button>
                  <button
                    onClick={() => {
                      const container = document.querySelector('.scrollbar-hide');
                      if (container) {
                        container.scrollBy({ left: 100, behavior: 'smooth' });
                      }
                    }}
                    className="w-6 h-6 sm:w-8 sm:h-8 bg-cosmic/20 hover:bg-cosmic/40 border border-cosmic/30 rounded-full flex items-center justify-center text-white hover:text-cosmic transition-all duration-300 hover:scale-110 text-sm sm:text-base"
                  >
                    →
                  </button>
                </div>
              )}
            </div>
            
            {/* Información de la imagen actual mejorada */}
            {getCurrentImages().length > 1 && (
              <div className="mt-3 sm:mt-4 text-center">
                <div className="inline-flex items-center space-x-1 sm:space-x-2 bg-cosmic/10 backdrop-blur-sm border border-cosmic/30 rounded-full px-3 sm:px-4 py-1.5 sm:py-2">
                  <span className="text-cosmic font-bold text-xs sm:text-sm">📸</span>
                  <span className="text-white font-semibold text-xs sm:text-sm">
                    Imagen {selectedImage + 1} de {getCurrentImages().length}
                  </span>
                  <div className="flex space-x-0.5 sm:space-x-1">
                    {getCurrentImages().map((_, index) => (
                      <div
                        key={index}
                        className={`w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full transition-all duration-300 ${
                          index === selectedImage
                            ? 'bg-cosmic scale-125'
                            : 'bg-white/30 hover:bg-white/50'
                        }`}
                      />
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Product Info con efectos espectaculares */}
          <div className="animate-fade-in-up animation-delay-400">
            <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between mb-4 space-y-3 sm:space-y-0">
              <div className="group">
                <h1 className="text-2xl sm:text-3xl font-bold text-white mb-2 group-hover:text-glow-cosmic-strong transition-all duration-300">
                  {product.name}
                </h1>
                <p className="text-white/70 group-hover:text-cosmic transition-colors duration-300 text-sm sm:text-base">
                  🏷️ {product.category}
                </p>
              </div>
              <div className="flex space-x-2 self-start sm:self-auto">
                <button
                  onClick={() => setIsFavorite(!isFavorite)}
                  className="p-2 text-white/70 hover:text-red-500 transition-all duration-300 group hover:animate-bounce-gentle"
                >
                  {isFavorite ? (
                    <span className="text-xl sm:text-2xl group-hover:animate-bounce">❤️</span>
                  ) : (
                    <span className="text-xl sm:text-2xl group-hover:animate-pulse-soft">🤍</span>
                  )}
                </button>
                <button
                  onClick={handleShare}
                  className="p-2 text-white/70 hover:text-cosmic transition-all duration-300 group hover:animate-bounce-gentle"
                >
                  <span className="text-xl sm:text-2xl group-hover:animate-bounce">📤</span>
                </button>
              </div>
            </div>

            {/* Rating con efectos anime */}
            <div className="flex flex-col sm:flex-row sm:items-center mb-4 group space-y-2 sm:space-y-0">
              <div className="flex items-center">
                {[...Array(5)].map((_, i) => (
                  <span 
                    key={i}
                    className={`text-base sm:text-lg transition-all duration-300 ${
                      i < Math.floor(product.rating)
                        ? 'text-yellow-400 group-hover:animate-bounce'
                        : 'text-gray-300'
                    }`}
                    style={{ animationDelay: `${i * 0.1}s` }}
                  >
                    ⭐
                  </span>
                ))}
              </div>
              <span className="text-xs sm:text-sm text-gray-600 sm:ml-2 group-hover:text-white transition-colors duration-300">
                {product.rating} ({product.reviews} reseñas)
              </span>
            </div>

            {/* Price con efectos espectaculares */}
            <div className="mb-6 group">
              <p className="text-3xl sm:text-4xl font-bold text-cosmic group-hover:text-glow-cosmic-intense transition-all duration-300">
                {formatCurrency(getCurrentPrice())}
              </p>
              {selectedSize && selectedColor && product.variants && product.variants[selectedSize] && product.variants[selectedSize][selectedColor] && (
                <p className="text-xs sm:text-sm text-cosmic/80 mt-1 animate-fade-in-up">
                  💰 Precio para talla {selectedSize}, color {selectedColor}
                </p>
              )}
              {product.stock < 5 && product.stock > 0 && (
                <p className="text-xs sm:text-sm text-orange-600 mt-1 animate-pulse-soft">
                  ⚠️ ¡Solo quedan {product.stock} disponibles!
                </p>
              )}
            </div>

            {/* Description con efectos anime */}
            <div className="mb-6 animate-fade-in-up animation-delay-600">
              <h3 className="text-base sm:text-lg font-semibold text-white mb-2 group-hover:text-glow-cosmic transition-all duration-300">
                📝 Descripción
              </h3>
              <p className="text-sm sm:text-base text-white/80 group-hover:text-white transition-colors duration-300">
                {product.description}
              </p>
            </div>

            {/* Features con efectos espectaculares */}
            <div className="mb-6 animate-fade-in-up animation-delay-800">
              <h3 className="text-base sm:text-lg font-semibold text-white mb-2 group-hover:text-glow-cosmic transition-all duration-300">
                ✨ Características
              </h3>
              <ul className="space-y-2">
                {product.features.map((feature, index) => (
                  <li key={index} className="flex items-center text-sm sm:text-base text-white/80 group hover:text-white transition-colors duration-300 animate-fade-in-up" style={{ animationDelay: `${index * 0.1}s` }}>
                    <span className="w-1.5 h-1.5 sm:w-2 sm:h-2 bg-cosmic rounded-full mr-2 sm:mr-3 group-hover:animate-pulse transition-all duration-300"></span>
                    <span className="group-hover:animate-pulse-soft transition-all duration-300">{feature}</span>
                  </li>
                ))}
              </ul>
            </div>


            {/* Quantity and Add to Cart */}
            {/* Guía de Tallas */}
            {product.hasSizes && product.sizes && product.sizes.length > 0 && (
              <div className="mb-4">
                <div className="flex items-center space-x-2 text-sm text-white/70">
                  <span>📏</span>
                  <span>Guía de tallas</span>
                </div>
              </div>
            )}

            {/* Selección de Tallas con Inventario y efectos anime */}
            {product.hasSizes && product.sizes && product.sizes.length > 0 && (
              <div className="mb-6 animate-fade-in-up animation-delay-1000">
                <label className="block text-sm font-medium text-white mb-3 group-hover:text-glow-cosmic transition-all duration-300">
                  📏 Talla
                </label>
                <div className="flex flex-wrap gap-4">
                  {product.sizes.map((size) => {
                    // Calcular stock total para esta talla
                    let totalStock = 0;
                    let isOutOfStock = true;
                    
                    if (product.variants && product.variants[size]) {
                      const colors = Object.keys(product.variants[size]);
                      if (colors.length > 0) {
                        // Calcular stock total sumando todos los colores
                        totalStock = colors.reduce((total, color) => {
                          return total + (product.variants![size][color].stock || 0);
                        }, 0);
                        isOutOfStock = totalStock === 0;
                      }
                    }
                    
                    return (
                      <div key={size} className="flex flex-col items-center group animate-fade-in-scale" style={{ animationDelay: `${product.sizes?.indexOf(size) || 0 * 0.1}s` }}>
                        <button
                          onClick={() => {
                            if (!isOutOfStock) {
                              setSelectedSize(size);
                              setSelectedColor(''); // Reset color when size changes
                            }
                          }}
                          disabled={isOutOfStock}
                          className={`w-14 h-14 rounded-full border-2 flex items-center justify-center font-bold transition-all duration-300 ${
                            isOutOfStock
                              ? 'border-gray-500 bg-gray-800 text-gray-500 cursor-not-allowed opacity-50'
                              : selectedSize === size
                              ? 'border-white bg-white text-black shadow-cosmic'
                              : 'border-white text-white hover:border-cosmic hover:text-cosmic hover:scale-105'
                          }`}
                        >
                          {size}
                        </button>
                        {/* Stock disponible por talla con efectos */}
                        <div className="mt-2 text-xs text-center">
                          <div className={`font-semibold transition-all duration-300 ${
                            isOutOfStock 
                              ? 'text-red-400 animate-pulse' 
                              : totalStock <= 5 
                                ? 'text-yellow-400 animate-pulse-soft' 
                                : 'text-green-400 group-hover:text-glow-cosmic'
                          }`}>
                            {isOutOfStock ? '❌ Sin stock' : `✅ ${totalStock} disp.`}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
                {selectedSize && (
                  <p className="text-sm text-cosmic mt-2">
                    ✅ Talla seleccionada: {selectedSize}
                  </p>
                )}
              </div>
            )}

            {/* Selección de Colores con efectos anime - Solo mostrar si hay talla seleccionada */}
            {product.hasColors && selectedSize && product.variants && product.variants[selectedSize] && (
              <div className="mb-6 animate-fade-in-up animation-delay-1200">
                <label className="block text-sm font-medium text-white mb-3 group-hover:text-glow-cosmic transition-all duration-300">
                  🎨 Color
                </label>
                <div className="flex flex-wrap gap-4">
                  {Object.keys(product.variants[selectedSize]).map((color) => {
                    const variant = product.variants![selectedSize][color];
                    const isOutOfStock = variant.stock === 0;
                    
                    return (
                      <div key={color} className="flex flex-col items-center group animate-fade-in-scale" style={{ animationDelay: `${Object.keys(product.variants?.[selectedSize] || {}).indexOf(color) * 0.1}s` }}>
                        <button
                          onClick={() => {
                            if (!isOutOfStock) {
                              setSelectedColor(color);
                            }
                          }}
                          disabled={isOutOfStock}
                          className={`w-14 h-14 rounded-full border-2 flex items-center justify-center font-bold transition-all duration-300 ${
                            isOutOfStock
                              ? 'border-gray-500 bg-gray-800 text-gray-500 cursor-not-allowed opacity-50'
                              : selectedColor === color
                              ? 'border-white bg-white text-black shadow-cosmic'
                              : 'border-white text-white hover:border-cosmic hover:text-cosmic hover:scale-105'
                          }`}
                        >
                          {color === 'Negro' ? 'N' : color === 'Blanco' ? 'B' : color.charAt(0).toUpperCase()}
                        </button>
                        {/* Stock del color */}
                        <div className="mt-1 text-xs text-center">
                          <div className={`font-semibold transition-all duration-300 ${
                            isOutOfStock 
                              ? 'text-red-400 animate-pulse' 
                              : variant.stock <= 5 
                                ? 'text-yellow-400 animate-pulse-soft' 
                                : 'text-green-400 group-hover:text-glow-cosmic'
                          }`}>
                            {isOutOfStock ? '0' : variant.stock}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
                {selectedColor && (
                  <p className="text-sm text-cosmic mt-2">
                    Color seleccionado: {selectedColor}
                  </p>
                )}
              </div>
            )}

            <div className="mb-6 animate-fade-in-up animation-delay-1400">
              <div className="flex items-center space-x-4 mb-6">
                <label className="text-sm font-medium text-white group-hover:text-glow-cosmic transition-all duration-300">
                  🔢 Cantidad
                </label>
                <div className="flex items-center border border-white/30 rounded-lg group hover:border-cosmic transition-all duration-300">
                  <button
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    className="px-4 py-2 text-white hover:text-cosmic transition-all duration-300 hover:animate-bounce-gentle"
                    disabled={quantity <= 1}
                  >
                    ➖
                  </button>
                  <span className="px-6 py-2 border-x border-white/30 text-white font-bold group-hover:animate-pulse-soft transition-all duration-300">{quantity}</span>
                  <button
                    onClick={() => setQuantity(Math.min(product.stock, quantity + 1))}
                    className="px-4 py-2 text-white hover:text-cosmic transition-all duration-300 hover:animate-bounce-gentle"
                    disabled={quantity >= product.stock}
                  >
                    ➕
                  </button>
                </div>
              </div>

              <div className="flex space-x-4">
                <button
                  onClick={handleAddToCart}
                  disabled={(() => {
                    // Verificar si se requiere talla y no está seleccionada
                    if (requiresSizeSelection() && !selectedSize) {
                      return true;
                    }
                    
                    // Verificar si se requiere color y no está seleccionado
                    if (requiresColorSelection() && !selectedColor) {
                      return true;
                    }
                    
                    // Verificar stock disponible
                    if (selectedSize && selectedColor && product.variants && product.variants[selectedSize] && product.variants[selectedSize][selectedColor]) {
                      return product.variants[selectedSize][selectedColor].stock < quantity;
                    }
                    return product.stock < quantity;
                  })()}
                  className="flex-1 bg-yellow-400 hover:bg-yellow-500 text-black font-bold py-4 px-6 rounded-lg transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed disabled:bg-gray-400 relative overflow-hidden group hover:animate-bounce-gentle hover:shadow-cosmic-strong"
                >
                  <span className="relative z-10 flex items-center justify-center space-x-2">
                    <span className="group-hover:animate-bounce">🛒</span>
                    <span>
                      {(() => {
                        // Verificar si se requiere talla y no está seleccionada
                        if (requiresSizeSelection() && !selectedSize) {
                          return '⚠️ Selecciona una talla';
                        }
                        
                        // Verificar si se requiere color y no está seleccionado
                        if (requiresColorSelection() && !selectedColor) {
                          return '⚠️ Selecciona un color';
                        }
                        
                        // Verificar stock
                        if (selectedSize && selectedColor && product.variants && product.variants[selectedSize] && product.variants[selectedSize][selectedColor]) {
                          const variant = product.variants[selectedSize][selectedColor];
                          if (variant.stock < quantity) {
                            return `❌ Solo ${variant.stock} disponibles`;
                          }
                        }
                        if (product.stock < quantity) {
                          return `❌ Solo ${product.stock} disponibles`;
                        }
                        return '✨ Agregar al carrito';
                      })()}
                    </span>
                  </span>
                  {/* Efecto sutil en hover */}
                  <div className="absolute inset-0 bg-gradient-to-r from-yellow-300/10 to-yellow-400/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                </button>
              </div>
            </div>

            {/* Shipping Info con efectos anime */}
            <div className="border-t border-cosmic pt-6 animate-fade-in-up animation-delay-1600">
              <div className="space-y-4">
                <div className="flex items-center space-x-3 group hover:animate-bounce-gentle transition-all duration-300">
                  <span className="text-2xl group-hover:animate-bounce">🚚</span>
                  <span className="text-sm text-white/70 group-hover:text-white transition-colors duration-300">Envío gratis en compras superiores a $50</span>
                </div>
                <div className="flex items-center space-x-3 group hover:animate-bounce-gentle transition-all duration-300">
                  <span className="text-2xl group-hover:animate-bounce">🛡️</span>
                  <span className="text-sm text-white/70 group-hover:text-white transition-colors duration-300">Garantía de 30 días</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductDetail;
