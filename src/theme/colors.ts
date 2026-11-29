export const colors = {
  background: '#14110F', // screen background
  surface: '#1E1A17', // cards and sheets
  surfaceRaised: '#2A2420', // raised cards, the turntable plinth
  tabBar: '#0E0C0B', // bottom tab bar
  border: '#3A322C', // dividers and outlines
  text: '#F4EDE2', // main text
  textMuted: '#A99D8E', // secondary text, times
  accent: '#F2A33A', // active tab, primary buttons, seek progress
  recordLabel: '#D9553C', // centre label of the record
  danger: '#E5624D', // errors and destructive actions
  success: '#7BC67E', // confirmations
  warning: '#F2C94C', // warnings

  // Dark text for anything sitting on accent, warning or success
  onAccent: '#14110F',
} as const;

export type ColorRole = keyof typeof colors;
