import React from 'react';
import { Link } from 'react-router-dom';
import { 
  FaShoppingBag, 
  FaTruck, 
  FaShieldAlt, 
  FaStar,
  FaArrowRight
} from 'react-icons/fa';
import { formatCurrency } from '../utils/currency';
import { useProducts } from '../context/ProductsContextSimple';
import { useContent } from '../context/ContentContext';

const Home: React.FC = () => {
  const { products: contextProducts } = useProducts();
  const { heroContent, categories: contentCategories, collections } = useContent();
  
  // Productos destacados (solo productos activos de la base de datos)
  const getFeaturedProducts = () => {
    if (contextProducts && contextProducts.length > 0) {
      // Filtrar solo productos activos (no deshabilitados)
      const activeProducts = contextProducts.filter(product => product.isActive !== false);
      
      return activeProducts.slice(0, 4).map(product => ({
        id: product.id,
        name: product.name,
        price: product.price,
        image: product.images[0] || 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAwIiBoZWlnaHQ9IjQwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZGVmcz48bGluZWFyR3JhZGllbnQgaWQ9ImciIHgxPSIwJSIgeTE9IjAlIiB4Mj0iMTAwJSIgeTI9IjEwMCUiPjxzdG9wIG9mZnNldD0iMCUiIHN0b3AtY29sb3I9IiM2MzY2ZjEiLz48c3RvcCBvZmZzZXQ9IjEwMCUiIHN0b3AtY29sb3I9IiM4YjVjZjYiLz48L2xpbmVhckdyYWRpZW50PjwvZGVmcz48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSJ1cmwoI2cpIi8+PHRleHQgeD0iNTAlIiB5PSI1MCUiIGZvbnQtZmFtaWx5PSJBcmlhbCIgZm9udC1zaXplPSIxOCIgZmlsbD0iI2ZmZiIgdGV4dC1hbmNob3I9Im1pZGRsZSIgZHk9Ii4zZW0iPkFuaW1lPC90ZXh0Pjwvc3ZnPg==',
        category: product.category,
        rating: product.rating || 4.5,
        originalPrice: product.price * 1.3, // Precio original simulado
        anime: product.category
      }));
    }
    
    return [];
  };

  const featuredProducts = getFeaturedProducts();

  // Categorías dinámicas desde el ContentContext
  const categories = contentCategories.map(cat => ({
    name: cat.name,
    image: cat.image,
    count: cat.count,
    link: cat.link
  }));

  return (
    <div className="min-h-screen">
      {/* Shipping Banner */}
      <div className="bg-yellow-400 text-black py-2 text-center">
        <p className="font-semibold">📦 ¡Aviso Importante! Debido al alto flujo de pedidos, los tiempos de entrega se han extendido a 8 días hábiles. Envío gratis en compras superiores a $120.000</p>
      </div>
      {/* Hero Section - Anime Experience */}
      <section className="bg-gradient-to-br from-cosmic-dark via-cosmic-deep to-cosmic-indigo text-white relative overflow-hidden cosmic-background">
        {/* Partículas cósmicas masivas */}
        <div className="absolute inset-0 overflow-hidden">
          {/* Partículas grandes */}
          <div className="absolute top-16 left-1/6 w-4 h-4 bg-cosmic rounded-full animate-float opacity-70"></div>
          <div className="absolute top-32 right-1/5 w-3 h-3 bg-cosmic-purple rounded-full animate-float-slow opacity-60"></div>
          <div className="absolute top-48 left-1/3 w-2.5 h-2.5 bg-white rounded-full animate-pulse opacity-50"></div>
          <div className="absolute top-64 right-1/3 w-3.5 h-3.5 bg-cosmic rounded-full animate-ping opacity-80"></div>
          <div className="absolute top-80 left-1/2 w-2 h-2 bg-cosmic-purple rounded-full animate-bounce opacity-60"></div>
          
          {/* Partículas medianas */}
          <div className="absolute top-20 left-1/4 w-1.5 h-1.5 bg-cosmic rounded-full animate-float opacity-40"></div>
          <div className="absolute top-36 right-1/4 w-2 h-2 bg-white rounded-full animate-float-slow opacity-50"></div>
          <div className="absolute top-52 left-2/3 w-1 h-1 bg-cosmic-purple rounded-full animate-bounce opacity-30"></div>
          <div className="absolute top-68 right-1/6 w-1.5 h-1.5 bg-cosmic rounded-full animate-pulse opacity-45"></div>
          <div className="absolute top-84 left-1/8 w-2 h-2 bg-white rounded-full animate-float opacity-35"></div>
          
          {/* Partículas pequeñas */}
          <div className="absolute top-12 left-1/5 w-1 h-1 bg-cosmic rounded-full animate-float opacity-30"></div>
          <div className="absolute top-28 right-1/7 w-0.5 h-0.5 bg-white rounded-full animate-float-slow opacity-40"></div>
          <div className="absolute top-44 left-3/4 w-1 h-1 bg-cosmic-purple rounded-full animate-bounce opacity-35"></div>
          <div className="absolute top-60 right-1/8 w-0.5 h-0.5 bg-cosmic rounded-full animate-pulse opacity-25"></div>
          <div className="absolute top-76 left-1/8 w-1 h-1 bg-white rounded-full animate-float opacity-30"></div>
          
          {/* Partículas adicionales para más intensidad */}
          <div className="absolute top-24 right-1/2 w-2 h-2 bg-cosmic rounded-full animate-ping opacity-50"></div>
          <div className="absolute top-40 left-1/7 w-1.5 h-1.5 bg-cosmic-purple rounded-full animate-float opacity-40"></div>
          <div className="absolute top-56 right-2/3 w-1 h-1 bg-white rounded-full animate-bounce opacity-35"></div>
          <div className="absolute top-72 left-1/9 w-2.5 h-2.5 bg-cosmic rounded-full animate-pulse opacity-60"></div>
          <div className="absolute top-88 right-1/9 w-1 h-1 bg-cosmic-purple rounded-full animate-float-slow opacity-30"></div>
        </div>
        
        {/* Efectos de resplandor cósmico */}
        <div className="absolute inset-0 bg-gradient-to-r from-cosmic/10 via-cosmic-purple/5 to-cosmic/10 animate-pulse-soft"></div>
        
        <div className="container-custom py-24 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 items-center">
            {/* Contenido principal con efectos anime */}
            <div className="animate-fade-in-up">
              <div className="mb-8">
                <h1 className="text-5xl lg:text-7xl font-black mb-6 animate-slide-in-left relative">
                  <span className="hero-title">{heroContent?.title || 'Ropa de Anime'}</span>
                  <br />
                  <span className="hero-subtitle relative inline-block">
                    {heroContent?.subtitle || 'Estampada'}
                    {/* Efecto de resplandor detrás del texto */}
                    <div className="absolute inset-0 bg-gradient-to-r from-cosmic/30 via-cosmic-purple/30 to-cosmic/30 blur-xl animate-pulse-soft -z-10"></div>
                  </span>
                </h1>
                
                {/* Línea decorativa anime */}
                <div className="w-32 h-1 bg-gradient-to-r from-cosmic to-cosmic-purple rounded-full animate-pulse-soft mb-6"></div>
              </div>
              
              <p className="text-2xl text-white/90 mb-8 animate-fade-in-up animation-delay-200 leading-relaxed">
                {heroContent?.description || 'Descubre nuestra colección exclusiva de ropa con diseños de tus animes favoritos. Calidad premium y envío gratis en compras superiores a $120.000.'}
              </p>
              
              <div className="flex flex-col sm:flex-row gap-6 animate-fade-in-up animation-delay-400">
                <Link 
                  to={heroContent?.buttonLink || "/products"} 
                  className="hero-button-primary text-center px-8 py-4 text-lg font-bold hover:animate-bounce-gentle transition-all duration-300 relative overflow-hidden rounded-2xl"
                >
                  <span className="relative z-10">🎌 {heroContent?.buttonText || 'Ver Productos'}</span>
                  <div className="absolute inset-0 bg-gradient-to-r from-cosmic/20 via-cosmic-purple/20 to-cosmic/20 animate-pulse-soft"></div>
                </Link>
                <Link 
                  to="/custom-design"
                  className="hero-button-outline text-center px-8 py-4 text-lg font-bold hover:animate-pulse transition-all duration-300 fire-hover-particles relative rounded-2xl"
                >
                  <span className="relative z-10">🎨 Diseño Personalizado</span>
                </Link>
              </div>
              
              {/* Estadísticas con efectos anime */}
              <div className="mt-12 grid grid-cols-3 gap-8 animate-fade-in-up animation-delay-600">
                <div className="text-center group">
                  <div className="stat-number text-3xl font-bold text-cosmic group-hover:text-glow-cosmic-strong transition-all duration-300">
                    {heroContent?.stats?.products || '500+'}
                  </div>
                  <div className="text-sm text-white/70 group-hover:text-white transition-colors duration-300">Productos</div>
                </div>
                <div className="text-center group">
                  <div className="stat-number text-3xl font-bold text-cosmic group-hover:text-glow-cosmic-strong transition-all duration-300">
                    {heroContent?.stats?.rating || '4.9★'}
                  </div>
                  <div className="text-sm text-white/70 group-hover:text-white transition-colors duration-300">Rating</div>
                </div>
                <div className="text-center group">
                  <div className="stat-number text-3xl font-bold text-cosmic group-hover:text-glow-cosmic-strong transition-all duration-300">
                    {heroContent?.stats?.customers || '2.5K+'}
                  </div>
                  <div className="text-sm text-white/70 group-hover:text-white transition-colors duration-300">Clientes</div>
                </div>
              </div>
            </div>
            
            {/* Imagen con efectos anime espectaculares */}
            <div className="relative animate-fade-in-up animation-delay-600 p-8">
              <div className="relative group">
                {/* Imagen principal */}
                <img
                  src={heroContent?.mainImage || "data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAwIiBoZWlnaHQ9IjYwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZGVmcz48bGluZWFyR3JhZGllbnQgaWQ9ImciIHgxPSIwJSIgeTE9IjAlIiB4Mj0iMTAwJSIgeTI9IjEwMCUiPjxzdG9wIG9mZnNldD0iMCUiIHN0b3AtY29sb3I9IiM2MzY2ZjEiLz48c3RvcCBvZmZzZXQ9IjEwMCUiIHN0b3AtY29sb3I9IiM4YjVjZjYiLz48L2xpbmVhckdyYWRpZW50PjwvZGVmcz48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSJ1cmwoI2cpIi8+PHRleHQgeD0iNTAlIiB5PSI1MCUiIGZvbnQtZmFtaWx5PSJBcmlhbCIgZm9udC1zaXplPSIyNCIgZmlsbD0iI2ZmZiIgdGV4dC1hbmNob3I9Im1pZGRsZSIgZHk9Ii4zZW0iPkFuaW1lIFN0b3JlPC90ZXh0Pjwvc3ZnPg=="}
                  alt={heroContent?.title || "Ropa de Anime"}
                  className="w-full h-auto rounded-2xl shadow-2xl group-hover:scale-105 transition-transform duration-700 ease-out relative z-10"
                />
                
                {/* Múltiples efectos de resplandor anime */}
                <div className="absolute inset-0 rounded-2xl bg-gradient-to-r from-cosmic/30 via-cosmic-purple/20 to-cosmic/30 opacity-0 group-hover:opacity-100 transition-opacity duration-700"></div>
                <div className="absolute inset-0 rounded-2xl bg-gradient-to-t from-cosmic/20 via-transparent to-cosmic/20 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                
                {/* Partículas flotantes en hover */}
                <div className="absolute top-4 right-4 w-3 h-3 bg-cosmic rounded-full opacity-0 group-hover:opacity-100 group-hover:animate-float transition-all duration-500"></div>
                <div className="absolute bottom-4 left-4 w-2 h-2 bg-white rounded-full opacity-0 group-hover:opacity-100 group-hover:animate-float-slow transition-all duration-700"></div>
                <div className="absolute top-1/2 left-4 w-1.5 h-1.5 bg-cosmic-purple rounded-full opacity-0 group-hover:opacity-100 group-hover:animate-bounce transition-all duration-600"></div>
                <div className="absolute top-1/3 right-4 w-2 h-2 bg-cosmic rounded-full opacity-0 group-hover:opacity-100 group-hover:animate-pulse transition-all duration-800"></div>
              </div>
              
              {/* Tarjeta de calificación flotante */}
              <div className="absolute bottom-2 left-2 floating-card text-white p-3 rounded-lg shadow-cosmic animate-float z-20">
                <div className="flex items-center space-x-2">
                  <div className="flex space-x-1">
                    {[...Array(5)].map((_, i) => (
                      <FaStar 
                        key={i} 
                        className="h-3 w-3 text-yellow-400 animate-spin-slow" 
                        style={{ animationDelay: `${i * 0.2}s` }}
                      />
                    ))}
                  </div>
                  <div>
                    <div className="font-bold text-xs">4.9/5</div>
                    <div className="text-xs text-white/70">(2.5K)</div>
                  </div>
                </div>
              </div>
              
              {/* Tarjeta de envío flotante */}
              <div className="absolute top-2 right-2 floating-card text-white p-2 rounded-lg shadow-cosmic animate-float-slow z-20">
                <div className="flex items-center space-x-1">
                  <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                  <span className="text-xs font-semibold">Envío Gratis</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-16 backdrop-blur-cosmic">
        <div className="container-custom">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="text-center group hover:animate-bounce-gentle transition-all duration-300 animate-fade-in-up animation-delay-200">
              <div className="w-16 h-16 bg-cosmic rounded-full flex items-center justify-center mx-auto mb-4 glow-cosmic group-hover:animate-pulse transition-all duration-300">
                <FaTruck className="h-8 w-8 text-white group-hover:animate-bounce" />
              </div>
              <h3 className="text-xl font-semibold mb-2 text-white group-hover:text-cosmic transition-colors duration-300">Envío Gratis</h3>
              <p className="text-white/70">Envío gratuito en compras superiores a $120.000</p>
            </div>
            <div className="text-center group hover:animate-bounce-gentle transition-all duration-300 animate-fade-in-up animation-delay-400">
              <div className="w-16 h-16 bg-cosmic rounded-full flex items-center justify-center mx-auto mb-4 glow-cosmic group-hover:animate-pulse transition-all duration-300">
                <FaShieldAlt className="h-8 w-8 text-white group-hover:animate-spin-slow" />
              </div>
              <h3 className="text-xl font-semibold mb-2 text-white group-hover:text-cosmic transition-colors duration-300">Diseños Exclusivos</h3>
              <p className="text-white/70">Diseños únicos de tus animes favoritos</p>
            </div>
            <div className="text-center group hover:animate-bounce-gentle transition-all duration-300 animate-fade-in-up animation-delay-600">
              <div className="w-16 h-16 bg-cosmic rounded-full flex items-center justify-center mx-auto mb-4 glow-cosmic group-hover:animate-pulse transition-all duration-300">
                <FaShoppingBag className="h-8 w-8 text-white group-hover:animate-bounce" />
              </div>
              <h3 className="text-xl font-semibold mb-2 text-white group-hover:text-cosmic transition-colors duration-300">Calidad Premium</h3>
              <p className="text-white/70">Materiales de alta calidad y estampados duraderos</p>
            </div>
          </div>
        </div>
      </section>

      {/* Categories Section */}
      <section className="py-20 backdrop-blur-cosmic cosmic-background relative overflow-hidden">
        {/* Partículas de fondo flotantes */}
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute top-1/4 left-1/6 w-2 h-2 bg-cosmic rounded-full animate-float opacity-30"></div>
          <div className="absolute top-3/4 right-1/6 w-1.5 h-1.5 bg-white rounded-full animate-float-slow opacity-40"></div>
          <div className="absolute top-1/2 left-1/3 w-1 h-1 bg-cosmic-purple rounded-full animate-pulse opacity-50"></div>
          <div className="absolute top-1/3 right-1/3 w-2.5 h-2.5 bg-cosmic rounded-full animate-float opacity-20"></div>
        </div>

        <div className="container-custom relative z-10">
          <div className="text-center mb-16 animate-fade-in-up">
            <h2 className="text-4xl lg:text-5xl font-bold text-white mb-6 animate-slide-in-top text-anime-glow">
              Explora por Categorías
            </h2>
            <p className="text-xl text-white/80 animate-fade-in-up animation-delay-200 max-w-2xl mx-auto">
              Descubre ropa de anime para cada ocasión. Cada categoría tiene su propia magia.
            </p>
            {/* Línea decorativa anime */}
            <div className="mt-8 flex justify-center">
              <div className="w-24 h-1 bg-gradient-to-r from-transparent via-cosmic to-transparent rounded-full animate-pulse-soft"></div>
            </div>
          </div>
          
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {categories.slice(0, 4).map((category: any, index: number) => (
              <Link
                key={index}
                to={`/products?category=${category.name.toLowerCase()}`}
                className={`group relative overflow-hidden rounded-2xl shadow-cosmic hover:shadow-cosmic-strong transition-all duration-500 border border-cosmic anime-hover-lift animate-fade-in-scale animation-delay-${(index + 1) * 200} cosmic-glow`}
              >
                {/* Imagen con efectos anime */}
                <div className="relative overflow-hidden">
                  <img
                    src={category.image}
                    alt={category.name}
                    className="w-full h-56 object-cover group-hover:scale-110 transition-transform duration-700 ease-out"
                  />
                  
                  {/* Overlay con gradiente anime */}
                  <div className="absolute inset-0 bg-gradient-to-t from-cosmic-dark via-transparent to-transparent opacity-60 group-hover:opacity-40 transition-opacity duration-500"></div>
                  
                  {/* Efecto sutil en hover */}
                  <div className="absolute inset-0 bg-gradient-to-t from-cosmic/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                  
                  {/* Partículas flotantes en hover */}
                  <div className="absolute top-4 right-4 w-2 h-2 bg-white rounded-full opacity-0 group-hover:opacity-100 group-hover:animate-float transition-all duration-500"></div>
                  <div className="absolute bottom-4 left-4 w-1.5 h-1.5 bg-cosmic rounded-full opacity-0 group-hover:opacity-100 group-hover:animate-float-slow transition-all duration-700"></div>
                </div>

                {/* Contenido con efectos anime */}
                <div className="absolute inset-0 flex flex-col justify-end p-6">
                  <div className="transform translate-y-2 group-hover:translate-y-0 transition-transform duration-500">
                    <h3 className="text-xl font-bold text-white group-hover:text-cosmic transition-colors duration-500 mb-2 category-title">
                      {category.name}
                    </h3>
                    <p className="text-sm text-white/90 mb-3 group-hover:text-white transition-colors duration-500">
                      {category.count} productos únicos
                    </p>
                    
                    {/* Barra de progreso anime mejorada */}
                    <div className="w-full h-2 progress-bar">
                      <div className="h-full bg-gradient-to-r from-cosmic to-cosmic-purple rounded-full transform -translate-x-full group-hover:translate-x-0 transition-transform duration-1000 ease-out"></div>
                    </div>
                  </div>
                </div>

                {/* Efecto de borde resplandor */}
                <div className="absolute inset-0 rounded-2xl border-2 border-transparent group-hover:border-cosmic/50 transition-all duration-500"></div>
              </Link>
            ))}
          </div>

          {/* Botón de acción con efectos anime */}
          <div className="text-center mt-12 animate-fade-in-up animation-delay-1000">
            <Link 
              to="/products" 
              className="inline-flex items-center space-x-3 btn-primary px-8 py-4 text-lg hover:animate-bounce-gentle transition-all duration-300 cosmic-glow-enhanced anime-button"
            >
              <span>Explorar Todas las Categorías</span>
              <FaArrowRight className="h-5 w-5 animate-pulse-soft" />
            </Link>
          </div>
        </div>
      </section>

      {/* Drop Section - Kimetsu no Yaiba */}
      <section className="py-24 bg-gradient-to-b from-black via-red-900/20 to-black text-white relative overflow-hidden">
        {/* Fondo con gradiente de fuego */}
        <div className="absolute inset-0 bg-gradient-to-b from-red-900/10 via-transparent to-orange-900/10"></div>
        
        {/* Partículas de fuego intensas */}
        <div className="absolute inset-0 overflow-hidden">
          {/* Partículas grandes de fuego */}
          <div className="absolute top-8 left-1/6 w-4 h-4 bg-red-500 rounded-full animate-ping opacity-70"></div>
          <div className="absolute top-16 right-1/5 w-3 h-3 bg-orange-400 rounded-full animate-pulse opacity-60"></div>
          <div className="absolute top-24 left-1/3 w-2.5 h-2.5 bg-yellow-400 rounded-full animate-bounce opacity-50"></div>
          <div className="absolute top-32 right-1/3 w-3.5 h-3.5 bg-red-400 rounded-full animate-ping opacity-80"></div>
          <div className="absolute top-40 left-1/2 w-2 h-2 bg-orange-500 rounded-full animate-pulse opacity-60"></div>
          
          {/* Partículas medianas */}
          <div className="absolute top-12 left-1/4 w-1.5 h-1.5 bg-red-300 rounded-full animate-float opacity-40"></div>
          <div className="absolute top-20 right-1/4 w-2 h-2 bg-orange-300 rounded-full animate-float-slow opacity-50"></div>
          <div className="absolute top-28 left-2/3 w-1 h-1 bg-yellow-300 rounded-full animate-bounce opacity-30"></div>
          <div className="absolute top-36 right-1/6 w-1.5 h-1.5 bg-red-300 rounded-full animate-pulse opacity-45"></div>
          
          {/* Partículas pequeñas */}
          <div className="absolute top-6 left-1/5 w-1 h-1 bg-red-200 rounded-full animate-float opacity-30"></div>
          <div className="absolute top-14 right-1/7 w-0.5 h-0.5 bg-orange-200 rounded-full animate-float-slow opacity-40"></div>
          <div className="absolute top-22 left-3/4 w-1 h-1 bg-yellow-200 rounded-full animate-bounce opacity-35"></div>
          <div className="absolute top-30 right-1/8 w-0.5 h-0.5 bg-red-200 rounded-full animate-pulse opacity-25"></div>
          <div className="absolute top-38 left-1/8 w-1 h-1 bg-orange-200 rounded-full animate-float opacity-30"></div>
          
          {/* Partículas adicionales para más intensidad */}
          <div className="absolute top-10 right-1/2 w-2 h-2 bg-red-400 rounded-full animate-ping opacity-50"></div>
          <div className="absolute top-18 left-1/7 w-1.5 h-1.5 bg-orange-400 rounded-full animate-float opacity-40"></div>
          <div className="absolute top-26 right-2/3 w-1 h-1 bg-yellow-400 rounded-full animate-bounce opacity-35"></div>
          <div className="absolute top-34 left-1/9 w-2.5 h-2.5 bg-red-500 rounded-full animate-pulse opacity-60"></div>
          <div className="absolute top-42 right-1/9 w-1 h-1 bg-orange-300 rounded-full animate-float-slow opacity-30"></div>
        </div>
        
        {/* Efectos de resplandor de fondo */}
        <div className="absolute inset-0 bg-gradient-to-r from-red-500/5 via-orange-500/5 to-yellow-500/5 animate-pulse-soft"></div>
        
        <div className="container-custom text-center relative z-10">
          {/* Título principal con efectos de fuego */}
          <div className="mb-12 animate-fade-in-up">
            <div className="relative inline-block">
              <h2 className="text-5xl lg:text-7xl font-black mb-6 animate-glow-intense text-anime-glow relative z-10">
                🔥 {collections?.[0]?.title || 'DROP KIMETSU NO YAIBA'} 🔥
              </h2>
              {/* Efecto de resplandor detrás del título */}
              <div className="absolute inset-0 bg-gradient-to-r from-red-500/30 via-orange-500/30 to-yellow-500/30 blur-xl animate-pulse-soft"></div>
            </div>
            
            <p className="text-2xl text-orange-200 mb-4 animate-fade-in-up animation-delay-200 font-semibold">
              {collections?.[0]?.subtitle || 'Nueva colección exclusiva de Demon Slayer'}
            </p>
            <p className="text-lg text-gray-300 animate-fade-in-up animation-delay-400">
              {collections?.[0]?.description || 'Diseños únicos inspirados en la respiración del fuego'}
            </p>
          </div>
          
          {/* Grid de productos con efectos mejorados */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12">
            {collections?.[0]?.products?.map((product: any, index: number) => (
              <div key={index} className="fire-card p-8 rounded-2xl hover-lift animate-fade-in-scale animation-delay-400 group relative overflow-hidden fire-hover-particles">
                {/* Efectos de partículas en la tarjeta */}
                <div className="absolute top-4 right-4 w-2 h-2 bg-red-400 rounded-full opacity-0 group-hover:opacity-100 group-hover:animate-float transition-all duration-500"></div>
                <div className="absolute bottom-4 left-4 w-1.5 h-1.5 bg-orange-400 rounded-full opacity-0 group-hover:opacity-100 group-hover:animate-float-slow transition-all duration-700"></div>
                
                <h3 className="text-2xl font-bold mb-3 group-hover:text-red-400 transition-colors duration-300 fire-text">
                  {product.name}
                </h3>
                <p className="text-gray-400 mb-4 group-hover:text-gray-300 transition-colors duration-300">
                  {product.description}
                </p>
                <div className="w-full h-2 bg-gradient-to-r from-red-500 to-orange-500 rounded-full animate-pulse-soft overflow-hidden">
                  <div className="h-full bg-gradient-to-r from-red-400 to-orange-400 rounded-full animate-pulse-soft"></div>
                </div>
              </div>
            )) || [
              <div key="1" className="fire-card p-8 rounded-2xl hover-lift animate-fade-in-scale animation-delay-400 group relative overflow-hidden fire-hover-particles">
                <div className="absolute top-4 right-4 w-2 h-2 bg-red-400 rounded-full opacity-0 group-hover:opacity-100 group-hover:animate-float transition-all duration-500"></div>
                <div className="absolute bottom-4 left-4 w-1.5 h-1.5 bg-orange-400 rounded-full opacity-0 group-hover:opacity-100 group-hover:animate-float-slow transition-all duration-700"></div>
                <h3 className="text-2xl font-bold mb-3 group-hover:text-red-400 transition-colors duration-300 fire-text">
                  Hoodie Tanjiro
                </h3>
                <p className="text-gray-400 mb-4 group-hover:text-gray-300 transition-colors duration-300">
                  Diseño exclusivo con estampado premium de la respiración del agua
                </p>
                <div className="w-full h-2 bg-gradient-to-r from-red-500 to-orange-500 rounded-full animate-pulse-soft overflow-hidden">
                  <div className="h-full bg-gradient-to-r from-red-400 to-orange-400 rounded-full animate-pulse-soft"></div>
                </div>
              </div>,
              <div key="2" className="fire-card p-8 rounded-2xl hover-lift animate-fade-in-scale animation-delay-600 group relative overflow-hidden fire-hover-particles">
                <div className="absolute top-4 right-4 w-2 h-2 bg-orange-400 rounded-full opacity-0 group-hover:opacity-100 group-hover:animate-float transition-all duration-500"></div>
                <div className="absolute bottom-4 left-4 w-1.5 h-1.5 bg-yellow-400 rounded-full opacity-0 group-hover:opacity-100 group-hover:animate-float-slow transition-all duration-700"></div>
                <h3 className="text-2xl font-bold mb-3 group-hover:text-orange-400 transition-colors duration-300 fire-text">
                  Camiseta Akaza
                </h3>
                <p className="text-gray-400 mb-4 group-hover:text-gray-300 transition-colors duration-300">
                  Acid wash con detalles únicos del pilar superior
                </p>
                <div className="w-full h-2 bg-gradient-to-r from-orange-500 to-yellow-500 rounded-full animate-pulse-soft overflow-hidden">
                  <div className="h-full bg-gradient-to-r from-orange-400 to-yellow-400 rounded-full animate-pulse-soft"></div>
                </div>
              </div>,
              <div key="3" className="fire-card p-8 rounded-2xl hover-lift animate-fade-in-scale animation-delay-800 group relative overflow-hidden fire-hover-particles">
                <div className="absolute top-4 right-4 w-2 h-2 bg-purple-400 rounded-full opacity-0 group-hover:opacity-100 group-hover:animate-float transition-all duration-500"></div>
                <div className="absolute bottom-4 left-4 w-1.5 h-1.5 bg-red-400 rounded-full opacity-0 group-hover:opacity-100 group-hover:animate-float-slow transition-all duration-700"></div>
                <h3 className="text-2xl font-bold mb-3 group-hover:text-purple-400 transition-colors duration-300 fire-text">
                  Hoodie Muzan
                </h3>
                <p className="text-gray-400 mb-4 group-hover:text-gray-300 transition-colors duration-300">
                  Edición limitada del demonio supremo
                </p>
                <div className="w-full h-2 bg-gradient-to-r from-purple-500 to-red-500 rounded-full animate-pulse-soft overflow-hidden">
                  <div className="h-full bg-gradient-to-r from-purple-400 to-red-400 rounded-full animate-pulse-soft"></div>
                </div>
              </div>
            ]}
          </div>
          
          {/* Botón de acción con efectos de fuego */}
          <div className="animate-fade-in-up animation-delay-1000">
            <Link 
              to={collections?.[0]?.buttonLink || "/products?category=kimetsu"} 
              className="inline-flex items-center space-x-4 fire-button px-12 py-6 text-xl font-bold hover:animate-bounce-gentle transition-all duration-300 fire-glow relative overflow-hidden rounded-2xl"
            >
              <span className="relative z-10 fire-text">🔥 {collections?.[0]?.buttonText || 'Ver Colección Completa'} 🔥</span>
              <FaArrowRight className="h-6 w-6 animate-pulse-soft relative z-10" />
              {/* Efecto de fuego en el botón */}
              <div className="absolute inset-0 bg-gradient-to-r from-red-500/20 via-orange-500/20 to-yellow-500/20 animate-pulse-soft"></div>
            </Link>
          </div>
        </div>
      </section>

      {/* Featured Products Section */}
      <section className="py-16 backdrop-blur-cosmic">
        <div className="container-custom">
          <div className="text-center mb-12 animate-fade-in-up">
            <h2 className="text-3xl font-bold text-white mb-4 animate-slide-in-top">Productos Destacados</h2>
            <p className="text-white/70 animate-fade-in-up animation-delay-200">Los diseños más populares de anime</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {featuredProducts.map((product, index) => (
              <div key={product.id} className={`card group hover:shadow-cosmic-strong transition-all duration-300 hover-lift animate-fade-in-scale animation-delay-${(index + 1) * 200}`}>
                <Link to={`/product/${product.id}`} className="block">
                  <div className="relative mb-4 overflow-hidden rounded-lg">
                    <img
                      src={product.image}
                      alt={product.name}
                      className="w-full h-48 object-cover group-hover:scale-110 transition-transform duration-500 ease-out"
                    />
                    <div className="absolute top-2 left-2">
                      <span className="inline-block bg-cosmic text-white text-xs px-2 py-1 rounded-full animate-pulse-soft">
                        {product.anime}
                      </span>
                    </div>
                    {/* Efecto sutil en hover */}
                    <div className="absolute inset-0 bg-gradient-to-t from-cosmic/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                  </div>
                  <div className="space-y-2">
                    <h3 className="text-lg font-semibold text-white group-hover:text-cosmic line-clamp-2 transition-colors duration-300">
                      {product.name}
                    </h3>
                    <div className="flex items-center space-x-1">
                      {[...Array(5)].map((_, i) => (
                        <FaStar
                          key={i}
                          className={`h-4 w-4 transition-all duration-300 ${
                            i < Math.floor(product.rating)
                              ? 'text-yellow-400 group-hover:animate-bounce'
                              : 'text-white/30'
                          }`}
                          style={{ animationDelay: `${i * 0.1}s` }}
                        />
                      ))}
                      <span className="text-sm text-white/70 ml-1">({product.rating})</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <p className="text-xl font-bold text-cosmic group-hover:text-glow-cosmic-strong">{formatCurrency(product.price)}</p>
                        {product.originalPrice && (
                          <p className="text-sm text-white/50 line-through">{formatCurrency(product.originalPrice)}</p>
                        )}
                      </div>
                      <button className="btn-primary text-sm px-3 py-1 hover:animate-bounce-gentle transition-all duration-300">
                        Ver
                      </button>
                    </div>
                  </div>
                </Link>
              </div>
            ))}
          </div>
          <div className="text-center mt-8 animate-fade-in-up animation-delay-1000">
            <Link to="/products" className="btn-primary inline-flex items-center hover:animate-bounce-gentle transition-all duration-300">
              Ver Todos los Productos
              <FaArrowRight className="ml-2 h-4 w-4 animate-pulse-soft" />
            </Link>
          </div>
        </div>
      </section>

      {/* Newsletter Section */}
      <section className="py-16 bg-cosmic text-white relative overflow-hidden">
        {/* Efectos de partículas cósmicas */}
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute top-1/4 left-1/4 w-2 h-2 bg-white rounded-full animate-float opacity-60"></div>
          <div className="absolute top-3/4 right-1/4 w-1.5 h-1.5 bg-cosmic rounded-full animate-float-slow opacity-50"></div>
          <div className="absolute top-1/2 left-1/3 w-1 h-1 bg-white rounded-full animate-pulse opacity-40"></div>
        </div>
        
        <div className="container-custom text-center relative z-10">
          <h2 className="text-3xl font-bold mb-4 animate-fade-in-up text-anime-glow">Mantente al día</h2>
          <p className="text-white/80 mb-8 max-w-2xl mx-auto animate-fade-in-up animation-delay-200">
            Suscríbete y recibe ofertas exclusivas, nuevos diseños de anime y descuentos especiales.
          </p>
          <div className="max-w-md mx-auto flex animate-fade-in-up animation-delay-400">
            <input
              type="email"
              placeholder="Tu email"
              className="input-field flex-1 rounded-l-lg hover:animate-pulse-soft transition-all duration-300"
            />
            <button className="btn-primary rounded-r-lg hover:animate-bounce-gentle transition-all duration-300">
              Suscribirse
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;
