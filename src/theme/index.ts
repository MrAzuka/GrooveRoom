import { colors } from './colors';
import { fontAssets, fonts } from './fonts';
import { radius, sizes, spacing } from './spacing';
import { type } from './typography';

export const theme = { colors, spacing, radius, sizes, type, fonts } as const;

export type { ColorRole } from './colors';
export type { TypeVariant } from './typography';
export { colors, fontAssets, fonts, radius, sizes, spacing, type };

