import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { ModalTop } from "@/components/ModalTop";
import { Input } from "@/components/ui/Input";
import { RatingInput } from "@/components/ui/RatingInput";
import { useToast } from "@/components/ui/Toast";
import { success } from "@/lib/haptics";
import { readable } from "@/lib/layout";
import { deleteReview, reviewFor, saveReview, STAR_LABEL, TYPE_LABEL } from "@/lib/skin";
import { useStore } from "@/lib/store";
import { space, useThemeColors } from "@/lib/theme";

export default function ReviewScreen() {
  const params = useLocalSearchParams<{ id?: string }>();
  const c = useThemeColors();
  const insets = useSafeAreaInsets();
  const toast = useToast();
  const { state, update } = useStore();
  const product = state.products.find((p) => p.id === params.id);
  const existing = product ? reviewFor(state, product.id) : undefined;
  const [stars, setStars] = useState(existing?.stars ?? 0);
  const [note, setNote] = useState(existing?.note ?? "");
  const [error, setError] = useState("");

  const save = () => {
    if (!product) return;
    const result = saveReview(state, { productId: product.id, stars, note }, new Date());
    if (!result.ok) {
      setError(result.error);
      return;
    }
    update((s) => {
      const again = saveReview(s, { productId: product.id, stars, note }, new Date());
      return again.ok ? again.state : s;
    });
    success();
    toast.show({ message: "Review saved" });
    router.back();
  };

  const remove = () => {
    if (!product) return;
    const before = state;
    update((s) => deleteReview(s, product.id));
    toast.show({ message: "Review removed", action: { label: "Undo", onPress: () => update(() => before) } });
    router.back();
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: c.background }} behavior={Platform.OS === "ios" ? "padding" : "height"}>
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={[
          readable,
          { paddingHorizontal: space.margin, paddingTop: Platform.OS === "ios" ? space.inset : insets.top + space.stack, paddingBottom: space.group },
        ]}
      >
        <ModalTop />
        {product ? (
          <>
            <Text className="text-[13px] font-bold text-muted-foreground" style={{ lineHeight: 18, letterSpacing: 0.6, marginTop: space.stack }}>
              {TYPE_LABEL[product.type].toUpperCase()}
              {product.brand ? `  ·  ${product.brand}` : ""}
            </Text>
            <Text accessibilityRole="header" className="text-[28px] font-extrabold text-foreground" style={{ lineHeight: 34, letterSpacing: -0.6 }}>
              {product.name}
            </Text>

            <View style={{ marginTop: space.group, gap: space.item }}>
              <Text className="text-[17px] font-bold text-foreground" style={{ lineHeight: 22 }}>
                How does it work for you?
              </Text>
              <RatingInput
                value={stars}
                onChange={(v) => {
                  setStars(v);
                  setError("");
                }}
                accessibilityLabel="Your rating"
                size={44}
                gap={12}
                tint={c.primary}
              />
              <Text className="text-[15px] text-muted-foreground" style={{ lineHeight: 20 }}>
                {STAR_LABEL[stars] ?? ""}
              </Text>
            </View>

            <View style={{ marginTop: space.group, gap: space.stack }}>
              <Text className="text-[17px] font-bold text-foreground" style={{ lineHeight: 22 }}>
                Notes
              </Text>
              <Input
                value={note}
                onChangeText={setNote}
                placeholder="What you noticed, how long you've used it"
                placeholderTextColor={c.mutedForeground}
                accessibilityLabel="Notes about this product"
                multiline
                maxLength={500}
                style={{ fontSize: 17, minHeight: 112, textAlignVertical: "top" }}
              />
            </View>

            {error ? (
              <Text accessibilityRole="alert" className="text-[15px] font-semibold text-destructive" style={{ lineHeight: 20, marginTop: space.item }}>
                {error}
              </Text>
            ) : null}
            {existing ? (
              <Pressable accessibilityRole="button" onPress={remove} className="min-h-[52px] justify-center self-start active:opacity-60" style={{ marginTop: space.inset }}>
                <Text className="text-[17px] font-semibold text-destructive">Remove review</Text>
              </Pressable>
            ) : null}
          </>
        ) : (
          <Text className="text-[17px] text-foreground" style={{ lineHeight: 22, marginTop: space.inset }}>
            This product is no longer on your shelf.
          </Text>
        )}
      </ScrollView>
      {product ? (
        <View style={[readable, { paddingHorizontal: space.margin, paddingTop: space.stack, paddingBottom: insets.bottom + space.inset }]}>
          <Pressable accessibilityRole="button" onPress={save} className="min-h-[56px] items-center justify-center rounded-full bg-primary active:opacity-80">
            <Text className="text-[17px] font-bold text-primary-foreground">Save review</Text>
          </Pressable>
        </View>
      ) : null}
    </KeyboardAvoidingView>
  );
}
