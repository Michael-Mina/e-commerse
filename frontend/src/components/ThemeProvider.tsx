import React from 'react';
import { useThemeColors } from '../hooks/useThemeColors';

interface ThemeProviderProps {
  children: React.ReactNode;
}

const ThemeProvider: React.FC<ThemeProviderProps> = ({ children }) => {
  // Aplicar colores dinámicos
  useThemeColors();

  return <>{children}</>;
};

export default ThemeProvider;

