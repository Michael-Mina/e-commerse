import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { doc, setDoc, getDoc } from 'firebase/firestore';
import { db } from '../config/firebase';
import { useAuth } from './AuthContext';

interface CartItem {
  id: string;
  name: string;
  price: number;
  image: string;
  quantity: number;
  size?: string;
  sizePrice?: number;
  color?: string;
}

interface CartContextType {
  items: CartItem[];
  totalItems: number;
  totalPrice: number;
  loading: boolean;
  addItem: (product: Omit<CartItem, 'quantity'>) => void;
  removeItem: (id: string, size?: string, color?: string) => void;
  updateQuantity: (id: string, quantity: number, size?: string, color?: string) => void;
  clearCart: () => void;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export const useCart = () => {
  const context = useContext(CartContext);
  if (context === undefined) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};

interface CartProviderProps {
  children: ReactNode;
}

export const CartProvider: React.FC<CartProviderProps> = ({ children }) => {
  const [items, setItems] = useState<CartItem[]>([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  // Cargar carrito desde Firebase o localStorage
  useEffect(() => {
    const loadCart = async () => {
      setLoading(true);
      
      if (user) {
        // Usuario autenticado: cargar desde Firebase
        try {
          const cartRef = doc(db, 'userCarts', user.uid);
          const cartSnap = await getDoc(cartRef);
          
          if (cartSnap.exists()) {
            const cartData = cartSnap.data();
            setItems(cartData.items || []);
          } else {
            // Si no existe carrito en Firebase, intentar cargar desde localStorage
            const savedCart = localStorage.getItem('cart');
            if (savedCart) {
              try {
                const localCart = JSON.parse(savedCart);
                setItems(localCart);
                // Migrar carrito local a Firebase
                await setDoc(cartRef, { 
                  items: localCart,
                  lastUpdated: new Date().toISOString()
                });
                // Limpiar localStorage después de migrar
                localStorage.removeItem('cart');
              } catch (error) {
                console.error('Error migrando carrito:', error);
                setItems([]);
              }
            } else {
              setItems([]);
            }
          }
        } catch (error) {
          console.error('Error cargando carrito desde Firebase:', error);
          // Fallback a localStorage
          const savedCart = localStorage.getItem('cart');
          if (savedCart) {
            try {
              setItems(JSON.parse(savedCart));
            } catch (parseError) {
              console.error('Error parseando carrito local:', parseError);
              setItems([]);
            }
          }
        }
      } else {
        // Usuario no autenticado: cargar desde localStorage
        const savedCart = localStorage.getItem('cart');
        if (savedCart) {
          try {
            setItems(JSON.parse(savedCart));
          } catch (error) {
            console.error('Error cargando carrito local:', error);
            setItems([]);
          }
        } else {
          setItems([]);
        }
      }
      
      setLoading(false);
    };

    loadCart();
  }, [user]);

  // Guardar carrito en Firebase o localStorage (con debounce para evitar loops)
  useEffect(() => {
    if (loading) return;

    const saveCart = async () => {
      if (user) {
        // Usuario autenticado: guardar en Firebase
        try {
          const cartRef = doc(db, 'userCarts', user.uid);
          await setDoc(cartRef, { 
            items,
            lastUpdated: new Date().toISOString()
          });
        } catch (error) {
          console.error('Error guardando carrito en Firebase:', error);
          // Fallback a localStorage
          localStorage.setItem('cart', JSON.stringify(items));
        }
      } else {
        // Usuario no autenticado: guardar en localStorage
        localStorage.setItem('cart', JSON.stringify(items));
      }
    };

    // Debounce para evitar guardar demasiado frecuentemente
    const timeoutId = setTimeout(saveCart, 500);
    return () => clearTimeout(timeoutId);
  }, [items, user, loading]);

  const addItem = (product: Omit<CartItem, 'quantity'>) => {
    setItems(prevItems => {
      // Buscar si ya existe el mismo producto con la misma talla y color
      const existingItem = prevItems.find(item => 
        item.id === product.id && item.size === product.size && item.color === product.color
      );
      
      if (existingItem) {
        const updatedItems = prevItems.map(item =>
          item.id === product.id && item.size === product.size && item.color === product.color
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
        return updatedItems;
      } else {
        const newItems = [...prevItems, { ...product, quantity: 1 }];
        return newItems;
      }
    });
  };

  const removeItem = (id: string, size?: string, color?: string) => {
    setItems(prevItems => {
      const updatedItems = prevItems.filter(item => 
        !(item.id === id && item.size === size && item.color === color)
      );
      return updatedItems;
    });
  };

  const updateQuantity = (id: string, quantity: number, size?: string, color?: string) => {
    if (quantity <= 0) {
      removeItem(id, size, color);
      return;
    }

    setItems(prevItems =>
      prevItems.map(item =>
        item.id === id && item.size === size && item.color === color ? { ...item, quantity } : item
      )
    );
  };

  const clearCart = () => {
    setItems([]);
  };

  const totalItems = items.reduce((total, item) => total + item.quantity, 0);
  const totalPrice = items.reduce((total, item) => total + (item.price * item.quantity), 0);

  const value = {
    items,
    totalItems,
    totalPrice,
    loading,
    addItem,
    removeItem,
    updateQuantity,
    clearCart
  };

  return (
    <CartContext.Provider value={value}>
      {children}
    </CartContext.Provider>
  );
};
