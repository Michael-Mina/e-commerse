import { useState, useEffect } from 'react';
import { collection, onSnapshot } from 'firebase/firestore';
import { db } from '../config/firebase';

interface DashboardStats {
  totalSales: number;
  totalOrders: number;
  totalUsers: number;
  totalProducts: number;
  salesChange: number;
  ordersChange: number;
  usersChange: number;
  productsChange: number;
}

interface RecentOrder {
  id: string;
  customer: string;
  email: string;
  total: number;
  status: string;
  date: string;
}

interface Product {
  id: string;
  isActive?: boolean;
  [key: string]: any;
}

interface Order {
  id: string;
  total?: number;
  date?: string;
  createdAt?: string;
  customerName?: string;
  customer?: string;
  customerEmail?: string;
  email?: string;
  status?: string;
  [key: string]: any;
}

interface User {
  id: string;
  [key: string]: any;
}

export const useDashboardData = () => {
  const [stats, setStats] = useState<DashboardStats>({
    totalSales: 0,
    totalOrders: 0,
    totalUsers: 0,
    totalProducts: 0,
    salesChange: 0,
    ordersChange: 0,
    usersChange: 0,
    productsChange: 0
  });
  
  const [recentOrders, setRecentOrders] = useState<RecentOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // Configurar listeners en tiempo real
    const unsubscribeProducts = onSnapshot(
      collection(db, 'products'),
      (snapshot) => {
        const products: Product[] = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        const activeProducts = products.filter(p => p.isActive !== false);
        updateStats({ totalProducts: activeProducts.length });
      },
      (err) => {
        console.error('Error listening to products:', err);
        setError('Error al cargar productos');
      }
    );

    const unsubscribeOrders = onSnapshot(
      collection(db, 'orders'),
      (snapshot) => {
        const orders: Order[] = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        
        // Calcular ventas totales
        const totalSales = orders.reduce((sum, order) => sum + (order.total || 0), 0);
        
        // Obtener órdenes recientes
        const recentOrdersData = orders
          .sort((a, b) => {
            const dateA = new Date(a.date || a.createdAt || 0).getTime();
            const dateB = new Date(b.date || b.createdAt || 0).getTime();
            return dateB - dateA;
          })
          .slice(0, 5)
          .map(order => ({
            id: order.id,
            customer: order.customerName || order.customer || 'Cliente',
            email: order.customerEmail || order.email || 'email@ejemplo.com',
            total: order.total || 0,
            status: order.status || 'pending',
            date: order.date || order.createdAt || new Date().toISOString()
          }));

        updateStats({ 
          totalSales, 
          totalOrders: orders.length 
        });
        setRecentOrders(recentOrdersData);
      },
      (err) => {
        console.error('Error listening to orders:', err);
        setError('Error al cargar órdenes');
      }
    );

    const unsubscribeUsers = onSnapshot(
      collection(db, 'users'),
      (snapshot) => {
        const users: User[] = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        updateStats({ totalUsers: users.length });
      },
      (err) => {
        console.error('Error listening to users:', err);
        setError('Error al cargar usuarios');
      }
    );

    setLoading(false);

    // Cleanup listeners
    return () => {
      unsubscribeProducts();
      unsubscribeOrders();
      unsubscribeUsers();
    };
  }, []);

  // Función para actualizar estadísticas de forma parcial
  const updateStats = (updates: Partial<DashboardStats>) => {
    setStats(prevStats => ({
      ...prevStats,
      ...updates
    }));
  };

  // Inicializar cambios porcentuales (simulados)
  useEffect(() => {
    const salesChange = Math.floor(Math.random() * 20) + 5; // 5-25%
    const ordersChange = Math.floor(Math.random() * 15) + 3; // 3-18%
    const usersChange = Math.floor(Math.random() * 25) + 10; // 10-35%
    const productsChange = Math.floor(Math.random() * 10) + 1; // 1-11%

    updateStats({
      salesChange,
      ordersChange,
      usersChange,
      productsChange
    });
  }, []);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('es-CO', {
      style: 'currency',
      currency: 'COP',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(amount);
  };

  const formatNumber = (num: number) => {
    return new Intl.NumberFormat('es-CO').format(num);
  };

  return {
    stats,
    recentOrders,
    loading,
    error,
    formatCurrency,
    formatNumber
  };
};
