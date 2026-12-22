import { router } from "expo-router";
import { SymbolView } from "expo-symbols";
import { Platform, Pressable, ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { ModalTop } from "@/components/ModalTop";
import { readable } from "@/lib/layout";
import { ROUTINE_STARTERS } from "@/lib/skin";
import { useStore } from "@/lib/store";
import { symbolProps } from "@/lib/symbols";
import { radius, space, useThemeColors } from "@/lib/theme";

export default function StartersScreen() {
  const c = useThemeColors();
  const insets = useSafeAreaInsets();
  const { state } = useStore();

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: c.background }}
      contentContainerStyle={[
        readable,
        { paddingHorizontal: space.margin, paddingTop: Platform.OS === "ios" ? space.inset : insets.top + space.stack, paddingBottom: insets.bottom + space.group },
      ]}
    >
      <ModalTop />
      <Text accessibilityRole="header" className="text-[28px] font-extrabold text-foreground" style={{ lineHeight: 34, letterSpacing: -0.6, marginTop: space.stack }}>
        Routine starters
      </Text>
      <Text className="text-[17px] text-muted-foreground" style={{ lineHeight: 22, marginTop: space.inline }}>
        Choose what you want for your skin and we'll put a morning and evening routine together.
      </Text>

      <View style={{ gap: space.item, marginTop: space.inset }}>
        {ROUTINE_STARTERS.map((starter) => {
          const own = starter.key === "foryou";
          return (
            <Pressable
              key={starter.key}
              accessibilityRole="button"
              accessibilityLabel={`${starter.title}, ${starter.who}`}
              onPress={() => router.replace({ pathname: "/build-routine", params: { starter: starter.key } })}
              className={own ? "bg-primary active:opacity-80" : "bg-card active:opacity-80"}
              style={{ borderRadius: radius.hero, padding: space.margin, flexDirection: "row", alignItems: "center", gap: space.inset }}
            >
              <View style={{ flex: 1, gap: space.inline }}>
                <Text className={own ? "text-[13px] font-bold text-primary-foreground" : "text-[13px] font-bold text-primary"} style={{ lineHeight: 18, letterSpacing: 0.6 }}>
                  {(own && !state.profile ? "Take the skin quiz first" : starter.who).toUpperCase()}
                </Text>
                <Text className={own ? "text-[22px] font-extrabold text-primary-foreground" : "text-[22px] font-extrabold text-card-foreground"} style={{ lineHeight: 28 }}>
                  {starter.title}
                </Text>
                <Text className={own ? "text-[15px] text-primary-foreground" : "text-[15px] text-muted-foreground"} style={{ lineHeight: 20 }}>
                  {starter.blurb}
                </Text>
              </View>
              <SymbolView {...symbolProps("chevron.right")} size={16} tintColor={own ? c.primaryForeground : c.mutedForeground} />
            </Pressable>
          );
        })}
      </View>
    </ScrollView>
  );
}
