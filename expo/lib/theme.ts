import { DarkTheme, DefaultTheme, type Theme } from "expo-router";
import { colorScheme, useColorScheme } from "nativewind";
import { type ColorValue, DynamicColorIOS, Platform, StyleSheet } from "react-native";

export { innerRadius, radius } from "./radius";

// Spacing steps in pt; the same names as the Tailwind spacing tokens.
export const space = { inline: 4, stack: 8, item: 12, inset: 16, margin: 20, group: 32, pause: 48, hero: 96 } as const;

// One device pixel: the width of every separator line (`border-hairline`, `h-hairline` in classes).
export const hairline = StyleSheet.hairlineWidth;

// RoseaSkin, in the clinical look Mary chose: deep teal for actions on clean cool white and grey, with dusty rose
// kept as the one small accent. Today is cool white by day and deep teal at night.
// Hex mirror of the RGB channels in global.css — change a token in both places.
export const palette = {
  light: {
    background: "#f4f5f7",
    foreground: "#1e2621",
    card: "#ffffff",
    cardForeground: "#1e2621",
    primary: "#315c5f",
    primaryForeground: "#ffffff",
    secondary: "#e4eaeb",
    secondaryForeground: "#1e2621",
    muted: "#e6eaec",
    mutedForeground: "#56626a",
    accent: "#f6e4ea",
    accentForeground: "#7a3f52",
    destructive: "#b3261e",
    destructiveForeground: "#ffffff",
    border: "#dde2e5",
    input: "#e6eaec",
  },
  dark: {
    background: "#12181a",
    foreground: "#f4f5f7",
    card: "#1b2326",
    cardForeground: "#f4f5f7",
    primary: "#86c0c4",
    primaryForeground: "#0f1719",
    secondary: "#253133",
    secondaryForeground: "#f4f5f7",
    muted: "#232c2f",
    mutedForeground: "#a5b0b3",
    accent: "#3a2a31",
    accentForeground: "#dbaebc",
    destructive: "#ff8a80",
    destructiveForeground: "#1e2621",
    border: "#334043",
    input: "#232c2f",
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

// Today's ground follows the routine, not the phone's appearance: cool white in the morning, deep teal at night.
const routinePalette = {
  am: { ground: "#f4f5f7", ink: "#1e2621", soft: "#56626a", line: "rgba(30,38,33,0.12)", fill: "rgba(49,92,95,0.09)", clear: "rgba(244,245,247,0)" },
  pm: { ground: "#315c5f", ink: "#f4f5f7", soft: "#d5dfe0", line: "rgba(244,242,237,0.20)", fill: "rgba(244,242,237,0.12)", clear: "rgba(49,92,95,0)" },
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
        borderColor: "rgba(30,38,33,0.07)",
        shadowColor: "#1e2621",
        shadowOpacity: 0.08,
        shadowRadius: 10,
        shadowOffset: { width: 0, height: 3 },
        elevation: 2,
      };
}
