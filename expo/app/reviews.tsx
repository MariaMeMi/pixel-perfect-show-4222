import { router } from "expo-router";
import { SymbolView } from "expo-symbols";
import { FlatList, Platform, Pressable, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { ModalTop } from "@/components/ModalTop";
import { readable } from "@/lib/layout";
import { PRODUCT_TYPES, reviewFor, TYPE_LABEL } from "@/lib/skin";
import { useStore } from "@/lib/store";
import { symbolProps } from "@/lib/symbols";
import { hairline, radius, space, useThemeColors } from "@/lib/theme";

export default function ReviewsScreen() {
  const c = useThemeColors();
  const insets = useSafeAreaInsets();
  const { state } = useStore();
  const products = [...state.products].sort((a, b) => PRODUCT_TYPES.indexOf(a.type) - PRODUCT_TYPES.indexOf(b.type) || a.name.localeCompare(b.name));

  return (
    <FlatList
      style={{ flex: 1, backgroundColor: c.background }}
      data={products}
      keyExtractor={(p) => p.id}
      contentContainerStyle={{
        paddingHorizontal: space.inset,
        paddingTop: Platform.OS === "ios" ? space.inset : insets.top + space.stack,
        paddingBottom: insets.bottom + space.group,
      }}
      ListHeaderComponent={
        <View style={[readable, { paddingBottom: space.inset }]}>
          <ModalTop label="Done" />
          <Text accessibilityRole="header" className="text-[28px] font-extrabold text-foreground" style={{ lineHeight: 34, letterSpacing: -0.6, marginTop: space.stack }}>
            Review products
          </Text>
          {products.length > 0 ? (
            <Text className="text-[15px] text-muted-foreground" style={{ lineHeight: 20, marginTop: space.inline }}>
              Rate what's on your shelf. Your reviews stay on this phone.
            </Text>
          ) : null}
        </View>
      }
      ListEmptyComponent={
        <View style={[readable, { gap: space.item }]}>
          <Text className="text-[22px] font-bold text-foreground" style={{ lineHeight: 28 }}>
            Nothing to review yet.
          </Text>
          <Text className="text-[17px] text-muted-foreground" style={{ lineHeight: 22 }}>
            Put the products you use on your shelf, then rate how each one works for you.
          </Text>
          <Pressable
            accessibilityRole="button"
            onPress={() => router.replace("/library")}
            className="mt-stack min-h-[52px] items-center justify-center rounded-full bg-primary active:opacity-80"
          >
            <Text className="text-[17px] font-bold text-primary-foreground">Find a product</Text>
          </Pressable>
        </View>
      }
      renderItem={({ item, index }) => {
        const review = reviewFor(state, item.id);
        const first = index === 0;
        const last = index === products.length - 1;
        return (
          <View style={readable}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`${item.name}, ${review ? `${review.stars} of 5 stars` : "not rated yet"}`}
              onPress={() => router.push({ pathname: "/review", params: { id: item.id } })}
              className="bg-card active:bg-secondary"
              style={[
                { minHeight: 68, paddingHorizontal: space.inset },
                first ? { borderTopLeftRadius: radius.card, borderTopRightRadius: radius.card } : null,
                last ? { borderBottomLeftRadius: radius.card, borderBottomRightRadius: radius.card } : null,
              ]}
            >
              <View style={{ flex: 1, flexDirection: "row", alignItems: "center", gap: space.item, paddingVertical: space.item, borderTopWidth: first ? 0 : hairline, borderColor: c.border }}>
                <View style={{ flex: 1 }}>
                  <Text className="text-[13px] font-semibold text-muted-foreground" style={{ letterSpacing: 0.6 }}>
                    {TYPE_LABEL[item.type].toUpperCase()}
                    {item.brand ? `  ·  ${item.brand}` : ""}
                  </Text>
                  <Text className="text-[17px] font-bold text-foreground" style={{ lineHeight: 22 }}>
                    {item.name}
                  </Text>
                  {review?.note ? (
                    <Text numberOfLines={2} className="text-[15px] text-muted-foreground" style={{ lineHeight: 20 }}>
                      {review.note}
                    </Text>
                  ) : null}
                </View>
                {review ? (
                  <View style={{ flexDirection: "row", gap: 2 }}>
                    {[1, 2, 3, 4, 5].map((n) => (
                      <SymbolView key={n} {...symbolProps(n <= review.stars ? "star.fill" : "star")} size={16} tintColor={n <= review.stars ? c.primary : c.border} />
                    ))}
                  </View>
                ) : (
                  <Text className="text-[15px] font-bold text-primary">Rate</Text>
                )}
              </View>
            </Pressable>
          </View>
        );
      }}
    />
  );
}
