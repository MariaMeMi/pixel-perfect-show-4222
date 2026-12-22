import { DarkTheme, DefaultTheme, type Theme } from "expo-router";
import { colorScheme, useColorScheme } from "nativewind";
import { type ColorValue, DynamicColorIOS, Platform, StyleSheet } from "react-native";

export { innerRadius, radius } from "./radius";

// Spacing steps in pt; the same names as the Tailwind spacing tokens.
export const space = { inline: 4, stack: 8, item: 12, inset: 16, margin: 20, group: 32, pause: 48, hero: 96 } as const;

// One device pixel: the width of every separator line (`border-hairline`, `h-hairline` in classes).
export const hairline = StyleSheet.hairlineWidth;

// RoseaSkin, in the palette Mary chose: deep teal for actions, dusty rose and blush pink for warmth, lavender as
// the accent, on warm ivory. Today is blush pink by day and deep teal at night.
// Hex mirror of the RGB channels in global.css — change a token in both places.
export const palette = {
  light: {
    background: "#f4f2ed",
    foreground: "#1e2621",
    card: "#ffffff",
    cardForeground: "#1e2621",
    primary: "#315c5f",
    primaryForeground: "#ffffff",
    secondary: "#f8dede",
    secondaryForeground: "#1e2621",
    muted: "#e9e6df",
    mutedForeground: "#56625c",
    accent: "#e6e1f7",
    accentForeground: "#4b3a8c",
    destructive: "#b3261e",
    destructiveForeground: "#ffffff",
    border: "#e2dfd8",
    input: "#e9e6df",
  },
  dark: {
    background: "#141a17",
    foreground: "#f4f2ed",
    card: "#1e2621",
    cardForeground: "#f4f2ed",
    primary: "#dbaebc",
    primaryForeground: "#1e2621",
    secondary: "#2a3a3b",
    secondaryForeground: "#f4f2ed",
    muted: "#28312c",
    mutedForeground: "#a9b3ae",
    accent: "#3a3357",
    accentForeground: "#dbd1f8",
    destructive: "#ff8a80",
    destructiveForeground: "#1e2621",
    border: "#36423d",
    input: "#28312c",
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

// Today's ground follows the routine, not the phone's appearance: blush pink in the morning, deep teal at night.
const routinePalette = {
  am: { ground: "#f8dede", ink: "#1e2621", soft: "#4f5d58", line: "rgba(30,38,33,0.14)", fill: "rgba(30,38,33,0.07)", clear: "rgba(248,222,222,0)" },
  pm: { ground: "#315c5f", ink: "#f4f2ed", soft: "#d7dcd2", line: "rgba(244,242,237,0.20)", fill: "rgba(244,242,237,0.12)", clear: "rgba(49,92,95,0)" },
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
