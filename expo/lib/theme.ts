import { DarkTheme, DefaultTheme, type Theme } from "expo-router";
import { colorScheme, useColorScheme } from "nativewind";
import { type ColorValue, DynamicColorIOS, Platform, StyleSheet } from "react-native";

export { innerRadius, radius } from "./radius";

// Spacing steps in pt; the same names as the Tailwind spacing tokens.
export const space = { inline: 4, stack: 8, item: 12, inset: 16, margin: 20, group: 32, pause: 48, hero: 96 } as const;

// One device pixel: the width of every separator line (`border-hairline`, `h-hairline` in classes).
export const hairline = StyleSheet.hairlineWidth;

// RoseaSkin: an amber dropper bottle and its printed label. Today is amber glass by day and bottle-brown at night;
// product names are set heavy like label type, and things settle like a drop landing.
// Hex mirror of the RGB channels in global.css — change a token in both places.
export const palette = {
  light: {
    background: "#f7f7f7",
    foreground: "#1a1206",
    card: "#ffffff",
    cardForeground: "#1a1206",
    primary: "#8f4a00",
    primaryForeground: "#ffffff",
    secondary: "#ecebe9",
    secondaryForeground: "#1a1206",
    muted: "#ecebe9",
    mutedForeground: "#665e53",
    destructive: "#c4121f",
    destructiveForeground: "#ffffff",
    border: "#e3e2e0",
    input: "#ecebe9",
  },
  dark: {
    background: "#120a03",
    foreground: "#f7ebda",
    card: "#1f140a",
    cardForeground: "#f7ebda",
    primary: "#f5b637",
    primaryForeground: "#1a1206",
    secondary: "#2b1e12",
    secondaryForeground: "#f7ebda",
    muted: "#2b1e12",
    mutedForeground: "#b5a48d",
    destructive: "#ff6b5e",
    destructiveForeground: "#1a0705",
    border: "#3a2b1c",
    input: "#2b1e12",
  },
} as const;

export type ColorScheme = keyof typeof palette;
export type ThemeColors = (typeof palette)[ColorScheme];

// NativeWind's store is what `dark:` utilities read, so hook colors and utilities cannot disagree.
export function useAppColorScheme(): ColorScheme {
  return useColorScheme().colorScheme === "dark" ? "dark" : "light";
}

export function useThemeColors(): ThemeColors {
  return palette[useAppColorScheme()];
}

/**
 * A color with a light and a dark value, for style props on every platform (`DynamicColorIOS` throws on Android).
 *
 * iOS swaps it natively when the appearance changes. Android and web return the value for the scheme at the time
 * of the call, so call it while rendering a component that re-renders on a scheme change (one using `useThemeColors`).
 */
export function dynamicColor(light: string, dark: string): ColorValue {
  if (Platform.OS === "ios") return DynamicColorIOS({ light, dark });
  return colorScheme.get() === "dark" ? dark : light;
}

function navigationTheme(scheme: ColorScheme, base: Theme): Theme {
  const colors = palette[scheme];
  return {
    ...base,
    colors: {
      primary: colors.primary,
      background: colors.background,
      card: colors.card,
      text: colors.foreground,
      border: colors.border,
      notification: colors.destructive,
    },
  };
}

export const navigationThemes: Record<ColorScheme, Theme> = {
  light: navigationTheme("light", DefaultTheme),
  dark: navigationTheme("dark", DarkTheme),
};

// Today's ground follows the routine, not the phone's appearance: lit amber glass in the morning, the bottle in shade at night.
const routinePalette = {
  am: { ground: "#f5b637", ink: "#1f1305", soft: "#5c3a00", line: "rgba(31,19,5,0.16)", fill: "rgba(31,19,5,0.09)", clear: "rgba(245,182,55,0)" },
  pm: { ground: "#190b02", ink: "#f8ecd9", soft: "#c4a57c", line: "rgba(248,236,217,0.16)", fill: "rgba(248,236,217,0.10)", clear: "rgba(25,11,2,0)" },
} as const;

export type RoutineColors = (typeof routinePalette)["am" | "pm"];

export function routineColors(period: "am" | "pm"): RoutineColors {
  return routinePalette[period];
}

// Depth for what floats or holds the main thing: a faint ring of the ink and one low, close shadow; a lighter ring alone in the dark.
export function depth(scheme: ColorScheme) {
  return scheme === "dark"
    ? { borderWidth: StyleSheet.hairlineWidth, borderColor: "rgba(255,255,255,0.10)" }
    : {
        borderWidth: StyleSheet.hairlineWidth,
        borderColor: "rgba(26,18,6,0.07)",
        shadowColor: "#1a1206",
        shadowOpacity: 0.08,
        shadowRadius: 10,
        shadowOffset: { width: 0, height: 3 },
        elevation: 2,
      };
}
