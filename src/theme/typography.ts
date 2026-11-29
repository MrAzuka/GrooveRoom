import type { TextStyle } from 'react-native';

import { fonts } from './fonts';

export const type = {
  display: { fontFamily: fonts.title, fontSize: 28, lineHeight: 34 }, // screen titles
  title: { fontFamily: fonts.title, fontSize: 22, lineHeight: 28 }, // section and sheet titles
  heading: { fontFamily: fonts.title, fontSize: 18, lineHeight: 24 }, // card and group headings
  body: { fontFamily: fonts.body, fontSize: 16, lineHeight: 22 }, // main text, song titles
  bodyStrong: { fontFamily: fonts.semibold, fontSize: 16, lineHeight: 22 },
  button: { fontFamily: fonts.semibold, fontSize: 15, lineHeight: 20 }, // buttons and chips
  small: { fontFamily: fonts.body, fontSize: 13, lineHeight: 18 }, // artist lines, hints
  time: {
    fontFamily: fonts.medium,
    fontSize: 13,
    lineHeight: 18,
    fontVariant: ['tabular-nums'],
  }, // elapsed and total time
} satisfies Record<string, TextStyle>;

export type TypeVariant = keyof typeof type;
