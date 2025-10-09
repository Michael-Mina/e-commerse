import React from 'react';
import { Link } from 'react-router-dom';
import { FaShoppingBag, FaUsers, FaDollarSign, FaChartBar, FaPlus, FaEye, FaSpinner } from 'react-icons/fa';
import BasicNotification from '../../components/BasicNotification';
import { useDashboardData } from '../../hooks/useDashboardData';

const AdminDashboard: React.FC = () => {
  const { stats, recentOrders, loading, error, formatCurrency, formatNumber } = useDashboardData();

  const statsData = [
    {
      name: 'Ventas Totales',
      value: formatCurrency(stats.totalSales),
      change: `+${stats.salesChange}%`,
      changeType: 'positive',
      icon: FaDollarSign
    },
    {
      name: 'Pedidos',
      value: formatNumber(stats.totalOrders),
      change: `+${stats.ordersChange}%`,
      changeType: 'positive',
      icon: FaShoppingBag
    },
    {
      name: 'Usuarios',
      value: formatNumber(stats.totalUsers),
      change: `+${stats.usersChange}%`,
      changeType: 'positive',
      icon: FaUsers
    },
    {
      name: 'Productos',
      value: formatNumber(stats.totalProducts),
      change: `+${stats.productsChange}%`,
      changeType: 'positive',
      icon: FaChartBar
    }
  ];

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'delivered':
        return 'text-green-600 bg-green-100';
      case 'shipped':
        return 'text-blue-600 bg-blue-100';
      case 'processing':
        return 'text-yellow-600 bg-yellow-100';
      default:
        return 'text-gray-600 bg-gray-100';
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-cosmic-dark via-cosmic-deep to-cosmic-indigo flex items-center justify-center">
        <div className="text-center">
          <FaSpinner className="h-12 w-12 text-white animate-spin mx-auto mb-4" />
          <p className="text-white text-lg">Cargando datos del dashboard...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-cosmic-dark via-cosmic-deep to-cosmic-indigo flex items-center justify-center">
        <div className="text-center">
          <p className="text-red-400 text-lg mb-4">{error}</p>
          <button 
            onClick={() => window.location.reload()} 
            className="bg-cosmic text-white px-6 py-2 rounded-lg hover:bg-cosmic-purple transition-colors"
          >
            Reintentar
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-cosmic-dark via-cosmic-deep to-cosmic-indigo">
      <BasicNotification />
      <div className="container-custom py-8">
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-4xl font-bold text-white mb-2">Panel de Administración</h1>
              <p className="text-white/90 text-lg">Gestiona tu tienda online de anime</p>
            </div>
            <div className="flex items-center space-x-2 text-green-400">
              <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
              <span className="text-sm font-medium">Tiempo real</span>
            </div>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {statsData.map((stat) => {
            const Icon = stat.icon;
            return (
              <div key={stat.name} className="bg-white/10 backdrop-blur-lg border border-white/20 rounded-xl p-6 hover:bg-white/15 transition-all duration-300 hover:scale-105">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <div className="w-12 h-12 bg-gradient-to-br from-cosmic to-cosmic-purple rounded-lg flex items-center justify-center shadow-lg">
                      <Icon className="h-6 w-6 text-white" />
                    </div>
                  </div>
                  <div className="ml-4 flex-1">
                    <p className="text-sm font-medium text-white/90 mb-1">{stat.name}</p>
                    <p className="text-2xl font-bold text-white mb-1">{stat.value}</p>
                    <p className={`text-sm font-semibold ${
                      stat.changeType === 'positive' ? 'text-green-400' : 'text-red-400'
                    }`}>
                      {stat.change} desde el mes pasado
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Recent Orders */}
          <div className="lg:col-span-2">
            <div className="bg-white/10 backdrop-blur-lg border border-white/20 rounded-xl">
              <div className="p-6 border-b border-white/20">
                <div className="flex items-center justify-between">
                  <h2 className="text-2xl font-bold text-white">Pedidos Recientes</h2>
                  <Link to="/admin/orders" className="text-cosmic hover:text-white text-sm font-semibold transition-colors duration-200">
                    Ver todos
                  </Link>
                </div>
              </div>
              <div className="divide-y divide-white/10">
                {recentOrders.length > 0 ? (
                  recentOrders.map((order) => (
                    <div key={order.id} className="p-6 hover:bg-white/5 transition-colors duration-200">
                      <div className="flex items-center justify-between">
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-semibold text-white truncate">
                            {order.customer}
                          </p>
                          <p className="text-sm text-white/80">{order.email}</p>
                          <p className="text-sm text-white/70">
                            Pedido #{order.id} • {new Date(order.date).toLocaleDateString('es-ES')}
                          </p>
                        </div>
                        <div className="flex items-center space-x-4">
                          <div className="text-right">
                            <p className="text-sm font-bold text-cosmic">
                              {formatCurrency(order.total)}
                            </p>
                            <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-bold ${getStatusColor(order.status)}`}>
                              {order.status}
                            </span>
                          </div>
                          <button className="p-2 text-cosmic hover:text-white transition-colors duration-200">
                            <FaEye className="h-5 w-5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="p-6 text-center">
                    <p className="text-white/70">No hay pedidos recientes</p>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="lg:col-span-1">
            <div className="bg-white/10 backdrop-blur-lg border border-white/20 rounded-xl p-6">
              <h2 className="text-2xl font-bold text-white mb-6">Acciones Rápidas</h2>
              <div className="space-y-3">
                <Link
                  to="/admin/products/new"
                  className="flex items-center space-x-4 p-4 rounded-xl border border-cosmic/50 bg-gradient-to-r from-cosmic/20 to-cosmic-purple/20 hover:from-cosmic/30 hover:to-cosmic-purple/30 transition-all duration-300 hover:scale-105"
                >
                  <div className="w-12 h-12 bg-gradient-to-br from-cosmic to-cosmic-purple rounded-xl flex items-center justify-center shadow-lg">
                    <FaPlus className="h-6 w-6 text-white" />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-white">Agregar Producto</p>
                    <p className="text-xs text-white/80">Crear nuevo producto</p>
                  </div>
                </Link>

                <Link
                  to="/admin/orders"
                  className="flex items-center space-x-4 p-4 rounded-xl border border-white/30 bg-white/10 hover:bg-white/20 transition-all duration-300 hover:scale-105"
                >
                  <div className="w-12 h-12 bg-gradient-to-br from-green-500 to-green-600 rounded-xl flex items-center justify-center shadow-lg">
                    <FaShoppingBag className="h-6 w-6 text-white" />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-white">Gestionar Pedidos</p>
                    <p className="text-xs text-white/80">Ver y procesar pedidos</p>
                  </div>
                </Link>

                <Link
                  to="/admin/products"
                  className="flex items-center space-x-4 p-4 rounded-xl border border-white/30 bg-white/10 hover:bg-white/20 transition-all duration-300 hover:scale-105"
                >
                  <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl flex items-center justify-center shadow-lg">
                    <FaChartBar className="h-6 w-6 text-white" />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-white">Gestionar Productos</p>
                    <p className="text-xs text-white/80">Editar inventario</p>
                  </div>
                </Link>

                <Link
                  to="/admin/templates"
                  className="flex items-center space-x-4 p-4 rounded-xl border border-white/30 bg-white/10 hover:bg-white/20 transition-all duration-300 hover:scale-105"
                >
                  <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-purple-600 rounded-xl flex items-center justify-center shadow-lg">
                    <svg className="h-6 w-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                  </div>
                  <div>
                    <p className="text-sm font-bold text-white">Plantillas SVG</p>
                    <p className="text-xs text-white/80">Gestionar plantillas del editor</p>
                  </div>
                </Link>

                <Link
                  to="/admin/content"
                  className="flex items-center space-x-4 p-4 rounded-xl border border-white/30 bg-white/10 hover:bg-white/20 transition-all duration-300 hover:scale-105"
                >
                  <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-purple-600 rounded-xl flex items-center justify-center shadow-lg">
                    <span className="text-2xl">🎛️</span>
                  </div>
                  <div>
                    <p className="text-sm font-bold text-white">Gestión de Contenido</p>
                    <p className="text-xs text-white/80">Editar secciones del sitio</p>
                  </div>
                </Link>
              </div>
            </div>

            {/* Recent Activity */}
            <div className="bg-white/10 backdrop-blur-lg border border-white/20 rounded-xl p-6 mt-6">
              <h2 className="text-2xl font-bold text-white mb-6">Actividad Reciente</h2>
              <div className="space-y-4">
                <div className="flex items-start space-x-4 p-3 rounded-lg hover:bg-white/5 transition-colors duration-200">
                  <div className="w-3 h-3 bg-cosmic rounded-full mt-2 shadow-lg"></div>
                  <div>
                    <p className="text-sm font-semibold text-white">Nuevo pedido #ORD-004</p>
                    <p className="text-xs text-white/70">Hace 2 horas</p>
                  </div>
                </div>
                <div className="flex items-start space-x-4 p-3 rounded-lg hover:bg-white/5 transition-colors duration-200">
                  <div className="w-3 h-3 bg-green-500 rounded-full mt-2 shadow-lg"></div>
                  <div>
                    <p className="text-sm font-semibold text-white">Producto "Hoodie Tanjiro" actualizado</p>
                    <p className="text-xs text-white/70">Hace 4 horas</p>
                  </div>
                </div>
                <div className="flex items-start space-x-4 p-3 rounded-lg hover:bg-white/5 transition-colors duration-200">
                  <div className="w-3 h-3 bg-blue-500 rounded-full mt-2 shadow-lg"></div>
                  <div>
                    <p className="text-sm font-semibold text-white">Nuevo usuario registrado</p>
                    <p className="text-xs text-white/70">Hace 6 horas</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
