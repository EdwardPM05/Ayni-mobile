export const COMMISSION_RATE = 0.15;

export function calculateTotalWithCommission(professionalAmount: number): number {
  return professionalAmount * (1 + COMMISSION_RATE);
}

export function calculateCommission(professionalAmount: number): number {
  return professionalAmount * COMMISSION_RATE;
}

export function formatCurrency(amount: number, currency: string = 'PEN'): string {
  return new Intl.NumberFormat('es-PE', {
    style: 'currency',
    currency,
  }).format(amount);
}

export function generateTicketCode(): string {
  const year = new Date().getFullYear();
  const random = Math.floor(Math.random() * 900000) + 100000;
  return `Q-${year}-${random}`;
}

export function haversineDistanceKm(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const R = 6371;
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * Math.PI / 180) *
    Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLon / 2) *
    Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

export const COLORS = {
  primary: '#C15938',
  secondary: '#D4AF37',
  dark: '#6B4423',
  light: '#F5F5F5',
  white: '#FFFFFF',
  gray: '#999999',
  success: '#4CAF50',
  error: '#F44336',
  warning: '#FF9800',
};

export const CATEGORIES = [
  'Electricista',
  'Gasfitero',
  'Limpieza',
  'Diseño',
  'Programación',
  'Delivery',
  'Decoración',
  'Fotografía',
  'Música',
  'Carpintería',
  'Pintura',
  'Jardinería',
  'Mecánica',
  'Costura',
  'Clases particulares',
];