import React, { useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useNotifications } from '../context/NotificationsContext';

const BasicNotification: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const {
    resolveNotification,
    clearResolvedNotifications,
    getUnresolvedNotifications,
    getNotificationsByType
  } = useNotifications();

  const isAdminRoute = location.pathname.startsWith('/admin');

  useEffect(() => {
    if (!isAdminRoute) return;

    // Crear el contenedor principal
    const container = document.createElement('div');
    container.id = 'notification-container';
    container.style.cssText = `
      position: fixed !important;
      top: 80px !important;
      right: 16px !important;
      z-index: 999999 !important;
    `;

    // Crear el botón de notificaciones
    const button = document.createElement('button');
    button.id = 'notification-button';
    button.innerHTML = `
      <span style="font-size: 24px;">🔔</span>
      <span id="notification-badge" style="
        position: absolute;
        top: -4px;
        right: -4px;
        background-color: #ef4444;
        color: white;
        font-size: 12px;
        border-radius: 50%;
        height: 24px;
        width: 24px;
        display: flex;
        align-items: center;
        justify-content: center;
        font-weight: bold;
        animation: pulse 2s infinite;
      ">0</span>
    `;
    button.style.cssText = `
      position: relative;
      padding: 8px;
      background: linear-gradient(135deg, #4c1d95, #6b21a8, #7c3aed);
      border-radius: 50%;
      border: 1px solid rgba(255, 255, 255, 0.1);
      box-shadow: 0 4px 20px rgba(76, 29, 149, 0.8), 0 0 0 1px rgba(255, 255, 255, 0.05);
      cursor: pointer;
      transition: all 0.3s ease;
      color: white;
      backdrop-filter: blur(16px);
      width: 48px;
      height: 48px;
      display: flex;
      align-items: center;
      justify-content: center;
    `;

    // Crear el panel de notificaciones
    const panel = document.createElement('div');
    panel.id = 'notification-panel';
    panel.style.cssText = `
      position: absolute;
      right: 0;
      top: 100%;
      margin-top: 6px;
      width: 300px;
      background: linear-gradient(135deg, rgba(15, 23, 42, 0.98), rgba(30, 41, 59, 0.95), rgba(51, 65, 85, 0.9));
      backdrop-filter: blur(24px);
      border-radius: 12px;
      box-shadow: 0 12px 32px rgba(0, 0, 0, 0.6), 0 0 0 1px rgba(76, 29, 149, 0.3);
      border: 1px solid rgba(76, 29, 149, 0.4);
      overflow: hidden;
      display: none;
      z-index: 1000000;
    `;

    // Función para actualizar el badge
    const updateBadge = () => {
      const badge = document.getElementById('notification-badge');
      if (badge) {
        const unresolved = getUnresolvedNotifications();
        badge.textContent = unresolved.length.toString();
        badge.style.backgroundColor = unresolved.length > 0 ? '#ef4444' : '#10b981';
        badge.textContent = unresolved.length > 0 ? unresolved.length.toString() : '✓';
      }
    };

    // Función para renderizar el panel
    const renderPanel = () => {
      const unresolved = getUnresolvedNotifications();
      const lowStock = getNotificationsByType('low_stock');
      const outOfStock = getNotificationsByType('out_of_stock');

      if (unresolved.length === 0) {
        panel.innerHTML = `
          <div style="padding: 24px; text-align: center;">
            <div style="font-size: 32px; margin-bottom: 12px; filter: drop-shadow(0 0 8px rgba(34, 197, 94, 0.6));">✨</div>
            <p style="color: #e2e8f0; font-weight: 600; margin: 0; font-size: 16px;">¡Todo en orden!</p>
            <p style="color: #64748b; font-size: 12px; margin: 6px 0 0 0;">No hay notificaciones pendientes</p>
          </div>
        `;
      } else {
        let notificationsHTML = '';
        
        lowStock.forEach(notification => {
          notificationsHTML += `
            <div style="
              padding: 12px;
              margin: 8px;
              border-radius: 8px;
              border: 1px solid rgba(251, 191, 36, 0.3);
              background: linear-gradient(135deg, rgba(251, 191, 36, 0.1), rgba(245, 158, 11, 0.05));
              cursor: pointer;
              transition: all 0.3s ease;
              backdrop-filter: blur(8px);
              box-shadow: 0 2px 8px rgba(251, 191, 36, 0.15);
            " onclick="window.openNotification('${notification.productId}')" onmouseover="this.style.transform='translateY(-1px)'; this.style.boxShadow='0 4px 12px rgba(251, 191, 36, 0.25)'" onmouseout="this.style.transform='translateY(0)'; this.style.boxShadow='0 2px 8px rgba(251, 191, 36, 0.15)'">
              <div style="display: flex; align-items: start; gap: 12px;">
                <span style="font-size: 16px; filter: drop-shadow(0 0 6px rgba(251, 191, 36, 0.5));">⚠️</span>
                <div style="flex: 1; min-width: 0;">
                  <div style="display: flex; justify-content: space-between; align-items: center;">
                    <h4 style="font-weight: 600; font-size: 12px; color: #fbbf24; margin: 0;">Stock Bajo</h4>
                    <span style="font-size: 10px; color: #64748b;">
                      ${new Date(notification.timestamp).toLocaleDateString()}
                    </span>
                  </div>
                  <p style="font-size: 12px; font-weight: 500; margin: 4px 0; color: #e2e8f0;">${notification.productName}</p>
                  <p style="font-size: 10px; color: #94a3b8; margin: 0;">
                    Stock actual: ${notification.currentStock} unidades
                  </p>
                </div>
              </div>
            </div>
          `;
        });

        outOfStock.forEach(notification => {
          notificationsHTML += `
            <div style="
              padding: 12px;
              margin: 8px;
              border-radius: 8px;
              border: 1px solid rgba(239, 68, 68, 0.3);
              background: linear-gradient(135deg, rgba(239, 68, 68, 0.1), rgba(220, 38, 38, 0.05));
              cursor: pointer;
              transition: all 0.3s ease;
              backdrop-filter: blur(8px);
              box-shadow: 0 2px 8px rgba(239, 68, 68, 0.15);
            " onclick="window.openNotification('${notification.productId}')" onmouseover="this.style.transform='translateY(-1px)'; this.style.boxShadow='0 4px 12px rgba(239, 68, 68, 0.25)'" onmouseout="this.style.transform='translateY(0)'; this.style.boxShadow='0 2px 8px rgba(239, 68, 68, 0.15)'">
              <div style="display: flex; align-items: start; gap: 12px;">
                <span style="font-size: 16px; filter: drop-shadow(0 0 6px rgba(239, 68, 68, 0.5));">🚨</span>
                <div style="flex: 1; min-width: 0;">
                  <div style="display: flex; justify-content: space-between; align-items: center;">
                    <h4 style="font-weight: 600; font-size: 12px; color: #ef4444; margin: 0;">Sin Stock</h4>
                    <span style="font-size: 10px; color: #64748b;">
                      ${new Date(notification.timestamp).toLocaleDateString()}
                    </span>
                  </div>
                  <p style="font-size: 12px; font-weight: 500; margin: 4px 0; color: #e2e8f0;">${notification.productName}</p>
                  <p style="font-size: 10px; color: #94a3b8; margin: 0;">
                    Producto sin stock disponible
                  </p>
                </div>
              </div>
            </div>
          `;
        });

        panel.innerHTML = `
          <div style="padding: 16px; border-bottom: 1px solid rgba(76, 29, 149, 0.3); background: linear-gradient(135deg, rgba(76, 29, 149, 0.2), rgba(107, 33, 168, 0.1));">
            <div style="display: flex; justify-content: space-between; align-items: center;">
              <h3 style="font-size: 16px; font-weight: 700; color: #e2e8f0; margin: 0; text-shadow: 0 1px 2px rgba(0, 0, 0, 0.5);">🔔 Notificaciones</h3>
              <button id="close-panel" style="
                color: #94a3b8;
                background: rgba(148, 163, 184, 0.1);
                border: 1px solid rgba(148, 163, 184, 0.2);
                border-radius: 6px;
                font-size: 14px;
                cursor: pointer;
                padding: 6px;
                transition: all 0.2s ease;
              " onmouseover="this.style.background='rgba(148, 163, 184, 0.2)'; this.style.color='#e2e8f0'" onmouseout="this.style.background='rgba(148, 163, 184, 0.1)'; this.style.color='#94a3b8'">✕</button>
            </div>
          </div>
          <div style="max-height: 300px; overflow-y: auto; scrollbar-width: thin; scrollbar-color: rgba(76, 29, 149, 0.5) transparent;">
            <div style="padding: 8px;">
              ${notificationsHTML}
            </div>
          </div>
          ${unresolved.length > 0 ? `
            <div style="padding: 12px; border-top: 1px solid rgba(76, 29, 149, 0.3); background: linear-gradient(135deg, rgba(76, 29, 149, 0.1), rgba(107, 33, 168, 0.05));">
              <div style="display: flex; gap: 8px;">
                <button id="resolve-all" style="
                  flex: 1;
                  padding: 8px 12px;
                  background: linear-gradient(135deg, #4c1d95, #6b21a8);
                  color: white;
                  border: none;
                  border-radius: 8px;
                  font-size: 12px;
                  font-weight: 600;
                  cursor: pointer;
                  transition: all 0.3s ease;
                  box-shadow: 0 2px 8px rgba(76, 29, 149, 0.4);
                " onmouseover="this.style.transform='translateY(-1px)'; this.style.boxShadow='0 4px 12px rgba(76, 29, 149, 0.6)'" onmouseout="this.style.transform='translateY(0)'; this.style.boxShadow='0 2px 8px rgba(76, 29, 149, 0.4)'">✅ Resolver</button>
                <button id="clear-resolved" style="
                  padding: 8px 12px;
                  background: rgba(100, 116, 139, 0.2);
                  color: #e2e8f0;
                  border: 1px solid rgba(100, 116, 139, 0.3);
                  border-radius: 8px;
                  font-size: 12px;
                  font-weight: 600;
                  cursor: pointer;
                  transition: all 0.3s ease;
                  box-shadow: 0 2px 8px rgba(100, 116, 139, 0.2);
                " onmouseover="this.style.transform='translateY(-1px)'; this.style.background='rgba(100, 116, 139, 0.3)'; this.style.boxShadow='0 4px 12px rgba(100, 116, 139, 0.3)'" onmouseout="this.style.transform='translateY(0)'; this.style.background='rgba(100, 116, 139, 0.2)'; this.style.boxShadow='0 2px 8px rgba(100, 116, 139, 0.2)'">🗑️ Limpiar</button>
              </div>
            </div>
          ` : ''}
        `;
      }
    };

    // Event listeners
    button.addEventListener('click', () => {
      const isVisible = panel.style.display !== 'none';
      panel.style.display = isVisible ? 'none' : 'block';
      if (!isVisible) {
        renderPanel();
      }
    });

    // Función global para abrir notificaciones
    (window as any).openNotification = (productId: string) => {
      navigate(`/admin/products/edit/${productId}`);
      panel.style.display = 'none';
    };

    // Event listeners para el panel
    document.addEventListener('click', (e) => {
      const target = e.target as HTMLElement;
      if (target.id === 'close-panel') {
        panel.style.display = 'none';
      } else if (target.id === 'resolve-all') {
        const unresolved = getUnresolvedNotifications();
        unresolved.forEach(notification => {
          resolveNotification(notification.id);
        });
        updateBadge();
        renderPanel();
      } else if (target.id === 'clear-resolved') {
        clearResolvedNotifications();
        updateBadge();
        renderPanel();
      }
    });

    // Montar elementos
    container.appendChild(button);
    container.appendChild(panel);
    document.body.appendChild(container);

    // Actualizar badge inicial
    updateBadge();

    // Cleanup
    return () => {
      const existing = document.getElementById('notification-container');
      if (existing) {
        existing.remove();
      }
      delete (window as any).openNotification;
    };
  }, [isAdminRoute, navigate, getUnresolvedNotifications, getNotificationsByType, resolveNotification, clearResolvedNotifications]);

  if (!isAdminRoute) {
    return null;
  }

  return null;
};

export default BasicNotification;
