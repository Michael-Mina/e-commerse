import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';

interface CartItem {
  id: string;
  name: string;
  price: number;
  quantity: number;
  image?: string;
  designId?: string;
  size?: string;
  color?: string;
  observations?: string;
}

interface CartContextType {
  items: CartItem[];
  totalItems: number;
  totalPrice: number;
  loading: boolean;
  addItem: (item: CartItem) => Promise<void>;
  removeItem: (id: string) => Promise<void>;
  updateQuantity: (id: string, quantity: number) => Promise<void>;
  clearCart: () => Promise<void>;
  loadCart: () => Promise<void>;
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

  // Cargar carrito desde Firebase
  const loadCart = async () => {
    setLoading(true);
    try {
      const response = await fetch('http://localhost:5000/api/cart');
      if (response.ok) {
        const cartItems = await response.json();
        setItems(cartItems);
      } else {
        console.error('Error cargando carrito:', response.statusText);
        setItems([]);
      }
    } catch (error) {
      console.error('Error cargando carrito:', error);
      setItems([]);
    } finally {
      setLoading(false);
    }
  };

  // Cargar carrito al inicializar
  useEffect(() => {
    loadCart();
  }, []);

  const addItem = async (item: CartItem) => {
    try {
      const response = await fetch('http://localhost:5000/api/cart', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(item)
      });

      if (response.ok) {
        await loadCart(); // Recargar carrito
      } else {
        throw new Error(`Error agregando item: ${response.statusText}`);
      }
    } catch (error) {
      console.error('Error agregando item al carrito:', error);
      throw error;
    }
  };

  const removeItem = async (id: string) => {
    try {
      const response = await fetch(`http://localhost:5000/api/cart/${id}`, {
        method: 'DELETE'
      });

      if (response.ok) {
        await loadCart(); // Recargar carrito
      } else {
        throw new Error(`Error eliminando item: ${response.statusText}`);
      }
    } catch (error) {
      console.error('Error eliminando item del carrito:', error);
      throw error;
    }
  };

  const updateQuantity = async (id: string, quantity: number) => {
    try {
      const response = await fetch(`http://localhost:5000/api/cart/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ quantity })
      });

      if (response.ok) {
        await loadCart(); // Recargar carrito
      } else {
        throw new Error(`Error actualizando cantidad: ${response.statusText}`);
      }
    } catch (error) {
      console.error('Error actualizando cantidad:', error);
      throw error;
    }
  };

  const clearCart = async () => {
    try {
      const response = await fetch('http://localhost:5000/api/cart', {
        method: 'DELETE'
      });

      if (response.ok) {
        await loadCart(); // Recargar carrito
      } else {
        throw new Error(`Error limpiando carrito: ${response.statusText}`);
      }
    } catch (error) {
      console.error('Error limpiando carrito:', error);
      throw error;
    }
  };

  const totalItems = items.reduce((sum, item) => sum + item.quantity, 0);
  const totalPrice = items.reduce((sum, item) => sum + (item.price * item.quantity), 0);

  const value: CartContextType = {
    items,
    totalItems,
    totalPrice,
    loading,
    addItem,
    removeItem,
    updateQuantity,
    clearCart,
    loadCart
  };

  return (
    <CartContext.Provider value={value}>
      {children}
    </CartContext.Provider>
  );
};