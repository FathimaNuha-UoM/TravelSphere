export interface ThemeColors {
  primary: string;
  primaryText: string;
  primaryAction: string;
  secondary: string;
  accent: string;
  background: string;
  card: string;
  mutedText: string;
  border: string;
  danger: string;
  success: string;
  white: string;
  onPrimary: string;
  secondarySurface: string;
  onSecondarySurface: string;
  subtle: string;
  primarySoft: string;
  dangerSoft: string;
  successSoft: string;
  shadow: string;
}

export const lightColors: ThemeColors = {
  primary: '#0D9488',
  primaryText: '#0F766E',
  primaryAction: '#0F766E',
  secondary: '#0F172A',
  accent: '#F59E0B',
  background: '#F8FAFC',
  card: '#FFFFFF',
  mutedText: '#64748B',
  border: '#E2E8F0',
  danger: '#B91C1C',
  success: '#15803D',
  white: '#FFFFFF',
  onPrimary: '#FFFFFF',
  secondarySurface: '#0F172A',
  onSecondarySurface: '#FFFFFF',
  subtle: '#F1F5F9',
  primarySoft: '#CCFBF1',
  dangerSoft: '#FEF2F2',
  successSoft: '#F0FDF4',
  shadow: '#0F172A',
};

export const darkColors: ThemeColors = {
  primary: '#2DD4BF',
  primaryText: '#5EEAD4',
  primaryAction: '#14B8A6',
  secondary: '#F1F5F9',
  accent: '#FBBF24',
  background: '#0B1120',
  card: '#111C2E',
  mutedText: '#94A3B8',
  border: '#263449',
  danger: '#FCA5A5',
  success: '#4ADE80',
  white: '#FFFFFF',
  onPrimary: '#042F2E',
  secondarySurface: '#1E293B',
  onSecondarySurface: '#F1F5F9',
  subtle: '#172235',
  primarySoft: '#123B3A',
  dangerSoft: '#3D1D28',
  successSoft: '#133327',
  shadow: '#000000',
};

export default lightColors;
