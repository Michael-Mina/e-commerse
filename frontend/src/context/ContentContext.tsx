import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { collection, doc, getDoc, setDoc, updateDoc, deleteDoc, getDocs, query, orderBy } from 'firebase/firestore';
import { db } from '../config/firebase';

// Interfaces para el contenido dinámico
export interface HeroContent {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  mainImage: string;
  buttonText: string;
  buttonLink: string;
  secondaryButtonText: string;
  secondaryButtonLink: string;
  stats: {
    products: string;
    rating: string;
    customers: string;
  };
}

export interface CategoryContent {
  id: string;
  name: string;
  image: string;
  count: number;
  link: string;
  isActive: boolean;
  order: number;
}

export interface CollectionContent {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  backgroundImage: string;
  products: Array<{
    name: string;
    description: string;
    color: string;
  }>;
  buttonText: string;
  buttonLink: string;
  isActive: boolean;
}

export interface SiteSettings {
  id: string;
  siteName: string;
  siteDescription: string;
  logo: string;
  favicon: string;
  primaryColor: string;
  secondaryColor: string;
  accentColor?: string;
  currency: string;
  currencySymbol: string;
  priceFormat?: string;
  primaryFont?: string;
  fontSize?: string;
  maxWidth?: string;
  spacing?: string;
  shippingInfo: string;
  shippingCost?: number;
  freeShippingThreshold?: number;
  contactEmail: string;
  phone?: string;
  address?: string;
  city?: string;
  country?: string;
  keywords?: string;
  language?: string;
  socialMedia: {
    facebook: string;
    instagram: string;
    twitter: string;
    tiktok?: string;
  };
}

interface ContentContextType {
  // Estados
  heroContent: HeroContent | null;
  categories: CategoryContent[];
  collections: CollectionContent[];
  siteSettings: SiteSettings | null;
  loading: boolean;
  error: string | null;

  // Acciones Hero
  updateHeroContent: (content: Partial<HeroContent>) => Promise<void>;
  
  // Acciones Categorías
  addCategory: (category: Omit<CategoryContent, 'id'>) => Promise<void>;
  updateCategory: (id: string, category: Partial<CategoryContent>) => Promise<void>;
  deleteCategory: (id: string) => Promise<void>;
  reorderCategories: (categories: CategoryContent[]) => Promise<void>;
  
  // Acciones Colecciones
  addCollection: (collection: Omit<CollectionContent, 'id'>) => Promise<void>;
  updateCollection: (id: string, collection: Partial<CollectionContent>) => Promise<void>;
  deleteCollection: (id: string) => Promise<void>;
  
  // Acciones Configuración
  updateSiteSettings: (settings: Partial<SiteSettings>) => Promise<void>;
  
  // Utilidades
  refreshContent: () => Promise<void>;
}

const ContentContext = createContext<ContentContextType | undefined>(undefined);

export const useContent = () => {
  const context = useContext(ContentContext);
  if (!context) {
    throw new Error('useContent must be used within a ContentProvider');
  }
  return context;
};

interface ContentProviderProps {
  children: ReactNode;
}

