import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { FaCreditCard, FaCheckCircle, FaMobile, FaQrcode, FaWallet } from 'react-icons/fa';

const Checkout: React.FC = () => {
  const { items, totalPrice, clearCart } = useCart();
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    email: '',
    firstName: '',
    lastName: '',
    address: '',
    city: '',
    postalCode: '',
    country: 'CO',
    department: '',
    phone: '',
    paymentMethod: 'nequi',
    cardNumber: '',
    expiryDate: '',
    cvv: '',
    nameOnCard: ''
  });

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    // Simular procesamiento de pago
    setTimeout(() => {
      setLoading(false);
      setStep(3);
      clearCart();
    }, 2000);
  };

  const shippingCost = totalPrice >= 50 ? 0 : 9.99;
  const tax = totalPrice * 0.08;
  const finalTotal = totalPrice + shippingCost + tax;

  if (items.length === 0) {
    return (
      <div className="min-h-screen backdrop-blur-cosmic flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-white mb-4">Carrito vacío</h2>
          <p className="text-white/70 mb-8">No hay productos en tu carrito para proceder al pago.</p>
          <button
            onClick={() => navigate('/products')}
            className="btn-primary"
          >
            Ir a Productos
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen backdrop-blur-cosmic">
      <div className="container-custom py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-white">Finalizar Compra</h1>
        </div>

        {/* Progress Steps */}
        <div className="mb-8">
          <div className="flex items-center justify-center space-x-8">
            <div className={`flex items-center ${step >= 1 ? 'text-cosmic' : 'text-white/50'}`}>
              <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                step >= 1 ? 'bg-cosmic text-white' : 'bg-cosmic-surface text-white/50'
              }`}>
                1
              </div>
              <span className="ml-2 font-medium">Información</span>
            </div>
            
            <div className={`w-16 h-1 ${step >= 2 ? 'bg-cosmic' : 'bg-cosmic-surface'}`}></div>
            
            <div className={`flex items-center ${step >= 2 ? 'text-cosmic' : 'text-white/50'}`}>
              <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                step >= 2 ? 'bg-cosmic text-white' : 'bg-cosmic-surface text-white/50'
              }`}>
                2
              </div>
              <span className="ml-2 font-medium">Pago</span>
            </div>
            
            <div className={`w-16 h-1 ${step >= 3 ? 'bg-cosmic' : 'bg-cosmic-surface'}`}></div>
            
            <div className={`flex items-center ${step >= 3 ? 'text-cosmic' : 'text-white/50'}`}>
              <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                step >= 3 ? 'bg-cosmic text-white' : 'bg-cosmic-surface text-white/50'
              }`}>
                3
              </div>
              <span className="ml-2 font-medium">Confirmación</span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Checkout Form */}
          <div className="lg:col-span-2">
            {step === 1 && (
              <div className="card p-6">
                <h2 className="text-xl font-semibold text-white mb-6">Información de Envío</h2>
                <form onSubmit={(e) => { e.preventDefault(); setStep(2); }}>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                    <div>
                      <label className="block text-sm font-medium text-white mb-1">
                        Nombre *
                      </label>
                      <input
                        type="text"
                        name="firstName"
                        required
                        value={formData.firstName}
                        onChange={handleInputChange}
                        className="input-field"
                        placeholder="Tu nombre"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-white mb-1">
                        Apellido *
                      </label>
                      <input
                        type="text"
                        name="lastName"
                        required
                        value={formData.lastName}
                        onChange={handleInputChange}
                        className="input-field"
                        placeholder="Tu apellido"
                      />
                    </div>
                  </div>

                  <div className="mb-4">
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Email *
                    </label>
                    <input
                      type="email"
                      name="email"
                      required
                      value={formData.email}
                      onChange={handleInputChange}
                      className="input-field"
                      placeholder="tu@email.com"
                    />
                  </div>

                  <div className="mb-4">
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Dirección *
                    </label>
                    <input
                      type="text"
                      name="address"
                      required
                      value={formData.address}
                      onChange={handleInputChange}
                      className="input-field"
                      placeholder="Calle, número, apartamento"
                    />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                    <div>
                      <label className="block text-sm font-medium text-white mb-1">
                        Departamento *
                      </label>
                      <select
                        name="department"
                        required
                        value={formData.department}
                        onChange={handleInputChange}
                        className="input-field"
                      >
                        <option value="">Seleccionar departamento</option>
                        <option value="antioquia">Antioquia</option>
                        <option value="atlantico">Atlántico</option>
                        <option value="bogota">Bogotá D.C.</option>
                        <option value="bolivar">Bolívar</option>
                        <option value="boyaca">Boyacá</option>
                        <option value="caldas">Caldas</option>
                        <option value="caqueta">Caquetá</option>
                        <option value="cauca">Cauca</option>
                        <option value="cesar">Cesar</option>
                        <option value="cordoba">Córdoba</option>
                        <option value="cundinamarca">Cundinamarca</option>
                        <option value="huila">Huila</option>
                        <option value="magdalena">Magdalena</option>
                        <option value="meta">Meta</option>
                        <option value="narino">Nariño</option>
                        <option value="norte_santander">Norte de Santander</option>
                        <option value="quindio">Quindío</option>
                        <option value="risaralda">Risaralda</option>
                        <option value="santander">Santander</option>
                        <option value="sucre">Sucre</option>
                        <option value="tolima">Tolima</option>
                        <option value="valle_cauca">Valle del Cauca</option>
                        <option value="arauca">Arauca</option>
                        <option value="casanare">Casanare</option>
                        <option value="putumayo">Putumayo</option>
                        <option value="san_andres">San Andrés y Providencia</option>
                        <option value="amazonas">Amazonas</option>
                        <option value="guainia">Guainía</option>
                        <option value="guaviare">Guaviare</option>
                        <option value="vaupes">Vaupés</option>
                        <option value="vichada">Vichada</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-white mb-1">
                        Ciudad *
                      </label>
                      <input
                        type="text"
                        name="city"
                        required
                        value={formData.city}
                        onChange={handleInputChange}
                        className="input-field"
                        placeholder="Tu ciudad"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-white mb-1">
                        Código Postal *
                      </label>
                      <input
                        type="text"
                        name="postalCode"
                        required
                        value={formData.postalCode}
                        onChange={handleInputChange}
                        className="input-field"
                        placeholder="110111"
                      />
                    </div>
                  </div>

                  {/* País fijo - Colombia */}
                  <div className="mb-4">
                    <label className="block text-sm font-medium text-white mb-1">
                      País
                    </label>
                    <div className="input-field bg-cosmic/20 border-cosmic/50 text-white cursor-not-allowed">
                      🇨🇴 Colombia
                    </div>
                    <input
                      type="hidden"
                      name="country"
                      value="CO"
                    />
                  </div>

                  <div className="mb-6">
                    <label className="block text-sm font-medium text-white mb-1">
                      Teléfono
                    </label>
                    <input
                      type="tel"
                      name="phone"
                      value={formData.phone}
                      onChange={handleInputChange}
                      className="input-field"
                      placeholder="+57 300 123 4567"
                    />
                  </div>

                  <button type="submit" className="btn-primary w-full">
                    Continuar al Pago
                  </button>
                </form>
              </div>
            )}

            {step === 2 && (
              <div className="card p-6">
                <h2 className="text-xl font-semibold text-white mb-6">Información de Pago</h2>
                <form onSubmit={handleSubmit}>
                  <div className="mb-6">
                    <label className="block text-sm font-medium text-white mb-3">
                      Método de Pago
                    </label>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {/* Nequi */}
                      <label className="flex items-center p-4 border-2 border-cosmic/30 rounded-lg cursor-pointer hover:bg-cosmic/10 hover:border-cosmic transition-all duration-200 bg-white/5">
                        <input
                          type="radio"
                          name="paymentMethod"
                          value="nequi"
                          checked={formData.paymentMethod === 'nequi'}
                          onChange={handleInputChange}
                          className="mr-3 text-cosmic focus:ring-cosmic"
                        />
                        <div className="flex items-center">
                          <div className="w-8 h-8 bg-gradient-to-br from-green-400 to-green-600 rounded-lg flex items-center justify-center mr-3">
                            <FaMobile className="h-4 w-4 text-white" />
                          </div>
                          <span className="text-white font-medium">Nequi</span>
                        </div>
                      </label>

                      {/* Bancolombia */}
                      <label className="flex items-center p-4 border-2 border-cosmic/30 rounded-lg cursor-pointer hover:bg-cosmic/10 hover:border-cosmic transition-all duration-200 bg-white/5">
                        <input
                          type="radio"
                          name="paymentMethod"
                          value="bancolombia"
                          checked={formData.paymentMethod === 'bancolombia'}
                          onChange={handleInputChange}
                          className="mr-3 text-cosmic focus:ring-cosmic"
                        />
                        <div className="flex items-center">
                          <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-blue-700 rounded-lg flex items-center justify-center mr-3">
                            <FaWallet className="h-4 w-4 text-white" />
                          </div>
                          <span className="text-white font-medium">Bancolombia</span>
                        </div>
                      </label>

                      {/* Tarjeta de Crédito/Débito */}
                      <label className="flex items-center p-4 border-2 border-cosmic/30 rounded-lg cursor-pointer hover:bg-cosmic/10 hover:border-cosmic transition-all duration-200 bg-white/5">
                        <input
                          type="radio"
                          name="paymentMethod"
                          value="card"
                          checked={formData.paymentMethod === 'card'}
                          onChange={handleInputChange}
                          className="mr-3 text-cosmic focus:ring-cosmic"
                        />
                        <div className="flex items-center">
                          <div className="w-8 h-8 bg-gradient-to-br from-purple-500 to-purple-700 rounded-lg flex items-center justify-center mr-3">
                            <FaCreditCard className="h-4 w-4 text-white" />
                          </div>
                          <span className="text-white font-medium">Tarjeta</span>
                        </div>
                      </label>

                      {/* PSE */}
                      <label className="flex items-center p-4 border-2 border-cosmic/30 rounded-lg cursor-pointer hover:bg-cosmic/10 hover:border-cosmic transition-all duration-200 bg-white/5">
                        <input
                          type="radio"
                          name="paymentMethod"
                          value="pse"
                          checked={formData.paymentMethod === 'pse'}
                          onChange={handleInputChange}
                          className="mr-3 text-cosmic focus:ring-cosmic"
                        />
                        <div className="flex items-center">
                          <div className="w-8 h-8 bg-gradient-to-br from-orange-500 to-orange-700 rounded-lg flex items-center justify-center mr-3">
                            <FaQrcode className="h-4 w-4 text-white" />
                          </div>
                          <span className="text-white font-medium">PSE</span>
                        </div>
                      </label>
                    </div>
                  </div>

                  {/* Formulario para Nequi */}
                  {formData.paymentMethod === 'nequi' && (
                    <div className="space-y-4 bg-green-500/10 border border-green-500/30 rounded-lg p-4">
                      <div className="flex items-center mb-4">
                        <div className="w-8 h-8 bg-gradient-to-br from-green-400 to-green-600 rounded-lg flex items-center justify-center mr-3">
                          <FaMobile className="h-4 w-4 text-white" />
                        </div>
                        <div>
                          <h3 className="text-white font-semibold">Pago con Nequi</h3>
                          <p className="text-green-300 text-sm">Transfiere desde tu app Nequi</p>
                        </div>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-white mb-1">
                          Número de Celular *
                        </label>
                        <input
                          type="tel"
                          name="phone"
                          value={formData.phone}
                          onChange={handleInputChange}
                          className="input-field bg-white/10 border-green-500/50 text-white placeholder-white/60"
                          placeholder="300 123 4567"
                        />
                      </div>
                      <div className="bg-green-500/20 border border-green-500/40 rounded-lg p-3">
                        <p className="text-green-200 text-sm">
                          💡 Te enviaremos un código QR para que completes el pago desde tu app Nequi
                        </p>
                      </div>
                    </div>
                  )}

                  {/* Formulario para Bancolombia */}
                  {formData.paymentMethod === 'bancolombia' && (
                    <div className="space-y-4 bg-blue-500/10 border border-blue-500/30 rounded-lg p-4">
                      <div className="flex items-center mb-4">
                        <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-blue-700 rounded-lg flex items-center justify-center mr-3">
                          <FaWallet className="h-4 w-4 text-white" />
                        </div>
                        <div>
                          <h3 className="text-white font-semibold">Pago con Bancolombia</h3>
                          <p className="text-blue-300 text-sm">Transferencia bancaria segura</p>
                        </div>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-white mb-1">
                          Número de Cuenta *
                        </label>
                        <input
                          type="text"
                          name="accountNumber"
                          className="input-field bg-white/10 border-blue-500/50 text-white placeholder-white/60"
                          placeholder="1234567890"
                        />
                      </div>
                      <div className="bg-blue-500/20 border border-blue-500/40 rounded-lg p-3">
                        <p className="text-blue-200 text-sm">
                          🏦 Serás redirigido a la página segura de Bancolombia
                        </p>
                      </div>
                    </div>
                  )}

                  {/* Formulario para PSE */}
                  {formData.paymentMethod === 'pse' && (
                    <div className="space-y-4 bg-orange-500/10 border border-orange-500/30 rounded-lg p-4">
                      <div className="flex items-center mb-4">
                        <div className="w-8 h-8 bg-gradient-to-br from-orange-500 to-orange-700 rounded-lg flex items-center justify-center mr-3">
                          <FaQrcode className="h-4 w-4 text-white" />
                        </div>
                        <div>
                          <h3 className="text-white font-semibold">Pago PSE</h3>
                          <p className="text-orange-300 text-sm">Pago Seguro en Línea</p>
                        </div>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-sm font-medium text-white mb-1">
                            Banco *
                          </label>
                          <select className="input-field bg-white/10 border-orange-500/50 text-white">
                            <option value="">Seleccionar banco</option>
                            <option value="bancolombia">Bancolombia</option>
                            <option value="bbva">BBVA Colombia</option>
                            <option value="davivienda">Davivienda</option>
                            <option value="scotiabank">Scotiabank Colpatria</option>
                            <option value="citibank">Citibank</option>
                          </select>
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-white mb-1">
                            Tipo de Cuenta *
                          </label>
                          <select className="input-field bg-white/10 border-orange-500/50 text-white">
                            <option value="">Seleccionar</option>
                            <option value="ahorros">Ahorros</option>
                            <option value="corriente">Corriente</option>
                          </select>
                        </div>
                      </div>
                      <div className="bg-orange-500/20 border border-orange-500/40 rounded-lg p-3">
                        <p className="text-orange-200 text-sm">
                          🔒 Pago 100% seguro con PSE - Sin costo adicional
                        </p>
                      </div>
                    </div>
                  )}

                  {/* Formulario para Tarjeta */}
                  {formData.paymentMethod === 'card' && (
                    <div className="space-y-4 bg-purple-500/10 border border-purple-500/30 rounded-lg p-4">
                      <div className="flex items-center mb-4">
                        <div className="w-8 h-8 bg-gradient-to-br from-purple-500 to-purple-700 rounded-lg flex items-center justify-center mr-3">
                          <FaCreditCard className="h-4 w-4 text-white" />
                        </div>
                        <div>
                          <h3 className="text-white font-semibold">Tarjeta de Crédito/Débito</h3>
                          <p className="text-purple-300 text-sm">Pago con tarjeta</p>
                        </div>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-white mb-1">
                          Número de Tarjeta *
                        </label>
                        <input
                          type="text"
                          name="cardNumber"
                          value={formData.cardNumber}
                          onChange={handleInputChange}
                          className="input-field bg-white/10 border-purple-500/50 text-white placeholder-white/60"
                          placeholder="1234 5678 9012 3456"
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className="block text-sm font-medium text-white mb-1">
                            Fecha de Vencimiento *
                          </label>
                          <input
                            type="text"
                            name="expiryDate"
                            value={formData.expiryDate}
                            onChange={handleInputChange}
                            className="input-field bg-white/10 border-purple-500/50 text-white placeholder-white/60"
                            placeholder="MM/AA"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-white mb-1">
                            CVV *
                          </label>
                          <input
                            type="text"
                            name="cvv"
                            value={formData.cvv}
                            onChange={handleInputChange}
                            className="input-field bg-white/10 border-purple-500/50 text-white placeholder-white/60"
                            placeholder="123"
                          />
                        </div>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-white mb-1">
                          Nombre en la Tarjeta *
                        </label>
                        <input
                          type="text"
                          name="nameOnCard"
                          value={formData.nameOnCard}
                          onChange={handleInputChange}
                          className="input-field bg-white/10 border-purple-500/50 text-white placeholder-white/60"
                          placeholder="Como aparece en la tarjeta"
                        />
                      </div>
                    </div>
                  )}

                  <div className="flex space-x-4 mt-6">
                    <button
                      type="button"
                      onClick={() => setStep(1)}
                      className="btn-secondary flex-1"
                    >
                      Volver
                    </button>
                    <button
                      type="submit"
                      disabled={loading}
                      className="btn-primary flex-1 disabled:opacity-50"
                    >
                      {loading ? 'Procesando...' : 'Completar Pedido'}
                    </button>
                  </div>
                </form>
              </div>
            )}

            {step === 3 && (
              <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 text-center">
                <FaCheckCircle className="mx-auto h-16 w-16 text-green-500 mb-4" />
                <h2 className="text-2xl font-bold text-gray-900 mb-4">¡Pedido Confirmado!</h2>
                <p className="text-gray-600 mb-6">
                  Tu pedido ha sido procesado exitosamente. Recibirás un email de confirmación pronto.
                </p>
                <div className="space-y-3">
                  <button
                    onClick={() => navigate('/orders')}
                    className="btn-primary w-full"
                  >
                    Ver Mis Pedidos
                  </button>
                  <button
                    onClick={() => navigate('/products')}
                    className="btn-outline w-full"
                  >
                    Seguir Comprando
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Order Summary */}
          <div className="lg:col-span-1">
            <div className="bg-white/10 backdrop-blur-lg border border-white/20 rounded-xl p-6 sticky top-8">
              <h2 className="text-lg font-semibold text-white mb-4">Resumen del Pedido</h2>
              
              <div className="space-y-3 mb-6">
                {items.map((item) => (
                  <div key={item.id} className="flex items-center space-x-3">
                    <img
                      src={item.image}
                      alt={item.name}
                      className="w-12 h-12 object-cover rounded-lg border border-white/20"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-white truncate">
                        {item.name}
                      </p>
                      <p className="text-sm text-white/70">
                        Cantidad: {item.quantity}
                      </p>
                    </div>
                    <p className="text-sm font-medium text-cosmic">
                      ${(item.price * item.quantity).toFixed(2)}
                    </p>
                  </div>
                ))}
              </div>

              <div className="space-y-3 border-t border-white/20 pt-4">
                <div className="flex justify-between text-sm">
                  <span className="text-white/80">Subtotal</span>
                  <span className="text-white font-medium">${totalPrice.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-white/80">Envío</span>
                  <span className="text-white font-medium">
                    {shippingCost === 0 ? 'Gratis' : `$${shippingCost.toFixed(2)}`}
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-white/80">Impuestos</span>
                  <span className="text-white font-medium">${tax.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-lg font-bold border-t border-white/20 pt-3">
                  <span className="text-white">Total</span>
                  <span className="text-cosmic text-xl">${finalTotal.toFixed(2)}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Checkout;
