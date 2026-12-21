import { router } from "expo-router";
import { SymbolView } from "expo-symbols";
import { Platform, Pressable, ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { readable } from "@/lib/layout";
import { symbolProps } from "@/lib/symbols";
import { radius, space, useThemeColors } from "@/lib/theme";

export default function ScanScreen() {
  const c = useThemeColors();
  const insets = useSafeAreaInsets();

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: c.background }}
      contentContainerStyle={[
        readable,
        { paddingHorizontal: space.margin, paddingTop: Platform.OS === "ios" ? space.inset : insets.top + space.stack, paddingBottom: insets.bottom + space.group },
      ]}
    >
      <Pressable accessibilityRole="button" onPress={() => router.back()} className="min-h-[44px] min-w-[44px] justify-center self-start active:opacity-60">
        <Text className="text-[17px] text-primary">Cancel</Text>
      </Pressable>
      <Text accessibilityRole="header" className="text-[28px] font-extrabold text-foreground" style={{ lineHeight: 34, letterSpacing: -0.6, marginTop: space.stack }}>
        What are you checking?
      </Text>

      <View style={{ gap: space.item, marginTop: space.inset }}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Check my skin"
          onPress={() => router.replace("/checkin")}
          className="bg-secondary active:opacity-80"
          style={{ borderRadius: radius.hero, padding: space.margin, minHeight: 148, justifyContent: "space-between", gap: space.margin }}
        >
          <SymbolView {...symbolProps("camera")} size={30} tintColor={c.primary} />
          <View>
            <Text className="text-[22px] font-extrabold text-secondary-foreground" style={{ lineHeight: 28 }}>
              Check my skin
            </Text>
            <Text className="text-[15px] text-secondary-foreground" style={{ lineHeight: 20, opacity: 0.75 }}>
              Take a photo and note how your skin feels today.
            </Text>
          </View>
        </Pressable>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Find a product"
          onPress={() => router.replace("/library")}
          className="bg-accent active:opacity-80"
          style={{ borderRadius: radius.hero, padding: space.margin, minHeight: 148, justifyContent: "space-between", gap: space.margin }}
        >
          <SymbolView {...symbolProps("magnifyingglass")} size={30} tintColor={c.accentForeground} />
          <View>
            <Text className="text-[22px] font-extrabold text-accent-foreground" style={{ lineHeight: 28 }}>
              Find a product
            </Text>
            <Text className="text-[15px] text-accent-foreground" style={{ lineHeight: 20, opacity: 0.8 }}>
              Search the library and put it on your shelf.
            </Text>
          </View>
        </Pressable>
      </View>
    </ScrollView>
  );
}
