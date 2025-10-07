/**
 * Utilidades para formateo de moneda colombiana
 */

/**
 * Formatea un número como precio en pesos colombianos
 * @param amount - Cantidad en pesos
 * @returns String formateado con símbolo de peso y separadores de miles
 */
export const formatCurrency = (amount: number): string => {
  return new Intl.NumberFormat('es-CO', {
    style: 'currency',
    currency: 'COP',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
};

/**
 * Formatea un número como precio en pesos colombianos sin símbolo de moneda
 * @param amount - Cantidad en pesos
 * @returns String formateado con separadores de miles
 */
export const formatPrice = (amount: number): string => {
  return new Intl.NumberFormat('es-CO').format(amount);
};

/**
 * Convierte dólares a pesos colombianos (tipo de cambio aproximado)
 * @param usd - Cantidad en dólares
 * @returns Cantidad en pesos colombianos
 */
export const usdToCop = (usd: number): number => {
  const exchangeRate = 4000; // Aproximadamente 1 USD = 4000 COP
  return Math.round(usd * exchangeRate);
};
