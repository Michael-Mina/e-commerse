import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';

const Preview = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [previewImage, setPreviewImage] = useState(null);
  const [productInfo, setProductInfo] = useState(null);
  const [canvasObjects, setCanvasObjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [observations, setObservations] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [size, setSize] = useState('');

  useEffect(() => {
    // Obtener datos del estado de navegación o localStorage
    const getPreviewData = () => {
      try {
        // Intentar obtener datos del estado de navegación
        if (location.state?.previewData) {
          setPreviewImage(location.state.previewData.image);
          setProductInfo(location.state.previewData.product);
          setLoading(false);
          return;
        }

        // Fallback: obtener del localStorage
        const savedPreview = localStorage.getItem('previewData');
        if (savedPreview) {
          const data = JSON.parse(savedPreview);
          console.log('📊 Datos cargados en Preview:', data);
          setPreviewImage(data.canvasImage || data.image);
          setCanvasObjects(data.objects || []);
          setProductInfo({
            id: data.product?.id || 'custom-design',
            name: data.product?.name || 'Diseño personalizado',
            color: data.product?.color || '#FFFFFF',
            price: data.product?.price || data.price || 0,
            priceBySize: data.product?.priceBySize || null
          });
          setObservations(data.observations || '');
          setQuantity(data.quantity || 1);
          setSize(data.size || '');
        }
        setLoading(false);
      } catch (error) {
        console.error('Error cargando datos de preview:', error);
        setLoading(false);
      }
    };

    getPreviewData();
  }, [location.state]);

  const handleDownload = () => {
    if (previewImage) {
      const link = document.createElement('a');
      link.download = `diseño-personalizado-${Date.now()}.png`;
      link.href = previewImage;
      link.click();
    }
  };


  const handleAddToCart = async () => {
    // Validar que se haya seleccionado una talla
    if (!size) {
      alert('Por favor selecciona una talla antes de agregar al carrito');
      return;
    }
    
    // Calcular precio unitario según talla
    let unitPrice = 0;
    if (size && productInfo?.priceBySize && productInfo.priceBySize[size]) {
      unitPrice = productInfo.priceBySize[size];
    } else if (productInfo?.price && productInfo.price > 0) {
      unitPrice = productInfo.price;
    }
    
    const totalPrice = unitPrice * quantity;
    
    // Validar datos requeridos
    if (!previewImage) {
      console.error('❌ No hay imagen de previsualización:', previewImage);
      alert('No hay imagen de previsualización disponible');
      return;
    }
    
    if (!productInfo) {
      console.error('❌ No hay información del producto:', productInfo);
      alert('No hay información del producto disponible');
      return;
    }
    
    if (!productInfo.name) {
      console.error('❌ Producto sin nombre:', productInfo);
      alert('Información del producto incompleta');
      return;
    }

    // Crear objeto completo del diseño personalizado
    const designData = {
      // Información del producto
      product: {
        id: productInfo?.id || 'custom-design',
        name: productInfo?.name || 'Diseño Personalizado',
        color: productInfo?.color || '#FFFFFF',
        size: size,
        quantity: quantity,
        unitPrice: unitPrice,
        totalPrice: totalPrice
      },
      // Imagen de previsualización
      previewImage: previewImage,
      // Archivos importados por el usuario
      importedFiles: canvasObjects
        .filter(obj => obj.type === 'image')
        .map(obj => ({
          id: obj.id,
          name: obj.originalFileName || obj.name,
          type: obj.originalFileType || 'image/*',
          size: obj.originalFileSize,
          data: obj.originalFileData,
          position: { x: obj.x, y: obj.y },
          dimensions: { width: obj.width, height: obj.height },
          rotation: obj.rotation || 0
        })),
      // Textos agregados
      texts: canvasObjects
        .filter(obj => obj.type === 'text')
        .map(obj => ({
          id: obj.id,
          text: obj.text,
          fontFamily: obj.fontFamily,
          fontSize: obj.fontSize,
          color: obj.color,
          position: { x: obj.x, y: obj.y },
          rotation: obj.rotation || 0
        })),
      // Observaciones del cliente
      observations: observations.trim(),
      // Metadatos
      createdAt: new Date().toISOString(),
      status: 'pending'
    };
    
    try {
      console.log('🚀 Enviando diseño a la base de datos:', designData);
      
      // Intentar guardar en la base de datos primero
      const response = await fetch('http://localhost:5000/api/designs', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(designData)
      });

      if (!response.ok) {
        throw new Error(`Error del servidor: ${response.status} - ${await response.text()}`);
      }

      const result = await response.json();
      console.log('✅ Diseño guardado en base de datos:', result);
      
      // Generar ID único para el diseño
      const designId = result.id || `design-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
      
      // Agregar al carrito en Firebase
      const cartItem = {
        id: designId,
        name: `${productInfo?.name || 'Diseño Personalizado'} - ${size}`,
        price: unitPrice,
        quantity: quantity,
        image: previewImage, // Imagen de previsualización del diseño
        designId: designId,
        size: size,
        color: productInfo?.color,
        observations: observations.trim()
      };
      
      // Enviar al carrito en Firebase
      const cartResponse = await fetch('http://localhost:5000/api/cart', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(cartItem)
      });

      if (!cartResponse.ok) {
        throw new Error(`Error del servidor del carrito: ${cartResponse.status} - ${await cartResponse.text()}`);
      }

      const cartResult = await cartResponse.json();
      console.log('🛒 Item agregado al carrito en Firebase:', cartResult);
      
      alert('¡Diseño agregado al carrito exitosamente!');
      navigate('/cart');
      
    } catch (error) {
      console.error('❌ Error al guardar en base de datos:', error);
      alert(`Error al guardar el diseño en la base de datos: ${error.message}`);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-cosmic-dark via-cosmic-deep to-cosmic-indigo">
      {/* Header */}
      <div className="bg-gradient-to-r from-white/20 via-white/15 to-white/20 backdrop-blur-2xl border-b border-white/40 shadow-2xl">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center">
              <button
                onClick={() => navigate(-1)}
                className="flex items-center gap-2 text-white/80 hover:text-white transition-colors duration-200"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                </svg>
                <span className="text-sm font-medium">Volver</span>
              </button>
            </div>
            
            <div className="flex items-center gap-4">
              <h1 className="text-xl font-bold text-white">Preview</h1>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="bg-white/10 backdrop-blur-lg border border-white/20 rounded-xl p-8 shadow-2xl">
          {loading ? (
            <div className="text-center py-12">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-cosmic mx-auto mb-4"></div>
              <p className="text-white/70">Cargando previsualización...</p>
            </div>
          ) : previewImage ? (
            <div className="space-y-6">
              {/* Título */}
              <div className="text-center">
                <h2 className="text-3xl font-bold text-white mb-2">Previsualización del Diseño</h2>
                <p className="text-white/70">
                  {productInfo?.name || 'Diseño personalizado'}
                </p>
              </div>

              {/* Imagen de previsualización */}
              <div className="bg-white/5 border border-white/10 rounded-lg p-6">
                <div className="flex justify-center">
                  <img
                    src={previewImage}
                    alt="Previsualización del diseño"
                    className="max-w-full h-auto rounded-lg shadow-2xl"
                    style={{ maxHeight: '600px' }}
                  />
                </div>
              </div>

              {/* Archivos importados por el usuario */}
              {canvasObjects.length > 0 && (
                <div className="bg-white/5 border border-white/10 rounded-lg p-6">
                  <h3 className="text-xl font-semibold text-white mb-4 flex items-center gap-2">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
                    </svg>
                    Archivos Importados ({canvasObjects.filter(obj => obj.type === 'image').length})
                  </h3>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                    {canvasObjects
                      .filter(obj => obj.type === 'image' && (obj.originalFileData || obj.imageData))
                      .map((obj, index) => {
                        console.log(`🖼️ Objeto ${index}:`, {
                          originalFileData: obj.originalFileData ? 'Presente' : 'Ausente',
                          imageData: obj.imageData ? 'Presente' : 'Ausente',
                          originalFileName: obj.originalFileName,
                          name: obj.name
                        });
                        return (
                        <div key={index} className="bg-white/10 rounded-lg border border-white/20 hover:border-cosmic/50 transition-colors duration-200 overflow-hidden">
                          {/* Previsualización de la imagen */}
                          <div className="relative h-32 bg-white/5 flex items-center justify-center">
                            {obj.originalFileData ? (
                              <img
                                src={obj.originalFileData}
                                alt={`Previsualización ${index + 1}`}
                                className="max-w-full max-h-full object-contain rounded"
                                style={{ maxWidth: '100%', maxHeight: '100%' }}
                              />
                            ) : obj.imageData ? (
                              <img
                                src={obj.imageData.src || obj.imageData}
                                alt={`Previsualización ${index + 1}`}
                                className="max-w-full max-h-full object-contain rounded"
                                style={{ maxWidth: '100%', maxHeight: '100%' }}
                              />
                            ) : (
                              <div className="flex flex-col items-center justify-center text-white/50">
                                <svg className="w-8 h-8 mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                                </svg>
                                <span className="text-xs">Sin previsualización</span>
                              </div>
                            )}
                            
                            {/* Indicador de archivo original */}
                            {obj.originalFileData && (
                              <div className="absolute top-2 right-2 bg-green-500/80 text-white text-xs px-2 py-1 rounded-full">
                                Original
                              </div>
                            )}
                          </div>
                          
                          {/* Información del archivo */}
                          <div className="p-3 space-y-2">
                            {/* Nombre y tamaño */}
                            <div>
                              <h4 className="text-white font-medium text-sm truncate">
                                {obj.originalFileName || obj.name || `Archivo ${index + 1}`}
                              </h4>
                              <p className="text-white/60 text-xs">
                                {obj.originalFileSize ? `${Math.round(obj.originalFileSize / 1024)} KB` : 'Tamaño N/A'}
                              </p>
                            </div>
                            
                            {/* Detalles técnicos */}
                            <div className="text-xs text-white/70 space-y-1">
                              <div className="flex justify-between">
                                <span>Tipo:</span>
                                <span>{obj.originalFileType || 'image/*'}</span>
                              </div>
                              <div className="flex justify-between">
                                <span>Dimensiones:</span>
                                <span>{Math.round(obj.width)}×{Math.round(obj.height)}px</span>
                              </div>
                              {obj.rotation && obj.rotation !== 0 && (
                                <div className="flex justify-between">
                                  <span>Rotación:</span>
                                  <span>{Math.round(obj.rotation)}°</span>
                                </div>
                              )}
                            </div>
                            
                            {/* Advertencia si no hay archivo original */}
                            {!obj.originalFileData && (
                              <div className="text-xs text-yellow-400/80 flex items-center gap-1">
                                <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
                                </svg>
                                <span>Archivo procesado</span>
                              </div>
                            )}
                            
                            {/* Botón de descarga */}
                            <button
                              onClick={() => {
                                try {
                                  // Usar los datos base64 del archivo original si están disponibles
                                  if (obj.originalFileData) {
                                    const link = document.createElement('a');
                                    link.href = obj.originalFileData;
                                    link.download = obj.originalFileName || obj.name || `archivo-${index + 1}`;
                                    link.click();
                                  } else if (obj.imageData) {
                                    // Fallback: usar la imagen del canvas como base64
                                    const link = document.createElement('a');
                                    link.href = obj.imageData.src || obj.imageData;
                                    link.download = obj.name || `imagen-${index + 1}.png`;
                                    link.click();
                                  } else {
                                    console.error('No hay archivo original ni imagen disponible');
                                  }
                                } catch (error) {
                                  console.error('Error al descargar archivo:', error);
                                  // Fallback: intentar descargar la imagen del canvas
                                  if (obj.imageData) {
                                    const link = document.createElement('a');
                                    link.href = obj.imageData.src || obj.imageData;
                                    link.download = obj.name || `imagen-${index + 1}.png`;
                                    link.click();
                                  }
                                }
                              }}
                              className="w-full px-3 py-2 bg-cosmic/20 text-cosmic text-sm font-medium rounded-md hover:bg-cosmic/30 transition-colors duration-200 flex items-center justify-center gap-2"
                            >
                              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                              </svg>
                              Descargar
                            </button>
                          </div>
                        </div>
                        );
                      })}
                  </div>

                  {canvasObjects.filter(obj => obj.type === 'text').length > 0 && (
                    <div className="mt-6">
                      <h4 className="text-lg font-semibold text-white mb-3 flex items-center gap-2">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 8h10M7 12h4m1 8l-4-4H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-3l-4 4z" />
                        </svg>
                        Textos Agregados ({canvasObjects.filter(obj => obj.type === 'text').length})
                      </h4>
                      <div className="space-y-2">
                        {canvasObjects
                          .filter(obj => obj.type === 'text')
                          .map((obj, index) => (
                            <div key={index} className="bg-white/5 rounded-lg p-3 border border-white/10">
                              <div className="flex items-center gap-3">
                                <div 
                                  className="w-4 h-4 rounded border border-white/30"
                                  style={{ backgroundColor: obj.textColor }}
                                />
                                <span className="text-white font-medium">{obj.text}</span>
                                <span className="text-white/60 text-sm">
                                  {obj.fontSize}px • {obj.fontFamily}
                                </span>
                              </div>
                            </div>
                          ))}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Información del producto */}
              {productInfo && (
                <div className="bg-white/5 border border-white/10 rounded-lg p-6">
                  <div className="space-y-6">
                    {/* Información básica del producto */}
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="text-xl font-semibold text-white">{productInfo.name}</h3>
                        <p className="text-white/70">Diseño personalizado</p>
                        <div className="flex items-center gap-2 mt-2">
                          <div
                            className="w-4 h-4 rounded-full border border-white/30"
                            style={{ backgroundColor: productInfo.color }}
                          />
                          <span className="text-white/80 text-sm">{productInfo.color}</span>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-2xl font-bold text-cosmic">
                          {size && productInfo.priceBySize && productInfo.priceBySize[size] 
                            ? `$${productInfo.priceBySize[size].toFixed(2)}`
                            : `$${productInfo.price?.toFixed(2) || '0.00'}`
                          }
                        </div>
                        <div className="text-white/60 text-sm">
                          {size && productInfo.priceBySize && productInfo.priceBySize[size] 
                            ? `Precio por talla ${size}`
                            : 'Precio unitario'
                          }
                        </div>
                      </div>
                    </div>

                    {/* Campos de cantidad y talla */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {/* Campo de cantidad */}
                      <div>
                        <label htmlFor="quantity" className="block text-sm font-medium text-white/80 mb-2">
                          Cantidad
                        </label>
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => setQuantity(Math.max(1, quantity - 1))}
                            className="w-8 h-8 bg-white/10 border border-white/20 rounded-lg flex items-center justify-center text-white hover:bg-white/20 transition-colors duration-200"
                          >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 12H4" />
                            </svg>
                          </button>
                          <input
                            type="number"
                            id="quantity"
                            value={quantity}
                            onChange={(e) => setQuantity(Math.max(1, parseInt(e.target.value) || 1))}
                            min="1"
                            max="10"
                            className="w-16 px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-white text-center focus:outline-none focus:ring-2 focus:ring-cosmic/50 focus:border-cosmic/50 transition-colors duration-200"
                          />
                          <button
                            onClick={() => setQuantity(Math.min(10, quantity + 1))}
                            className="w-8 h-8 bg-white/10 border border-white/20 rounded-lg flex items-center justify-center text-white hover:bg-white/20 transition-colors duration-200"
                          >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                            </svg>
                          </button>
                        </div>
                      </div>

                      {/* Campo de talla */}
                      <div>
                        <label htmlFor="size" className="block text-sm font-medium text-white/80 mb-2">
                          Talla
                        </label>
                        <select
                          id="size"
                          value={size}
                          onChange={(e) => setSize(e.target.value)}
                          className="w-full px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-cosmic/50 focus:border-cosmic/50 transition-colors duration-200"
                        >
                          <option value="" className="bg-gray-800">Seleccionar talla</option>
                          <option value="XS" className="bg-gray-800">XS - Extra Small</option>
                          <option value="S" className="bg-gray-800">S - Small</option>
                          <option value="M" className="bg-gray-800">M - Medium</option>
                          <option value="L" className="bg-gray-800">L - Large</option>
                          <option value="XL" className="bg-gray-800">XL - Extra Large</option>
                          <option value="XXL" className="bg-gray-800">XXL - Extra Extra Large</option>
                        </select>
                      </div>
                    </div>

                    {/* Precio total */}
                    <div className="border-t border-white/10 pt-4">
                      <div className="flex justify-between items-center">
                        <span className="text-white/80">Total ({quantity} {quantity === 1 ? 'unidad' : 'unidades'}):</span>
                        <div className="text-2xl font-bold text-cosmic">
                          ${(() => {
                            // Calcular precio según talla si está disponible
                            let unitPrice = 0;
                            console.log('💰 Calculando precio:', {
                              size,
                              productInfo,
                              priceBySize: productInfo.priceBySize,
                              unitPrice
                            });
                            
                            if (size && productInfo.priceBySize && productInfo.priceBySize[size]) {
                              unitPrice = productInfo.priceBySize[size];
                              console.log('🎯 Precio por talla encontrado:', unitPrice);
                            } else if (productInfo.price && productInfo.price > 0) {
                              unitPrice = productInfo.price;
                              console.log('🎯 Usando precio base:', unitPrice);
                            }
                            
                            const total = unitPrice * quantity;
                            console.log('💵 Total calculado:', total);
                            return total.toFixed(2);
                          })()}
                        </div>
                      </div>
                      {size && (
                        <div className="text-sm text-white/60 mt-1">
                          Talla seleccionada: <span className="text-cosmic font-medium">{size}</span>
                          {productInfo.priceBySize && productInfo.priceBySize[size] && (
                            <span className="text-white/40 ml-2">
                              (Precio especial: ${productInfo.priceBySize[size].toFixed(2)})
                            </span>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* Campo de observaciones */}
              <div className="bg-white/5 border border-white/10 rounded-lg p-6">
                <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                  </svg>
                  Observaciones del Cliente
                </h3>
                <div className="space-y-3">
                  <div>
                    <label htmlFor="observations" className="block text-sm font-medium text-white/80 mb-2">
                      Comentarios adicionales sobre el diseño
                    </label>
                    <textarea
                      id="observations"
                      value={observations}
                      onChange={(e) => setObservations(e.target.value)}
                      placeholder="Escribe aquí cualquier observación, comentario o instrucción especial para tu diseño personalizado..."
                      className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-lg text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-cosmic/50 focus:border-cosmic/50 transition-colors duration-200 resize-none"
                      rows={4}
                      maxLength={500}
                    />
                    <div className="flex justify-between items-center mt-2">
                      <p className="text-xs text-white/60">
                        Estas observaciones se incluirán con tu pedido
                      </p>
                      <span className="text-xs text-white/60">
                        {observations.length}/500 caracteres
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Botones de acción */}
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <button
                  onClick={handleAddToCart}
                  className="px-6 py-3 bg-gradient-to-r from-green-500 to-green-600 text-white font-medium rounded-lg hover:from-green-600 hover:to-green-700 transition-all duration-300 shadow-lg hover:shadow-green-500/25 flex items-center justify-center gap-2"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4m0 0L7 13m0 0l-2.5 5M7 13l2.5 5m6-5v6a2 2 0 01-2 2H9a2 2 0 01-2-2v-6m8 0V9a2 2 0 00-2-2H9a2 2 0 00-2 2v4.01" />
                  </svg>
                  Agregar al Carrito
                </button>
                
                   <button
                     onClick={handleDownload}
                     className="px-6 py-3 bg-gradient-to-r from-cosmic to-cosmic-purple text-white font-medium rounded-lg hover:from-cosmic-purple hover:to-cosmic transition-all duration-300 shadow-lg hover:shadow-cosmic/25 flex items-center justify-center gap-2"
                   >
                     <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                       <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                     </svg>
                     Descargar Imagen
                   </button>
                   
                
                <button
                  onClick={() => navigate('/editor-2d')}
                  className="px-6 py-3 bg-white/20 text-white font-medium rounded-lg hover:bg-white/30 transition-colors duration-200 flex items-center justify-center gap-2"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                  </svg>
                  Volver al Editor
                </button>
              </div>
            </div>
          ) : (
            <div className="text-center py-12">
              <div className="w-16 h-16 bg-white/10 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-8 h-8 text-white/60" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
                </svg>
              </div>
              <h3 className="text-xl font-semibold text-white mb-2">No hay diseño para mostrar</h3>
              <p className="text-white/70 mb-6">
                Crea un diseño en el editor para ver la previsualización aquí.
              </p>
              <button
                onClick={() => navigate('/editor-2d')}
                className="px-6 py-3 bg-gradient-to-r from-cosmic to-cosmic-purple text-white font-medium rounded-lg hover:from-cosmic-purple hover:to-cosmic transition-all duration-300 shadow-lg hover:shadow-cosmic/25 flex items-center justify-center gap-2 mx-auto"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                </svg>
                Ir al Editor
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Preview;
