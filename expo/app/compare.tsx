import { router } from "expo-router";
import { SymbolView } from "expo-symbols";
import { FlatList, Platform, Pressable, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { ModalTop } from "@/components/ModalTop";
import { tick } from "@/lib/haptics";
import { readable } from "@/lib/layout";
import { compareChecks, comparedChecks, type ProductCheck, productChecksOf, setCompared } from "@/lib/skin";
import { useStore } from "@/lib/store";
import { symbolProps } from "@/lib/symbols";
import { hairline, radius, space, useThemeColors } from "@/lib/theme";

const MAX_SHOWN = 12;
const title = (check: ProductCheck) => check.productName || "Unnamed product";

export default function CompareScreen() {
  const c = useThemeColors();
  const insets = useSafeAreaInsets();
  const { state, update } = useStore();
  const checks = productChecksOf(state);
  const pair = comparedChecks(state);

  // Choosing a third product swaps out the one chosen longest ago.
  const choose = (id: string) => {
    if (!pair || pair.some((p) => p.id === id)) return;
    tick();
    update((s) => setCompared(s, pair[1].id, id));
  };

  const names = (label: string, items: string[]) =>
    items.length === 0 ? null : (
      <View style={{ gap: space.inline }}>
        <Text className="text-[15px] font-bold text-card-foreground" style={{ lineHeight: 20 }}>
          {label} ({items.length})
        </Text>
        <Text className="text-[15px] text-muted-foreground" style={{ lineHeight: 22 }}>
          {items.slice(0, MAX_SHOWN).join(", ")}
          {items.length > MAX_SHOWN ? `, and ${items.length - MAX_SHOWN} more` : ""}
        </Text>
      </View>
    );

  const result = () => {
    if (!pair) return null;
    const [a, b] = pair;
    const diff = compareChecks(a, b);
    const verdict =
      diff.fewer === "same"
        ? "Both have the same number of ingredients to look at."
        : `${title(diff.fewer === "a" ? a : b)} has fewer ingredients to look at.`;
    return (
      <View className="bg-card" style={{ borderRadius: radius.hero, padding: space.margin, gap: space.inset, marginTop: space.inset }}>
        <View style={{ flexDirection: "row", gap: space.inset }}>
          {[
            { check: a, flagged: diff.flaggedA },
            { check: b, flagged: diff.flaggedB },
          ].map(({ check, flagged }) => (
            <View key={check.id} style={{ flex: 1, gap: space.inline }} accessible accessibilityLabel={`${title(check)}, ${flagged} of ${check.ingredients.length} ingredients to look at`}>
              <Text className="text-[34px] font-extrabold text-primary" style={{ lineHeight: 41, letterSpacing: -0.8, fontVariant: ["tabular-nums"] }}>
                {flagged}
              </Text>
              <Text className="text-[13px] text-muted-foreground" style={{ lineHeight: 18 }}>
                of {check.ingredients.length} to look at
              </Text>
              <Text numberOfLines={3} className="text-[17px] font-bold text-card-foreground" style={{ lineHeight: 22 }}>
                {title(check)}
              </Text>
              {check.brand ? (
                <Text numberOfLines={1} className="text-[15px] text-muted-foreground" style={{ lineHeight: 20 }}>
                  {check.brand}
                </Text>
              ) : null}
            </View>
          ))}
        </View>
        <Text className="text-[17px] font-bold text-card-foreground" style={{ lineHeight: 22 }}>
          {verdict}
        </Text>
        {names("In both", diff.shared)}
        {names(`Only in ${title(a)}`, diff.onlyA)}
        {names(`Only in ${title(b)}`, diff.onlyB)}
        <Text className="text-[13px] text-muted-foreground" style={{ lineHeight: 18 }}>
          A guide from the ingredient lists, not medical advice.
        </Text>
      </View>
    );
  };

  return (
    <FlatList
      style={{ flex: 1, backgroundColor: c.background }}
      data={pair ? checks : []}
      keyExtractor={(check) => check.id}
      contentContainerStyle={{
        paddingHorizontal: space.inset,
        paddingTop: Platform.OS === "ios" ? space.inset : insets.top + space.stack,
        paddingBottom: insets.bottom + space.group,
      }}
      ListHeaderComponent={
        <View style={[readable, { paddingBottom: space.inset }]}>
          <ModalTop label="Done" />
          <Text accessibilityRole="header" className="text-[28px] font-extrabold text-foreground" style={{ lineHeight: 34, letterSpacing: -0.6, marginTop: space.stack }}>
            Compare products
          </Text>
          {result()}
          {pair ? (
            <Text className="text-[15px] text-muted-foreground" style={{ lineHeight: 20, marginTop: space.group }}>
              Tap another checked product to compare it.
            </Text>
          ) : null}
        </View>
      }
      ListEmptyComponent={
        <View style={[readable, { gap: space.item }]}>
          <Text className="text-[22px] font-bold text-foreground" style={{ lineHeight: 28 }}>
            {checks.length === 1 ? "Check one more product to compare." : "Check two products to compare them."}
          </Text>
          <Text className="text-[17px] text-muted-foreground" style={{ lineHeight: 22 }}>
            Scan each product's barcode or ingredient list, then see them side by side here.
          </Text>
          <Pressable
            accessibilityRole="button"
            onPress={() => router.replace("/product-check")}
            className="mt-stack min-h-[52px] items-center justify-center rounded-full bg-primary active:opacity-80"
          >
            <Text className="text-[17px] font-bold text-primary-foreground">Check a product</Text>
          </Pressable>
        </View>
      }
      renderItem={({ item, index }) => {
        const selected = Boolean(pair?.some((p) => p.id === item.id));
        const first = index === 0;
        const last = index === checks.length - 1;
        return (
          <View style={readable}>
            <Pressable
              accessibilityRole="button"
              accessibilityState={{ selected }}
              accessibilityLabel={`${title(item)}${selected ? ", being compared" : ""}`}
              onPress={() => choose(item.id)}
              className="bg-card active:bg-secondary"
              style={[
                { minHeight: 60, paddingHorizontal: space.inset },
                first ? { borderTopLeftRadius: radius.card, borderTopRightRadius: radius.card } : null,
                last ? { borderBottomLeftRadius: radius.card, borderBottomRightRadius: radius.card } : null,
              ]}
            >
              <View style={{ flex: 1, flexDirection: "row", alignItems: "center", gap: space.item, paddingVertical: space.item, borderTopWidth: first ? 0 : hairline, borderColor: c.border }}>
                <View style={{ flex: 1 }}>
                  <Text className="text-[17px] font-bold text-foreground" style={{ lineHeight: 22 }}>
                    {title(item)}
                  </Text>
                  {item.brand ? (
                    <Text className="text-[15px] text-muted-foreground" style={{ lineHeight: 20 }}>
                      {item.brand}
                    </Text>
                  ) : null}
                </View>
                <SymbolView {...symbolProps(selected ? "checkmark.circle.fill" : "circle")} size={24} tintColor={selected ? c.primary : c.border} />
              </View>
            </Pressable>
          </View>
        );
      }}
    />
  );
}
