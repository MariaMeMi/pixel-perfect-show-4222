import { router } from "expo-router";
import { useCallback, useEffect, useRef, useState } from "react";
import { ActivityIndicator, FlatList, KeyboardAvoidingView, Platform, Pressable, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { LibraryRow } from "@/components/LibraryRow";
import { Input } from "@/components/ui/Input";
import { searchLibraryProducts, type SearchLibraryProductsOutput } from "@/lib/api.gen";
import { readable } from "@/lib/layout";
import { BackendUnavailableError } from "@/lib/lovable-api";
import { radius, space, useThemeColors } from "@/lib/theme";

type Item = SearchLibraryProductsOutput["products"][number];

export default function LibraryScreen() {
  const c = useThemeColors();
  const insets = useSafeAreaInsets();
  const [text, setText] = useState("");
  const [q, setQ] = useState("");
  const [items, setItems] = useState<Item[]>([]);
  const [nextOffset, setNextOffset] = useState<number | null>(null);
  const [status, setStatus] = useState<"loading" | "ready" | "failed" | "unavailable">("loading");
  const [loadingMore, setLoadingMore] = useState(false);
  // Only the newest search may fill the list.
  const request = useRef(0);

  useEffect(() => {
    const timer = setTimeout(() => setQ(text.trim()), 300);
    return () => clearTimeout(timer);
  }, [text]);

  const load = useCallback((query: string) => {
    const id = ++request.current;
    setStatus("loading");
    searchLibraryProducts(query ? { q: query } : {})
      .then((page) => {
        if (id !== request.current) return;
        setItems(page.products);
        setNextOffset(page.nextOffset);
        setStatus("ready");
      })
      .catch((error: unknown) => {
        if (id !== request.current) return;
        setStatus(error instanceof BackendUnavailableError ? "unavailable" : "failed");
      });
  }, []);

  useEffect(() => load(q), [q, load]);

  const loadMore = () => {
    if (status !== "ready" || loadingMore || nextOffset === null) return;
    const id = request.current;
    setLoadingMore(true);
    searchLibraryProducts(q ? { q, offset: nextOffset } : { offset: nextOffset })
      .then((page) => {
        if (id !== request.current) return;
        // A product listed twice by Rose AI can straddle two pages; keep the first.
        setItems((current) => [
          ...current,
          ...page.products.filter((p) => !current.some((have) => have.id === p.id || (have.name === p.name && have.brand === p.brand && have.type === p.type))),
        ]);
        setNextOffset(page.nextOffset);
      })
      .catch(() => {
        // The list so far stays; reaching the end again retries.
      })
      .finally(() => setLoadingMore(false));
  };

  const header = (
    <View style={[readable, { paddingBottom: space.inset }]}>
      <Pressable accessibilityRole="button" onPress={() => router.back()} className="min-h-[44px] min-w-[44px] justify-center self-start active:opacity-60">
        <Text className="text-[17px] font-semibold text-primary">Done</Text>
      </Pressable>
      <Text accessibilityRole="header" className="text-[28px] font-extrabold text-foreground" style={{ lineHeight: 34, letterSpacing: -0.6, marginTop: space.stack }}>
        Product library
      </Text>
      <Text className="text-[15px] text-muted-foreground" style={{ lineHeight: 20, marginTop: space.inline }}>
        From Rose AI. Tap a product to put it on your shelf, or the bookmark to save it for later.
      </Text>
      <Input
        value={text}
        onChangeText={setText}
        placeholder="Search by name or brand"
        placeholderTextColor={c.mutedForeground}
        accessibilityLabel="Search the library"
        autoCorrect={false}
        returnKeyType="search"
        maxLength={60}
        style={{ fontSize: 17, marginTop: space.inset }}
      />
    </View>
  );

  const empty =
    status === "loading" ? (
      <View style={[readable, { gap: space.stack }]} accessibilityLabel="Loading products">
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <View key={i} className="bg-card" style={{ minHeight: 68, borderRadius: radius.card, padding: space.inset, gap: space.stack }}>
            <View className="bg-muted" style={{ height: 12, width: "35%", borderRadius: 6 }} />
            <View className="bg-muted" style={{ height: 16, width: "70%", borderRadius: 8 }} />
          </View>
        ))}
      </View>
    ) : status === "ready" ? (
      <View style={[readable, { gap: space.stack, paddingTop: space.inset }]}>
        <Text className="text-[20px] font-bold text-foreground">No products match.</Text>
        <Text className="text-[17px] text-muted-foreground" style={{ lineHeight: 22 }}>
          Try a shorter search, or add it yourself.
        </Text>
        <Pressable accessibilityRole="button" onPress={() => router.replace("/product")} className="min-h-[44px] justify-center self-start active:opacity-60">
          <Text className="text-[17px] font-bold text-primary">Add my own product</Text>
        </Pressable>
      </View>
    ) : (
      <View style={[readable, { gap: space.stack, paddingTop: space.inset }]}>
        <Text accessibilityRole="alert" className="text-[20px] font-bold text-foreground">
          {status === "unavailable" ? "The library isn't available in this preview." : "The product library didn't load."}
        </Text>
        <Text className="text-[17px] text-muted-foreground" style={{ lineHeight: 22 }}>
          {status === "unavailable" ? "You can still add your own products." : "Check your connection and try again."}
        </Text>
        {status === "failed" ? (
          <Pressable accessibilityRole="button" onPress={() => load(q)} className="min-h-[44px] justify-center self-start active:opacity-60">
            <Text className="text-[17px] font-bold text-primary">Try again</Text>
          </Pressable>
        ) : null}
      </View>
    );

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: c.background }} behavior={Platform.OS === "ios" ? "padding" : "height"}>
      <FlatList
        data={status === "ready" ? items : []}
        keyExtractor={(item) => item.id}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        ListHeaderComponent={header}
        ListEmptyComponent={empty}
        ListFooterComponent={loadingMore ? <ActivityIndicator color={c.primary} style={{ marginTop: space.inset }} /> : undefined}
        onEndReached={loadMore}
        onEndReachedThreshold={0.6}
        contentContainerStyle={{
          paddingHorizontal: space.inset,
          paddingTop: Platform.OS === "ios" ? space.inset : insets.top + space.stack,
          paddingBottom: insets.bottom + space.group,
        }}
        renderItem={({ item, index }) => (
          <LibraryRow item={item} first={index === 0} last={index === items.length - 1} unchecked={!item.checked} />
        )}
      />
    </KeyboardAvoidingView>
  );
}
