import React, { useState } from 'react';
import { FaTruck, FaCheckCircle, FaClock, FaEye } from 'react-icons/fa';
import { formatCurrency } from '../utils/currency';

interface Order {
  id: string;
  date: string;
  status: 'pending' | 'processing' | 'shipped' | 'delivered' | 'cancelled';
  total: number;
  items: Array<{
    id: string;
    name: string;
    image: string;
    quantity: number;
    price: number;
  }>;
}

const Orders: React.FC = () => {
  const [orders] = useState<Order[]>([
    {
      id: 'ORD-001',
      date: '2024-01-15',
      status: 'delivered',
      total: 180000,
      items: [
        {
          id: '1',
          name: 'Hoodie Tanjiro Kimetsu no Yaiba',
          image: 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTAwIiBoZWlnaHQ9IjEwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZGVmcz48bGluZWFyR3JhZGllbnQgaWQ9ImciIHgxPSIwJSIgeTE9IjAlIiB4Mj0iMTAwJSIgeTI9IjEwMCUiPjxzdG9wIG9mZnNldD0iMCUiIHN0b3AtY29sb3I9IiM2MzY2ZjEiLz48c3RvcCBvZmZzZXQ9IjEwMCUiIHN0b3AtY29sb3I9IiM4YjVjZjYiLz48L2xpbmVhckdyYWRpZW50PjwvZGVmcz48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSJ1cmwoI2cpIi8+PHRleHQgeD0iNTAlIiB5PSI1MCUiIGZvbnQtZmFtaWx5PSJBcmlhbCIgZm9udC1zaXplPSIxMiIgZmlsbD0iI2ZmZiIgdGV4dC1hbmNob3I9Im1pZGRsZSIgZHk9Ii4zZW0iPkFuaW1lPC90ZXh0Pjwvc3ZnPg==',
          quantity: 1,
          price: 180000
        }
      ]
    },
    {
      id: 'ORD-002',
      date: '2024-01-20',
      status: 'shipped',
      total: 200000,
      items: [
        {
          id: '2',
          name: 'Hoodie Chainsaw Man Denji',
          image: 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTAwIiBoZWlnaHQ9IjEwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZGVmcz48bGluZWFyR3JhZGllbnQgaWQ9ImciIHgxPSIwJSIgeTE9IjAlIiB4Mj0iMTAwJSIgeTI9IjEwMCUiPjxzdG9wIG9mZnNldD0iMCUiIHN0b3AtY29sb3I9IiM2MzY2ZjEiLz48c3RvcCBvZmZzZXQ9IjEwMCUiIHN0b3AtY29sb3I9IiM4YjVjZjYiLz48L2xpbmVhckdyYWRpZW50PjwvZGVmcz48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSJ1cmwoI2cpIi8+PHRleHQgeD0iNTAlIiB5PSI1MCUiIGZvbnQtZmFtaWx5PSJBcmlhbCIgZm9udC1zaXplPSIxMiIgZmlsbD0iI2ZmZiIgdGV4dC1hbmNob3I9Im1pZGRsZSIgZHk9Ii4zZW0iPkFuaW1lPC90ZXh0Pjwvc3ZnPg==',
          quantity: 1,
          price: 200000
        }
      ]
    },
    {
      id: 'ORD-003',
      date: '2024-01-25',
      status: 'processing',
      total: 100000,
      items: [
        {
          id: '3',
          name: 'Camiseta Akaza Demon Slayer',
          image: 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTAwIiBoZWlnaHQ9IjEwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZGVmcz48bGluZWFyR3JhZGllbnQgaWQ9ImciIHgxPSIwJSIgeTE9IjAlIiB4Mj0iMTAwJSIgeTI9IjEwMCUiPjxzdG9wIG9mZnNldD0iMCUiIHN0b3AtY29sb3I9IiM2MzY2ZjEiLz48c3RvcCBvZmZzZXQ9IjEwMCUiIHN0b3AtY29sb3I9IiM4YjVjZjYiLz48L2xpbmVhckdyYWRpZW50PjwvZGVmcz48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSJ1cmwoI2cpIi8+PHRleHQgeD0iNTAlIiB5PSI1MCUiIGZvbnQtZmFtaWx5PSJBcmlhbCIgZm9udC1zaXplPSIxMiIgZmlsbD0iI2ZmZiIgdGV4dC1hbmNob3I9Im1pZGRsZSIgZHk9Ii4zZW0iPkFuaW1lPC90ZXh0Pjwvc3ZnPg==',
          quantity: 1,
          price: 100000
        }
      ]
    }
  ]);

  const getStatusInfo = (status: Order['status']) => {
    switch (status) {
      case 'pending':
        return {
          label: 'Pendiente',
          color: 'text-yellow-800 bg-yellow-200 border border-yellow-300',
          icon: FaClock
        };
      case 'processing':
        return {
          label: 'Procesando',
          color: 'text-blue-800 bg-blue-200 border border-blue-300',
          icon: FaClock
        };
      case 'shipped':
        return {
          label: 'Enviado',
          color: 'text-purple-800 bg-purple-200 border border-purple-300',
          icon: FaTruck
        };
      case 'delivered':
        return {
          label: 'Entregado',
          color: 'text-green-800 bg-green-200 border border-green-300',
          icon: FaCheckCircle
        };
      case 'cancelled':
        return {
          label: 'Cancelado',
          color: 'text-red-800 bg-red-200 border border-red-300',
          icon: FaClock
        };
      default:
        return {
          label: 'Desconocido',
          color: 'text-gray-800 bg-gray-200 border border-gray-300',
          icon: FaClock
        };
    }
  };

  return (
    <div className="min-h-screen backdrop-blur-cosmic">
      <div className="container-custom py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-white">Mis Pedidos</h1>
          <p className="text-white/70 mt-2">Gestiona y rastrea tus pedidos</p>
        </div>

        {orders.length === 0 ? (
          <div className="text-center py-12">
            <FaTruck className="mx-auto h-24 w-24 text-cosmic mb-6" />
            <h2 className="text-2xl font-bold text-white mb-4">No tienes pedidos</h2>
            <p className="text-white/70 mb-8">
              Cuando realices tu primera compra, aparecerá aquí.
            </p>
            <button className="btn-primary">
              Comenzar a Comprar
            </button>
          </div>
        ) : (
          <div className="space-y-6">
            {orders.map((order) => {
              const statusInfo = getStatusInfo(order.status);
              const StatusIcon = statusInfo.icon;

              return (
                <div key={order.id} className="card">
                  <div className="p-6">
                    <div className="flex items-center justify-between mb-4">
                      <div>
                        <h3 className="text-lg font-semibold text-white">
                          Pedido #{order.id}
                        </h3>
                        <p className="text-sm text-white/90">
                          Realizado el {new Date(order.date).toLocaleDateString('es-ES', {
                            year: 'numeric',
                            month: 'long',
                            day: 'numeric'
                          })}
                        </p>
                      </div>
                      <div className="text-right">
                        <div className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${statusInfo.color}`}>
                          <StatusIcon className="h-4 w-4 mr-2" />
                          {statusInfo.label}
                        </div>
                        <p className="text-lg font-semibold text-cosmic mt-1">
                          {formatCurrency(order.total)}
                        </p>
                      </div>
                    </div>

                    <div className="border-t border-cosmic pt-4">
                      <h4 className="text-sm font-medium text-white mb-3">Productos</h4>
                      <div className="space-y-3">
                        {order.items.map((item) => (
                          <div key={item.id} className="flex items-center space-x-3">
                            <img
                              src={item.image}
                              alt={item.name}
                              className="w-12 h-12 object-cover rounded-lg border border-cosmic shadow-cosmic-soft"
                            />
                            <div className="flex-1 min-w-0">
                              <p className="text-sm font-medium text-white truncate">
                                {item.name}
                              </p>
                              <p className="text-sm text-white/80">
                                Cantidad: {item.quantity}
                              </p>
                            </div>
                            <p className="text-sm font-medium text-cosmic">
                              {formatCurrency(item.price * item.quantity)}
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="border-t border-cosmic pt-4 mt-4">
                      <div className="flex items-center justify-between">
                        <div className="flex space-x-3">
                          <button className="flex items-center space-x-2 text-cosmic hover:text-cosmic-purple transition-colors">
                            <FaEye className="h-5 w-5" />
                            <span className="text-sm font-medium">Ver Detalles</span>
                          </button>
                          {order.status === 'delivered' && (
                            <button className="text-sm text-white/80 hover:text-white transition-colors">
                              Volver a Comprar
                            </button>
                          )}
                          {order.status === 'pending' && (
                            <button className="text-sm text-red-400 hover:text-red-300 transition-colors">
                              Cancelar Pedido
                            </button>
                          )}
                        </div>
                        <button className="btn-outline text-sm">
                          Rastrear Envío
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default Orders;
