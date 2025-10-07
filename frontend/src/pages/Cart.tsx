import React from 'react';
import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { FaTrash, FaPlus, FaMinus, FaShoppingBag } from 'react-icons/fa';

const Cart: React.FC = () => {
  const { items, totalItems, totalPrice, updateQuantity, removeItem, clearCart } = useCart();

  if (items.length === 0) {
    return (
      <div className="min-h-screen backdrop-blur-cosmic">
        <div className="container-custom py-16">
          <div className="text-center">
            <FaShoppingBag className="mx-auto h-24 w-24 text-cosmic mb-6" />
            <h2 className="text-3xl font-bold text-white mb-4">Tu carrito está vacío</h2>
            <p className="text-white/70 mb-8">
              Parece que no has agregado nada a tu carrito todavía.
            </p>
            <Link to="/products" className="btn-primary">
              Comenzar a Comprar
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen backdrop-blur-cosmic">
      <div className="container-custom py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-white">Carrito de Compras</h1>
          <p className="text-white/70 mt-2">
            {totalItems} {totalItems === 1 ? 'producto' : 'productos'} en tu carrito
          </p>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 lg:gap-8">
          {/* Cart Items */}
          <div className="xl:col-span-2">
            <div className="card">
              <div className="p-6 border-b border-cosmic">
                <div className="flex items-center justify-between">
                  <h2 className="text-lg font-semibold text-white">Productos</h2>
                  <button
                    onClick={clearCart}
                    className="text-sm text-white hover:text-cosmic font-medium"
                  >
                    Vaciar carrito
                  </button>
                </div>
              </div>

              <div className="divide-y divide-cosmic">
                {items.map((item) => (
                  <div key={item.id} className="p-4 sm:p-6">
                    <div className="flex flex-col sm:flex-row sm:items-center space-y-4 sm:space-y-0 sm:space-x-4">
                      <Link to={`/product/${item.id}`} className="flex-shrink-0">
                        <img
                          src={item.image}
                          alt={item.name}
                          className="w-20 h-20 object-cover rounded-lg border border-cosmic shadow-cosmic-soft"
                        />
                      </Link>

                      <div className="flex-1 min-w-0 bg-cosmic-surface/30 rounded-lg p-3 sm:p-4">
                        <Link to={`/product/${item.id}`}>
                          <h3 className="text-lg font-medium text-white hover:text-cosmic">
                            {item.name}
                          </h3>
                        </Link>
                        <div className="flex flex-wrap gap-2 mt-1">
                          {item.size && (
                            <span className="text-sm text-cosmic/80 bg-cosmic/10 px-2 py-1 rounded">
                              📏 {item.size}
                            </span>
                          )}
                          {item.color && (
                            <span className="text-sm text-cosmic/80 bg-cosmic/10 px-2 py-1 rounded">
                              🎨 {item.color}
                            </span>
                          )}
                        </div>
                        <p className="text-2xl font-bold text-cosmic mt-1">
                          ${item.price.toLocaleString('es-CO')}
                        </p>
                      </div>

                      <div className="flex flex-col sm:flex-row sm:items-center space-y-3 sm:space-y-0 sm:space-x-3">
                        <div className="flex items-center border border-cosmic rounded-lg bg-cosmic-surface w-fit">
                          <button
                            onClick={() => updateQuantity(item.id, item.quantity - 1, item.size, item.color)}
                            className="p-2 text-white hover:text-cosmic transition-colors"
                          >
                            <FaMinus className="h-4 w-4" />
                          </button>
                          <span className="px-4 py-2 border-x border-cosmic font-medium text-white bg-cosmic-surface">
                            {item.quantity}
                          </span>
                          <button
                            onClick={() => updateQuantity(item.id, item.quantity + 1, item.size, item.color)}
                            className="p-2 text-white hover:text-cosmic transition-colors"
                          >
                            <FaPlus className="h-4 w-4" />
                          </button>
                        </div>

                        <div className="flex items-center justify-between sm:justify-end sm:space-x-3">
                          <div className="text-left sm:text-right">
                            <p className="text-lg font-semibold text-cosmic">
                              ${(item.price * item.quantity).toFixed(2)}
                            </p>
                          </div>

                          <button
                            onClick={() => removeItem(item.id, item.size, item.color)}
                            className="p-2 text-red-400 hover:text-red-300 hover:bg-red-900/20 rounded-lg transition-colors"
                          >
                            <FaTrash className="h-5 w-5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Order Summary */}
          <div className="xl:col-span-1">
            <div className="card p-4 sm:p-6 sticky top-4 sm:top-8">
              <h2 className="text-lg font-semibold text-white mb-4">Resumen del Pedido</h2>
              
              <div className="space-y-4">
                <div className="flex justify-between">
                  <span className="text-white/70">Subtotal ({totalItems} productos)</span>
                  <span className="font-medium text-white">${totalPrice.toFixed(2)}</span>
                </div>
                
                <div className="flex justify-between">
                  <span className="text-white/70">Envío</span>
                  <span className="font-medium text-white">
                    {totalPrice >= 50 ? 'Gratis' : '$9.99'}
                  </span>
                </div>
                
                <div className="flex justify-between">
                  <span className="text-white/70">Impuestos</span>
                  <span className="font-medium text-white">${(totalPrice * 0.08).toFixed(2)}</span>
                </div>
                
                <div className="border-t border-cosmic pt-4">
                  <div className="flex justify-between text-lg font-semibold">
                    <span className="text-white">Total</span>
                    <span className="text-cosmic">
                      ${(totalPrice + (totalPrice >= 50 ? 0 : 9.99) + (totalPrice * 0.08)).toFixed(2)}
                    </span>
                  </div>
                </div>
              </div>

              <div className="mt-6 space-y-3">
                <Link to="/checkout" className="w-full btn-primary text-center block text-sm sm:text-base py-3">
                  Proceder al Pago
                </Link>
                <Link to="/products" className="w-full btn-outline text-center block text-sm sm:text-base py-3">
                  Seguir Comprando
                </Link>
              </div>

              {totalPrice < 50 && (
                <div className="mt-4 p-3 sm:p-4 bg-cosmic-surface border border-cosmic rounded-lg">
                  <p className="text-xs sm:text-sm text-white/80">
                    <span className="font-medium text-white">¡Falta poco!</span> <span className="text-white/80">Agrega ${(50 - totalPrice).toFixed(2)} más</span> 
                    para obtener envío gratis.
                  </p>
                </div>
              )}

              <div className="mt-6 space-y-2 sm:space-y-3">
                <div className="flex items-center text-xs sm:text-sm text-white/70">
                  <svg className="h-4 w-4 sm:h-5 sm:w-5 text-cosmic mr-2 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                  </svg>
                  <span className="truncate">Envío gratis en compras superiores a $50</span>
                </div>
                <div className="flex items-center text-xs sm:text-sm text-white/70">
                  <svg className="h-4 w-4 sm:h-5 sm:w-5 text-cosmic mr-2 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                  </svg>
                  <span className="truncate">Garantía de 30 días</span>
                </div>
                <div className="flex items-center text-xs sm:text-sm text-white/70">
                  <svg className="h-4 w-4 sm:h-5 sm:w-5 text-cosmic mr-2 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                  </svg>
                  <span className="truncate">Compra 100% segura</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Cart;
