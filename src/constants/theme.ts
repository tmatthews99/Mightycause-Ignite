// ============================================================
// Theme Constants (supplements NativeWind / Tailwind)
// ============================================================

export const COLORS = {
  primary: {
    50: '#eff6ff',
    100: '#dbeafe',
    200: '#bfdbfe',
    300: '#93c5fd',
    400: '#60a5fa',
    500: '#3b82f6',
    600: '#2563eb',
    700: '#1d4ed8',
    800: '#1e40af',
    900: '#1e3a8a',
  },
  accent: {
    400: '#a78bfa',
    500: '#8b5cf6',
    600: '#7c3aed',
  },
  success: {
    400: '#4ade80',
    500: '#22c55e',
    600: '#16a34a',
  },
  surface: {
    dark: '#0f172a',
    card: '#1e293b',
    light: '#f8fafc',
  },
  text: {
    primary: '#f1f5f9',
    secondary: '#94a3b8',
    dark: '#0f172a',
    muted: '#64748b',
  },
  white: '#ffffff',
  black: '#000000',
  transparent: 'transparent',
} as const;

export const SPACING = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
} as const;

export const FONT_SIZES = {
  xs: 12,
  sm: 14,
  md: 16,
  lg: 18,
  xl: 24,
  xxl: 32,
  hero: 48,
} as const;

export const BORDER_RADIUS = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  full: 9999,
} as const;
