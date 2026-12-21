import { router } from "expo-router";
import { SymbolView } from "expo-symbols";
import type { ReactNode } from "react";
import { FlatList, Pressable, Text, View } from "react-native";

import { useToast } from "@/components/ui/Toast";
import { readable } from "@/lib/layout";
import { clearExamples as withoutExamples, PRODUCT_TYPES, type Product, TYPE_LABEL } from "@/lib/skin";
import { useStore } from "@/lib/store";
import { symbolProps } from "@/lib/symbols";
import { useTabPadding } from "@/lib/tab-padding";
import { depth, hairline, radius, space, useAppColorScheme, useThemeColors } from "@/lib/theme";

/** History's products: the shelf that feeds the routines. `top` is History's title and switch. */
export function ShelfList({ top }: { top: ReactNode }) {
  const { state, update } = useStore();
  const c = useThemeColors();
  const scheme = useAppColorScheme();
  const pad = useTabPadding();
  const toast = useToast();
  const products = [...state.products].sort(
    (a, b) => PRODUCT_TYPES.indexOf(a.type) - PRODUCT_TYPES.indexOf(b.type) || a.name.localeCompare(b.name),
  );

  const clearExamples = () => {
    const before = state;
    update(withoutExamples);
    toast.show({ message: "Examples cleared", action: { label: "Undo", onPress: () => update(() => before) } });
  };

  const title = (
    <View style={[readable, { flexDirection: "row", alignItems: "center", paddingTop: space.inset, marginBottom: space.inset }]}>
      <Text className="flex-1 text-[15px] text-muted-foreground" style={{ lineHeight: 20 }}>
        {products.length === 1 ? "1 product" : `${products.length} products`} in your routines
      </Text>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Add a product"
        onPress={() => router.push("/product")}
        className="h-[44px] w-[44px] items-center justify-center rounded-full bg-primary active:opacity-80"
      >
        <SymbolView {...symbolProps("plus", { weight: "bold" })} size={22} tintColor={c.primaryForeground} />
      </Pressable>
    </View>
  );

  const library = (
    <Pressable
      accessibilityRole="button"
      onPress={() => router.push("/library")}
      className="min-h-[52px] flex-row items-center justify-center rounded-full bg-secondary active:opacity-70"
      style={[readable, { gap: space.stack, marginBottom: space.inset }]}
    >
      <SymbolView {...symbolProps("magnifyingglass")} size={20} tintColor={c.foreground} />
      <Text className="text-[17px] font-bold text-secondary-foreground">Choose from the library</Text>
    </Pressable>
  );

  const footer = state.sample ? (
    <View style={[readable, { flexDirection: "row", alignItems: "center", marginTop: space.inset }]}>
      <Text className="flex-1 text-[15px] text-muted-foreground">These are examples</Text>
      <Pressable accessibilityRole="button" onPress={clearExamples} className="min-h-[44px] justify-center pl-[12px] active:opacity-60">
        <Text className="text-[15px] font-bold text-primary">Clear examples</Text>
      </Pressable>
    </View>
  ) : undefined;

  return (
    <FlatList
      className="flex-1 bg-background"
      data={products}
      keyExtractor={(p) => p.id}
      ListHeaderComponent={<><View style={{ marginHorizontal: -space.inset }}>{top}</View>{title}{library}</>}
      ListFooterComponent={footer}
      ListEmptyComponent={
        <View style={[readable, { gap: space.item, paddingTop: space.group }]}>
          <Text className="text-[22px] font-bold text-foreground" style={{ lineHeight: 28 }}>
            Nothing on your shelf yet.
          </Text>
          <Text className="text-[17px] text-muted-foreground" style={{ lineHeight: 22 }}>
            Add what you use and it appears in your morning or evening routine, in the order to apply it.
          </Text>
          <Pressable
            accessibilityRole="button"
            onPress={() => router.push("/product")}
            className="mt-stack min-h-[52px] items-center justify-center rounded-full bg-primary active:opacity-80"
          >
            <Text className="text-[17px] font-bold text-primary-foreground">Add your first product</Text>
          </Pressable>
        </View>
      }
      renderItem={({ item, index }) => (
        <Row product={item} first={index === 0} last={index === products.length - 1} />
      )}
      contentContainerStyle={{ paddingTop: pad.top, paddingBottom: pad.bottom, paddingHorizontal: space.inset }}
    />
  );

  function Row({ product, first, last }: { product: Product; first: boolean; last: boolean }) {
    const when = product.am && product.pm ? "morning and evening" : product.am ? "morning" : "evening";
    return (
      <View style={readable}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`${product.name}, ${TYPE_LABEL[product.type]}, ${when}`}
          onPress={() => router.push({ pathname: "/product", params: { id: product.id } })}
          className="bg-card active:bg-secondary"
          style={[
            { minHeight: 68, paddingHorizontal: space.inset },
            first ? { borderTopLeftRadius: radius.card, borderTopRightRadius: radius.card } : null,
            last ? { borderBottomLeftRadius: radius.card, borderBottomRightRadius: radius.card } : null,
            first && last ? depth(scheme) : null,
          ]}
        >
          <View
            style={{
              flex: 1,
              flexDirection: "row",
              alignItems: "center",
              gap: space.item,
              paddingVertical: space.item,
              borderTopWidth: first ? 0 : hairline,
              borderColor: c.border,
            }}
          >
           <View style={{ flex: 1 }}>
            <Text className="text-[13px] font-semibold text-muted-foreground" style={{ letterSpacing: 0.6 }}>
              {TYPE_LABEL[product.type].toUpperCase()}
              {product.brand ? `  ·  ${product.brand}` : ""}
            </Text>
            <Text className="text-[17px] font-bold text-foreground" style={{ lineHeight: 22 }}>
              {product.name}
            </Text>
           </View>
            <SymbolView {...symbolProps("sun.max.fill")} size={20} tintColor={product.am ? c.primary : c.border} />
            <SymbolView {...symbolProps("moon.fill")} size={20} tintColor={product.pm ? c.foreground : c.border} />
          </View>
        </Pressable>
      </View>
    );
  }
}
