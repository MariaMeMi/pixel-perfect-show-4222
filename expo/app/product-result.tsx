import { router, useLocalSearchParams } from "expo-router";
import { FlatList, Platform, Pressable, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { ModalTop } from "@/components/ModalTop";
import { useToast } from "@/components/ui/Toast";
import { readable } from "@/lib/layout";
import { checkVerdict, deleteProductCheck, ingredientsToShow, productChecksOf, saveProductCheck } from "@/lib/skin";
import { useStore } from "@/lib/store";
import { hairline, space, useThemeColors } from "@/lib/theme";

const FLAG_WORD = { high: "Worth a look", moderate: "Good to know", none: "" } as const;

export default function ProductResultScreen() {
  const params = useLocalSearchParams<{ id?: string }>();
  const { state, update } = useStore();
  const c = useThemeColors();
  const insets = useSafeAreaInsets();
  const toast = useToast();
  const check = productChecksOf(state).find((p) => p.id === params.id);

  const remove = () => {
    if (!check) return;
    update((s) => deleteProductCheck(s, check.id));
    toast.show({ message: "Product check deleted", action: { label: "Undo", onPress: () => update((s) => saveProductCheck(s, check)) } });
    router.back();
  };

  const flagged = check ? check.ingredients.filter((i) => i.flag !== "none").length : 0;

  return (
    <FlatList
      style={{ flex: 1, backgroundColor: c.background }}
      contentContainerStyle={[
        readable,
        { paddingHorizontal: space.margin, paddingTop: Platform.OS === "ios" ? space.inset : insets.top + space.stack, paddingBottom: insets.bottom + space.group },
      ]}
      data={check ? ingredientsToShow(check) : []}
      keyExtractor={(item) => item.name}
      ListHeaderComponent={
        <View>
          <ModalTop label="Done" />
          {!check ? (
            <Text className="text-[17px] text-muted-foreground" style={{ lineHeight: 22, marginTop: space.inset }}>
              This product check isn't on this phone any more.
            </Text>
          ) : (
            <View style={{ marginTop: space.group }}>
              {check.brand ? (
                <Text className="text-[15px] font-semibold text-muted-foreground" style={{ lineHeight: 20 }}>
                  {check.brand}
                </Text>
              ) : null}
              <Text accessibilityRole="header" className="text-[28px] font-extrabold text-foreground" style={{ lineHeight: 34, letterSpacing: -0.6 }}>
                {check.productName || "Your product"}
              </Text>
              <View
                className={flagged > 0 ? "bg-secondary" : "bg-accent"}
                style={{ borderRadius: 28, padding: space.margin, marginTop: space.inset, gap: space.stack }}
              >
                <Text className={flagged > 0 ? "text-[22px] font-extrabold text-secondary-foreground" : "text-[22px] font-extrabold text-accent-foreground"} style={{ lineHeight: 28 }}>
                  {checkVerdict(check)}
                </Text>
                {check.summary ? (
                  <Text className={flagged > 0 ? "text-[17px] text-secondary-foreground" : "text-[17px] text-accent-foreground"} style={{ lineHeight: 24 }}>
                    {check.summary}
                  </Text>
                ) : null}
              </View>
              <Text className="text-[13px] font-bold text-muted-foreground" style={{ letterSpacing: 1.2, marginTop: space.group, marginBottom: space.stack }}>
                INGREDIENTS
              </Text>
            </View>
          )}
        </View>
      }
      renderItem={({ item, index }) => (
        <View
          accessible
          accessibilityLabel={item.flag === "none" ? item.name : `${item.name}. ${FLAG_WORD[item.flag]}. ${item.reason}`}
          style={[{ paddingVertical: space.item, gap: space.inline }, index > 0 ? { borderTopWidth: hairline, borderColor: c.border } : null]}
        >
          <View style={{ flexDirection: "row", alignItems: "center", gap: space.stack }}>
            <Text className={item.flag === "none" ? "flex-1 text-[17px] text-foreground" : "flex-1 text-[17px] font-bold text-foreground"} style={{ lineHeight: 22 }}>
              {item.name}
            </Text>
            {item.flag === "none" ? null : (
              <View className={item.flag === "high" ? "bg-destructive" : "bg-accent"} style={{ borderRadius: 12, paddingHorizontal: 10, paddingVertical: 4 }}>
                <Text className={item.flag === "high" ? "text-[13px] font-bold text-destructive-foreground" : "text-[13px] font-bold text-accent-foreground"}>
                  {FLAG_WORD[item.flag]}
                </Text>
              </View>
            )}
          </View>
          {item.reason ? (
            <Text className="text-[15px] text-muted-foreground" style={{ lineHeight: 20 }}>
              {item.reason}
            </Text>
          ) : null}
        </View>
      )}
      ListFooterComponent={
        check ? (
          <View style={{ marginTop: space.group }}>
            <Text className="text-[13px] text-muted-foreground" style={{ lineHeight: 18 }}>
              {check.source === "barcode"
                ? "Ingredient list from Open Beauty Facts, a public database; check it against the pack, as recipes change. "
                : "Read from your photo; check it against the pack. "}
              General information about ingredients, not medical advice.
            </Text>
            <Pressable accessibilityRole="button" onPress={remove} className="min-h-[52px] items-center justify-center active:opacity-60" style={{ marginTop: space.stack }}>
              <Text className="text-[17px] font-semibold text-destructive">Delete product check</Text>
            </Pressable>
          </View>
        ) : undefined
      }
    />
  );
}
