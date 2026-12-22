import { router } from "expo-router";
import { SymbolView } from "expo-symbols";
import type { ReactNode } from "react";
import { FlatList, Pressable, Text, View } from "react-native";

import { readable } from "@/lib/layout";
import { checkVerdict, type ProductCheck, productChecksOf, scansOf, scoreWord, type SkinScan } from "@/lib/skin";
import { useStore } from "@/lib/store";
import { symbolProps } from "@/lib/symbols";
import { useTabPadding } from "@/lib/tab-padding";
import { hairline, space, useThemeColors } from "@/lib/theme";

type Row = { kind: "skin"; at: string; scan: SkinScan } | { kind: "product"; at: string; check: ProductCheck };

/** History's face scans and product checks together, newest first. `top` is History's title and switch. */
export function ScanList({ top }: { top: ReactNode }) {
  const { state } = useStore();
  const c = useThemeColors();
  const pad = useTabPadding();
  const rows: Row[] = [
    ...scansOf(state).map((scan): Row => ({ kind: "skin", at: scan.at, scan })),
    ...productChecksOf(state).map((check): Row => ({ kind: "product", at: check.at, check })),
  ].sort((a, b) => (a.at < b.at ? 1 : -1));

  return (
    <View className="flex-1 bg-background">
      <FlatList
        data={rows}
        keyExtractor={(r) => (r.kind === "skin" ? r.scan.id : r.check.id)}
        ListHeaderComponent={<View style={{ paddingBottom: space.inset }}>{top}</View>}
        ListEmptyComponent={
          <View style={[readable, { paddingHorizontal: space.margin, paddingTop: space.stack, gap: space.item }]}>
            <Text className="text-[17px] text-muted-foreground" style={{ lineHeight: 22 }}>
              Each skin scan and product check will be kept here.
            </Text>
            <Pressable
              accessibilityRole="button"
              onPress={() => router.push("/skin-scan")}
              className="min-h-[52px] items-center justify-center rounded-full bg-primary active:opacity-80"
            >
              <Text className="text-[17px] font-bold text-primary-foreground">Scan my skin</Text>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              onPress={() => router.push("/product-check")}
              className="min-h-[52px] items-center justify-center rounded-full bg-secondary active:opacity-80"
            >
              <Text className="text-[17px] font-bold text-secondary-foreground">Check a product</Text>
            </Pressable>
          </View>
        }
        renderItem={({ item, index }) => {
          const day = new Date(item.at).toLocaleDateString(undefined, { weekday: "long", day: "numeric", month: "long" });
          const skin = item.kind === "skin" ? item.scan : null;
          const title = skin ? scoreWord(skin.score) : item.kind === "product" ? item.check.productName || "Product check" : "";
          const detail = skin ? day : item.kind === "product" ? `${checkVerdict(item.check)} · ${day}` : day;
          return (
            <View style={[readable, { paddingHorizontal: space.margin }]}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={skin ? `Skin score ${skin.score}, ${title}, ${day}` : `Product check, ${title}, ${detail}`}
                onPress={() =>
                  item.kind === "skin"
                    ? router.push({ pathname: "/scan-result", params: { id: item.scan.id } })
                    : router.push({ pathname: "/product-result", params: { id: item.check.id } })
                }
                className="flex-row items-center active:opacity-60"
                style={[{ minHeight: 68, gap: space.inset, paddingVertical: space.stack }, index > 0 ? { borderTopWidth: hairline, borderColor: c.border } : null]}
              >
                {skin ? (
                  <Text className="text-[28px] font-extrabold text-primary" style={{ width: 52, lineHeight: 34, fontVariant: ["tabular-nums"] }}>
                    {skin.score}
                  </Text>
                ) : (
                  <View style={{ width: 52, alignItems: "flex-start" }}>
                    <SymbolView {...symbolProps("barcode.viewfinder")} size={30} tintColor={c.primary} />
                  </View>
                )}
                <View style={{ flex: 1 }}>
                  <Text className="text-[17px] font-bold text-foreground" style={{ lineHeight: 22 }}>
                    {title}
                  </Text>
                  <Text className="text-[15px] text-muted-foreground" style={{ lineHeight: 20 }}>
                    {detail}
                  </Text>
                </View>
                <SymbolView {...symbolProps("chevron.right")} size={16} tintColor={c.mutedForeground} />
              </Pressable>
            </View>
          );
        }}
        contentContainerStyle={{ paddingTop: pad.top, paddingBottom: pad.bottom }}
      />
    </View>
  );
}
