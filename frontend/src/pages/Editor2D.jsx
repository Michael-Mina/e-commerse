import React, { useState, useRef, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-hot-toast';
import { useCart } from '../context/CartContext';

const Editor2D = () => {
  const canvasRef = useRef(null);
  const navigate = useNavigate();
  const { addItem } = useCart();
  const [showImagesModal, setShowImagesModal] = useState(false);
  const [showTextModal, setShowTextModal] = useState(false);
  const [showToolsModal, setShowToolsModal] = useState(false);
  const [customText, setCustomText] = useState('');
  const [textColor, setTextColor] = useState('#FFFFFF');
  const [fontSize, setFontSize] = useState(20);
  const [fontFamily, setFontFamily] = useState('Arial');
  const [textAlign, setTextAlign] = useState('left');
  const [textDirection, setTextDirection] = useState('horizontal');
  const [selectedTextId, setSelectedTextId] = useState(null);
  const [currentProduct, setCurrentProduct] = useState({
    id: 'tshirt',
    name: 'Camiseta Blanca',
    color: '#FFFFFF',
    price: 25.99
  });
  const [canvasObjects, setCanvasObjects] = useState([]);
  const [isDragging, setIsDragging] = useState(false);
  const [dragObject, setDragObject] = useState(null);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const [isResizing, setIsResizing] = useState(false);
  const [resizeHandle, setResizeHandle] = useState(null);
  const [selectedImageId, setSelectedImageId] = useState(null);
  const [imageWidth, setImageWidth] = useState(200);
  const [imageHeight, setImageHeight] = useState(200);
  const [imageScale, setImageScale] = useState(100);
  const [imageRotation, setImageRotation] = useState(0);
  const [animationFrame, setAnimationFrame] = useState(null);
  const [cursorType, setCursorType] = useState('default');
  const [productPrice, setProductPrice] = useState(0);
  const [templates, setTemplates] = useState([]);
  const [loadingTemplates, setLoadingTemplates] = useState(true);
  const [imagesLoaded, setImagesLoaded] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sidebarDragging, setSidebarDragging] = useState(false);
  const [sidebarStartX, setSidebarStartX] = useState(0);
  const [sidebarCurrentX, setSidebarCurrentX] = useState(0);
  const [canvasDimensions, setCanvasDimensions] = useState({ width: 500, height: 500 });
  const [canvasLoading, setCanvasLoading] = useState(false);

  // Cargar plantillas del backend
  useEffect(() => {
    const loadTemplates = async () => {
      try {
        setLoadingTemplates(true);
        const response = await fetch('http://localhost:5000/api/templates/active');
        if (response.ok) {
          const data = await response.json();
          setTemplates(data);
          // Si hay plantillas, seleccionar la primera
          if (data.length > 0) {
            setCurrentProduct(data[0]);
          }
        } else {
          console.error('Error cargando plantillas');
          // Fallback a plantillas estáticas
          setTemplates([
            {
              id: 'tshirt',
              name: 'Camiseta Blanca',
              svgPath: '/assets/products/tshirt_white.svg',
              color: '#FFFFFF',
              price: 25.99
            },
            {
              id: 'tshirt_black',
              name: 'Camiseta Negra',
              svgPath: '/assets/products/tshirt_black.svg',
              color: '#000000',
              price: 25.99
            }
          ]);
        }
      } catch (error) {
        console.error('Error cargando plantillas:', error);
        // Fallback a plantillas estáticas
        setTemplates([
          {
            id: 'tshirt',
            name: 'Camiseta Blanca',
            svgPath: '/assets/products/tshirt_white.svg',
            color: '#FFFFFF',
            price: 25.99
          }
        ]);
      } finally {
        setLoadingTemplates(false);
      }
    };

    loadTemplates();
  }, []);

  // Cargar estado guardado del editor al inicializar
  useEffect(() => {
    const savedState = localStorage.getItem('editorState');
    if (savedState) {
      try {
        const state = JSON.parse(savedState);
        console.log('🔄 Cargando estado guardado del editor:', state);
        
        if (state.canvasObjects && state.canvasObjects.length > 0) {
          // Reconstruir objetos de imagen desde los datos base64
          const reconstructedObjects = state.canvasObjects.map(obj => {
            if (obj.type === 'image' && obj.originalFileData) {
              // Crear nueva instancia de Image desde los datos base64
              const img = new Image();
              img.crossOrigin = 'anonymous';
              img.onload = () => {
                console.log('🖼️ Imagen reconstruida cargada:', obj.originalFileName);
                setImagesLoaded(true);
              };
              img.onerror = () => {
                console.error('❌ Error cargando imagen reconstruida:', obj.originalFileName);
              };
              img.src = obj.originalFileData;
              
              return {
                ...obj,
                imageData: img
              };
            }
            return obj;
          });
          
          setCanvasObjects(reconstructedObjects);
        }
        if (state.currentProduct) {
          setCurrentProduct(state.currentProduct);
        }
        if (state.productPrice !== undefined) {
          setProductPrice(state.productPrice);
        }
        if (state.selectedImageId) {
          setSelectedImageId(state.selectedImageId);
        }
        if (state.selectedTextId) {
          setSelectedTextId(state.selectedTextId);
        }
      } catch (error) {
        console.error('Error cargando estado guardado:', error);
      }
    }
  }, []);

  // Guardar estado del editor automáticamente
  useEffect(() => {
    // Filtrar objetos para guardar solo datos serializables
    const serializableObjects = canvasObjects.map(obj => {
      if (obj.type === 'image') {
        return {
          ...obj,
          imageData: null, // No guardar el objeto Image
          // Mantener solo los datos base64 y metadatos
          originalFileData: obj.originalFileData,
          originalFileName: obj.originalFileName,
          originalFileType: obj.originalFileType,
          originalFileSize: obj.originalFileSize
        };
      }
      return obj;
    });

    const editorState = {
      canvasObjects: serializableObjects,
      currentProduct,
      productPrice,
      selectedImageId,
      selectedTextId,
      timestamp: Date.now()
    };
    
    localStorage.setItem('editorState', JSON.stringify(editorState));
    console.log('💾 Estado del editor guardado:', editorState);
  }, [canvasObjects, currentProduct, productPrice, selectedImageId, selectedTextId]);

  // Dibujar canvas
  const drawCanvas = useCallback(() => {
    console.log('🎨 drawCanvas llamado con selectedImageId:', selectedImageId);
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    
    // Limpiar canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    // Dibujar fondo del producto (solo si hay color definido)
    if (currentProduct.color && currentProduct.color !== '#FFFFFF') {
      ctx.fillStyle = currentProduct.color;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    }
    
    // Dibujar plantilla SVG si existe
    if (currentProduct.svgPath) {
      const img = new Image();
      img.crossOrigin = 'anonymous'; // Permitir CORS
      img.onload = () => {
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        // Redibujar objetos después de cargar la imagen
        canvasObjects.forEach((obj, index) => {
          if (obj.type === 'image' && obj.imageData) {
            // Verificar si la imagen está cargada antes de dibujar
            if (obj.imageData.complete && obj.imageData.naturalWidth > 0) {
              ctx.save();
              
              // Aplicar rotación si existe
              if (obj.rotation && obj.rotation !== 0) {
                ctx.translate(obj.x + obj.width / 2, obj.y + obj.height / 2);
                ctx.rotate((obj.rotation * Math.PI) / 180);
                ctx.translate(-obj.width / 2, -obj.height / 2);
                ctx.drawImage(obj.imageData, 0, 0, obj.width, obj.height);
              } else {
                ctx.drawImage(obj.imageData, obj.x, obj.y, obj.width, obj.height);
              }
              
              // Dibujar borde de selección si la imagen está seleccionada
              if (selectedImageId === obj.id) {
                // Efecto de pulso con múltiples capas
                const time = Date.now() * 0.003;
                const pulseIntensity = Math.sin(time) * 0.3 + 0.7;
                
                // Borde principal
                ctx.strokeStyle = `rgba(0, 255, 0, ${pulseIntensity})`;
                ctx.lineWidth = 3;
                ctx.setLineDash([8, 4]);
                
                if (obj.rotation && obj.rotation !== 0) {
                  ctx.translate(obj.x + obj.width / 2, obj.y + obj.height / 2);
                  ctx.rotate((obj.rotation * Math.PI) / 180);
                  ctx.translate(-obj.width / 2, -obj.height / 2);
                  ctx.strokeRect(-2, -2, obj.width + 4, obj.height + 4);
                } else {
                  ctx.strokeRect(obj.x - 2, obj.y - 2, obj.width + 4, obj.height + 4);
                }
                
                ctx.setLineDash([]);
                
                // Borde secundario más sutil
                ctx.strokeStyle = `rgba(0, 255, 0, ${pulseIntensity * 0.5})`;
                ctx.lineWidth = 1;
                if (obj.rotation && obj.rotation !== 0) {
                  ctx.strokeRect(-4, -4, obj.width + 8, obj.height + 8);
                } else {
                  ctx.strokeRect(obj.x - 4, obj.y - 4, obj.width + 8, obj.height + 8);
                }
              }
              
              ctx.restore();
            } else {
              // Si la imagen no está cargada, esperar a que se cargue
              obj.imageData.onload = () => {
                setImagesLoaded(true);
              };
            }
          } else if (obj.type === 'text') {
            ctx.save();
            
            // Resaltar texto seleccionado
            if (selectedTextId === obj.id) {
              ctx.strokeStyle = '#00FF00';
              ctx.lineWidth = 2;
              ctx.setLineDash([5, 5]);
              
              if (obj.textDirection === 'vertical') {
                // Para texto vertical, calcular dimensiones basadas en la altura
                const textHeight = obj.text.length * (obj.fontSize || 16);
                const textWidth = obj.fontSize || 16;
                ctx.strokeRect(obj.x - 2, obj.y - 2, textWidth + 4, textHeight + 4);
              } else {
                // Para texto horizontal, medir el ancho real del texto
                ctx.font = `${obj.fontSize || 16}px ${obj.fontFamily || 'Arial'}`;
                const textMetrics = ctx.measureText(obj.text);
                const textWidth = textMetrics.width;
                const textHeight = obj.fontSize || 16;
                ctx.strokeRect(obj.x - 2, obj.y - textHeight - 2, textWidth + 4, textHeight + 4);
              }
              
              ctx.setLineDash([]);
            }
            
            ctx.fillStyle = obj.textColor || '#000000';
            ctx.font = `${obj.fontSize || 16}px ${obj.fontFamily || 'Arial'}`;
            ctx.textAlign = obj.textAlign || 'left';
            
            if (obj.rotation && obj.rotation !== 0) {
              ctx.translate(obj.x, obj.y);
              ctx.rotate((obj.rotation * Math.PI) / 180);
              ctx.translate(-obj.x, -obj.y);
            }
            
            if (obj.textDirection === 'vertical') {
              const lines = obj.text.split('');
              lines.forEach((char, i) => {
                ctx.fillText(char, obj.x, obj.y + (i * (obj.fontSize || 16)));
              });
            } else {
              ctx.fillText(obj.text, obj.x, obj.y);
            }
            ctx.restore();
          } else if (obj.type === 'image') {
            if (obj.imageData) {
              ctx.save();
              
              // Crear máscara basada en la plantilla
              try {
                const maskCanvas = document.createElement('canvas');
                maskCanvas.width = canvas.width;
                maskCanvas.height = canvas.height;
                const maskCtx = maskCanvas.getContext('2d');
                
                // Dibujar la plantilla en el canvas de máscara
                maskCtx.drawImage(img, 0, 0, canvas.width, canvas.height);
                
                // Intentar obtener datos de imagen para crear máscara
                let imageData;
                try {
                  imageData = maskCtx.getImageData(0, 0, canvas.width, canvas.height);
                } catch (corsError) {
                  // Si falla por CORS, usar una máscara simple basada en la forma de la plantilla
                  console.warn('CORS error, using simple mask:', corsError);
                  
                  // Crear una máscara simple basada en un rectángulo que cubra la plantilla
                  const simpleMaskCanvas = document.createElement('canvas');
                  simpleMaskCanvas.width = canvas.width;
                  simpleMaskCanvas.height = canvas.height;
                  const simpleMaskCtx = simpleMaskCanvas.getContext('2d');
                  
                  // Crear una máscara rectangular que cubra la plantilla
                  simpleMaskCtx.fillStyle = 'white';
                  simpleMaskCtx.fillRect(0, 0, canvas.width, canvas.height);
                  
                  // Aplicar máscara simple
                  ctx.globalCompositeOperation = 'destination-in';
                  ctx.drawImage(simpleMaskCanvas, 0, 0);
                  ctx.globalCompositeOperation = 'source-over';
                  
                  // Dibujar la imagen normalmente
                  if (obj.rotation && obj.rotation !== 0) {
                    ctx.translate(obj.x + obj.width / 2, obj.y + obj.height / 2);
                    ctx.rotate((obj.rotation * Math.PI) / 180);
                    ctx.translate(-obj.width / 2, -obj.height / 2);
                    ctx.drawImage(obj.imageData, 0, 0, obj.width, obj.height);
                  } else {
                    ctx.drawImage(obj.imageData, obj.x, obj.y, obj.width, obj.height);
                  }
                  return;
                }
                
                const data = imageData.data;
                
                // Crear máscara: píxeles transparentes = 0, píxeles opacos = 255
                const maskData = new Uint8ClampedArray(data.length);
                for (let i = 0; i < data.length; i += 4) {
                  const alpha = data[i + 3]; // Canal alpha
                  const maskValue = alpha > 0 ? 255 : 0; // Si hay alpha, es parte de la plantilla
                  maskData[i] = maskValue;     // R
                  maskData[i + 1] = maskValue; // G
                  maskData[i + 2] = maskValue; // B
                  maskData[i + 3] = 255;       // A
                }
                
                // Crear imagen de máscara
                const maskImageData = new ImageData(maskData, canvas.width, canvas.height);
                const finalMaskCanvas = document.createElement('canvas');
                finalMaskCanvas.width = canvas.width;
                finalMaskCanvas.height = canvas.height;
                const finalMaskCtx = finalMaskCanvas.getContext('2d');
                finalMaskCtx.putImageData(maskImageData, 0, 0);
                
                // Crear un canvas temporal para la imagen con máscara
                const tempCanvas = document.createElement('canvas');
                tempCanvas.width = canvas.width;
                tempCanvas.height = canvas.height;
                const tempCtx = tempCanvas.getContext('2d');
                
                // Dibujar la imagen en el canvas temporal
                if (obj.rotation && obj.rotation !== 0) {
                  tempCtx.translate(obj.x + obj.width / 2, obj.y + obj.height / 2);
                  tempCtx.rotate((obj.rotation * Math.PI) / 180);
                  tempCtx.translate(-obj.width / 2, -obj.height / 2);
                  tempCtx.drawImage(obj.imageData, 0, 0, obj.width, obj.height);
                } else {
                  tempCtx.drawImage(obj.imageData, obj.x, obj.y, obj.width, obj.height);
                }
                
                // Aplicar máscara usando composite operation
                tempCtx.globalCompositeOperation = 'destination-in';
                tempCtx.drawImage(finalMaskCanvas, 0, 0);
                
                // Dibujar el resultado en el canvas principal
                ctx.drawImage(tempCanvas, 0, 0);
              } catch (error) {
                console.warn('Error creating mask, drawing image normally:', error);
                // Si falla la máscara, dibujar la imagen normalmente
                if (obj.rotation && obj.rotation !== 0) {
                  ctx.translate(obj.x + obj.width / 2, obj.y + obj.height / 2);
                  ctx.rotate((obj.rotation * Math.PI) / 180);
                  ctx.translate(-obj.width / 2, -obj.height / 2);
                  ctx.drawImage(obj.imageData, 0, 0, obj.width, obj.height);
                } else {
                  ctx.drawImage(obj.imageData, obj.x, obj.y, obj.width, obj.height);
                }
              }
              
              // Dibujar borde de selección si la imagen está seleccionada
              console.log('🔍 Verificando selección:', { selectedImageId, objId: obj.id, isSelected: selectedImageId === obj.id });
              if (selectedImageId === obj.id) {
                // Efecto de pulso con múltiples capas
                const time = Date.now() * 0.003;
                const pulseIntensity = Math.sin(time) * 0.3 + 0.7;
                
                // Recuadro principal con borde grueso y efecto de pulso
                ctx.strokeStyle = `rgba(0, 255, 0, ${pulseIntensity})`;
                ctx.lineWidth = 4;
                ctx.setLineDash([10, 5]);
                ctx.strokeRect(obj.x - 3, obj.y - 3, obj.width + 6, obj.height + 6);
                ctx.setLineDash([]);
                
                // Recuadro interno más sutil
                ctx.strokeStyle = '#00FF00';
                ctx.lineWidth = 2;
                ctx.setLineDash([3, 3]);
                ctx.strokeRect(obj.x, obj.y, obj.width, obj.height);
                ctx.setLineDash([]);
                
                // Esquinas de resaltado con efecto de pulso
                const cornerSize = 16;
                const cornerPulse = Math.sin(time * 2) * 0.5 + 0.5;
                
                // Fondo de las esquinas con mayor opacidad
                ctx.fillStyle = `rgba(0, 255, 0, ${cornerPulse * 0.8})`;
                ctx.fillRect(obj.x - cornerSize/2, obj.y - cornerSize/2, cornerSize, cornerSize);
                ctx.fillRect(obj.x + obj.width - cornerSize/2, obj.y - cornerSize/2, cornerSize, cornerSize);
                ctx.fillRect(obj.x - cornerSize/2, obj.y + obj.height - cornerSize/2, cornerSize, cornerSize);
                ctx.fillRect(obj.x + obj.width - cornerSize/2, obj.y + obj.height - cornerSize/2, cornerSize, cornerSize);
                
                // Borde más grueso y brillante en las esquinas
                ctx.strokeStyle = '#FFFFFF';
                ctx.lineWidth = 3;
                ctx.shadowColor = '#00FF00';
                ctx.shadowBlur = 8;
                ctx.strokeRect(obj.x - cornerSize/2, obj.y - cornerSize/2, cornerSize, cornerSize);
                ctx.strokeRect(obj.x + obj.width - cornerSize/2, obj.y - cornerSize/2, cornerSize, cornerSize);
                ctx.strokeRect(obj.x - cornerSize/2, obj.y + obj.height - cornerSize/2, cornerSize, cornerSize);
                ctx.strokeRect(obj.x + obj.width - cornerSize/2, obj.y + obj.height - cornerSize/2, cornerSize, cornerSize);
                ctx.shadowBlur = 0;
                
                // Indicador de "SELECCIONADA" en la esquina superior izquierda
                ctx.fillStyle = '#00FF00';
                ctx.font = 'bold 12px Arial';
                ctx.fillText('SELECCIONADA', obj.x - 3, obj.y - 8);
                
                // Sombra del texto
                ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
                ctx.fillText('SELECCIONADA', obj.x - 2, obj.y - 7);
              }
              
              ctx.restore();
            }
          }
        });
      };
      img.onerror = () => {
        // Si falla CORS, intentar sin crossOrigin
        const img2 = new Image();
        img2.onload = () => {
          ctx.drawImage(img2, 0, 0, canvas.width, canvas.height);
          // Redibujar objetos después de cargar la imagen
          canvasObjects.forEach((obj, index) => {
            if (obj.type === 'text') {
              ctx.save();
              
              // Resaltar texto seleccionado
              if (selectedTextId === obj.id) {
                ctx.strokeStyle = '#00FF00';
                ctx.lineWidth = 2;
                ctx.setLineDash([5, 5]);
                
                if (obj.textDirection === 'vertical') {
                  // Para texto vertical, calcular dimensiones basadas en la altura
                  const textHeight = obj.text.length * (obj.fontSize || 16);
                  const textWidth = obj.fontSize || 16;
                  ctx.strokeRect(obj.x - 2, obj.y - 2, textWidth + 4, textHeight + 4);
                } else {
                  // Para texto horizontal, medir el ancho real del texto
                  ctx.font = `${obj.fontSize || 16}px ${obj.fontFamily || 'Arial'}`;
                  const textMetrics = ctx.measureText(obj.text);
                  const textWidth = textMetrics.width;
                  const textHeight = obj.fontSize || 16;
                  ctx.strokeRect(obj.x - 2, obj.y - textHeight - 2, textWidth + 4, textHeight + 4);
                }
                
                ctx.setLineDash([]);
              }
              
              ctx.fillStyle = obj.textColor || '#000000';
              ctx.font = `${obj.fontSize || 16}px ${obj.fontFamily || 'Arial'}`;
              ctx.textAlign = obj.textAlign || 'left';
              
              if (obj.rotation && obj.rotation !== 0) {
                ctx.translate(obj.x, obj.y);
                ctx.rotate((obj.rotation * Math.PI) / 180);
                ctx.translate(-obj.x, -obj.y);
              }
              
              if (obj.textDirection === 'vertical') {
                const lines = obj.text.split('');
                lines.forEach((char, i) => {
                  ctx.fillText(char, obj.x, obj.y + (i * (obj.fontSize || 16)));
                });
              } else {
                ctx.fillText(obj.text, obj.x, obj.y);
              }
              ctx.restore();
            } else if (obj.type === 'image') {
              if (obj.imageData) {
                ctx.save();
                
                // Crear máscara basada en la plantilla
                try {
                  const maskCanvas = document.createElement('canvas');
                  maskCanvas.width = canvas.width;
                  maskCanvas.height = canvas.height;
                  const maskCtx = maskCanvas.getContext('2d');
                  
                  // Dibujar la plantilla en el canvas de máscara
                  maskCtx.drawImage(img2, 0, 0, canvas.width, canvas.height);
                  
                  // Intentar obtener datos de imagen para crear máscara
                  let imageData;
                  try {
                    imageData = maskCtx.getImageData(0, 0, canvas.width, canvas.height);
                  } catch (corsError) {
                    // Si falla por CORS, usar una máscara simple basada en la forma de la plantilla
                    console.warn('CORS error in fallback, using simple mask:', corsError);
                    
                    // Crear una máscara simple basada en un rectángulo que cubra la plantilla
                    const simpleMaskCanvas = document.createElement('canvas');
                    simpleMaskCanvas.width = canvas.width;
                    simpleMaskCanvas.height = canvas.height;
                    const simpleMaskCtx = simpleMaskCanvas.getContext('2d');
                    
                    // Crear una máscara rectangular que cubra la plantilla
                    simpleMaskCtx.fillStyle = 'white';
                    simpleMaskCtx.fillRect(0, 0, canvas.width, canvas.height);
                    
                    // Aplicar máscara simple
                    ctx.globalCompositeOperation = 'destination-in';
                    ctx.drawImage(simpleMaskCanvas, 0, 0);
                    ctx.globalCompositeOperation = 'source-over';
                    
                    // Dibujar la imagen normalmente
                    if (obj.rotation && obj.rotation !== 0) {
                      ctx.translate(obj.x + obj.width / 2, obj.y + obj.height / 2);
                      ctx.rotate((obj.rotation * Math.PI) / 180);
                      ctx.translate(-obj.width / 2, -obj.height / 2);
                      ctx.drawImage(obj.imageData, 0, 0, obj.width, obj.height);
                    } else {
                      ctx.drawImage(obj.imageData, obj.x, obj.y, obj.width, obj.height);
                    }
                    return;
                  }
                  
                  const data = imageData.data;
                  
                  // Crear máscara: píxeles transparentes = 0, píxeles opacos = 255
                  const maskData = new Uint8ClampedArray(data.length);
                  for (let i = 0; i < data.length; i += 4) {
                    const alpha = data[i + 3]; // Canal alpha
                    const maskValue = alpha > 0 ? 255 : 0; // Si hay alpha, es parte de la plantilla
                    maskData[i] = maskValue;     // R
                    maskData[i + 1] = maskValue; // G
                    maskData[i + 2] = maskValue; // B
                    maskData[i + 3] = 255;       // A
                  }
                  
                  // Crear imagen de máscara
                  const maskImageData = new ImageData(maskData, canvas.width, canvas.height);
                  const finalMaskCanvas = document.createElement('canvas');
                  finalMaskCanvas.width = canvas.width;
                  finalMaskCanvas.height = canvas.height;
                  const finalMaskCtx = finalMaskCanvas.getContext('2d');
                  finalMaskCtx.putImageData(maskImageData, 0, 0);
                  
                  // Crear un canvas temporal para la imagen con máscara
                  const tempCanvas = document.createElement('canvas');
                  tempCanvas.width = canvas.width;
                  tempCanvas.height = canvas.height;
                  const tempCtx = tempCanvas.getContext('2d');
                  
                  // Dibujar la imagen en el canvas temporal
                  if (obj.rotation && obj.rotation !== 0) {
                    tempCtx.translate(obj.x + obj.width / 2, obj.y + obj.height / 2);
                    tempCtx.rotate((obj.rotation * Math.PI) / 180);
                    tempCtx.translate(-obj.width / 2, -obj.height / 2);
                    tempCtx.drawImage(obj.imageData, 0, 0, obj.width, obj.height);
                  } else {
                    tempCtx.drawImage(obj.imageData, obj.x, obj.y, obj.width, obj.height);
                  }
                  
                  // Aplicar máscara usando composite operation
                  tempCtx.globalCompositeOperation = 'destination-in';
                  tempCtx.drawImage(finalMaskCanvas, 0, 0);
                  
                  // Dibujar el resultado en el canvas principal
                  ctx.drawImage(tempCanvas, 0, 0);
                } catch (error) {
                  console.warn('Error creating mask in fallback, drawing image normally:', error);
                  // Si falla la máscara, dibujar la imagen normalmente
                  if (obj.rotation && obj.rotation !== 0) {
                    ctx.translate(obj.x + obj.width / 2, obj.y + obj.height / 2);
                    ctx.rotate((obj.rotation * Math.PI) / 180);
                    ctx.translate(-obj.width / 2, -obj.height / 2);
                    ctx.drawImage(obj.imageData, 0, 0, obj.width, obj.height);
                  } else {
                    ctx.drawImage(obj.imageData, obj.x, obj.y, obj.width, obj.height);
                  }
                }
                
                ctx.restore();
              }
            }
          });
        };
        img2.src = currentProduct.svgPath;
      };
      img.src = currentProduct.svgPath;
    }
    
    
    // Mostrar mensaje si no hay objetos
    if (canvasObjects.length === 0) {
      ctx.save();
      ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
      ctx.font = '16px Arial';
      ctx.textAlign = 'center';
      ctx.restore();
    }

    // Dibujar objetos
    canvasObjects.forEach((obj, index) => {
      if (obj.type === 'text') {
        ctx.save();
        
        // Resaltar texto seleccionado
        if (selectedTextId === obj.id) {
          ctx.strokeStyle = '#00FF00';
          ctx.lineWidth = 2;
          ctx.setLineDash([5, 5]);
          
          if (obj.textDirection === 'vertical') {
            // Para texto vertical, calcular dimensiones basadas en la altura
            const textHeight = obj.text.length * (obj.fontSize || 16);
            const textWidth = obj.fontSize || 16;
            // Ajustar la caja al texto vertical con margen mínimo
            ctx.strokeRect(obj.x - 2, obj.y - 2, textWidth + 4, textHeight + 4);
          } else {
            // Para texto horizontal, medir el ancho real del texto
            ctx.font = `${obj.fontSize || 16}px ${obj.fontFamily || 'Arial'}`;
            const textMetrics = ctx.measureText(obj.text);
            const textWidth = textMetrics.width;
            const textHeight = obj.fontSize || 16;
            // Ajustar la caja al texto horizontal con margen mínimo
            ctx.strokeRect(obj.x - 2, obj.y - textHeight - 2, textWidth + 4, textHeight + 4);
          }
          
          ctx.setLineDash([]);
        }
        
        ctx.fillStyle = obj.textColor || '#000000';
        ctx.font = `${obj.fontSize || 16}px ${obj.fontFamily || 'Arial'}`;
        ctx.textAlign = obj.textAlign || 'left';
        
        // Aplicar rotación si existe
        if (obj.rotation && obj.rotation !== 0) {
          ctx.translate(obj.x, obj.y);
          ctx.rotate((obj.rotation * Math.PI) / 180);
          ctx.translate(-obj.x, -obj.y);
        }
        
        // Dibujar texto horizontal o vertical
        if (obj.textDirection === 'vertical') {
          // Texto vertical - cada carácter en una nueva línea
          const lines = obj.text.split('');
          lines.forEach((char, i) => {
            ctx.fillText(char, obj.x, obj.y + (i * (obj.fontSize || 16)));
          });
        } else {
          // Texto horizontal normal
          ctx.fillText(obj.text, obj.x, obj.y);
        }
        
        ctx.restore();
      } else if (obj.type === 'image') {
        if (obj.imageData) {
          // Verificar si la imagen está cargada antes de dibujar
          if (obj.imageData.complete && obj.imageData.naturalWidth > 0) {
            ctx.save();
            if (obj.rotation && obj.rotation !== 0) {
              ctx.translate(obj.x + obj.width / 2, obj.y + obj.height / 2);
              ctx.rotate((obj.rotation * Math.PI) / 180);
              ctx.translate(-obj.width / 2, -obj.height / 2);
              ctx.drawImage(obj.imageData, 0, 0, obj.width, obj.height);
            } else {
              ctx.drawImage(obj.imageData, obj.x, obj.y, obj.width, obj.height);
            }
            
            // Dibujar borde de selección si la imagen está seleccionada
            if (selectedImageId === obj.id) {
              // Efecto de pulso con múltiples capas
              const time = Date.now() * 0.003;
              const pulseIntensity = Math.sin(time) * 0.3 + 0.7;
              
              // Borde principal
              ctx.strokeStyle = `rgba(0, 255, 0, ${pulseIntensity})`;
              ctx.lineWidth = 3;
              ctx.setLineDash([8, 4]);
              
              if (obj.rotation && obj.rotation !== 0) {
                ctx.translate(obj.x + obj.width / 2, obj.y + obj.height / 2);
                ctx.rotate((obj.rotation * Math.PI) / 180);
                ctx.translate(-obj.width / 2, -obj.height / 2);
                ctx.strokeRect(-2, -2, obj.width + 4, obj.height + 4);
              } else {
                ctx.strokeRect(obj.x - 2, obj.y - 2, obj.width + 4, obj.height + 4);
              }
              
              ctx.setLineDash([]);
              
              // Borde secundario más sutil
              ctx.strokeStyle = `rgba(0, 255, 0, ${pulseIntensity * 0.5})`;
              ctx.lineWidth = 1;
              if (obj.rotation && obj.rotation !== 0) {
                ctx.strokeRect(-4, -4, obj.width + 8, obj.height + 8);
              } else {
                ctx.strokeRect(obj.x - 4, obj.y - 4, obj.width + 8, obj.height + 8);
              }
            }
            
            ctx.restore();
          } else {
            // Si la imagen no está cargada, esperar a que se cargue
            obj.imageData.onload = () => {
              setImagesLoaded(true);
            };
          }
        }
      }
    });
  }, [currentProduct, canvasObjects, selectedTextId, selectedImageId]);

  // Redibujar canvas cuando las imágenes se carguen
  useEffect(() => {
    if (imagesLoaded) {
      drawCanvas();
      setImagesLoaded(false);
    }
  }, [imagesLoaded, drawCanvas]);

  // Función de dibujo optimizada con requestAnimationFrame
  const drawCanvasOptimized = useCallback(() => {
    if (animationFrame) {
      cancelAnimationFrame(animationFrame);
    }
    
    const frame = requestAnimationFrame(() => {
      drawCanvas();
      setAnimationFrame(null);
    });
    
    setAnimationFrame(frame);
  }, [animationFrame, drawCanvas]);

  // Manejar eventos del mouse
  const handleMouseDown = useCallback((e) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    const x = (e.clientX - rect.left) * scaleX;
    const y = (e.clientY - rect.top) * scaleY;

    // Buscar objeto clickeado
    console.log('🖱️ Mouse click at:', x, y);
    console.log('📦 Canvas objects:', canvasObjects.length);
    const clickedObject = canvasObjects.find(obj => {
      if (obj.type === 'image') {
        return x >= obj.x && x <= obj.x + obj.width && 
               y >= obj.y && y <= obj.y + obj.height;
      } else if (obj.type === 'text') {
        if (obj.textDirection === 'vertical') {
          // Para texto vertical, calcular área basada en la altura
          const textHeight = obj.text.length * (obj.fontSize || 16);
          const textWidth = obj.fontSize || 16;
          return x >= obj.x - 2 && x <= obj.x + textWidth + 2 && 
                 y >= obj.y - 2 && y <= obj.y + textHeight + 2;
        } else {
          // Para texto horizontal, medir el ancho real del texto
          const canvas = canvasRef.current;
          if (canvas) {
            const ctx = canvas.getContext('2d');
            ctx.font = `${obj.fontSize || 16}px ${obj.fontFamily || 'Arial'}`;
            const textMetrics = ctx.measureText(obj.text);
            const textWidth = textMetrics.width;
            const textHeight = obj.fontSize || 16;
            return x >= obj.x - 2 && x <= obj.x + textWidth + 2 && 
                   y >= obj.y - textHeight - 2 && y <= obj.y + 2;
          }
          return false;
        }
      }
      return false;
    });

    if (clickedObject) {
      console.log('✅ Objeto clickeado:', clickedObject);
      
      // Verificar si se hizo clic en un handle de redimensionamiento
      if (clickedObject.type === 'image') {
        const handleSize = 8;
        const handles = [
          { x: clickedObject.x - handleSize/2, y: clickedObject.y - handleSize/2, type: 'nw' },
          { x: clickedObject.x + clickedObject.width/2 - handleSize/2, y: clickedObject.y - handleSize/2, type: 'n' },
          { x: clickedObject.x + clickedObject.width - handleSize/2, y: clickedObject.y - handleSize/2, type: 'ne' },
          { x: clickedObject.x + clickedObject.width - handleSize/2, y: clickedObject.y + clickedObject.height/2 - handleSize/2, type: 'e' },
          { x: clickedObject.x + clickedObject.width - handleSize/2, y: clickedObject.y + clickedObject.height - handleSize/2, type: 'se' },
          { x: clickedObject.x + clickedObject.width/2 - handleSize/2, y: clickedObject.y + clickedObject.height - handleSize/2, type: 's' },
          { x: clickedObject.x - handleSize/2, y: clickedObject.y + clickedObject.height - handleSize/2, type: 'sw' },
          { x: clickedObject.x - handleSize/2, y: clickedObject.y + clickedObject.height/2 - handleSize/2, type: 'w' }
        ];
        
        const clickedHandle = handles.find(handle => 
          x >= handle.x && x <= handle.x + handleSize && 
          y >= handle.y && y <= handle.y + handleSize
        );
        
        if (clickedHandle) {
          console.log('🔧 Handle de redimensionamiento clickeado:', clickedHandle.type);
          console.log('📍 Coordenadas del handle:', clickedHandle.x, clickedHandle.y);
          console.log('📍 Coordenadas del mouse:', x, y);
          setIsResizing(true);
          setResizeHandle(clickedHandle.type);
          setDragObject(clickedObject);
          return;
        }
      }
      
      // Si no es redimensionamiento, es arrastre normal
      setIsDragging(true);
      setDragObject(clickedObject);
      setDragOffset({
        x: x - clickedObject.x,
        y: y - clickedObject.y
      });
      
      // Seleccionar objeto
      if (clickedObject.type === 'image') {
        console.log('🖼️ Seleccionando imagen:', clickedObject.id);
        setSelectedImageId(clickedObject.id);
        setSelectedTextId(null); // Deseleccionar texto si hay uno seleccionado
        setImageWidth(clickedObject.width);
        setImageHeight(clickedObject.height);
        setImageRotation(clickedObject.rotation || 0);
      } else if (clickedObject.type === 'text') {
        setSelectedTextId(clickedObject.id);
        setSelectedImageId(null); // Deseleccionar imagen si hay una seleccionada
        setCustomText(clickedObject.text);
        setTextColor(clickedObject.textColor);
        setFontSize(clickedObject.fontSize);
        setFontFamily(clickedObject.fontFamily);
        setTextAlign(clickedObject.textAlign);
        setTextDirection(clickedObject.textDirection);
      }
    } else {
      setSelectedTextId(null);
      setSelectedImageId(null);
    }
  }, [canvasObjects, selectedTextId]);

  // Detectar cursor sobre esquinas de selección
  const handleMouseMoveCursor = useCallback((e) => {
    const canvas = canvasRef.current;
    if (!canvas || !selectedImageId) {
      setCursorType('default');
      return;
    }
    
    console.log('🖱️ handleMouseMoveCursor llamado con selectedImageId:', selectedImageId);

    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    const x = (e.clientX - rect.left) * scaleX;
    const y = (e.clientY - rect.top) * scaleY;

    // Buscar la imagen seleccionada
    const selectedImage = canvasObjects.find(obj => obj.id === selectedImageId);
    if (!selectedImage) {
      setCursorType('default');
      return;
    }

    // Definir las esquinas del recuadro de selección
    const cornerSize = 16;
    const corners = [
      { x: selectedImage.x - cornerSize/2, y: selectedImage.y - cornerSize/2, cursor: 'nw-resize' },
      { x: selectedImage.x + selectedImage.width/2 - cornerSize/2, y: selectedImage.y - cornerSize/2, cursor: 'n-resize' },
      { x: selectedImage.x + selectedImage.width - cornerSize/2, y: selectedImage.y - cornerSize/2, cursor: 'ne-resize' },
      { x: selectedImage.x + selectedImage.width - cornerSize/2, y: selectedImage.y + selectedImage.height/2 - cornerSize/2, cursor: 'e-resize' },
      { x: selectedImage.x + selectedImage.width - cornerSize/2, y: selectedImage.y + selectedImage.height - cornerSize/2, cursor: 'se-resize' },
      { x: selectedImage.x + selectedImage.width/2 - cornerSize/2, y: selectedImage.y + selectedImage.height - cornerSize/2, cursor: 's-resize' },
      { x: selectedImage.x - cornerSize/2, y: selectedImage.y + selectedImage.height - cornerSize/2, cursor: 'sw-resize' },
      { x: selectedImage.x - cornerSize/2, y: selectedImage.y + selectedImage.height/2 - cornerSize/2, cursor: 'w-resize' }
    ];

    // Verificar si el mouse está sobre alguna esquina
    const hoveredCorner = corners.find(corner => 
      x >= corner.x && x <= corner.x + cornerSize && 
      y >= corner.y && y <= corner.y + cornerSize
    );

    console.log('🔍 Detección de cursor:', { 
      x, y, 
      selectedImage: { x: selectedImage.x, y: selectedImage.y, width: selectedImage.width, height: selectedImage.height },
      hoveredCorner: hoveredCorner?.cursor || 'none'
    });

    if (hoveredCorner) {
      console.log('🎯 Cursor cambiado a:', hoveredCorner.cursor);
      setCursorType(hoveredCorner.cursor);
    } else {
      // Verificar si está sobre la imagen para cursor de movimiento
      if (x >= selectedImage.x && x <= selectedImage.x + selectedImage.width && 
          y >= selectedImage.y && y <= selectedImage.y + selectedImage.height) {
        console.log('🎯 Cursor cambiado a: move');
        setCursorType('move');
      } else {
        console.log('🎯 Cursor cambiado a: default');
        setCursorType('default');
      }
    }
  }, [selectedImageId, canvasObjects]);

  const handleMouseMove = useCallback((e) => {
    // Actualizar cursor
    handleMouseMoveCursor(e);
    
    if ((!isDragging && !isResizing) || !dragObject) return;

    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    const x = (e.clientX - rect.left) * scaleX;
    const y = (e.clientY - rect.top) * scaleY;

    if (isResizing) {
      // Lógica de redimensionamiento
      const newObjects = canvasObjects.map(obj => {
        if (obj.id === dragObject.id) {
          let newWidth = obj.width;
          let newHeight = obj.height;
          let newX = obj.x;
          let newY = obj.y;

          switch (resizeHandle) {
            case 'nw': // Top-left
              newWidth = obj.width + (obj.x - x);
              newHeight = obj.height + (obj.y - y);
              newX = x;
              newY = y;
              break;
            case 'n': // Top
              newHeight = obj.height + (obj.y - y);
              newY = y;
              break;
            case 'ne': // Top-right
              newWidth = x - obj.x;
              newHeight = obj.height + (obj.y - y);
              newY = y;
              break;
            case 'e': // Right
              newWidth = x - obj.x;
              break;
            case 'se': // Bottom-right
              newWidth = x - obj.x;
              newHeight = y - obj.y;
              break;
            case 's': // Bottom
              newHeight = y - obj.y;
              break;
            case 'sw': // Bottom-left
              newWidth = obj.width + (obj.x - x);
              newHeight = y - obj.y;
              newX = x;
              break;
            case 'w': // Left
              newWidth = obj.width + (obj.x - x);
              newX = x;
              break;
          }

          // Aplicar límites mínimos
          newWidth = Math.max(newWidth, 20);
          newHeight = Math.max(newHeight, 20);

          return {
            ...obj,
            x: newX,
            y: newY,
            width: newWidth,
            height: newHeight
          };
        }
        return obj;
      });

      setCanvasObjects(newObjects);
    } else if (isDragging) {
      // Lógica de arrastre normal
      const newObjects = canvasObjects.map(obj => {
        if (obj.id === dragObject.id) {
          return {
            ...obj,
            x: x - dragOffset.x,
            y: y - dragOffset.y
          };
        }
        return obj;
      });

      setCanvasObjects(newObjects);
    }
  }, [isDragging, isResizing, dragObject, dragOffset, resizeHandle, canvasObjects]);

  const handleMouseUp = useCallback(() => {
    setIsDragging(false);
    setIsResizing(false);
    setDragObject(null);
    setDragOffset({ x: 0, y: 0 });
    setResizeHandle(null);
  }, []);

  // Limpiar animation frame al desmontar
  useEffect(() => {
    return () => {
      if (animationFrame) {
        cancelAnimationFrame(animationFrame);
      }
    };
  }, [animationFrame]);

  // Función mejorada para obtener dimensiones del SVG
  const getSVGDimensions = (svgPath) => {
    return new Promise((resolve) => {
      const img = new Image();
      img.crossOrigin = 'anonymous'; // Permitir CORS
      
      img.onload = () => {
        // Obtener dimensiones naturales del SVG
        let naturalWidth = img.naturalWidth;
        let naturalHeight = img.naturalHeight;
        
        // Si las dimensiones son 0 o muy pequeñas, intentar obtenerlas del SVG directamente
        if (naturalWidth <= 0 || naturalHeight <= 0) {
          // Crear un canvas temporal para medir el SVG
          const tempCanvas = document.createElement('canvas');
          const tempCtx = tempCanvas.getContext('2d');
          tempCtx.drawImage(img, 0, 0);
          
          naturalWidth = tempCanvas.width || 500;
          naturalHeight = tempCanvas.height || 500;
        }
        
        // Aplicar límites inteligentes
        const maxSize = 1000; // Aumentado para mejor calidad
        const minSize = 200;   // Reducido para más flexibilidad
        
        let width = Math.max(naturalWidth, minSize);
        let height = Math.max(naturalHeight, minSize);
        
        // Escalar si es demasiado grande, manteniendo proporciones
        if (width > maxSize || height > maxSize) {
          const scale = Math.min(maxSize / width, maxSize / height);
          width = Math.round(width * scale);
          height = Math.round(height * scale);
        }
        
        // Asegurar dimensiones pares para mejor renderizado
        width = width % 2 === 0 ? width : width + 1;
        height = height % 2 === 0 ? height : height + 1;
        
        resolve({ width, height });
      };
      
      img.onerror = () => {
        // Si falla CORS, intentar sin crossOrigin
        const img2 = new Image();
        img2.onload = () => {
          const width = Math.max(img2.naturalWidth || 500, 200);
          const height = Math.max(img2.naturalHeight || 500, 200);
          resolve({ width, height });
        };
        img2.onerror = () => {
          resolve({ width: 500, height: 500 });
        };
        img2.src = svgPath;
      };
      
      img.src = svgPath;
    });
  };

  // Inicializar canvas con dimensiones adaptativas mejoradas
  useEffect(() => {
    const initializeCanvas = async () => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      
      setCanvasLoading(true);
      
      try {
        let canvasWidth = 500;
        let canvasHeight = 500;
        
        // Si hay una plantilla, obtener sus dimensiones
        if (currentProduct.svgPath) {
          console.log('🔄 Analizando dimensiones de la plantilla...');
          const dimensions = await getSVGDimensions(currentProduct.svgPath);
          canvasWidth = dimensions.width;
          canvasHeight = dimensions.height;
          console.log(`📐 Dimensiones detectadas: ${canvasWidth}x${canvasHeight}px`);
        } else {
          console.log('📐 Usando dimensiones por defecto: 500x500px');
        }
        
        // Establecer dimensiones del canvas
        canvas.width = canvasWidth;
        canvas.height = canvasHeight;
        
        // Actualizar el estado con las dimensiones
        setCanvasDimensions({ width: canvasWidth, height: canvasHeight });
        
        // Pequeña pausa para mostrar la transición
        await new Promise(resolve => setTimeout(resolve, 100));
        
        // Redibujar con las nuevas dimensiones
        drawCanvas();
        
        console.log(`✅ Canvas inicializado: ${canvasWidth}x${canvasHeight}px`);
        
      } catch (error) {
        console.error('❌ Error inicializando canvas:', error);
        // Fallback a dimensiones por defecto
        canvas.width = 500;
        canvas.height = 500;
        setCanvasDimensions({ width: 500, height: 500 });
        drawCanvas();
      } finally {
        setCanvasLoading(false);
      }
    };
    
    initializeCanvas();
  }, [currentProduct.svgPath]); // Solo re-ejecutar cuando cambie la plantilla

  // Agregar event listeners del canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    // Agregar event listeners
    canvas.addEventListener('mousedown', handleMouseDown);
    canvas.addEventListener('mousemove', handleMouseMove);
    canvas.addEventListener('mousemove', handleMouseMoveCursor);
    canvas.addEventListener('mouseup', handleMouseUp);

    return () => {
      canvas.removeEventListener('mousedown', handleMouseDown);
      canvas.removeEventListener('mousemove', handleMouseMove);
      canvas.removeEventListener('mousemove', handleMouseMoveCursor);
      canvas.removeEventListener('mouseup', handleMouseUp);
    };
  }, [handleMouseDown, handleMouseMove, handleMouseMoveCursor, handleMouseUp]);

  // Redibujar canvas cuando cambien los objetos
  useEffect(() => {
    drawCanvas();
  }, [canvasObjects, drawCanvas, selectedImageId]);

  // Actualizar tamaño de imagen
  const handleImageSizeChange = (newWidth, newHeight) => {
    if (selectedImageId) {
      setCanvasObjects(prevObjects => 
        prevObjects.map(obj => 
          obj.id === selectedImageId 
            ? { ...obj, width: newWidth, height: newHeight }
            : obj
        )
      );
      setImageWidth(newWidth);
      setImageHeight(newHeight);
      
      // Actualizar escala basada en el tamaño original
      const selectedImage = canvasObjects.find(obj => obj.id === selectedImageId);
      if (selectedImage) {
        const originalWidth = selectedImage.imageData.naturalWidth;
        const newScale = (newWidth / originalWidth) * 100;
        setImageScale(newScale);
        setImageRotation(selectedImage.rotation || 0);
      }
    }
  };

  // Cambiar escala general de imagen
  const handleImageScaleChange = (newScale) => {
    if (selectedImageId) {
      const selectedImage = canvasObjects.find(obj => obj.id === selectedImageId);
      if (selectedImage) {
        const originalWidth = selectedImage.imageData.naturalWidth;
        const originalHeight = selectedImage.imageData.naturalHeight;
        const newWidth = (originalWidth * newScale) / 100;
        const newHeight = (originalHeight * newScale) / 100;
        
        handleImageSizeChange(newWidth, newHeight);
        setImageScale(newScale);
      }
    }
  };

  // Cambiar rotación de imagen
  const handleImageRotationChange = (newRotation) => {
    if (selectedImageId) {
      setCanvasObjects(prevObjects =>
        prevObjects.map(obj =>
          obj.id === selectedImageId
            ? { ...obj, rotation: newRotation }
            : obj
        )
      );
      setImageRotation(newRotation);
    }
  };

  // Agregar al carrito
  const handleAddToCart = () => {
    if (canvasObjects.length === 0) {
      toast.error('No hay elementos en el canvas para agregar al carrito');
      return;
    }

    // Obtener el precio de la plantilla actual
    const template = templates.find(t => t.id === currentProduct.id);
    const price = template?.price || productPrice;

    const cartItem = {
      id: `${currentProduct.id}-${Date.now()}`,
      name: `${currentProduct.name} Personalizado`,
      price: price,
      image: currentProduct.svgPath,
      quantity: 1,
      color: currentProduct.color,
      design: canvasRef.current?.toDataURL(),
      canvasObjects: canvasObjects
    };

    addItem(cartItem);
    toast.success(`Producto agregado al carrito por $${price.toFixed(2)}`);
  };

  // Limpiar editor
  const handleClearEditor = () => {
    if (window.confirm('¿Estás seguro de que quieres limpiar todo el diseño? Esta acción no se puede deshacer.')) {
      setCanvasObjects([]);
      setProductPrice(0);
      localStorage.removeItem('editorState');
      toast.success('Diseño limpiado');
    }
  };

  // Actualizar producto
  const handleProductChange = (product) => {
    setCurrentProduct(product);
    // Limpiar canvas al cambiar de producto
    setCanvasObjects([]);
    setSelectedImageId(null);
    setSelectedTextId(null);
    setCustomText('');
    setImageWidth(200);
    setImageHeight(200);
    
    // Establecer precio basado en la plantilla
    const template = templates.find(t => t.id === product.id);
    if (template && template.price) {
      setProductPrice(template.price);
    } else {
      // Precio por defecto si no hay plantilla o precio
      setProductPrice(25.99);
    }
    
    // Notificar al usuario
    toast.success(`Cambiado a ${product.name} - Canvas limpiado`);
  };

  // Agregar texto
  const handleAddText = () => {
    if (!customText.trim()) {
      toast.error('Escribe un texto primero');
      return;
    }
    
    if (selectedTextId) {
      // Actualizar texto existente
      setCanvasObjects(canvasObjects.map(obj => 
        obj.id === selectedTextId 
          ? { 
              ...obj, 
              text: customText,
              textColor: textColor,
              fontSize: fontSize,
              fontFamily: fontFamily,
              textAlign: textAlign,
              textDirection: textDirection
            }
          : obj
      ));
      setSelectedTextId(null);
      setCustomText('');
      toast.success('Texto actualizado');
    } else {
      // Crear nuevo texto
      const newText = {
        id: Date.now(),
        type: 'text',
        text: customText,
        x: 200, // Centrado en el canvas más grande
        y: 200,
        textColor: textColor,
        fontSize: fontSize,
        fontFamily: fontFamily,
        textAlign: textAlign,
        textDirection: textDirection,
        rotation: 0,
        isDragging: false
      };
      setCanvasObjects([...canvasObjects, newText]);
      setCustomText(''); // Limpiar el input
      toast.success('Texto agregado');
    }
  };

  // Agregar imagen
  const handleAddImage = (event) => {
    const file = event.target.files[0];
    if (file) {
      const imageObjects = canvasObjects.filter(obj => obj.type === 'image');
      if (imageObjects.length >= 3) {
        toast.error('Máximo 3 imágenes permitidas');
        return;
      }
      
      const reader = new FileReader();
      reader.onload = (e) => {
        const img = new Image();
        img.crossOrigin = 'anonymous'; // Permitir CORS
        img.onload = () => {
          // Calcular tamaño proporcional para el canvas más grande
          const maxSize = 200; // Aumentado para el canvas más grande
          let width = img.width;
          let height = img.height;
          
          if (width > height) {
            if (width > maxSize) {
              height = (height * maxSize) / width;
              width = maxSize;
            }
          } else {
            if (height > maxSize) {
              width = (width * maxSize) / height;
              height = maxSize;
            }
          }
          
          // Convertir archivo a base64 para poder guardarlo en localStorage
          const fileReader = new FileReader();
          fileReader.onload = (fileEvent) => {
            const newImage = {
              id: Date.now(),
              type: 'image',
              x: 150, // Centrado en el canvas más grande
              y: 150,
              width: width,
              height: height,
              imageData: img,
              originalFileData: fileEvent.target.result, // Base64 del archivo original
              originalFileName: file.name,
              originalFileType: file.type,
              originalFileSize: file.size,
              name: file.name,
              rotation: 0
            };
            console.log('🖼️ Nueva imagen creada:', newImage);
            setCanvasObjects([...canvasObjects, newImage]);
            toast.success('Imagen agregada');
          };
          fileReader.readAsDataURL(file);
        };
        img.onerror = () => {
          // Si falla CORS, intentar sin crossOrigin
          const img2 = new Image();
          img2.onload = () => {
            const maxSize = 200;
            let width = img2.width;
            let height = img2.height;
            
            if (width > height) {
              if (width > maxSize) {
                height = (height * maxSize) / width;
                width = maxSize;
              }
            } else {
              if (height > maxSize) {
                width = (width * maxSize) / height;
                height = maxSize;
              }
            }
            
            // Convertir archivo a base64 para poder guardarlo en localStorage
            const fileReader = new FileReader();
            fileReader.onload = (fileEvent) => {
              const newImage = {
                id: Date.now(),
                type: 'image',
                x: 150,
                y: 150,
                width: width,
                height: height,
                imageData: img2,
                originalFileData: fileEvent.target.result, // Base64 del archivo original
                originalFileName: file.name,
                originalFileType: file.type,
                originalFileSize: file.size,
                name: file.name,
                rotation: 0
              };
              setCanvasObjects([...canvasObjects, newImage]);
              toast.success('Imagen agregada');
            };
            fileReader.readAsDataURL(file);
          };
          img2.src = e.target.result;
        };
        img.src = e.target.result;
      };
      reader.readAsDataURL(file);
    }
  };

  // Exportar canvas
  const handleExport = () => {
    const canvas = canvasRef.current;
    if (canvas) {
      try {
        const dataURL = canvas.toDataURL('image/png');
        const link = document.createElement('a');
        link.download = `diseño-${Date.now()}.png`;
        link.href = dataURL;
        link.click();
        toast.success('Imagen exportada exitosamente');
      } catch (error) {
        console.error('Error al exportar canvas:', error);
        toast.error('Error al exportar. Intenta con una imagen diferente.');
        
        // Intentar exportar solo el fondo sin imágenes externas
        try {
          const tempCanvas = document.createElement('canvas');
          tempCanvas.width = canvas.width;
          tempCanvas.height = canvas.height;
          const tempCtx = tempCanvas.getContext('2d');
          
          // Dibujar solo el fondo
          tempCtx.fillStyle = currentProduct.color;
          tempCtx.fillRect(0, 0, tempCanvas.width, tempCanvas.height);
          
          // Dibujar solo texto (sin imágenes externas)
          canvasObjects.forEach((obj) => {
            if (obj.type === 'text') {
              tempCtx.fillStyle = obj.color || '#000000';
              tempCtx.font = `${obj.fontSize || 16}px Arial`;
              tempCtx.textAlign = 'left';
              tempCtx.fillText(obj.text, obj.x, obj.y);
            }
          });
          
          const link = document.createElement('a');
          link.download = `diseño-texto-${Date.now()}.png`;
          link.href = tempCanvas.toDataURL('image/png');
          link.click();
          toast.success('Exportado sin imágenes externas');
        } catch (fallbackError) {
          console.error('Error en fallback:', fallbackError);
          toast.error('No se pudo exportar el canvas');
        }
      }
    }
  };

  // Limpiar canvas
  const handleClear = () => {
    setCanvasObjects([]);
    setProductPrice(0);
    localStorage.removeItem('editorState');
    toast.success('Diseño limpiado');
  };

  // Eliminar objeto específico
  const handleDeleteObject = (objectId) => {
    setCanvasObjects(canvasObjects.filter(obj => obj.id !== objectId));
    if (selectedTextId === objectId) {
      setSelectedTextId(null);
      setCustomText('');
    }
    toast.success('Objeto eliminado');
  };

  // Rotar objeto
  const handleRotateObject = (objectId) => {
    setCanvasObjects(canvasObjects.map(obj => 
      obj.id === objectId 
        ? { ...obj, rotation: (obj.rotation + 45) % 360 }
        : obj
    ));
    toast.success('Objeto rotado');
  };

  // Actualizar texto existente
  const handleUpdateText = (objectId) => {
    setCanvasObjects(canvasObjects.map(obj => 
      obj.id === objectId 
        ? { 
            ...obj, 
            text: customText,
            textColor: textColor,
            fontSize: fontSize,
            fontFamily: fontFamily,
            textAlign: textAlign,
            textDirection: textDirection
          }
        : obj
    ));
    toast.success('Texto actualizado');
  };

  // Funciones para el sidebar deslizable
  const handleSidebarTouchStart = (e) => {
    setSidebarDragging(true);
    setSidebarStartX(e.touches[0].clientX);
    setSidebarCurrentX(0);
  };

  const handleSidebarTouchMove = (e) => {
    if (!sidebarDragging) return;
    
    const currentX = e.touches[0].clientX;
    const deltaX = currentX - sidebarStartX;
    
    // Limitar el deslizamiento para que no se vaya demasiado lejos
    const limitedDeltaX = Math.max(-200, Math.min(200, deltaX));
    setSidebarCurrentX(limitedDeltaX);
  };

  const handleSidebarTouchEnd = () => {
    if (!sidebarDragging) return;
    
    setSidebarDragging(false);
    
    // Si se desliza más de 50px hacia la derecha, abrir sidebar
    if (sidebarCurrentX > 50) {
      setSidebarOpen(true);
    } else if (sidebarCurrentX < -50) {
      setSidebarOpen(false);
    }
    
    setSidebarCurrentX(0);
  };

  // Función para cerrar sidebar al hacer clic fuera
  const handleSidebarClose = () => {
    setSidebarOpen(false);
  };

  // Prevenir scroll cuando los modales están abiertos
  useEffect(() => {
    const isModalOpen = showImagesModal || showTextModal || showToolsModal;
    
    if (isModalOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }

    // Cleanup function para restaurar el scroll cuando el componente se desmonte
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [showImagesModal, showTextModal, showToolsModal]);




  return (
    <div className="min-h-screen bg-gradient-to-br from-cosmic-dark via-cosmic-deep to-cosmic-indigo">
      {/* Header */}
      <div className="bg-gradient-to-r from-white/20 via-white/15 to-white/20 backdrop-blur-2xl border-b border-white/40 shadow-2xl">
        <div className="px-2 py-1.5 sm:px-3">
          <div className="flex items-center gap-2">
            {/* Mobile Menu Button - Mejorado */}
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="lg:hidden p-1.5 text-white/80 hover:bg-white/20 rounded-md transition-all duration-200 relative"
              title="Deslizar para abrir productos"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
              {/* Indicador de deslizamiento */}
              <div className="absolute -bottom-1 left-1/2 transform -translate-x-1/2 w-1 h-1 bg-cosmic rounded-full animate-pulse"></div>
            </button>

            {/* Logo & Title */}
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 bg-gradient-to-br from-cosmic to-cosmic-purple rounded-md flex items-center justify-center shadow-lg">
                <span className="text-sm">🎨</span>
              </div>
              <div>
                <h1 className="text-sm sm:text-base font-bold text-white">
                  Editor 2D
                </h1>
                <p className="text-xs text-white/70 hidden sm:block">
                  Personalización • Auto-guardado
                </p>
              </div>
            </div>

            {/* Tool Buttons */}
            <div className="flex-1 flex items-center gap-1 ml-4">
              <button
                onClick={() => setShowImagesModal(true)}
                className="group flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium whitespace-nowrap rounded-md transition-all duration-200 bg-white/10 text-white/70 hover:bg-white/20 hover:text-white hover:scale-105"
              >
                <span className="text-xs">🖼️</span>
                <span className="hidden sm:inline">Imágenes</span>
              </button>
              <button
                onClick={() => setShowTextModal(true)}
                className="group flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium whitespace-nowrap rounded-md transition-all duration-200 bg-white/10 text-white/70 hover:bg-white/20 hover:text-white hover:scale-105"
              >
                <span className="text-xs">📝</span>
                <span className="hidden sm:inline">Texto</span>
              </button>
              <button
                onClick={() => setShowToolsModal(true)}
                className={`group flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium whitespace-nowrap rounded-md transition-all duration-200 ${
                  selectedImageId 
                    ? 'bg-gradient-to-r from-cosmic to-cosmic-purple text-white shadow-lg' 
                    : 'bg-white/10 text-white/70 hover:bg-white/20 hover:text-white'
                } hover:scale-105`}
              >
                <span className="text-xs">🔧</span>
                <span className="hidden sm:inline">Herramientas</span>
                {selectedImageId && <span className="text-xs">📏</span>}
              </button>
            </div>

            {/* Canvas Tools */}
            <div className="flex items-center gap-1">
              {/* Images Section - Compact */}
              <div className="flex items-center gap-1 mr-2">
                <div className="flex gap-0.5">
                  {canvasObjects.filter(obj => obj.type === 'image').map((obj, index) => (
                    <div key={index} className={`relative group ${selectedImageId === obj.id ? 'ring-2 ring-green-400 ring-offset-2 ring-offset-cosmic-dark' : ''}`}>
                      <div className={`w-6 h-6 rounded border overflow-hidden transition-all duration-200 ${
                        selectedImageId === obj.id 
                          ? 'bg-green-500/20 border-green-400 shadow-lg shadow-green-400/30' 
                          : 'bg-white/10 border-white/20'
                      }`}>
                        <img
                          src={obj.imageData.src}
                          alt={`Img ${index + 1}`}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      {selectedImageId === obj.id && (
                        <div className="absolute -top-1 -right-1 w-3 h-3 bg-green-400 rounded-full animate-pulse border border-white"></div>
                      )}
                      <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity duration-200 rounded flex items-center justify-center">
                        <button
                          onClick={() => handleDeleteObject(obj.id)}
                          className="p-0.5 bg-red-500/20 hover:bg-red-500/30 text-red-300 rounded text-xs hover:scale-110 transition-all duration-200"
                          title="Eliminar"
                        >
                          <svg className="w-2 h-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                          </svg>
                        </button>
                      </div>
                    </div>
                  ))}
                  {canvasObjects.filter(obj => obj.type === 'image').length < 3 && (
                    <>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleAddImage}
                        className="hidden"
                        id="image-upload-compact"
                      />
                      <label
                        htmlFor="image-upload-compact"
                        className="w-6 h-6 bg-gradient-to-r from-cosmic to-cosmic-purple text-white text-xs cursor-pointer rounded border border-white/20 flex items-center justify-center hover:from-cosmic-purple hover:to-cosmic transition-all duration-200"
                        title="Subir imagen"
                      >
                        <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                        </svg>
                      </label>
                    </>
                  )}
                </div>
              </div>

              <button
                onClick={() => {
                  // Capturar la imagen del canvas y navegar con los datos
                  const canvasData = canvasRef.current?.toDataURL();
                  
                  if (!canvasData) {
                    alert('No se pudo capturar la imagen del canvas');
                    return;
                  }
                  
                  // Buscar la plantilla completa con precios por talla
                  const fullTemplate = templates.find(t => t.id === currentProduct.id) || currentProduct;
                  
                  console.log('🎨 Datos del canvas:', {
                    canvasData: canvasData.substring(0, 50) + '...',
                    fullTemplate,
                    canvasObjects: canvasObjects.length,
                    productPrice
                  });
                  
                  const designData = {
                    canvasImage: canvasData,
                    product: fullTemplate, // Usar la plantilla completa con priceBySize
                    objects: canvasObjects,
                    price: productPrice
                  };
                  
                  // Guardar en localStorage para pasar a Preview
                  localStorage.setItem('previewData', JSON.stringify(designData));
                  console.log('💾 Datos guardados en localStorage:', designData);
                  navigate('/preview');
                }}
                className="flex items-center gap-1 px-2.5 py-1.5 bg-gradient-to-r from-cosmic to-cosmic-purple text-white font-medium rounded-md hover:from-cosmic-purple hover:to-cosmic transition-all duration-200 shadow-lg hover:scale-105 text-xs"
              >
                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                </svg>
                <span className="hidden sm:inline">Preview</span>
              </button>
            </div>
          </div>

        </div>
      </div>

      {/* Main Content - Responsive */}
      <div className="flex flex-col lg:flex-row h-[calc(100vh-70px)]">
        {/* Sidebar - Responsive con Deslizamiento */}
        <div 
          className={`${sidebarOpen ? 'translate-x-0' : '-translate-x-full'} lg:translate-x-0 fixed lg:static inset-y-0 left-0 z-40 w-full sm:w-80 lg:w-80 bg-white/10 backdrop-blur-lg border-r border-white/20 transition-transform duration-300 ease-in-out overflow-y-auto ${
            sidebarDragging ? 'transition-none shadow-2xl' : ''
          }`}
          style={{
            transform: sidebarDragging 
              ? `translateX(${Math.max(-200, Math.min(200, sidebarCurrentX))}px)` 
              : undefined,
            boxShadow: sidebarDragging 
              ? `0 0 30px rgba(0, 0, 0, 0.3), 0 0 60px rgba(0, 0, 0, 0.2)` 
              : undefined
          }}
          onTouchStart={handleSidebarTouchStart}
          onTouchMove={handleSidebarTouchMove}
          onTouchEnd={handleSidebarTouchEnd}
        >
          {/* Handle de arrastre para móvil */}
          <div className="lg:hidden flex justify-center py-2 border-b border-white/20">
            <div className="w-8 h-1 bg-white/30 rounded-full"></div>
          </div>

          {/* Products Section */}
          <div className="p-4 border-b border-white/20">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-base font-bold text-white">Seleccionar Producto</h3>
              {/* Botón de cerrar para móvil */}
              <button
                onClick={handleSidebarClose}
                className="lg:hidden p-1.5 text-white/70 hover:text-white hover:bg-white/20 rounded-md transition-all duration-200"
                title="Cerrar sidebar"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            {loadingTemplates ? (
              <div className="flex items-center justify-center py-6">
                <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-cosmic"></div>
                <span className="ml-2 text-white/80 text-sm">Cargando plantillas...</span>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-3">
                {templates.map((template) => (
                  <div
                    key={template.id}
                    className={`relative cursor-pointer rounded-lg border-2 transition-all duration-200 ${
                      currentProduct?.id === template.id
                        ? 'border-cosmic ring-2 ring-cosmic/30 bg-cosmic/10'
                        : 'border-white/20 hover:border-white/40 bg-white/5'
                    }`}
                    onClick={() => handleProductChange(template)}
                  >
                    <div className="aspect-square p-3 bg-white/10 rounded-t-lg">
                      <img
                        src={template.svgPath}
                        alt={template.name}
                        className="w-full h-full object-contain"
                        style={{ filter: `hue-rotate(${template.color === '#000000' ? '0deg' : '180deg'})` }}
                      />
                    </div>
                    <div className="p-3 bg-white/10 rounded-b-lg">
                      <h4 className="font-medium text-sm text-white truncate">
                        {template.name}
                      </h4>
                      <div className="flex items-center gap-2 mt-2">
                        <div
                          className="w-3 h-3 rounded-full border border-white/30"
                          style={{ backgroundColor: template.color }}
                        />
                        <span className="text-xs text-white/70">
                          {template.color}
                        </span>
                      </div>
                      <div className="text-xs text-white/60 mt-1">
                        {template.category}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
            {templates.length === 0 && !loadingTemplates && (
              <div className="text-center py-6">
                <div className="text-3xl mb-2">📁</div>
                <p className="text-white/80 mb-4 text-sm">No hay plantillas disponibles</p>
                <button
                  onClick={() => window.open('/admin/templates', '_blank')}
                  className="px-3 py-2 bg-gradient-to-r from-cosmic to-cosmic-purple text-white text-sm font-medium rounded-lg hover:from-cosmic-purple hover:to-cosmic transition-all duration-300 shadow-lg hover:shadow-cosmic/25"
                >
                  Gestionar Plantillas
                </button>
              </div>
            )}
          </div>

        </div>

        {/* Overlay for mobile - Mejorado */}
        {sidebarOpen && (
          <div 
            className="lg:hidden fixed inset-0 bg-black/50 z-30 transition-opacity duration-300"
            onClick={handleSidebarClose}
          />
        )}

        {/* Indicador de deslizamiento en el borde izquierdo */}
        {!sidebarOpen && (
          <div className="lg:hidden fixed left-0 top-1/2 transform -translate-y-1/2 z-50 w-1 h-16 bg-gradient-to-b from-cosmic to-cosmic-purple rounded-r-full opacity-60 animate-pulse"></div>
        )}

        {/* Canvas Area - Responsive */}
        <div className="flex-1 flex flex-col">

          {/* Canvas */}
          <div className="flex-1 p-1 sm:p-2 lg:p-4 bg-gradient-to-br from-cosmic-dark/50 to-cosmic-deep/50 overflow-auto">
            <div className="flex justify-center items-center min-h-full">
              <div className="relative bg-white/10 backdrop-blur-lg border border-white/20 rounded-xl overflow-hidden shadow-2xl p-2 sm:p-4 w-full max-w-2xl">
                {/* Canvas Header - Responsive */}
                <div className="text-center mb-2">
                  <h3 className="text-sm sm:text-base font-bold text-white">Editor 2D</h3>
                  <div className="flex flex-col sm:flex-row items-center justify-center gap-2 text-xs text-white/70">
                    <span className="text-cosmic/80">
                      {canvasDimensions.width > canvasDimensions.height ? '📐 Horizontal' : 
                       canvasDimensions.width < canvasDimensions.height ? '📏 Vertical' : 
                       '⬜ Cuadrado'}
                    </span>
                  </div>
                </div>
                
                {/* Canvas Principal - Responsive */}
                <div className="flex justify-center relative">
                  {canvasLoading && (
                    <div className="absolute inset-0 flex items-center justify-center bg-black/20 backdrop-blur-sm rounded-lg z-10">
                      <div className="flex flex-col items-center gap-2">
                        <div className="w-6 h-6 border-2 border-cosmic border-t-transparent rounded-full animate-spin"></div>
                        <span className="text-xs text-white/70">Adaptando dimensiones...</span>
                      </div>
                    </div>
                  )}
                  <canvas
                    ref={canvasRef}
                    className={`border border-white/30 rounded-lg shadow-lg transition-all duration-300 ${
                      canvasLoading ? 'opacity-50' : 'opacity-100'
                    } ${
                      isResizing ? 'cursor-resize' : 
                      isDragging ? 'cursor-grabbing' : 
                      cursorType
                    } ${
                      selectedImageId ? 'ring-4 ring-cosmic/50 shadow-2xl shadow-cosmic/20' : ''
                    }`}
                    style={{
                      cursor: isResizing ? 'resize' : 
                              isDragging ? 'grabbing' : 
                              cursorType,
                      width: '100%',
                      height: 'auto',
                      maxWidth: '1000px',
                      maxHeight: '1000px',
                      minWidth: '300px',
                      minHeight: '200px',
                      aspectRatio: `${canvasDimensions.width}/${canvasDimensions.height}`,
                      objectFit: 'contain'
                    }}
                  />
                </div>
                
                {/* Info Compacta */}
                <div className="mt-2 text-center">
                  <p className="text-xs text-white/60">
                    💡 Arrastra elementos para moverlos • Objetos: {canvasObjects.length}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Images Modal - Responsive */}
      {showImagesModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-md flex items-center justify-center z-50 p-2 sm:p-4">
          <div className="bg-gradient-to-br from-cosmic-dark via-cosmic-deep to-cosmic-indigo rounded-xl p-4 sm:p-6 max-w-2xl w-full border border-cosmic/30 shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-xl font-bold text-white flex items-center gap-2">
                <span>🖼️</span>
                Gestión de Imágenes
              </h3>
              <button
                onClick={() => setShowImagesModal(false)}
                className="text-white/60 hover:text-white transition-colors"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            <div className="space-y-4">
              {/* Controles de tamaño de imagen */}
              {selectedImageId && (
                <div className="bg-white/5 rounded-lg p-4 border border-white/10">
                  <div className="flex items-center justify-between mb-3">
                    <h4 className="text-lg font-semibold text-white flex items-center gap-2">
                      <span>📏</span>
                      Tamaño de Imagen
                    </h4>
                    <div className="flex items-center gap-2 text-sm text-white/70">
                      <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></span>
                      <span>Imagen Seleccionada</span>
                    </div>
                  </div>
                  
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm text-white/80 mb-2 flex justify-between">
                        <span>Ancho</span>
                        <span className="text-cosmic font-semibold">{Math.round(imageWidth)}px</span>
                      </label>
                      <input
                        type="range"
                        value={imageWidth}
                        onChange={(e) => {
                          const newWidth = parseInt(e.target.value);
                          handleImageSizeChange(newWidth, imageHeight);
                        }}
                        className="w-full h-2 bg-white/10 rounded-lg appearance-none cursor-pointer slider"
                        style={{
                          background: `linear-gradient(to right, #7c3aed 0%, #7c3aed ${(imageWidth - 20) / (800 - 20) * 100}%, rgba(255,255,255,0.1) ${(imageWidth - 20) / (800 - 20) * 100}%, rgba(255,255,255,0.1) 100%)`
                        }}
                        min="20"
                        max="800"
                        step="5"
                      />
                    </div>
                    <div>
                      <label className="block text-sm text-white/80 mb-2 flex justify-between">
                        <span>Alto</span>
                        <span className="text-cosmic font-semibold">{Math.round(imageHeight)}px</span>
                      </label>
                      <input
                        type="range"
                        value={imageHeight}
                        onChange={(e) => {
                          const newHeight = parseInt(e.target.value);
                          handleImageSizeChange(imageWidth, newHeight);
                        }}
                        className="w-full h-2 bg-white/10 rounded-lg appearance-none cursor-pointer slider"
                        style={{
                          background: `linear-gradient(to right, #7c3aed 0%, #7c3aed ${(imageHeight - 20) / (800 - 20) * 100}%, rgba(255,255,255,0.1) ${(imageHeight - 20) / (800 - 20) * 100}%, rgba(255,255,255,0.1) 100%)`
                        }}
                        min="20"
                        max="800"
                        step="5"
                      />
                    </div>
                  </div>
                  <div className="mt-3">
                    <label className="block text-sm text-white/80 mb-2 flex justify-between">
                      <span>Escala General</span>
                      <span className="text-cosmic font-semibold">{Math.round(imageScale)}%</span>
                    </label>
                    <input
                      type="range"
                      value={imageScale}
                      onChange={(e) => {
                        const newScale = parseInt(e.target.value);
                        handleImageScaleChange(newScale);
                      }}
                      className="w-full h-2 bg-white/10 rounded-lg appearance-none cursor-pointer slider"
                      min="10"
                      max="300"
                      step="5"
                      style={{
                        background: `linear-gradient(to right, #7c3aed 0%, #7c3aed ${(imageScale - 10) / (300 - 10) * 100}%, rgba(255,255,255,0.1) ${(imageScale - 10) / (300 - 10) * 100}%, rgba(255,255,255,0.1) 100%)`
                      }}
                    />
                    <div className="flex justify-between text-xs text-white/60 mt-1">
                      <span>10%</span>
                      <span>100%</span>
                      <span>300%</span>
                    </div>
                  </div>
                  
                  <div className="mt-3">
                    <label className="block text-sm text-white/80 mb-2 flex justify-between">
                      <span>Rotación</span>
                      <span className="text-cosmic font-semibold">{Math.round(imageRotation)}°</span>
                    </label>
                    <input
                      type="range"
                      value={imageRotation}
                      onChange={(e) => {
                        const newRotation = parseInt(e.target.value);
                        handleImageRotationChange(newRotation);
                      }}
                      className="w-full h-2 bg-white/10 rounded-lg appearance-none cursor-pointer slider"
                      min="0"
                      max="360"
                      step="5"
                      style={{
                        background: `linear-gradient(to right, #7c3aed 0%, #7c3aed ${(imageRotation) / 360 * 100}%, rgba(255,255,255,0.1) ${(imageRotation) / 360 * 100}%, rgba(255,255,255,0.1) 100%)`
                      }}
                    />
                    <div className="flex justify-between text-xs text-white/60 mt-1">
                      <span>0°</span>
                      <span>90°</span>
                      <span>180°</span>
                      <span>270°</span>
                      <span>360°</span>
                    </div>
                  </div>
                </div>
              )}

              <div className="flex items-center justify-between">
                <span className="text-sm text-white/80">Imágenes subidas: {canvasObjects.filter(obj => obj.type === 'image').length}/3</span>
                {canvasObjects.length > 0 && (
                  <button
                    onClick={() => {
                      setCanvasObjects([]);
                      setSelectedImageId(null);
                      setSelectedTextId(null);
                      setCustomText('');
                      toast.success('Canvas limpiado');
                    }}
                    className="px-3 py-1.5 bg-red-500/20 hover:bg-red-500/30 text-red-300 text-sm rounded-lg transition-all duration-200"
                  >
                    🗑️ Limpiar Todo
                  </button>
                )}
                {canvasObjects.filter(obj => obj.type === 'image').length < 3 && (
                  <>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleAddImage}
                      className="hidden"
                      id="image-upload-modal"
                    />
                    <label
                      htmlFor="image-upload-modal"
                      className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-cosmic to-cosmic-purple text-white text-sm cursor-pointer rounded-lg hover:from-cosmic-purple hover:to-cosmic transition-all duration-200"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                      </svg>
                      Subir Imagen
                    </label>
                  </>
                )}
              </div>
              {canvasObjects.filter(obj => obj.type === 'image').length > 0 ? (
                <div className="grid grid-cols-3 gap-3">
                  {canvasObjects.filter(obj => obj.type === 'image').map((obj, index) => (
                    <div key={index} className={`relative group ${selectedImageId === obj.id ? 'ring-2 ring-green-400 ring-offset-2 ring-offset-cosmic-dark' : ''}`}>
                      <div className={`w-full h-24 rounded-lg overflow-hidden border transition-all duration-200 ${
                        selectedImageId === obj.id 
                          ? 'bg-green-500/20 border-green-400 shadow-lg shadow-green-400/30' 
                          : 'bg-white/10 border-white/20'
                      }`}>
                        <img
                          src={obj.imageData.src}
                          alt={`Imagen ${index + 1}`}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      {selectedImageId === obj.id && (
                        <div className="absolute top-2 right-2 w-4 h-4 bg-green-400 rounded-full animate-pulse border border-white flex items-center justify-center">
                          <span className="text-xs text-white font-bold">✓</span>
                        </div>
                      )}
                      <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity duration-200 rounded-lg flex items-center justify-center gap-1">
                        <button
                          onClick={() => handleDeleteObject(obj.id)}
                          className="p-2 bg-red-500/20 hover:bg-red-500/30 text-red-300 rounded-lg text-sm hover:scale-110 transition-all duration-200"
                          title="Eliminar"
                        >
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                          </svg>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8">
                  <div className="text-4xl mb-2">🖼️</div>
                  <p className="text-white/60">No hay imágenes subidas</p>
                  <p className="text-sm text-white/40">Sube hasta 3 imágenes para personalizar tu diseño</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Text Modal - Responsive */}
      {showTextModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-md flex items-center justify-center z-50 p-2">
          <div className="bg-gradient-to-br from-cosmic-dark/95 to-cosmic-deep/95 backdrop-blur-xl border border-cosmic/30 rounded-xl shadow-2xl max-w-md w-full max-h-[80vh] overflow-y-auto">
            <style jsx>{`
              select {
                appearance: none;
                background-image: url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 20 20'%3e%3cpath stroke='%23ffffff' stroke-linecap='round' stroke-linejoin='round' stroke-width='1.5' d='m6 8 4 4 4-4'/%3e%3c/svg%3e");
                background-position: right 0.5rem center;
                background-repeat: no-repeat;
                background-size: 1.5em 1.5em;
                padding-right: 2.5rem;
              }
              select:focus {
                background-image: url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 20 20'%3e%3cpath stroke='%23a855f7' stroke-linecap='round' stroke-linejoin='round' stroke-width='2' d='m6 8 4 4 4-4'/%3e%3c/svg%3e");
              }
              select option {
                background: linear-gradient(135deg, #1e293b 0%, #334155 100%);
                color: white;
                padding: 0.5rem;
                border: none;
              }
              select option:hover {
                background: linear-gradient(135deg, #334155 0%, #475569 100%);
              }
              select option:checked {
                background: linear-gradient(135deg, #7c3aed 0%, #a855f7 100%);
                color: white;
              }
            `}</style>
            <div className="p-3">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-base font-bold text-white flex items-center gap-2">
                  📝 Editor de Texto
                </h3>
                <button
                  onClick={() => setShowTextModal(false)}
                  className="text-white/60 hover:text-white transition-colors p-1"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
              
              <div className="space-y-2">
                {/* Indicador de texto seleccionado */}
                {selectedTextId && (
                  <div className="bg-green-500/20 border border-green-500/50 rounded-lg p-2 mb-2">
                    <div className="flex items-center gap-2 text-green-300">
                      <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                      <span className="text-xs font-medium">Editando texto seleccionado</span>
                    </div>
                  </div>
                )}

                {/* Texto Personalizado */}
                <div>
                  <label className="block text-xs font-medium text-white/90 mb-1">
                    {selectedTextId ? 'Modificar Texto' : 'Texto Personalizado'}
                  </label>
                  <textarea
                    value={customText}
                    onChange={(e) => setCustomText(e.target.value)}
                    placeholder={selectedTextId ? "Modifica el texto seleccionado..." : "Escribe tu texto aquí..."}
                    rows={2}
                    className="w-full px-2 py-1.5 bg-white/10 border border-white/20 rounded-lg text-white placeholder-white/60 focus:outline-none focus:ring-2 focus:ring-cosmic focus:border-cosmic resize-none text-sm"
                  />
                </div>

                {/* Controles de Fuente */}
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-xs font-medium text-white/90 mb-1">
                      Fuente
                    </label>
                    <select
                      value={fontFamily}
                      onChange={(e) => setFontFamily(e.target.value)}
                      className="w-full px-2 py-1.5 bg-gradient-to-r from-cosmic-dark/80 to-cosmic-deep/80 border border-cosmic/30 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-cosmic focus:border-cosmic text-sm backdrop-blur-sm"
                    >
                      <option value="Arial">Arial</option>
                      <option value="Helvetica">Helvetica</option>
                      <option value="Times New Roman">Times New Roman</option>
                      <option value="Georgia">Georgia</option>
                      <option value="Verdana">Verdana</option>
                      <option value="Courier New">Courier New</option>
                      <option value="Impact">Impact</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-white/90 mb-1">
                      Tamaño: {fontSize}px
                    </label>
                    <div className="flex items-center gap-2">
                      <input
                        type="range"
                        min="8"
                        max="96"
                        value={fontSize}
                        onChange={(e) => setFontSize(Number(e.target.value))}
                        className="flex-1 h-2"
                      />
                      <input
                        type="number"
                        min="8"
                        max="96"
                        value={fontSize}
                        onChange={(e) => setFontSize(Number(e.target.value))}
                        className="w-12 sm:w-16 px-2 py-1 bg-white/10 border border-white/20 rounded text-white text-center text-xs sm:text-sm"
                      />
                    </div>
                  </div>
                </div>

                {/* Controles de Alineación y Dirección */}
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-xs font-medium text-white/90 mb-1">
                      Alineación
                    </label>
                    <select
                      value={textAlign}
                      onChange={(e) => setTextAlign(e.target.value)}
                      className="w-full px-2 py-1.5 bg-gradient-to-r from-cosmic-dark/80 to-cosmic-deep/80 border border-cosmic/30 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-cosmic focus:border-cosmic text-sm backdrop-blur-sm"
                    >
                      <option value="left">Izquierda</option>
                      <option value="center">Centro</option>
                      <option value="right">Derecha</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-white/90 mb-1">
                      Dirección
                    </label>
                    <select
                      value={textDirection}
                      onChange={(e) => setTextDirection(e.target.value)}
                      className="w-full px-2 py-1.5 bg-gradient-to-r from-cosmic-dark/80 to-cosmic-deep/80 border border-cosmic/30 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-cosmic focus:border-cosmic text-sm backdrop-blur-sm"
                    >
                      <option value="horizontal">Horizontal</option>
                      <option value="vertical">Vertical</option>
                    </select>
                  </div>
                </div>

                {/* Color del Texto */}
                <div>
                  <label className="block text-xs font-medium text-white/90 mb-1">
                    Color del Texto
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      type="color"
                      value={textColor}
                      onChange={(e) => setTextColor(e.target.value)}
                      className="w-6 h-6 rounded border border-white/20 cursor-pointer"
                    />
                    <input
                      type="text"
                      value={textColor}
                      onChange={(e) => setTextColor(e.target.value)}
                      className="flex-1 px-2 py-1.5 bg-white/10 border border-white/20 rounded-lg text-white placeholder-white/60 focus:outline-none focus:ring-2 focus:ring-cosmic focus:border-cosmic text-sm"
                      placeholder="#FFFFFF"
                    />
                  </div>
                  {/* Colores predefinidos */}
                  <div className="flex gap-1 sm:gap-2 mt-2 flex-wrap">
                    {['#FFFFFF', '#000000', '#FF0000', '#00FF00', '#0000FF', '#FFFF00', '#FF00FF', '#00FFFF'].map(color => (
                      <button
                        key={color}
                        onClick={() => setTextColor(color)}
                        className={`w-5 h-5 rounded border-2 ${textColor === color ? 'border-white' : 'border-white/30'} hover:scale-110 transition-all`}
                        style={{ backgroundColor: color }}
                        title={color}
                      />
                    ))}
                  </div>
                </div>

                {/* Textos existentes */}
                {canvasObjects.filter(obj => obj.type === 'text').length > 0 && (
                  <div>
                    <label className="block text-xs font-medium text-white/90 mb-1">
                      Textos en el Canvas
                    </label>
                    <div className="space-y-1 max-h-20 overflow-y-auto">
                      {canvasObjects.filter(obj => obj.type === 'text').map((obj, index) => (
                        <div key={obj.id} className="bg-white/10 rounded-lg p-2 flex items-center justify-between">
                          <div className="flex-1 min-w-0">
                            <div className="text-xs text-white font-medium truncate" title={obj.text}>
                              {obj.text || `Texto ${index + 1}`}
                            </div>
                            <div className="text-xs text-white/60 truncate">
                              {obj.fontFamily} • {obj.fontSize}px • {obj.textColor}
                              {obj.textDirection === 'vertical' && ' • Vertical'}
                              {obj.rotation > 0 && ` • ${obj.rotation}°`}
                            </div>
                          </div>
                          <div className="flex gap-1 ml-2">
                            <button
                              onClick={() => {
                                // Editar texto existente
                                setSelectedTextId(obj.id);
                                setCustomText(obj.text);
                                setFontFamily(obj.fontFamily);
                                setFontSize(obj.fontSize);
                                setTextColor(obj.textColor);
                                setTextAlign(obj.textAlign);
                                setTextDirection(obj.textDirection);
                                setShowTextModal(true);
                              }}
                              className="p-1 bg-blue-500/20 hover:bg-blue-500/30 text-blue-300 rounded text-xs hover:scale-110 transition-all"
                              title="Editar"
                            >
                              <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                              </svg>
                            </button>
                            <button
                              onClick={() => handleRotateObject(obj.id)}
                              className="p-1 bg-green-500/20 hover:bg-green-500/30 text-green-300 rounded text-xs hover:scale-110 transition-all"
                              title="Rotar"
                            >
                              <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                              </svg>
                            </button>
                            <button
                              onClick={() => handleDeleteObject(obj.id)}
                              className="p-1 bg-red-500/20 hover:bg-red-500/30 text-red-300 rounded text-xs hover:scale-110 transition-all"
                              title="Eliminar"
                            >
                              <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                              </svg>
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Botones de Acción */}
                <div className="flex flex-col sm:flex-row gap-2 pt-2">
                  <button
                    onClick={() => {
                      handleAddText();
                      setShowTextModal(false);
                    }}
                    className={`flex-1 font-medium py-2 px-3 rounded-lg transition-all duration-200 hover:scale-105 text-sm ${
                      selectedTextId 
                        ? 'bg-gradient-to-r from-green-500 to-green-600 text-white hover:from-green-600 hover:to-green-700'
                        : 'bg-gradient-to-r from-cosmic to-cosmic-purple text-white hover:from-cosmic-purple hover:to-cosmic'
                    }`}
                  >
                    {selectedTextId ? '✏️ Actualizar Texto' : '✏️ Agregar Texto'}
                  </button>
                  {selectedTextId ? (
                    <button
                      onClick={() => {
                        setSelectedTextId(null);
                        setCustomText('');
                        setShowTextModal(false);
                      }}
                      className="px-3 py-2 bg-red-500/20 text-red-300 rounded-lg hover:bg-red-500/30 transition-colors text-sm"
                    >
                      ❌ Cancelar Edición
                    </button>
                  ) : (
                    <button
                      onClick={() => setShowTextModal(false)}
                      className="px-3 py-2 bg-white/10 text-white/80 rounded-lg hover:bg-white/20 transition-colors text-sm"
                    >
                      Cancelar
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tools Modal - Responsive */}
      {showToolsModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-md flex items-center justify-center z-50 p-2 sm:p-4">
          <div className="bg-gradient-to-br from-cosmic-dark via-cosmic-deep to-cosmic-indigo rounded-xl p-4 sm:p-6 max-w-2xl w-full border border-cosmic/30 shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-xl font-bold text-white flex items-center gap-2">
                <span>🔧</span>
                Herramientas del Editor
              </h3>
              <button
                onClick={() => setShowToolsModal(false)}
                className="text-white/60 hover:text-white transition-colors"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <button
                  onClick={handleClear}
                  className="flex items-center gap-2 px-4 py-3 bg-red-500/20 hover:bg-red-500/30 text-red-300 rounded-lg font-medium transition-all duration-200"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                  </svg>
                  Limpiar Todo
                </button>
                <button
                  onClick={handleExport}
                  className="flex items-center gap-2 px-4 py-3 bg-gradient-to-r from-cosmic to-cosmic-purple text-white rounded-lg font-medium hover:from-cosmic-purple hover:to-cosmic transition-all duration-200"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                  Exportar
                </button>
              </div>
              <div className="text-sm text-white/60 space-y-2">
                <p><strong>Controles del Canvas:</strong></p>
                <p>• Arrastra objetos para moverlos</p>
                <p>• Haz clic en objetos para seleccionarlos</p>
                <p>• Usa las herramientas de la barra superior</p>
                <p>• Máximo 3 imágenes permitidas</p>
              </div>
            </div>
          </div>
        </div>
      )}


      {/* Estilos personalizados para sliders */}
      <style jsx>{`
        .slider::-webkit-slider-thumb {
          appearance: none;
          height: 20px;
          width: 20px;
          border-radius: 50%;
          background: linear-gradient(135deg, #7c3aed 0%, #a855f7 100%);
          cursor: pointer;
          border: 2px solid #ffffff;
          box-shadow: 0 2px 6px rgba(0, 0, 0, 0.3);
          transition: all 0.2s ease;
        }
        
        .slider::-webkit-slider-thumb:hover {
          transform: scale(1.1);
          box-shadow: 0 4px 12px rgba(124, 58, 237, 0.4);
        }
        
        .slider::-moz-range-thumb {
          height: 20px;
          width: 20px;
          border-radius: 50%;
          background: linear-gradient(135deg, #7c3aed 0%, #a855f7 100%);
          cursor: pointer;
          border: 2px solid #ffffff;
          box-shadow: 0 2px 6px rgba(0, 0, 0, 0.3);
          transition: all 0.2s ease;
        }
        
        .slider::-moz-range-thumb:hover {
          transform: scale(1.1);
          box-shadow: 0 4px 12px rgba(124, 58, 237, 0.4);
        }
        
        .slider::-webkit-slider-track {
          height: 8px;
          border-radius: 4px;
          background: rgba(255, 255, 255, 0.1);
        }
        
        .slider::-moz-range-track {
          height: 8px;
          border-radius: 4px;
          background: rgba(255, 255, 255, 0.1);
          border: none;
        }
      `}</style>
    </div>
  );
};

export default Editor2D;