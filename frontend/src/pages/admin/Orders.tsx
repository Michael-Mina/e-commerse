import React, { useState } from 'react';
import { FaEye, FaCheckCircle, FaTimes, FaTruck, FaMapMarkerAlt, FaPhone, FaEnvelope, FaPrint, FaDownload, FaBox, FaShippingFast } from 'react-icons/fa';
import BasicNotification from '../../components/BasicNotification';

interface OrderItem {
  id: string;
  name: string;
  price: number;
  quantity: number;
  size?: string;
  color?: string;
  image: string;
}

interface ShippingInfo {
  address: string;
  city: string;
  state: string;
  zipCode: string;
  country: string;
  phone: string;
  instructions?: string;
}

interface Order {
  id: string;
  customer: string;
  email: string;
  total: number;
  status: 'pending' | 'processing' | 'shipped' | 'delivered' | 'cancelled';
  date: string;
  items: OrderItem[];
  shipping: ShippingInfo;
  trackingNumber?: string;
  shippingMethod: string;
  estimatedDelivery?: string;
}

const AdminOrders: React.FC = () => {
  const [orders] = useState<Order[]>([
    {
      id: 'ORD-001',
      customer: 'Juan Pérez',
      email: 'juan@email.com',
      total: 299.99,
      status: 'delivered',
      date: '2024-01-15',
      items: [
        {
          id: 'PROD-001',
          name: 'Camiseta Goku SSJ',
          price: 149.99,
          quantity: 1,
          size: 'L',
          color: 'Naranja',
          image: 'https://via.placeholder.com/100x100'
        },
        {
          id: 'PROD-002',
          name: 'Hoodie Naruto',
          price: 149.99,
          quantity: 1,
          size: 'M',
          color: 'Azul',
          image: 'https://via.placeholder.com/100x100'
        }
      ],
      shipping: {
        address: 'Calle 123 #45-67',
        city: 'Bogotá',
        state: 'Cundinamarca',
        zipCode: '110111',
        country: 'Colombia',
        phone: '+57 300 123 4567',
        instructions: 'Entregar en horario de oficina'
      },
      trackingNumber: 'TRK-001-2024',
      shippingMethod: 'Envío Express',
      estimatedDelivery: '2024-01-18'
    },
    {
      id: 'ORD-002',
      customer: 'María García',
      email: 'maria@email.com',
      total: 149.99,
      status: 'shipped',
      date: '2024-01-14',
      items: [
        {
          id: 'PROD-003',
          name: 'Camiseta One Piece',
          price: 149.99,
          quantity: 1,
          size: 'S',
          color: 'Rojo',
          image: 'https://via.placeholder.com/100x100'
        }
      ],
      shipping: {
        address: 'Carrera 45 #78-90',
        city: 'Medellín',
        state: 'Antioquia',
        zipCode: '050001',
        country: 'Colombia',
        phone: '+57 310 987 6543'
      },
      trackingNumber: 'TRK-002-2024',
      shippingMethod: 'Envío Estándar',
      estimatedDelivery: '2024-01-20'
    },
    {
      id: 'ORD-003',
      customer: 'Carlos López',
      email: 'carlos@email.com',
      total: 89.99,
      status: 'processing',
      date: '2024-01-13',
      items: [
        {
          id: 'PROD-004',
          name: 'Camiseta Demon Slayer',
          price: 89.99,
          quantity: 1,
          size: 'XL',
          color: 'Negro',
          image: 'https://via.placeholder.com/100x100'
        }
      ],
      shipping: {
        address: 'Calle 80 #12-34',
        city: 'Cali',
        state: 'Valle del Cauca',
        zipCode: '760001',
        country: 'Colombia',
        phone: '+57 315 456 7890'
      },
      shippingMethod: 'Envío Estándar',
      estimatedDelivery: '2024-01-19'
    },
    {
      id: 'ORD-004',
      customer: 'Ana Martínez',
      email: 'ana@email.com',
      total: 599.97,
      status: 'pending',
      date: '2024-01-12',
      items: [
        {
          id: 'PROD-005',
          name: 'Hoodie Attack on Titan',
          price: 199.99,
          quantity: 1,
          size: 'L',
          color: 'Gris',
          image: 'https://via.placeholder.com/100x100'
        },
        {
          id: 'PROD-006',
          name: 'Camiseta My Hero Academia',
          price: 199.99,
          quantity: 1,
          size: 'M',
          color: 'Verde',
          image: 'https://via.placeholder.com/100x100'
        },
        {
          id: 'PROD-007',
          name: 'Camiseta Dragon Ball Z',
          price: 199.99,
          quantity: 1,
          size: 'S',
          color: 'Amarillo',
          image: 'https://via.placeholder.com/100x100'
        }
      ],
      shipping: {
        address: 'Carrera 15 #67-89',
        city: 'Barranquilla',
        state: 'Atlántico',
        zipCode: '080001',
        country: 'Colombia',
        phone: '+57 320 111 2222',
        instructions: 'Llamar antes de entregar'
      },
      shippingMethod: 'Envío Express',
      estimatedDelivery: '2024-01-17'
    }
  ]);

  const [selectedStatus, setSelectedStatus] = useState('all');
  const [expandedOrder, setExpandedOrder] = useState<string | null>(null);

  const filteredOrders = orders.filter(order => 
    selectedStatus === 'all' || order.status === selectedStatus
  );

  const generateShippingLabel = (order: Order) => {
    const shippingLabel = {
      orderId: order.id,
      customer: order.customer,
      email: order.email,
      phone: order.shipping.phone,
      address: `${order.shipping.address}, ${order.shipping.city}, ${order.shipping.state} ${order.shipping.zipCode}, ${order.shipping.country}`,
      items: order.items.map(item => ({
        name: item.name,
        quantity: item.quantity,
        size: item.size,
        color: item.color
      })),
      total: order.total,
      shippingMethod: order.shippingMethod,
      trackingNumber: order.trackingNumber || `TRK-${order.id}-${new Date().getFullYear()}`,
      generatedAt: new Date().toISOString(),
      instructions: order.shipping.instructions || 'Sin instrucciones especiales'
    };

    // Crear y descargar el archivo JSON
    const dataStr = JSON.stringify(shippingLabel, null, 2);
    const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);
    
    const exportFileDefaultName = `shipping-label-${order.id}.json`;
    
    const linkElement = document.createElement('a');
    linkElement.setAttribute('href', dataUri);
    linkElement.setAttribute('download', exportFileDefaultName);
    linkElement.click();
  };

  const printShippingLabel = (order: Order) => {
    const printWindow = window.open('', '_blank');
    if (printWindow) {
      const printContent = `
        <html>
          <head>
            <title>Etiqueta de Envío - ${order.id}</title>
            <style>
              @page {
                size: 4in 6in;
                margin: 0.1in;
              }
              
              body { 
                font-family: Arial, sans-serif; 
                margin: 0;
                padding: 0.1in;
                font-size: 10px;
                line-height: 1.2;
                width: 3.8in;
                height: 5.8in;
                overflow: hidden;
              }
              
              .label-container {
                width: 100%;
                height: 100%;
                display: flex;
                flex-direction: column;
                border: 1px solid #000;
                padding: 0.1in;
              }
              
              .header {
                text-align: center;
                border-bottom: 1px solid #000;
                padding-bottom: 0.05in;
                margin-bottom: 0.05in;
              }
              
              .header h1 {
                font-size: 12px;
                font-weight: bold;
                margin: 0;
                text-transform: uppercase;
              }
              
              .header h2 {
                font-size: 10px;
                margin: 0;
                color: #666;
              }
              
              .section {
                margin-bottom: 0.05in;
                font-size: 9px;
              }
              
              .section-title {
                font-weight: bold;
                font-size: 8px;
                text-transform: uppercase;
                margin-bottom: 0.02in;
                color: #333;
              }
              
              .address-section {
                border: 1px solid #ccc;
                padding: 0.05in;
                margin-bottom: 0.05in;
                background-color: #f9f9f9;
              }
              
              .address-line {
                margin: 0;
                font-size: 9px;
                line-height: 1.1;
              }
              
              .items-section {
                border: 1px solid #ccc;
                padding: 0.05in;
                margin-bottom: 0.05in;
              }
              
              .item {
                display: flex;
                justify-content: space-between;
                align-items: center;
                padding: 0.02in 0;
                border-bottom: 1px dotted #ccc;
                font-size: 8px;
              }
              
              .item:last-child {
                border-bottom: none;
              }
              
              .item-name {
                flex: 1;
                font-weight: bold;
              }
              
              .item-details {
                font-size: 7px;
                color: #666;
              }
              
              .tracking-section {
                background-color: #e8f4fd;
                border: 1px solid #0066cc;
                padding: 0.05in;
                text-align: center;
                margin-bottom: 0.05in;
              }
              
              .tracking-number {
                font-size: 11px;
                font-weight: bold;
                color: #0066cc;
                font-family: monospace;
              }
              
              .footer {
                margin-top: auto;
                border-top: 1px solid #000;
                padding-top: 0.05in;
                font-size: 8px;
                text-align: center;
                color: #666;
              }
              
              .barcode-area {
                height: 0.3in;
                background-color: #f0f0f0;
                border: 1px solid #ccc;
                margin: 0.05in 0;
                display: flex;
                align-items: center;
                justify-content: center;
                font-size: 7px;
                color: #666;
              }
            </style>
          </head>
          <body>
            <div class="label-container">
              <!-- Header -->
              <div class="header">
                <h1>ETIQUETA DE ENVÍO</h1>
                <h2>Pedido: ${order.id}</h2>
              </div>
              
              <!-- Dirección de Envío -->
              <div class="address-section">
                <div class="section-title">Destinatario</div>
                <p class="address-line"><strong>${order.customer}</strong></p>
                <p class="address-line">${order.shipping.address}</p>
                <p class="address-line">${order.shipping.city}, ${order.shipping.state} ${order.shipping.zipCode}</p>
                <p class="address-line">${order.shipping.country}</p>
                <p class="address-line">📞 ${order.shipping.phone}</p>
              </div>
              
              <!-- Productos -->
              <div class="items-section">
                <div class="section-title">Productos (${order.items.length})</div>
                ${order.items.map(item => `
                  <div class="item">
                    <div>
                      <div class="item-name">${item.name}</div>
                      <div class="item-details">Talla: ${item.size || 'N/A'} | Color: ${item.color || 'N/A'}</div>
                    </div>
                    <div style="text-align: right;">
                      <div>Qty: ${item.quantity}</div>
                      <div>$${item.price.toFixed(2)}</div>
                    </div>
                  </div>
                `).join('')}
              </div>
              
              <!-- Tracking -->
              <div class="tracking-section">
                <div class="section-title">Número de Seguimiento</div>
                <div class="tracking-number">${order.trackingNumber || `TRK-${order.id}-${new Date().getFullYear()}`}</div>
                <div style="font-size: 7px; margin-top: 0.02in;">
                  Método: ${order.shippingMethod} | Total: $${order.total.toFixed(2)}
                </div>
              </div>
              
              <!-- Área de código de barras -->
              <div class="barcode-area">
                [CÓDIGO DE BARRAS] ${order.trackingNumber || `TRK-${order.id}-${new Date().getFullYear()}`}
              </div>
              
              ${order.shipping.instructions ? `
                <div class="section">
                  <div class="section-title">Instrucciones</div>
                  <div style="font-size: 8px; color: #666;">${order.shipping.instructions}</div>
                </div>
              ` : ''}
              
              <!-- Footer -->
              <div class="footer">
                Generado: ${new Date().toLocaleString('es-ES')} | ${order.email}
              </div>
            </div>
          </body>
        </html>
      `;
      
      printWindow.document.write(printContent);
      printWindow.document.close();
      printWindow.print();
    }
  };

  const getStatusInfo = (status: Order['status']) => {
    switch (status) {
      case 'pending':
        return {
          label: 'Pendiente',
          color: 'text-yellow-600 bg-yellow-100',
          icon: FaTimes
        };
      case 'processing':
        return {
          label: 'Procesando',
          color: 'text-blue-600 bg-blue-100',
          icon: FaCheckCircle
        };
      case 'shipped':
        return {
          label: 'Enviado',
          color: 'text-purple-600 bg-purple-100',
          icon: FaTruck
        };
      case 'delivered':
        return {
          label: 'Entregado',
          color: 'text-green-600 bg-green-100',
          icon: FaCheckCircle
        };
      case 'cancelled':
        return {
          label: 'Cancelado',
          color: 'text-red-600 bg-red-100',
          icon: FaTimes
        };
      default:
        return {
          label: 'Desconocido',
          color: 'text-gray-600 bg-gray-100',
          icon: FaTimes
        };
    }
  };

  const updateOrderStatus = (orderId: string, newStatus: Order['status']) => {
    console.log(`Actualizando pedido ${orderId} a estado ${newStatus}`);
    // Aquí se enviaría la actualización a la API
  };

  return (
    <div className="min-h-screen backdrop-blur-cosmic cosmic-background relative overflow-hidden">
      <BasicNotification />
      <div className="container-custom py-8 relative z-20">
        {/* Header con título */}
        <div className="mb-6">
          <h1 className="text-3xl sm:text-4xl font-bold text-white mb-2">📦 Gestionar Pedidos</h1>
          <p className="text-white/80 text-sm sm:text-base">Administra y procesa los pedidos de tus clientes</p>
        </div>

        {/* Filtros */}
        <div className="bg-white/10 backdrop-blur-sm rounded-2xl border border-cosmic-surface p-6 mb-8">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between space-y-4 md:space-y-0 md:space-x-4">
            <div className="flex flex-col sm:flex-row sm:items-center space-y-2 sm:space-y-0 sm:space-x-4">
              <label className="text-sm font-medium text-white">Filtrar por estado:</label>
              <select
                value={selectedStatus}
                onChange={(e) => setSelectedStatus(e.target.value)}
                className="px-3 py-2 bg-white/20 border border-cosmic/30 rounded-lg focus:outline-none focus:ring-2 focus:ring-cosmic text-white"
              >
                <option value="all">Todos los estados</option>
                <option value="pending">Pendiente</option>
                <option value="processing">Procesando</option>
                <option value="shipped">Enviado</option>
                <option value="delivered">Entregado</option>
                <option value="cancelled">Cancelado</option>
              </select>
            </div>
            <div className="text-sm text-white/70">
              {filteredOrders.length} pedidos encontrados
            </div>
          </div>
        </div>

        {/* Orders List */}
        <div className="space-y-4">
          {filteredOrders.map((order) => {
            const statusInfo = getStatusInfo(order.status);
            const StatusIcon = statusInfo.icon;
            const isExpanded = expandedOrder === order.id;

            return (
              <div key={order.id} className="bg-white/10 backdrop-blur-sm rounded-2xl border border-cosmic-surface shadow-lg overflow-hidden">
                {/* Header Compacto */}
                <div className="p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                      <div className="flex-shrink-0">
                        <div className="w-12 h-12 bg-cosmic/20 rounded-full flex items-center justify-center">
                          <FaBox className="h-6 w-6 text-cosmic" />
                        </div>
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center space-x-3">
                          <h3 className="text-lg font-semibold text-white truncate">
                            #{order.id}
                          </h3>
                          <div className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${statusInfo.color}`}>
                            <StatusIcon className="h-3 w-3 mr-1" />
                            {statusInfo.label}
                          </div>
                        </div>
                        <p className="text-sm text-white/70 truncate">
                          {order.customer} • {order.email}
                        </p>
                        <p className="text-xs text-white/50">
                          {new Date(order.date).toLocaleDateString('es-ES')} • {order.items.length} {order.items.length === 1 ? 'producto' : 'productos'}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-3">
                      <div className="text-right">
                        <p className="text-xl font-bold text-cosmic">
                          ${order.total.toFixed(2)}
                        </p>
                        <p className="text-xs text-white/50">
                          {order.shippingMethod}
                        </p>
                      </div>
                      <button
                        onClick={() => setExpandedOrder(isExpanded ? null : order.id)}
                        className="p-2 text-cosmic hover:text-cosmic-purple transition-colors duration-300"
                        title={isExpanded ? 'Contraer' : 'Expandir'}
                      >
                        <FaEye className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>

                {/* Contenido Expandido */}
                {isExpanded && (
                  <div className="border-t border-cosmic-surface bg-white/5">
                    <div className="p-4 space-y-4">
                      {/* Productos */}
                      <div>
                        <h4 className="text-sm font-semibold text-white mb-2 flex items-center">
                          <FaBox className="h-4 w-4 mr-2 text-cosmic" />
                          Productos
                        </h4>
                        <div className="space-y-2">
                          {order.items.map((item, index) => (
                            <div key={index} className="flex items-center space-x-3 p-2 bg-white/5 rounded-lg">
                              <img
                                src={item.image}
                                alt={item.name}
                                className="w-10 h-10 object-cover rounded"
                              />
                              <div className="flex-1 min-w-0">
                                <p className="text-sm font-medium text-white truncate">{item.name}</p>
                                <p className="text-xs text-white/70">
                                  Cantidad: {item.quantity} • Talla: {item.size || 'N/A'} • Color: {item.color || 'N/A'}
                                </p>
                              </div>
                              <p className="text-sm font-semibold text-cosmic">
                                ${item.price.toFixed(2)}
                              </p>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Información de Envío */}
                      <div>
                        <h4 className="text-sm font-semibold text-white mb-2 flex items-center">
                          <FaShippingFast className="h-4 w-4 mr-2 text-cosmic" />
                          Información de Envío
                        </h4>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div className="space-y-2">
                            <div className="flex items-start space-x-2">
                              <FaMapMarkerAlt className="h-4 w-4 text-cosmic mt-0.5" />
                              <div>
                                <p className="text-sm text-white/90">{order.shipping.address}</p>
                                <p className="text-xs text-white/70">
                                  {order.shipping.city}, {order.shipping.state} {order.shipping.zipCode}
                                </p>
                                <p className="text-xs text-white/70">{order.shipping.country}</p>
                              </div>
                            </div>
                            <div className="flex items-center space-x-2">
                              <FaPhone className="h-4 w-4 text-cosmic" />
                              <p className="text-sm text-white/90">{order.shipping.phone}</p>
                            </div>
                            <div className="flex items-center space-x-2">
                              <FaEnvelope className="h-4 w-4 text-cosmic" />
                              <p className="text-sm text-white/90">{order.email}</p>
                            </div>
                          </div>
                          <div className="space-y-2">
                            <div>
                              <p className="text-xs text-white/70">Método de Envío</p>
                              <p className="text-sm text-white/90">{order.shippingMethod}</p>
                            </div>
                            {order.trackingNumber && (
                              <div>
                                <p className="text-xs text-white/70">Número de Seguimiento</p>
                                <p className="text-sm text-white/90 font-mono">{order.trackingNumber}</p>
                              </div>
                            )}
                            {order.estimatedDelivery && (
                              <div>
                                <p className="text-xs text-white/70">Entrega Estimada</p>
                                <p className="text-sm text-white/90">
                                  {new Date(order.estimatedDelivery).toLocaleDateString('es-ES')}
                                </p>
                              </div>
                            )}
                            {order.shipping.instructions && (
                              <div>
                                <p className="text-xs text-white/70">Instrucciones</p>
                                <p className="text-sm text-white/90">{order.shipping.instructions}</p>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Acciones */}
                      <div className="flex flex-wrap items-center justify-between pt-4 border-t border-cosmic-surface">
                        <div className="flex flex-wrap items-center space-x-2">
                          <button
                            onClick={() => generateShippingLabel(order)}
                            className="flex items-center space-x-2 px-3 py-2 bg-cosmic/20 text-cosmic rounded-lg hover:bg-cosmic/30 transition-colors duration-300 text-sm"
                          >
                            <FaDownload className="h-4 w-4" />
                            <span>Descargar Guía</span>
                          </button>
                          <button
                            onClick={() => printShippingLabel(order)}
                            className="flex items-center space-x-2 px-3 py-2 bg-cosmic/20 text-cosmic rounded-lg hover:bg-cosmic/30 transition-colors duration-300 text-sm"
                          >
                            <FaPrint className="h-4 w-4" />
                            <span>Imprimir Etiqueta 4x6"</span>
                          </button>
                        </div>
                        
                        <div className="flex items-center space-x-2">
                          {order.status === 'pending' && (
                            <>
                              <button
                                onClick={() => updateOrderStatus(order.id, 'processing')}
                                className="btn-primary text-sm"
                              >
                                Procesar
                              </button>
                              <button
                                onClick={() => updateOrderStatus(order.id, 'cancelled')}
                                className="btn-outline text-sm text-red-600 border-red-600 hover:bg-red-50"
                              >
                                Cancelar
                              </button>
                            </>
                          )}
                          {order.status === 'processing' && (
                            <button
                              onClick={() => updateOrderStatus(order.id, 'shipped')}
                              className="btn-primary text-sm"
                            >
                              Marcar como Enviado
                            </button>
                          )}
                          {order.status === 'shipped' && (
                            <button
                              onClick={() => updateOrderStatus(order.id, 'delivered')}
                              className="btn-primary text-sm"
                            >
                              Marcar como Entregado
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {filteredOrders.length === 0 && (
          <div className="text-center py-12">
            <div className="w-24 h-24 bg-gray-200 rounded-full flex items-center justify-center mx-auto mb-4">
              <FaTruck className="h-12 w-12 text-gray-400" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">No hay pedidos</h3>
            <p className="text-gray-600">
              {selectedStatus === 'all' 
                ? 'No hay pedidos en el sistema'
                : `No hay pedidos con estado "${selectedStatus}"`
              }
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminOrders;