export const ContentProvider: React.FC<ContentProviderProps> = ({ children }) => {
  const [heroContent, setHeroContent] = useState<HeroContent | null>(null);
  const [categories, setCategories] = useState<CategoryContent[]>([]);
  const [collections, setCollections] = useState<CollectionContent[]>([]);
  const [siteSettings, setSiteSettings] = useState<SiteSettings | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Cargar contenido inicial
  useEffect(() => {
    loadContent();
  }, []);

  const loadContent = async () => {
    try {
      setLoading(true);
      setError(null);

      // Cargar Hero Content
      const heroDoc = await getDoc(doc(db, 'content', 'hero'));
      if (heroDoc.exists()) {
        setHeroContent({ id: 'hero', ...heroDoc.data() } as HeroContent);
      } else {
        // Crear contenido por defecto
        const defaultHero: HeroContent = {
          id: 'hero',
          title: 'Ropa de Anime',
          subtitle: 'Estampada',
          description: 'Descubre nuestra colección exclusiva de ropa con diseños de tus animes favoritos. Calidad premium y envío gratis en compras superiores a $120.000.',
          mainImage: 'https://images.unsplash.com/photo-1556821840-3a63f95609a7?w=600',
          buttonText: 'Ver Productos',
          buttonLink: '/products',
          secondaryButtonText: 'Ver Productos',
          secondaryButtonLink: '/products',
          stats: {
            products: '500+',
            rating: '4.9★',
            customers: '2.5K+'
          }
        };
        await setDoc(doc(db, 'content', 'hero'), defaultHero);
        setHeroContent(defaultHero);
      }

      // Cargar Categorías
      const categoriesQuery = query(collection(db, 'content', 'categories', 'items'), orderBy('order'));
      const categoriesSnapshot = await getDocs(categoriesQuery);
      const categoriesData = categoriesSnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as CategoryContent[];
      
      if (categoriesData.length === 0) {
        // Crear categorías por defecto
        const defaultCategories: Omit<CategoryContent, 'id'>[] = [
          { name: 'Kimetsu no Yaiba', image: 'https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=300', count: 25, link: '/products?category=kimetsu', isActive: true, order: 1 },
          { name: 'Chainsaw Man', image: 'https://images.unsplash.com/photo-1551698618-1dfe5d97d256?w=300', count: 18, link: '/products?category=chainsaw', isActive: true, order: 2 },
          { name: 'Camisetas', image: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=300', count: 78, link: '/products?category=camisetas', isActive: true, order: 4 }
        ];
        
        for (const category of defaultCategories) {
          await addCategory(category);
        }
      } else {
        setCategories(categoriesData);
      }

      // Cargar Colecciones
      const collectionsQuery = query(collection(db, 'content', 'collections', 'items'), orderBy('order'));
      const collectionsSnapshot = await getDocs(collectionsQuery);
      const collectionsData = collectionsSnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as CollectionContent[];
      
      if (collectionsData.length === 0) {
        // Crear colección por defecto
        const defaultCollection: Omit<CollectionContent, 'id'> = {
          title: 'DROP KIMETSU NO YAIBA',
          subtitle: 'Nueva colección exclusiva de Demon Slayer',
          description: 'Diseños únicos inspirados en la respiración del fuego',
          backgroundImage: 'https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=1200',
          products: [
            { name: 'Hoodie Tanjiro', description: 'Diseño exclusivo con estampado premium de la respiración del agua', color: 'red' },
            { name: 'Camiseta Akaza', description: 'Acid wash con detalles únicos del pilar superior', color: 'orange' },
            { name: 'Hoodie Muzan', description: 'Edición limitada del demonio supremo', color: 'purple' }
          ],
          buttonText: 'Ver Colección Completa',
          buttonLink: '/products?category=kimetsu',
          isActive: true
        };
        await addCollection(defaultCollection);
      } else {
        setCollections(collectionsData);
      }

      // Cargar Configuración del Sitio
      const settingsDoc = await getDoc(doc(db, 'content', 'settings'));
      if (settingsDoc.exists()) {
        setSiteSettings({ id: 'settings', ...settingsDoc.data() } as SiteSettings);
      } else {
        // Crear configuración por defecto
        const defaultSettings: SiteSettings = {
          id: 'settings',
          siteName: 'Anime Store',
          siteDescription: 'Tienda de ropa de anime estampada',
          logo: '',
          favicon: '',
          primaryColor: '#C682D9',
          secondaryColor: '#5503A6',
          currency: 'COP',
          currencySymbol: '$',
          shippingInfo: 'Envío gratis en compras superiores a $120.000',
          contactEmail: 'contacto@animestore.com',
          socialMedia: {
            facebook: '',
            instagram: '',
            twitter: ''
          }
        };
        await setDoc(doc(db, 'content', 'settings'), defaultSettings);
        setSiteSettings(defaultSettings);
      }

    } catch (err) {
      console.error('Error loading content:', err);
      setError('Error al cargar el contenido');
    } finally {
      setLoading(false);
    }
  };

  // Acciones Hero
  const updateHeroContent = async (content: Partial<HeroContent>) => {
    try {
      setError(null);
      if (heroContent) {
        const updatedContent = { ...heroContent, ...content };
        await updateDoc(doc(db, 'content', 'hero'), content);
        setHeroContent(updatedContent);
      }
    } catch (err) {
      console.error('Error updating hero content:', err);
      setError('Error al actualizar el contenido del hero');
    }
  };

  // Acciones Categorías
  const addCategory = async (category: Omit<CategoryContent, 'id'>) => {
    try {
      setError(null);
      const docRef = doc(collection(db, 'content', 'categories', 'items'));
      const newCategory = { ...category, id: docRef.id };
      await setDoc(docRef, category);
      setCategories(prev => [...prev, newCategory]);
    } catch (err) {
      console.error('Error adding category:', err);
      setError('Error al agregar categoría');
    }
  };

  const updateCategory = async (id: string, category: Partial<CategoryContent>) => {
    try {
      setError(null);
      await updateDoc(doc(db, 'content', 'categories', 'items', id), category);
      setCategories(prev => prev.map(cat => cat.id === id ? { ...cat, ...category } : cat));
    } catch (err) {
      console.error('Error updating category:', err);
      setError('Error al actualizar categoría');
    }
  };

  const deleteCategory = async (id: string) => {
    try {
      setError(null);
      await deleteDoc(doc(db, 'content', 'categories', 'items', id));
      setCategories(prev => prev.filter(cat => cat.id !== id));
    } catch (err) {
      console.error('Error deleting category:', err);
      setError('Error al eliminar categoría');
    }
  };

  const reorderCategories = async (newCategories: CategoryContent[]) => {
    try {
      setError(null);
      const batch = newCategories.map((cat, index) => 
        updateDoc(doc(db, 'content', 'categories', 'items', cat.id), { order: index + 1 })
      );
      await Promise.all(batch);
      setCategories(newCategories);
    } catch (err) {
      console.error('Error reordering categories:', err);
      setError('Error al reordenar categorías');
    }
  };

  // Acciones Colecciones
  const addCollection = async (collectionData: Omit<CollectionContent, 'id'>) => {
    try {
      setError(null);
      const docRef = doc(collection(db, 'content', 'collections', 'items'));
      const newCollection = { ...collectionData, id: docRef.id };
      await setDoc(docRef, collectionData);
      setCollections(prev => [...prev, newCollection]);
    } catch (err) {
      console.error('Error adding collection:', err);
      setError('Error al agregar colección');
    }
  };

  const updateCollection = async (id: string, collection: Partial<CollectionContent>) => {
    try {
      setError(null);
      await updateDoc(doc(db, 'content', 'collections', 'items', id), collection);
      setCollections(prev => prev.map(col => col.id === id ? { ...col, ...collection } : col));
    } catch (err) {
      console.error('Error updating collection:', err);
      setError('Error al actualizar colección');
    }
  };

  const deleteCollection = async (id: string) => {
    try {
      setError(null);
      await deleteDoc(doc(db, 'content', 'collections', 'items', id));
      setCollections(prev => prev.filter(col => col.id !== id));
    } catch (err) {
      console.error('Error deleting collection:', err);
      setError('Error al eliminar colección');
    }
  };

  // Acciones Configuración
  const updateSiteSettings = async (settings: Partial<SiteSettings>) => {
    try {
      setError(null);
      await updateDoc(doc(db, 'content', 'settings'), settings);
      setSiteSettings(prev => prev ? { ...prev, ...settings } : null);
    } catch (err) {
      console.error('Error updating site settings:', err);
      setError('Error al actualizar configuración');
    }
  };

  // Utilidades
  const refreshContent = async () => {
    await loadContent();
  };

  const value: ContentContextType = {
    heroContent,
    categories,
    collections,
    siteSettings,
    loading,
    error,
    updateHeroContent,
    addCategory,
    updateCategory,
    deleteCategory,
    reorderCategories,
    addCollection,
    updateCollection,
    deleteCollection,
    updateSiteSettings,
    refreshContent
  };

  return (
    <ContentContext.Provider value={value}>
      {children}
    </ContentContext.Provider>
  );
};
