import { useEffect } from 'react';
import { useContent } from '../context/ContentContext';

export const useThemeColors = () => {
  const { siteSettings } = useContent();

  useEffect(() => {
    if (!siteSettings) return;

    const root = document.documentElement;
    
    // Aplicar colores primarios
    if (siteSettings.primaryColor) {
      root.style.setProperty('--cosmic', siteSettings.primaryColor);
      root.style.setProperty('--cosmic-primary', siteSettings.primaryColor);
    }
    
    // Aplicar colores secundarios
    if (siteSettings.secondaryColor) {
      root.style.setProperty('--cosmic-purple', siteSettings.secondaryColor);
      root.style.setProperty('--cosmic-secondary', siteSettings.secondaryColor);
    }
    
    // Aplicar color de acento si existe
    if (siteSettings.accentColor) {
      root.style.setProperty('--cosmic-accent', siteSettings.accentColor);
    }

    // Aplicar fuente primaria si existe
    if (siteSettings.primaryFont) {
      root.style.setProperty('--font-primary', siteSettings.primaryFont);
    }

    // Aplicar tamaño de fuente si existe
    if (siteSettings.fontSize) {
      root.style.setProperty('--font-size-base', siteSettings.fontSize);
    }

    // Aplicar ancho máximo si existe
    if (siteSettings.maxWidth) {
      root.style.setProperty('--max-width', siteSettings.maxWidth);
    }

    // Aplicar espaciado si existe
    if (siteSettings.spacing) {
      root.style.setProperty('--spacing-base', siteSettings.spacing);
    }

  }, [siteSettings]);

  return {
    primaryColor: siteSettings?.primaryColor || '#C682D9',
    secondaryColor: siteSettings?.secondaryColor || '#5503A6',
    accentColor: siteSettings?.accentColor,
    primaryFont: siteSettings?.primaryFont,
    fontSize: siteSettings?.fontSize,
    maxWidth: siteSettings?.maxWidth,
    spacing: siteSettings?.spacing
  };
};

