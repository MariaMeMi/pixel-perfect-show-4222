import { router } from "expo-router";
import { FlatList, Platform, Pressable, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { LibraryRow } from "@/components/LibraryRow";
import { ModalTop } from "@/components/ModalTop";
import { readable } from "@/lib/layout";
import { savedOf } from "@/lib/skin";
import { useStore } from "@/lib/store";
import { space, useThemeColors } from "@/lib/theme";

export default function SavedScreen() {
  const c = useThemeColors();
  const insets = useSafeAreaInsets();
  const { state } = useStore();
  const saved = savedOf(state);

  return (
    <FlatList
      style={{ flex: 1, backgroundColor: c.background }}
      data={saved}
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
            Saved products
          </Text>
          {saved.length > 0 ? (
            <Text className="text-[15px] text-muted-foreground" style={{ lineHeight: 20, marginTop: space.inline }}>
              Tap a product to put it on your shelf.
            </Text>
          ) : null}
        </View>
      }
      ListEmptyComponent={
        <View style={[readable, { gap: space.item }]}>
          <Text className="text-[22px] font-bold text-foreground" style={{ lineHeight: 28 }}>
            Nothing saved yet.
          </Text>
          <Text className="text-[17px] text-muted-foreground" style={{ lineHeight: 22 }}>
            Tap the bookmark beside a product in the library to keep it here for later.
          </Text>
          <Pressable
            accessibilityRole="button"
            onPress={() => router.replace("/library")}
            className="mt-stack min-h-[52px] items-center justify-center rounded-full bg-primary active:opacity-80"
          >
            <Text className="text-[17px] font-bold text-primary-foreground">Browse the library</Text>
          </Pressable>
        </View>
      }
      renderItem={({ item, index }) => <LibraryRow item={item} first={index === 0} last={index === saved.length - 1} />}
    />
  );
}
