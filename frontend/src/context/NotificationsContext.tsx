import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { useProducts } from './ProductsContextSimple';
import { doc, updateDoc } from 'firebase/firestore';
import { db } from '../config/firebase';
import toast from 'react-hot-toast';

interface StockNotification {
  id: string;
  type: 'low_stock' | 'out_of_stock';
  productId: string;
  productName: string;
  currentStock: number;
  timestamp: Date;
  resolved: boolean;
}

interface NotificationsContextType {
  notifications: StockNotification[];
  resolveNotification: (id: string) => void;
  clearResolvedNotifications: () => void;
  getUnresolvedNotifications: () => StockNotification[];
  getNotificationsByType: (type: 'low_stock' | 'out_of_stock') => StockNotification[];
  getTotalStock: (product: any) => number;
}

const NotificationsContext = createContext<NotificationsContextType | undefined>(undefined);

export const useNotifications = () => {
  const context = useContext(NotificationsContext);
  if (!context) {
    throw new Error('useNotifications must be used within a NotificationsProvider');
  }
  return context;
};

export const NotificationsProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { products } = useProducts();
  const [notifications, setNotifications] = useState<StockNotification[]>([]);

  // Función para calcular el stock total de todas las variantes de un producto
  const getTotalStock = useCallback((product: any): number => {
    if (!product.variants || Object.keys(product.variants).length === 0) {
      return product.stock || 0;
    }
    let totalStock = 0;
    Object.keys(product.variants).forEach(size => {
      Object.keys(product.variants[size]).forEach(color => {
        const stock = product.variants[size][color].stock;
        if (stock && stock > 0) {
          totalStock += stock;
        }
      });
    });
    return totalStock;
  }, []);

  // Función para deshabilitar un producto
  const disableProduct = useCallback(async (productId: string, productName: string) => {
    try {
      const productRef = doc(db, 'products', productId);
      await updateDoc(productRef, {
        isActive: false,
        disabledAt: new Date().toISOString(),
        disabledReason: 'Sin stock disponible'
      });

      // Crear notificación de producto deshabilitado
      const notificationId = `out_${productId}`;
      
      setNotifications(prev => {
        // Verificar si ya existe una notificación no resuelta para este producto
        const exists = prev.some(n => 
          n.productId === productId && 
          n.type === 'out_of_stock' && 
          !n.resolved
        );
        
        if (!exists) {
          const notification: StockNotification = {
            id: notificationId,
            type: 'out_of_stock',
            productId,
            productName,
            currentStock: 0,
            timestamp: new Date(),
            resolved: false
          };
          
          return [notification, ...prev];
        }
        return prev;
      });
      
      // Mostrar toast de notificación
      toast.error(`🚨 ${productName} se ha deshabilitado automáticamente por falta de stock`, {
        duration: 8000,
        position: 'top-right'
      });

      console.log(`🔴 Producto ${productName} deshabilitado automáticamente por falta de stock`);
    } catch (error) {
      console.error('Error deshabilitando producto:', error);
      toast.error('Error al deshabilitar producto automáticamente');
    }
  }, []);

  // Función para crear notificación de stock bajo
  const createLowStockNotification = useCallback((product: any, currentStock: number) => {
    const notificationId = `low_${product.id}`;
    
    setNotifications(prev => {
      // Verificar si ya existe una notificación no resuelta para este producto
      const exists = prev.some(n => 
        n.productId === product.id && 
        n.type === 'low_stock' && 
        !n.resolved
      );
      
      if (!exists) {
        const notification: StockNotification = {
          id: notificationId,
          type: 'low_stock',
          productId: product.id,
          productName: product.name,
          currentStock,
          timestamp: new Date(),
          resolved: false
        };
        
        return [notification, ...prev];
      }
      return prev;
    });

    console.log(`⚠️ Stock bajo detectado: ${product.name} - ${currentStock} unidades`);
  }, []);

  // Función para monitorear el stock de todos los productos
  const monitorStock = useCallback(async () => {
    if (!products || products.length === 0) return;

    console.log('🔄 Monitoreando stock de productos...');

    for (const product of products) {
      // Solo monitorear productos activos
      if (product.isActive !== false) {
        const totalStock = getTotalStock(product);

        if (totalStock === 0) {
          await disableProduct(product.id, product.name);
        } else if (totalStock < 10 && totalStock > 0) {
          createLowStockNotification(product, totalStock);
        }
      }
    }
  }, [products, getTotalStock, disableProduct, createLowStockNotification]);

  // Función para marcar una notificación como resuelta
  const resolveNotification = useCallback((id: string) => {
    setNotifications(prev =>
      prev.map(n => (n.id === id ? { ...n, resolved: true } : n))
    );
    toast.success('Notificación marcada como resuelta');
  }, []);

  // Función para limpiar notificaciones resueltas
  const clearResolvedNotifications = useCallback(() => {
    setNotifications(prev => prev.filter(n => !n.resolved));
    toast.success('Notificaciones resueltas limpiadas');
  }, []);

  const getUnresolvedNotifications = useCallback(() => {
    return notifications.filter(n => !n.resolved);
  }, [notifications]);

  const getNotificationsByType = useCallback((type: 'low_stock' | 'out_of_stock') => {
    return notifications.filter(n => n.type === type && !n.resolved);
  }, [notifications]);

  // Efecto para limpiar notificaciones duplicadas al inicio
  useEffect(() => {
    setNotifications(prev => {
      // Eliminar duplicados basándose en productId y type
      const uniqueNotifications = prev.reduce((acc, current) => {
        const exists = acc.find(n => 
          n.productId === current.productId && 
          n.type === current.type && 
          !n.resolved
        );
        if (!exists) {
          acc.push(current);
        }
        return acc;
      }, [] as StockNotification[]);
      
      return uniqueNotifications;
    });
  }, []);

  // Efecto para monitorear stock cuando cambian los productos
  useEffect(() => {
    if (products && products.length > 0) {
      monitorStock();
    }
  }, [products, monitorStock]);

  const value = {
    notifications,
    resolveNotification,
    clearResolvedNotifications,
    getUnresolvedNotifications,
    getNotificationsByType,
    getTotalStock
  };

  return (
    <NotificationsContext.Provider value={value}>
      {children}
    </NotificationsContext.Provider>
  );
};
