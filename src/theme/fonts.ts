import { Inter_400Regular } from '@expo-google-fonts/inter/400Regular';
import { Inter_500Medium } from '@expo-google-fonts/inter/500Medium';
import { Inter_600SemiBold } from '@expo-google-fonts/inter/600SemiBold';
import { SpaceGrotesk_700Bold } from '@expo-google-fonts/space-grotesk/700Bold';

export const fontAssets = {
  Inter_400Regular,
  Inter_500Medium,
  Inter_600SemiBold,
  SpaceGrotesk_700Bold,
};

export const fonts = {
  title: 'SpaceGrotesk_700Bold', // titles
  body: 'Inter_400Regular', // body text
  medium: 'Inter_500Medium', // times, small emphasis
  semibold: 'Inter_600SemiBold', // buttons, labels
} as const;
