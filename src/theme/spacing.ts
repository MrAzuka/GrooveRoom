export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
} as const;

// Corners from 8 to 20; buttons are fully round (pill)
export const radius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  pill: 999,
} as const;

export const sizes = {
  tabBar: 68, // bottom tab bar height, not counting the safe-area inset
  miniPlayer: 64, // mini player above the tab bar
  touchTarget: 48, // minimum width and height of anything tappable
  icon: 24, // default Ionicons size
} as const;
