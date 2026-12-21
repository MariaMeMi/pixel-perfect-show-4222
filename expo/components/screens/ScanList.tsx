import { router } from "expo-router";
import { SymbolView } from "expo-symbols";
import type { ReactNode } from "react";
import { FlatList, Pressable, Text, View } from "react-native";

import { readable } from "@/lib/layout";
import { scansOf, scoreWord } from "@/lib/skin";
import { useStore } from "@/lib/store";
import { symbolProps } from "@/lib/symbols";
import { useTabPadding } from "@/lib/tab-padding";
import { hairline, space, useThemeColors } from "@/lib/theme";

/** History's face scans, newest first. `top` is History's title and switch. */
export function ScanList({ top }: { top: ReactNode }) {
  const { state } = useStore();
  const c = useThemeColors();
  const pad = useTabPadding();
  const scans = scansOf(state);

  return (
    <View className="flex-1 bg-background">
      <FlatList
        data={scans}
        keyExtractor={(s) => s.id}
        ListHeaderComponent={<View style={{ paddingBottom: space.inset }}>{top}</View>}
        ListEmptyComponent={
          <View style={[readable, { paddingHorizontal: space.margin, paddingTop: space.stack, gap: space.item }]}>
            <Text className="text-[17px] text-muted-foreground" style={{ lineHeight: 22 }}>
              Each skin scan and its score will be kept here.
            </Text>
            <Pressable
              accessibilityRole="button"
              onPress={() => router.push("/skin-scan")}
              className="min-h-[52px] items-center justify-center rounded-full bg-primary active:opacity-80"
            >
              <Text className="text-[17px] font-bold text-primary-foreground">Scan my skin</Text>
            </Pressable>
          </View>
        }
        renderItem={({ item, index }) => (
          <View style={[readable, { paddingHorizontal: space.margin }]}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`Skin score ${item.score}, ${scoreWord(item.score)}, ${new Date(item.at).toLocaleDateString(undefined, { day: "numeric", month: "long" })}`}
              onPress={() => router.push({ pathname: "/scan-result", params: { id: item.id } })}
              className="flex-row items-center active:opacity-60"
              style={[{ minHeight: 68, gap: space.inset }, index > 0 ? { borderTopWidth: hairline, borderColor: c.border } : null]}
            >
              <Text className="text-[28px] font-extrabold text-primary" style={{ width: 52, lineHeight: 34, fontVariant: ["tabular-nums"] }}>
                {item.score}
              </Text>
              <View style={{ flex: 1 }}>
                <Text className="text-[17px] font-bold text-foreground" style={{ lineHeight: 22 }}>
                  {scoreWord(item.score)}
                </Text>
                <Text className="text-[15px] text-muted-foreground" style={{ lineHeight: 20 }}>
                  {new Date(item.at).toLocaleDateString(undefined, { weekday: "long", day: "numeric", month: "long" })}
                </Text>
              </View>
              <SymbolView {...symbolProps("chevron.right")} size={16} tintColor={c.mutedForeground} />
            </Pressable>
          </View>
        )}
        contentContainerStyle={{ paddingTop: pad.top, paddingBottom: pad.bottom }}
      />
    </View>
  );
}
