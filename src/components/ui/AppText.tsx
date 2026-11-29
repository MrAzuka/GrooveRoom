import { Text, type TextProps } from "react-native";

import { colors, type, type ColorRole, type TypeVariant } from "@/theme";

export type AppTextProps = TextProps & {
  variant?: TypeVariant; // default 'body'
  color?: ColorRole; // default 'text'
};

export function AppText({
  variant = "body",
  color = "text",
  style,
  ...rest
}: AppTextProps) {
  return (
    <Text
      // Keep layouts usable at large system font sizes
      maxFontSizeMultiplier={1.6}
      {...rest}
      style={[type[variant], { color: colors[color] }, style]}
    />
  );
}
