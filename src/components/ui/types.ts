import type { Ionicons } from '@expo/vector-icons';
import type { ComponentProps } from 'react';

// Any Ionicons glyph name, e.g. 'play', 'heart-outline'
export type IoniconName = ComponentProps<typeof Ionicons>['name'];
