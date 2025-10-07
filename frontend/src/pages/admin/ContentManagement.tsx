import React, { useState, useEffect } from 'react';
import { useContent } from '../../context/ContentContext';
import { SiteSettings, HeroContent } from '../../context/ContentContext';
import HeroImageUpload from '../../components/HeroImageUpload';
import CategoryImageUpload from '../../components/CategoryImageUpload';
import BasicNotification from '../../components/BasicNotification';

const ContentManagement: React.FC = () => {
  const { 
    heroContent, 
    categories, 
    siteSettings, 
    loading, 
    error,
    updateHeroContent,
    addCategory,
    updateCategory,
    updateSiteSettings
  } = useContent();

  // Estados locales
  const [activeSection, setActiveSection] = useState<'hero' | 'categories' | 'collections' | 'settings' | 'appearance'>('hero');
  const [showAddForm, setShowAddForm] = useState(false);
  const [editableCategories, setEditableCategories] = useState(categories);
  const [feedbackMessage, setFeedbackMessage] = useState('');
  const [editableSettings, setEditableSettings] = useState<SiteSettings | null>(siteSettings);
  const [editableHero, setEditableHero] = useState<HeroContent | null>(heroContent);

  // Sincronizar con el contexto
  useEffect(() => {
    setEditableCategories(categories);
    if (siteSettings) {
      setEditableSettings({ ...siteSettings });
    }
    if (heroContent) {
      setEditableHero({ ...heroContent });
    }
  }, [categories, siteSettings, heroContent]);

  // Función para generar enlace automáticamente
  const generateLink = (name: string) => {
    return `/products?category=${name.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '')}`;
  };

  // Efecto para actualizar el enlace automáticamente cuando cambie el nombre
  React.useEffect(() => {
    if (editableCategories.length > 0) {
      const updatedCategories = editableCategories.map(category => ({
        ...category,
        link: generateLink(category.name)
      }));
      setEditableCategories(updatedCategories);
    }
  }, [editableCategories]);

  const handleCategoryChange = (id: string, field: string, value: any) => {
    setEditableCategories(prev => 
      prev.map(cat => 
        cat.id === id 
          ? { ...cat, [field]: value }
          : cat
      )
    );
  };

  const handleCategoryImageUpload = (categoryId: string, imageUrl: string) => {
    setEditableCategories(prev => 
      prev.map(cat => 
        cat.id === categoryId 
          ? { ...cat, image: imageUrl }
          : cat
      )
    );
  };

  const handleSettingsChange = (field: string, value: any) => {
    setEditableSettings(prev => {
      if (!prev) return null;
      return {
        ...prev,
        [field]: value
      } as SiteSettings;
    });
  };

  const handleHeroChange = (field: string, value: any) => {
    setEditableHero(prev => {
      if (!prev) return null;
      return {
        ...prev,
        [field]: value
      } as HeroContent;
    });
  };

  const handleHeroImageUpload = (imageUrl: string) => {
    setEditableHero(prev => {
      if (!prev) return null;
      return {
        ...prev,
        mainImage: imageUrl
      } as HeroContent;
    });
  };

  const handleSaveSettings = async () => {
    if (!editableSettings) return;
    
    try {
      await updateSiteSettings(editableSettings);
      setFeedbackMessage('Configuración guardada exitosamente');
      setTimeout(() => setFeedbackMessage(''), 3000);
    } catch (error) {
      console.error('Error guardando configuración:', error);
      setFeedbackMessage('Error al guardar la configuración');
      setTimeout(() => setFeedbackMessage(''), 3000);
    }
  };

  const handleSaveHero = async () => {
    if (!editableHero) return;
    
    try {
      await updateHeroContent(editableHero);
      setFeedbackMessage('Contenido del hero guardado exitosamente');
      setTimeout(() => setFeedbackMessage(''), 3000);
    } catch (error) {
      console.error('Error guardando hero:', error);
      setFeedbackMessage('Error al guardar el contenido del hero');
      setTimeout(() => setFeedbackMessage(''), 3000);
    }
  };

  const handleAddCategory = async () => {
    if (!editableCategories[0]?.name.trim()) return;
    
    const newCategory = {
      name: editableCategories[0].name,
      image: editableCategories[0].image,
      link: generateLink(editableCategories[0].name),
      isActive: true,
      count: 0,
      order: editableCategories.length
    };

    try {
      await addCategory(newCategory);
      setShowAddForm(false);
      setFeedbackMessage('Categoría creada exitosamente');
      setTimeout(() => setFeedbackMessage(''), 3000);
    } catch (error) {
      console.error('Error creando categoría:', error);
      setFeedbackMessage('Error al crear la categoría');
      setTimeout(() => setFeedbackMessage(''), 3000);
    }
  };

  const handleSaveCategories = async () => {
    try {
      for (const category of editableCategories) {
        await updateCategory(category.id, category);
      }
      setFeedbackMessage('Categorías guardadas exitosamente');
      setTimeout(() => {
        setFeedbackMessage('');
      }, 3000);
    } catch (error) {
      console.error('Error guardando categorías:', error);
      setFeedbackMessage('Error al guardar las categorías');
      setTimeout(() => {
        setFeedbackMessage('');
      }, 3000);
    }
  };

  const moveCategoryUp = (categoryId: string) => {
    const currentIndex = editableCategories.findIndex(cat => cat.id === categoryId);
    if (currentIndex > 0) {
      const newCategories = [...editableCategories];
      [newCategories[currentIndex - 1], newCategories[currentIndex]] = [newCategories[currentIndex], newCategories[currentIndex - 1]];
      
      // Actualizar el orden
      const updatedCategories = newCategories.map((category, index) => ({
        ...category,
        order: index
      }));
      
      setEditableCategories(updatedCategories);
      setFeedbackMessage('Categoría movida hacia arriba');
      setTimeout(() => setFeedbackMessage(''), 2000);
    }
  };

  const moveCategoryDown = (categoryId: string) => {
    const currentIndex = editableCategories.findIndex(cat => cat.id === categoryId);
    if (currentIndex < editableCategories.length - 1) {
      const newCategories = [...editableCategories];
      [newCategories[currentIndex], newCategories[currentIndex + 1]] = [newCategories[currentIndex + 1], newCategories[currentIndex]];
      
      // Actualizar el orden
      const updatedCategories = newCategories.map((category, index) => ({
        ...category,
        order: index
      }));
      
      setEditableCategories(updatedCategories);
      setFeedbackMessage('Categoría movida hacia abajo');
      setTimeout(() => setFeedbackMessage(''), 2000);
    }
  };

  const handleDeleteCategory = async (categoryId: string) => {
    if (window.confirm('¿Estás seguro de que quieres eliminar esta categoría?')) {
      try {
        // Aquí deberías implementar la función de eliminar categoría
        // await deleteCategory(categoryId);
        setEditableCategories(prev => prev.filter(cat => cat.id !== categoryId));
        setFeedbackMessage('Categoría eliminada exitosamente');
        setTimeout(() => {
          setFeedbackMessage('');
        }, 3000);
      } catch (error) {
        console.error('Error eliminando categoría:', error);
        setFeedbackMessage('Error al eliminar la categoría');
        setTimeout(() => {
          setFeedbackMessage('');
        }, 3000);
      }
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-cosmic-dark flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-cosmic mx-auto mb-4"></div>
          <p className="text-white">Cargando contenido...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-cosmic-dark flex items-center justify-center">
        <div className="text-center">
          <div className="text-6xl mb-4">❌</div>
          <h2 className="text-2xl font-bold text-white mb-2">Error</h2>
          <p className="text-white/70">{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen backdrop-blur-cosmic cosmic-background relative overflow-hidden">
      <BasicNotification />
      <div className="container-custom py-8 relative z-20">
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-4xl font-bold text-white mb-2">🎨 Gestión de Contenido</h1>
              <p className="text-white/80">Personaliza tu tienda de anime</p>
            </div>
          </div>
        </div>

        {/* Navegación por pestañas */}
        <div className="mb-8">
          <div className="flex flex-wrap gap-2 bg-cosmic-dark/50 backdrop-blur-sm rounded-2xl p-2 border border-cosmic-indigo/30">
            {[
              { id: 'hero', label: 'Hero', icon: '🎨' },
              { id: 'categories', label: 'Categorías', icon: '📂' },
              { id: 'collections', label: 'Colecciones', icon: '🎭' },
              { id: 'appearance', label: 'Apariencia', icon: '🎨' },
              { id: 'settings', label: 'Configuración', icon: '⚙️' }
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveSection(tab.id as any)}
                className={`px-4 py-3 rounded-xl font-semibold transition-all duration-300 ${
                  activeSection === tab.id
                    ? 'bg-gradient-to-r from-cosmic to-cosmic-purple text-white shadow-lg shadow-cosmic-strong'
                    : 'text-white/70 hover:text-white hover:bg-white/10'
                }`}
              >
                <span className="mr-2">{tab.icon}</span>
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Contenido de las secciones */}
        <div className="bg-gradient-to-br from-cosmic-deep via-cosmic-dark to-cosmic-deep rounded-2xl p-8 border-2 border-cosmic-indigo/50">
          {activeSection === 'hero' && (
            <div>
              <h2 className="text-2xl font-bold text-white mb-6">🎨 Contenido Principal</h2>
              <div className="space-y-8">
                {/* Información Básica */}
                <div className="bg-cosmic-dark/30 rounded-xl p-6 border border-cosmic-indigo/30">
                  <h3 className="text-lg font-semibold text-white mb-4">📝 Información Básica</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-medium text-white mb-2">
                        Título Principal
                      </label>
                      <input
                        type="text"
                        value={editableHero?.title || ''}
                        onChange={(e) => handleHeroChange('title', e.target.value)}
                        className="w-full p-3 bg-gray-800/90 border-2 border-gray-600 rounded-lg text-white placeholder-gray-400 focus:border-cosmic focus:ring-2 focus:ring-cosmic/30 focus:bg-gray-700/90 transition-all duration-300 shadow-inner"
                        placeholder="Ej: ¡Bienvenido a tu tienda anime!"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-white mb-2">
                        Subtítulo
                      </label>
                      <input
                        type="text"
                        value={editableHero?.subtitle || ''}
                        onChange={(e) => handleHeroChange('subtitle', e.target.value)}
                        className="w-full p-3 bg-gray-800/90 border-2 border-gray-600 rounded-lg text-white placeholder-gray-400 focus:border-cosmic focus:ring-2 focus:ring-cosmic/30 focus:bg-gray-700/90 transition-all duration-300 shadow-inner"
                        placeholder="Ej: Descubre la mejor ropa de anime"
                      />
                    </div>
                    <div className="md:col-span-2">
                      <label className="block text-sm font-medium text-white mb-2">
                        Descripción
                      </label>
                      <textarea
                        value={editableHero?.description || ''}
                        onChange={(e) => handleHeroChange('description', e.target.value)}
                        rows={3}
                        className="w-full p-3 bg-gray-800/90 border-2 border-gray-600 rounded-lg text-white placeholder-gray-400 focus:border-cosmic focus:ring-2 focus:ring-cosmic/30 focus:bg-gray-700/90 transition-all duration-300 shadow-inner resize-none"
                        placeholder="Una descripción atractiva de tu tienda..."
                      />
                    </div>
                  </div>
                </div>

                {/* Imagen Principal */}
                <div className="bg-cosmic-dark/30 rounded-xl p-6 border border-cosmic-indigo/30">
                  <h3 className="text-lg font-semibold text-white mb-4">🖼️ Imagen Principal</h3>
                  <HeroImageUpload
                    currentImage={editableHero?.mainImage}
                    onImageUpload={handleHeroImageUpload}
                    buttonText="Subir Imagen Principal del Hero"
                  />
                </div>

                {/* Botones de Acción */}
                <div className="bg-cosmic-dark/30 rounded-xl p-6 border border-cosmic-indigo/30">
                  <h3 className="text-lg font-semibold text-white mb-4">🔘 Botones de Acción</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-medium text-white mb-2">
                        Texto del Botón Principal
                      </label>
                      <input
                        type="text"
                        value={editableHero?.buttonText || ''}
                        onChange={(e) => handleHeroChange('buttonText', e.target.value)}
                        className="w-full p-3 bg-gray-800/90 border-2 border-gray-600 rounded-lg text-white placeholder-gray-400 focus:border-cosmic focus:ring-2 focus:ring-cosmic/30 focus:bg-gray-700/90 transition-all duration-300 shadow-inner"
                        placeholder="Ver Productos"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-white mb-2">
                        Enlace del Botón Principal
                      </label>
                      <input
                        type="url"
                        value={editableHero?.buttonLink || ''}
                        onChange={(e) => handleHeroChange('buttonLink', e.target.value)}
                        className="w-full p-3 bg-gray-800/90 border-2 border-gray-600 rounded-lg text-white placeholder-gray-400 focus:border-cosmic focus:ring-2 focus:ring-cosmic/30 focus:bg-gray-700/90 transition-all duration-300 shadow-inner"
                        placeholder="/products"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-white mb-2">
                        Texto del Botón Secundario
                      </label>
                      <input
                        type="text"
                        value={editableHero?.secondaryButtonText || ''}
                        onChange={(e) => handleHeroChange('secondaryButtonText', e.target.value)}
                        className="w-full p-3 bg-gray-800/90 border-2 border-gray-600 rounded-lg text-white placeholder-gray-400 focus:border-cosmic focus:ring-2 focus:ring-cosmic/30 focus:bg-gray-700/90 transition-all duration-300 shadow-inner"
                        placeholder="Ver Colecciones"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-white mb-2">
                        Enlace del Botón Secundario
                      </label>
                      <input
                        type="url"
                        value={editableHero?.secondaryButtonLink || ''}
                        onChange={(e) => handleHeroChange('secondaryButtonLink', e.target.value)}
                        className="w-full p-3 bg-gray-800/90 border-2 border-gray-600 rounded-lg text-white placeholder-gray-400 focus:border-cosmic focus:ring-2 focus:ring-cosmic/30 focus:bg-gray-700/90 transition-all duration-300 shadow-inner"
                        placeholder="/collections"
                      />
                    </div>
                  </div>
                </div>

                {/* Estadísticas */}
                <div className="bg-cosmic-dark/30 rounded-xl p-6 border border-cosmic-indigo/30">
                  <h3 className="text-lg font-semibold text-white mb-4">📊 Estadísticas</h3>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div>
                      <label className="block text-sm font-medium text-white mb-2">
                        Número de Productos
                      </label>
                      <input
                        type="text"
                        value={editableHero?.stats?.products || ''}
                        onChange={(e) => handleHeroChange('stats', { ...editableHero?.stats, products: e.target.value })}
                        className="w-full p-3 bg-gray-800/90 border-2 border-gray-600 rounded-lg text-white placeholder-gray-400 focus:border-cosmic focus:ring-2 focus:ring-cosmic/30 focus:bg-gray-700/90 transition-all duration-300 shadow-inner"
                        placeholder="500+"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-white mb-2">
                        Calificación
                      </label>
                      <input
                        type="text"
                        value={editableHero?.stats?.rating || ''}
                        onChange={(e) => handleHeroChange('stats', { ...editableHero?.stats, rating: e.target.value })}
                        className="w-full p-3 bg-gray-800/90 border-2 border-gray-600 rounded-lg text-white placeholder-gray-400 focus:border-cosmic focus:ring-2 focus:ring-cosmic/30 focus:bg-gray-700/90 transition-all duration-300 shadow-inner"
                        placeholder="4.9/5"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-white mb-2">
                        Clientes Satisfechos
                      </label>
                      <input
                        type="text"
                        value={editableHero?.stats?.customers || ''}
                        onChange={(e) => handleHeroChange('stats', { ...editableHero?.stats, customers: e.target.value })}
                        className="w-full p-3 bg-gray-800/90 border-2 border-gray-600 rounded-lg text-white placeholder-gray-400 focus:border-cosmic focus:ring-2 focus:ring-cosmic/30 focus:bg-gray-700/90 transition-all duration-300 shadow-inner"
                        placeholder="10,000+"
                      />
                    </div>
                  </div>
                </div>
              </div>
              <div className="mt-6 flex justify-end">
                <button
                  onClick={handleSaveHero}
                  className="bg-gradient-to-r from-cosmic to-cosmic-purple hover:from-cosmic-purple hover:to-cosmic text-white px-6 py-3 rounded-lg font-semibold transition-all duration-300 hover:animate-bounce-gentle shadow-lg hover:shadow-cosmic-strong border border-cosmic/30"
                >
                  💾 Guardar Cambios
                </button>
              </div>
            </div>
          )}

          {activeSection === 'appearance' && (
            <div>
              <h2 className="text-2xl font-bold text-white mb-6">🎨 Personalización Visual</h2>
              <div className="space-y-8">
                {/* Colores del Tema */}
                <div className="bg-cosmic-dark/30 rounded-xl p-6 border border-cosmic-indigo/30">
                  <h3 className="text-lg font-semibold text-white mb-4">🎨 Colores del Tema</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    <div>
                      <label className="block text-sm font-medium text-white mb-2">
                        Color Primario
                      </label>
                      <div className="flex items-center space-x-3">
                        <input
                          type="color"
                          value={editableSettings?.primaryColor || '#6366f1'}
                          onChange={(e) => handleSettingsChange('primaryColor', e.target.value)}
                          className="w-12 h-12 rounded-lg border-2 border-gray-600 cursor-pointer"
                        />
                        <input
                          type="text"
                          value={editableSettings?.primaryColor || '#6366f1'}
                          onChange={(e) => handleSettingsChange('primaryColor', e.target.value)}
                          className="flex-1 p-3 bg-gray-800/90 border-2 border-gray-600 rounded-lg text-white placeholder-gray-400 focus:border-cosmic focus:ring-2 focus:ring-cosmic/30 focus:bg-gray-700/90 transition-all duration-300 shadow-inner"
                          placeholder="#6366f1"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-white mb-2">
                        Color Secundario
                      </label>
                      <div className="flex items-center space-x-3">
                        <input
                          type="color"
                          value={editableSettings?.secondaryColor || '#8b5cf6'}
                          onChange={(e) => handleSettingsChange('secondaryColor', e.target.value)}
                          className="w-12 h-12 rounded-lg border-2 border-gray-600 cursor-pointer"
                        />
                        <input
                          type="text"
                          value={editableSettings?.secondaryColor || '#8b5cf6'}
                          onChange={(e) => handleSettingsChange('secondaryColor', e.target.value)}
                          className="flex-1 p-3 bg-gray-800/90 border-2 border-gray-600 rounded-lg text-white placeholder-gray-400 focus:border-cosmic focus:ring-2 focus:ring-cosmic/30 focus:bg-gray-700/90 transition-all duration-300 shadow-inner"
                          placeholder="#8b5cf6"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-white mb-2">
                        Color de Acento
                      </label>
                      <div className="flex items-center space-x-3">
                        <input
                          type="color"
                          value={editableSettings?.accentColor || '#f59e0b'}
                          onChange={(e) => handleSettingsChange('accentColor', e.target.value)}
                          className="w-12 h-12 rounded-lg border-2 border-gray-600 cursor-pointer"
                        />
                        <input
                          type="text"
                          value={editableSettings?.accentColor || '#f59e0b'}
                          onChange={(e) => handleSettingsChange('accentColor', e.target.value)}
                          className="flex-1 p-3 bg-gray-800/90 border-2 border-gray-600 rounded-lg text-white placeholder-gray-400 focus:border-cosmic focus:ring-2 focus:ring-cosmic/30 focus:bg-gray-700/90 transition-all duration-300 shadow-inner"
                          placeholder="#f59e0b"
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Configuración de Fuentes */}
                <div className="bg-cosmic-dark/30 rounded-xl p-6 border border-cosmic-indigo/30">
                  <h3 className="text-lg font-semibold text-white mb-4">📝 Tipografía</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-medium text-white mb-2">
                        Fuente Principal
                      </label>
                      <select
                        value={editableSettings?.primaryFont || 'Inter'}
                        onChange={(e) => handleSettingsChange('primaryFont', e.target.value)}
                        className="w-full p-3 bg-gray-800/90 border-2 border-gray-600 rounded-lg text-white focus:border-cosmic focus:ring-2 focus:ring-cosmic/30 focus:bg-gray-700/90 transition-all duration-300 shadow-inner"
                      >
                        <option value="Inter">Inter</option>
                        <option value="Roboto">Roboto</option>
                        <option value="Open Sans">Open Sans</option>
                        <option value="Poppins">Poppins</option>
                        <option value="Montserrat">Montserrat</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-white mb-2">
                        Tamaño de Fuente Base
                      </label>
                      <select
                        value={editableSettings?.fontSize || '16px'}
                        onChange={(e) => handleSettingsChange('fontSize', e.target.value)}
                        className="w-full p-3 bg-gray-800/90 border-2 border-gray-600 rounded-lg text-white focus:border-cosmic focus:ring-2 focus:ring-cosmic/30 focus:bg-gray-700/90 transition-all duration-300 shadow-inner"
                      >
                        <option value="14px">Pequeño (14px)</option>
                        <option value="16px">Mediano (16px)</option>
                        <option value="18px">Grande (18px)</option>
                        <option value="20px">Extra Grande (20px)</option>
                      </select>
                    </div>
                  </div>
                </div>

                {/* Configuración de Layout */}
                <div className="bg-cosmic-dark/30 rounded-xl p-6 border border-cosmic-indigo/30">
                  <h3 className="text-lg font-semibold text-white mb-4">📐 Layout y Espaciado</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-medium text-white mb-2">
                        Ancho Máximo del Contenido
                      </label>
                      <select
                        value={editableSettings?.maxWidth || '1200px'}
                        onChange={(e) => handleSettingsChange('maxWidth', e.target.value)}
                        className="w-full p-3 bg-gray-800/90 border-2 border-gray-600 rounded-lg text-white focus:border-cosmic focus:ring-2 focus:ring-cosmic/30 focus:bg-gray-700/90 transition-all duration-300 shadow-inner"
                      >
                        <option value="1000px">Pequeño (1000px)</option>
                        <option value="1200px">Mediano (1200px)</option>
                        <option value="1400px">Grande (1400px)</option>
                        <option value="100%">Completo (100%)</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-white mb-2">
                        Espaciado entre Elementos
                      </label>
                      <select
                        value={editableSettings?.spacing || 'normal'}
                        onChange={(e) => handleSettingsChange('spacing', e.target.value)}
                        className="w-full p-3 bg-gray-800/90 border-2 border-gray-600 rounded-lg text-white focus:border-cosmic focus:ring-2 focus:ring-cosmic/30 focus:bg-gray-700/90 transition-all duration-300 shadow-inner"
                      >
                        <option value="compact">Compacto</option>
                        <option value="normal">Normal</option>
                        <option value="relaxed">Relajado</option>
                        <option value="spacious">Espacioso</option>
                      </select>
                    </div>
                  </div>
                </div>

                {/* Configuración de Moneda */}
                <div className="bg-cosmic-dark/30 rounded-xl p-6 border border-cosmic-indigo/30">
                  <h3 className="text-lg font-semibold text-white mb-4">💰 Configuración de Moneda</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-medium text-white mb-2">
                        Moneda
                      </label>
                      <select
                        value={editableSettings?.currency || 'COP'}
                        onChange={(e) => handleSettingsChange('currency', e.target.value)}
                        className="w-full p-3 bg-gray-800/90 border-2 border-gray-600 rounded-lg text-white focus:border-cosmic focus:ring-2 focus:ring-cosmic/30 focus:bg-gray-700/90 transition-all duration-300 shadow-inner"
                      >
                        <option value="COP">Peso Colombiano (COP)</option>
                        <option value="USD">Dólar Americano (USD)</option>
                        <option value="EUR">Euro (EUR)</option>
                        <option value="MXN">Peso Mexicano (MXN)</option>
                        <option value="ARS">Peso Argentino (ARS)</option>
                        <option value="BRL">Real Brasileño (BRL)</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-white mb-2">
                        Formato de Precio
                      </label>
                      <select
                        value={editableSettings?.priceFormat || 'symbol'}
                        onChange={(e) => handleSettingsChange('priceFormat', e.target.value)}
                        className="w-full p-3 bg-gray-800/90 border-2 border-gray-600 rounded-lg text-white focus:border-cosmic focus:ring-2 focus:ring-cosmic/30 focus:bg-gray-700/90 transition-all duration-300 shadow-inner"
                      >
                        <option value="symbol">Símbolo ($1,000)</option>
                        <option value="code">Código (1,000 COP)</option>
                        <option value="name">Nombre (1,000 Pesos)</option>
                      </select>
                    </div>
                  </div>
                </div>

                {/* Logo y Branding */}
                <div className="bg-cosmic-dark/30 rounded-xl p-6 border border-cosmic-indigo/30">
                  <h3 className="text-lg font-semibold text-white mb-4">🏷️ Logo y Branding</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-medium text-white mb-2">
                        Logo de la Tienda
                      </label>
                      <input
                        type="url"
                        value={editableSettings?.logo || ''}
                        onChange={(e) => handleSettingsChange('logo', e.target.value)}
                        className="w-full p-3 bg-gray-800/90 border-2 border-gray-600 rounded-lg text-white placeholder-gray-400 focus:border-cosmic focus:ring-2 focus:ring-cosmic/30 focus:bg-gray-700/90 transition-all duration-300 shadow-inner"
                        placeholder="https://ejemplo.com/logo.png"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-white mb-2">
                        Favicon
                      </label>
                      <input
                        type="url"
                        value={editableSettings?.favicon || ''}
                        onChange={(e) => handleSettingsChange('favicon', e.target.value)}
                        className="w-full p-3 bg-gray-800/90 border-2 border-gray-600 rounded-lg text-white placeholder-gray-400 focus:border-cosmic focus:ring-2 focus:ring-cosmic/30 focus:bg-gray-700/90 transition-all duration-300 shadow-inner"
                        placeholder="https://ejemplo.com/favicon.ico"
                      />
                    </div>
                  </div>
                </div>
              </div>
              <div className="mt-6 flex justify-end">
                <button
                  onClick={handleSaveSettings}
                  className="bg-gradient-to-r from-cosmic to-cosmic-purple hover:from-cosmic-purple hover:to-cosmic text-white px-6 py-3 rounded-lg font-semibold transition-all duration-300 hover:animate-bounce-gentle shadow-lg hover:shadow-cosmic-strong border border-cosmic/30"
                >
                  💾 Guardar Apariencia
                </button>
              </div>
            </div>
          )}

          {activeSection === 'categories' && (
            <div>
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-white">📂 Categorías</h2>
                <button
                  onClick={() => setShowAddForm(true)}
                  className="bg-gradient-to-r from-cosmic to-cosmic-purple hover:from-cosmic-purple hover:to-cosmic text-white px-4 py-2 rounded-lg font-semibold transition-all duration-300 hover:animate-bounce-gentle shadow-lg hover:shadow-cosmic-strong border border-cosmic/30"
                >
                  ➕ Nueva Categoría
                </button>
              </div>

              {/* Formulario para agregar categoría */}
              {showAddForm && (
                <div className="mb-8 p-6 bg-cosmic-dark/50 rounded-2xl border border-cosmic-indigo/30">
                  <h3 className="text-lg font-semibold text-white mb-4">Crear Nueva Categoría</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-white mb-2">
                        Nombre de la Categoría
                      </label>
                      <input
                        type="text"
                        value={editableCategories[0]?.name || ''}
                        onChange={(e) => handleCategoryChange(editableCategories[0]?.id || '', 'name', e.target.value)}
                        className="w-full p-3 bg-gray-800/90 border-2 border-gray-600 rounded-lg text-white placeholder-gray-400 focus:border-cosmic focus:ring-2 focus:ring-cosmic/30 focus:bg-gray-700/90 transition-all duration-300 shadow-inner"
                        placeholder="Ej: Camisetas Anime"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-white mb-2">
                        Imagen de la Categoría
                      </label>
                      <input
                        type="url"
                        value={editableCategories[0]?.image || ''}
                        onChange={(e) => handleCategoryChange(editableCategories[0]?.id || '', 'image', e.target.value)}
                        className="w-full p-3 bg-gray-800/90 border-2 border-gray-600 rounded-lg text-white placeholder-gray-400 focus:border-cosmic focus:ring-2 focus:ring-cosmic/30 focus:bg-gray-700/90 transition-all duration-300 shadow-inner"
                        placeholder="https://ejemplo.com/imagen.jpg"
                      />
                    </div>
                  </div>
                  <div className="flex justify-end space-x-3 mt-4">
                    <button
                      type="button"
                      onClick={() => setShowAddForm(false)}
                      className="bg-gray-700/90 hover:bg-gray-600/90 text-white px-6 py-3 rounded-lg font-semibold transition-all duration-300 border border-gray-500/50 shadow-inner"
                    >
                      ❌ Cancelar
                    </button>
                    <button
                      type="button"
                      onClick={handleAddCategory}
                      className="bg-gradient-to-r from-cosmic to-cosmic-purple hover:from-cosmic-purple hover:to-cosmic text-white px-6 py-3 rounded-lg font-semibold transition-all duration-300 hover:animate-bounce-gentle shadow-lg hover:shadow-cosmic-strong border border-cosmic/30"
                    >
                      ✅ Crear Categoría
                    </button>
                  </div>
                </div>
              )}

              {/* Lista de categorías existentes con botones de reordenamiento */}
              {editableCategories.length === 0 ? (
                <div className="text-center py-16">
                  <div className="text-8xl mb-4 animate-float">📂</div>
                  <h3 className="text-2xl font-bold text-white mb-4">No hay categorías</h3>
                  <p className="text-white/70 mb-8">Crea tu primera categoría para comenzar</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {editableCategories.map((category, index) => (
                    <div
                      key={category.id}
                      className="bg-cosmic-dark/50 rounded-xl p-6 border border-cosmic-indigo/30 transition-all duration-300 hover:bg-cosmic-dark/60"
                    >
                      <div className="flex items-center justify-between mb-6">
                        <div className="flex items-center space-x-4">
                          <div className="flex flex-col space-y-2">
                            <button
                              onClick={() => moveCategoryUp(category.id)}
                              disabled={index === 0}
                              className={`p-2 rounded-lg transition-all duration-300 ${
                                index === 0 
                                  ? 'bg-gray-600/30 text-gray-500 cursor-not-allowed' 
                                  : 'bg-cosmic/20 hover:bg-cosmic/30 text-cosmic hover:animate-bounce-gentle'
                              }`}
                              title="Mover hacia arriba"
                            >
                              ⬆️
                            </button>
                            <button
                              onClick={() => moveCategoryDown(category.id)}
                              disabled={index === editableCategories.length - 1}
                              className={`p-2 rounded-lg transition-all duration-300 ${
                                index === editableCategories.length - 1 
                                  ? 'bg-gray-600/30 text-gray-500 cursor-not-allowed' 
                                  : 'bg-cosmic/20 hover:bg-cosmic/30 text-cosmic hover:animate-bounce-gentle'
                              }`}
                              title="Mover hacia abajo"
                            >
                              ⬇️
                            </button>
                          </div>
                          <div>
                            <span className="text-white/70 text-sm">Reordenar categoría</span>
                            <p className="text-xs text-white/50">Posición #{index + 1} de {editableCategories.length}</p>
                          </div>
                        </div>
                        <button
                          onClick={() => handleDeleteCategory(category.id)}
                          className="p-3 bg-red-600/20 hover:bg-red-600/30 text-red-400 rounded-lg transition-colors duration-300"
                          title="Eliminar categoría"
                        >
                          🗑️
                        </button>
                      </div>
                      
                      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        {/* Información básica */}
                        <div className="space-y-4">
                          <div>
                            <label className="block text-sm font-medium text-white mb-2">
                              Nombre de la Categoría
                            </label>
                            <input
                              type="text"
                              value={category.name}
                              onChange={(e) => handleCategoryChange(category.id, 'name', e.target.value)}
                              className="w-full p-3 bg-gray-800/90 border-2 border-gray-600 rounded-lg text-white placeholder-gray-400 focus:border-cosmic focus:ring-2 focus:ring-cosmic/30 focus:bg-gray-700/90 transition-all duration-300 shadow-inner"
                              placeholder="Ej: Chainsaw Man"
                            />
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-white mb-2">
                              Enlace Automático
                            </label>
                            <input
                              type="text"
                              value={category.link}
                              readOnly
                              className="w-full p-3 bg-gray-700/50 border-2 border-gray-600 rounded-lg text-white/70 cursor-not-allowed"
                            />
                            <p className="text-xs text-white/50 mt-1">Se genera automáticamente</p>
                          </div>
                        </div>

                        {/* Imagen de la categoría */}
                        <div>
                          <label className="block text-sm font-medium text-white mb-2">
                            Imagen de la Categoría
                          </label>
                          <CategoryImageUpload
                            currentImage={category.image}
                            onImageUpload={(imageUrl) => handleCategoryImageUpload(category.id, imageUrl)}
                            categoryName={category.name}
                          />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {editableCategories.length > 0 && (
                <div className="mt-6 flex justify-end">
                  <button
                    onClick={handleSaveCategories}
                    className="bg-gradient-to-r from-cosmic to-cosmic-purple hover:from-cosmic-purple hover:to-cosmic text-white px-6 py-3 rounded-lg font-semibold transition-all duration-300 hover:animate-bounce-gentle shadow-lg hover:shadow-cosmic-strong border border-cosmic/30"
                  >
                    💾 Guardar Todas las Categorías
                  </button>
                </div>
              )}
            </div>
          )}

          {activeSection === 'collections' && (
            <div>
              <h2 className="text-2xl font-bold text-white mb-6">🎭 Colecciones</h2>
              <div className="text-center py-16">
                <div className="text-8xl mb-4 animate-float">🎭</div>
                <h3 className="text-2xl font-bold text-white mb-4">Próximamente</h3>
                <p className="text-white/70 mb-8 text-lg">
                  Las colecciones estarán disponibles en una próxima actualización
                </p>
              </div>
            </div>
          )}

          {activeSection === 'settings' && (
            <div>
              <h2 className="text-2xl font-bold text-white mb-6">⚙️ Configuración del Sitio</h2>
              <div className="space-y-8">
                {/* Información Básica */}
                <div className="bg-cosmic-dark/30 rounded-xl p-6 border border-cosmic-indigo/30">
                  <h3 className="text-lg font-semibold text-white mb-4">🏪 Información Básica</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-medium text-white mb-2">
                        Nombre de la Tienda
                      </label>
                      <input
                        type="text"
                        value={editableSettings?.siteName || ''}
                        onChange={(e) => handleSettingsChange('siteName', e.target.value)}
                        className="w-full p-3 bg-gray-800/90 border-2 border-gray-600 rounded-lg text-white placeholder-gray-400 focus:border-cosmic focus:ring-2 focus:ring-cosmic/30 focus:bg-gray-700/90 transition-all duration-300 shadow-inner"
                        placeholder="Mi Tienda Anime"
                      />
                      <p className="text-xs text-white/60 mt-1">El nombre que aparecerá en el navegador y en los resultados de búsqueda</p>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-white mb-2">
                        Email de Contacto
                      </label>
                      <input
                        type="email"
                        value={editableSettings?.contactEmail || ''}
                        onChange={(e) => handleSettingsChange('contactEmail', e.target.value)}
                        className="w-full p-3 bg-gray-800/90 border-2 border-gray-600 rounded-lg text-white placeholder-gray-400 focus:border-cosmic focus:ring-2 focus:ring-cosmic/30 focus:bg-gray-700/90 transition-all duration-300 shadow-inner"
                        placeholder="contacto@mitienda.com"
                      />
                      <p className="text-xs text-white/60 mt-1">Email principal para consultas y soporte</p>
                    </div>
                    <div className="md:col-span-2">
                      <label className="block text-sm font-medium text-white mb-2">
                        Descripción de la Tienda
                      </label>
                      <textarea
                        value={editableSettings?.siteDescription || ''}
                        onChange={(e) => handleSettingsChange('siteDescription', e.target.value)}
                        rows={3}
                        className="w-full p-3 bg-gray-800/90 border-2 border-gray-600 rounded-lg text-white placeholder-gray-400 focus:border-cosmic focus:ring-2 focus:ring-cosmic/30 focus:bg-gray-700/90 transition-all duration-300 shadow-inner resize-none"
                        placeholder="Describe tu tienda de ropa anime..."
                      />
                      <p className="text-xs text-white/60 mt-1">Descripción que aparecerá en los motores de búsqueda</p>
                    </div>
                  </div>
                </div>

                {/* Información de Contacto */}
                <div className="bg-cosmic-dark/30 rounded-xl p-6 border border-cosmic-indigo/30">
                  <h3 className="text-lg font-semibold text-white mb-4">📞 Información de Contacto</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-medium text-white mb-2">
                        Teléfono de Contacto
                      </label>
                      <input
                        type="tel"
                        value={editableSettings?.phone || ''}
                        onChange={(e) => handleSettingsChange('phone', e.target.value)}
                        className="w-full p-3 bg-gray-800/90 border-2 border-gray-600 rounded-lg text-white placeholder-gray-400 focus:border-cosmic focus:ring-2 focus:ring-cosmic/30 focus:bg-gray-700/90 transition-all duration-300 shadow-inner"
                        placeholder="+57 300 123 4567"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-white mb-2">
                        Dirección
                      </label>
                      <input
                        type="text"
                        value={editableSettings?.address || ''}
                        onChange={(e) => handleSettingsChange('address', e.target.value)}
                        className="w-full p-3 bg-gray-800/90 border-2 border-gray-600 rounded-lg text-white placeholder-gray-400 focus:border-cosmic focus:ring-2 focus:ring-cosmic/30 focus:bg-gray-700/90 transition-all duration-300 shadow-inner"
                        placeholder="Calle 123 #45-67, Bogotá"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-white mb-2">
                        Ciudad
                      </label>
                      <input
                        type="text"
                        value={editableSettings?.city || ''}
                        onChange={(e) => handleSettingsChange('city', e.target.value)}
                        className="w-full p-3 bg-gray-800/90 border-2 border-gray-600 rounded-lg text-white placeholder-gray-400 focus:border-cosmic focus:ring-2 focus:ring-cosmic/30 focus:bg-gray-700/90 transition-all duration-300 shadow-inner"
                        placeholder="Bogotá"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-white mb-2">
                        País
                      </label>
                      <select
                        value={editableSettings?.country || 'Colombia'}
                        onChange={(e) => handleSettingsChange('country', e.target.value)}
                        className="w-full p-3 bg-gray-800/90 border-2 border-gray-600 rounded-lg text-white focus:border-cosmic focus:ring-2 focus:ring-cosmic/30 focus:bg-gray-700/90 transition-all duration-300 shadow-inner"
                      >
                        <option value="Colombia">Colombia</option>
                        <option value="México">México</option>
                        <option value="Argentina">Argentina</option>
                        <option value="Chile">Chile</option>
                        <option value="Perú">Perú</option>
                        <option value="España">España</option>
                      </select>
                    </div>
                  </div>
                </div>

                {/* Configuración de Envíos */}
                <div className="bg-cosmic-dark/30 rounded-xl p-6 border border-cosmic-indigo/30">
                  <h3 className="text-lg font-semibold text-white mb-4">🚚 Configuración de Envíos</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-medium text-white mb-2">
                        Costo de Envío Estándar
                      </label>
                      <input
                        type="number"
                        value={editableSettings?.shippingCost || ''}
                        onChange={(e) => handleSettingsChange('shippingCost', e.target.value)}
                        className="w-full p-3 bg-gray-800/90 border-2 border-gray-600 rounded-lg text-white placeholder-gray-400 focus:border-cosmic focus:ring-2 focus:ring-cosmic/30 focus:bg-gray-700/90 transition-all duration-300 shadow-inner"
                        placeholder="15000"
                      />
                      <p className="text-xs text-white/60 mt-1">Costo en pesos colombianos</p>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-white mb-2">
                        Envío Gratis desde
                      </label>
                      <input
                        type="number"
                        value={editableSettings?.freeShippingThreshold || ''}
                        onChange={(e) => handleSettingsChange('freeShippingThreshold', e.target.value)}
                        className="w-full p-3 bg-gray-800/90 border-2 border-gray-600 rounded-lg text-white placeholder-gray-400 focus:border-cosmic focus:ring-2 focus:ring-cosmic/30 focus:bg-gray-700/90 transition-all duration-300 shadow-inner"
                        placeholder="100000"
                      />
                      <p className="text-xs text-white/60 mt-1">Monto mínimo para envío gratis</p>
                    </div>
                    <div className="md:col-span-2">
                      <label className="block text-sm font-medium text-white mb-2">
                        Información de Envío
                      </label>
                      <textarea
                        value={editableSettings?.shippingInfo || ''}
                        onChange={(e) => handleSettingsChange('shippingInfo', e.target.value)}
                        rows={3}
                        className="w-full p-3 bg-gray-800/90 border-2 border-gray-600 rounded-lg text-white placeholder-gray-400 focus:border-cosmic focus:ring-2 focus:ring-cosmic/30 focus:bg-gray-700/90 transition-all duration-300 shadow-inner resize-none"
                        placeholder="Tiempo de entrega: 3-5 días hábiles..."
                      />
                    </div>
                  </div>
                </div>

                {/* Redes Sociales */}
                <div className="bg-cosmic-dark/30 rounded-xl p-6 border border-cosmic-indigo/30">
                  <h3 className="text-lg font-semibold text-white mb-4">📱 Redes Sociales</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-medium text-white mb-2">
                        Instagram
                      </label>
                      <input
                        type="url"
                        value={editableSettings?.socialMedia?.instagram || ''}
                        onChange={(e) => handleSettingsChange('socialMedia.instagram', e.target.value)}
                        className="w-full p-3 bg-gray-800/90 border-2 border-gray-600 rounded-lg text-white placeholder-gray-400 focus:border-cosmic focus:ring-2 focus:ring-cosmic/30 focus:bg-gray-700/90 transition-all duration-300 shadow-inner"
                        placeholder="https://instagram.com/tutienda"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-white mb-2">
                        Facebook
                      </label>
                      <input
                        type="url"
                        value={editableSettings?.socialMedia?.facebook || ''}
                        onChange={(e) => handleSettingsChange('socialMedia.facebook', e.target.value)}
                        className="w-full p-3 bg-gray-800/90 border-2 border-gray-600 rounded-lg text-white placeholder-gray-400 focus:border-cosmic focus:ring-2 focus:ring-cosmic/30 focus:bg-gray-700/90 transition-all duration-300 shadow-inner"
                        placeholder="https://facebook.com/tutienda"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-white mb-2">
                        Twitter
                      </label>
                      <input
                        type="url"
                        value={editableSettings?.socialMedia?.twitter || ''}
                        onChange={(e) => handleSettingsChange('socialMedia.twitter', e.target.value)}
                        className="w-full p-3 bg-gray-800/90 border-2 border-gray-600 rounded-lg text-white placeholder-gray-400 focus:border-cosmic focus:ring-2 focus:ring-cosmic/30 focus:bg-gray-700/90 transition-all duration-300 shadow-inner"
                        placeholder="https://twitter.com/tutienda"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-white mb-2">
                        TikTok
                      </label>
                      <input
                        type="url"
                        value={editableSettings?.socialMedia?.tiktok || ''}
                        onChange={(e) => handleSettingsChange('socialMedia.tiktok', e.target.value)}
                        className="w-full p-3 bg-gray-800/90 border-2 border-gray-600 rounded-lg text-white placeholder-gray-400 focus:border-cosmic focus:ring-2 focus:ring-cosmic/30 focus:bg-gray-700/90 transition-all duration-300 shadow-inner"
                        placeholder="https://tiktok.com/@tutienda"
                      />
                    </div>
                  </div>
                </div>

                {/* Configuración SEO */}
                <div className="bg-cosmic-dark/30 rounded-xl p-6 border border-cosmic-indigo/30">
                  <h3 className="text-lg font-semibold text-white mb-4">🔍 Configuración SEO</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-medium text-white mb-2">
                        Palabras Clave
                      </label>
                      <input
                        type="text"
                        value={editableSettings?.keywords || ''}
                        onChange={(e) => handleSettingsChange('keywords', e.target.value)}
                        className="w-full p-3 bg-gray-800/90 border-2 border-gray-600 rounded-lg text-white placeholder-gray-400 focus:border-cosmic focus:ring-2 focus:ring-cosmic/30 focus:bg-gray-700/90 transition-all duration-300 shadow-inner"
                        placeholder="ropa anime, camisetas, manga, cosplay"
                      />
                      <p className="text-xs text-white/60 mt-1">Separadas por comas</p>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-white mb-2">
                        Idioma del Sitio
                      </label>
                      <select
                        value={editableSettings?.language || 'es'}
                        onChange={(e) => handleSettingsChange('language', e.target.value)}
                        className="w-full p-3 bg-gray-800/90 border-2 border-gray-600 rounded-lg text-white focus:border-cosmic focus:ring-2 focus:ring-cosmic/30 focus:bg-gray-700/90 transition-all duration-300 shadow-inner"
                      >
                        <option value="es">Español</option>
                        <option value="en">English</option>
                        <option value="pt">Português</option>
                      </select>
                    </div>
                  </div>
                </div>
              </div>
              <div className="mt-6 flex justify-end">
                <button
                  onClick={() => {/* TODO: Implementar guardado de configuración */}}
                  className="bg-gradient-to-r from-cosmic to-cosmic-purple hover:from-cosmic-purple hover:to-cosmic text-white px-6 py-3 rounded-lg font-semibold transition-all duration-300 hover:animate-bounce-gentle shadow-lg hover:shadow-cosmic-strong border border-cosmic/30"
                >
                  💾 Guardar Configuración
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Mensaje de feedback */}
        {feedbackMessage && (
          <div className="fixed bottom-4 right-4 bg-cosmic text-white px-6 py-3 rounded-lg shadow-lg z-50 animate-fade-in-up">
            {feedbackMessage}
          </div>
        )}
      </div>
    </div>
  );
};

export default ContentManagement;