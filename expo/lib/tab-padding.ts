import { Platform } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useTabBarClearance } from "@/components/floating-tab-bar";

/**
 * Top and bottom room a tab screen's scroll content needs. iPhone's tab bar insets content itself, unless the screen
 * runs full bleed under the status bar (`fullBleed`), which then clears both bars on its own.
 */
export function useTabPadding(fullBleed = false): { top: number; bottom: number } {
  const insets = useSafeAreaInsets();
  const floating = useTabBarClearance();
  if (Platform.OS === "ios") return fullBleed ? { top: insets.top, bottom: insets.bottom + 96 } : { top: 0, bottom: 0 };
  if (Platform.OS === "android") return { top: insets.top, bottom: (fullBleed ? insets.bottom : 0) + 88 };
  return { top: insets.top, bottom: floating + 16 };
}
