import React from 'react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';

const CartSyncIndicator: React.FC = () => {
  const { loading } = useCart();
  const { user } = useAuth();

  // Solo mostrar si el usuario está autenticado y el carrito se está cargando
  if (!user || !loading) {
    return null;
  }

  return (
    <div className="fixed bottom-4 right-4 z-50">
      <div className="bg-cosmic/90 backdrop-blur-lg border border-cosmic/30 rounded-lg px-4 py-2 shadow-lg">
        <div className="flex items-center space-x-2">
          <div className="w-3 h-3 bg-white rounded-full animate-pulse"></div>
          <span className="text-white text-sm font-medium">Sincronizando carrito...</span>
        </div>
      </div>
    </div>
  );
};

export default CartSyncIndicator;
