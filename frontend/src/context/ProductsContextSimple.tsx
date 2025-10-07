import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { collection, addDoc, getDocs, query, orderBy } from 'firebase/firestore';
import { db } from '../config/firebase';
import toast from 'react-hot-toast';

export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  category: string;
  stock: number;
  images: string[];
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
  rating?: number;
  isActive?: boolean;
  disabledAt?: string;
  enabledAt?: string;
  createdAt: Date;
  updatedAt: Date;
}

interface ProductsContextType {
  products: Product[];
  loading: boolean;
  addProduct: (product: Omit<Product, 'id' | 'createdAt' | 'updatedAt'>) => Promise<void>;
  refreshProducts: () => Promise<void>;
}

const ProductsContext = createContext<ProductsContextType | undefined>(undefined);

export const useProducts = () => {
  const context = useContext(ProductsContext);
  if (context === undefined) {
    throw new Error('useProducts must be used within a ProductsProvider');
  }
  return context;
};

interface ProductsProviderProps {
  children: ReactNode;
}

export const ProductsProvider: React.FC<ProductsProviderProps> = ({ children }) => {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  // Cargar productos desde Firestore
  const loadProducts = async () => {
    try {
      setLoading(true);
      console.log('🔄 Cargando productos desde Firestore...');
      
      const productsRef = collection(db, 'products');
      const q = query(productsRef, orderBy('createdAt', 'desc'));
      const querySnapshot = await getDocs(q);
      
      const productsData: Product[] = [];
      querySnapshot.forEach((doc) => {
        const data = doc.data();
        productsData.push({
          id: doc.id,
          ...data,
          createdAt: data.createdAt?.toDate() || new Date(),
          updatedAt: data.updatedAt?.toDate() || new Date(),
        } as Product);
      });
      
      console.log('✅ Productos cargados:', productsData.length);
      setProducts(productsData);
    } catch (error) {
      console.error('❌ Error cargando productos:', error);
      toast.error('Error al cargar productos');
      // En caso de error, mantener productos vacíos
      setProducts([]);
    } finally {
      setLoading(false);
    }
  };

  // Agregar nuevo producto
  const addProduct = async (productData: Omit<Product, 'id' | 'createdAt' | 'updatedAt'>) => {
    try {
      console.log('🔄 Creando producto:', productData);
      
      const productsRef = collection(db, 'products');
      const newProduct = {
        ...productData,
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      
      const docRef = await addDoc(productsRef, newProduct);
      console.log('✅ Producto creado con ID:', docRef.id);
      
      // Agregar el producto a la lista local inmediatamente
      const newProductWithId: Product = {
        id: docRef.id,
        ...newProduct,
      };
      
      setProducts(prev => [newProductWithId, ...prev]);
      toast.success('¡Producto creado exitosamente!');
      
    } catch (error) {
      console.error('❌ Error creando producto:', error);
      toast.error('Error al crear el producto');
      throw error;
    }
  };

  // Refrescar productos
  const refreshProducts = async () => {
    await loadProducts();
  };

  // Cargar productos al montar el componente
  useEffect(() => {
    loadProducts();
  }, []);

  // Escuchar cambios en tiempo real (opcional, puede causar problemas)
  // useEffect(() => {
  //   const productsRef = collection(db, 'products');
  //   const q = query(productsRef, orderBy('createdAt', 'desc'));
    
  //   const unsubscribe = onSnapshot(q, (querySnapshot) => {
  //     const productsData: Product[] = [];
  //     querySnapshot.forEach((doc) => {
  //       const data = doc.data();
  //       productsData.push({
  //         id: doc.id,
  //         ...data,
  //         createdAt: data.createdAt?.toDate() || new Date(),
  //         updatedAt: data.updatedAt?.toDate() || new Date(),
  //       } as Product);
  //     });
      
  //     setProducts(productsData);
  //     setLoading(false);
  //   });

  //   return () => unsubscribe();
  // }, []);

  const value = {
    products,
    loading,
    addProduct,
    refreshProducts,
  };

  return (
    <ProductsContext.Provider value={value}>
      {children}
    </ProductsContext.Provider>
  );
};
