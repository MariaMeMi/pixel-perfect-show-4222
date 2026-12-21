import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Chip } from "@/components/Chip";
import { Toggle } from "@/components/native";
import { Input } from "@/components/ui/Input";
import { useToast } from "@/components/ui/Toast";
import { readable } from "@/lib/layout";
import { deleteProduct, PRODUCT_TYPES, type ProductType, saveProduct, TYPE_LABEL } from "@/lib/skin";
import { useStore } from "@/lib/store";
import { space, useThemeColors } from "@/lib/theme";

export default function ProductScreen() {
  const params = useLocalSearchParams<{ id?: string; period?: string }>();
  const { state, update } = useStore();
  const c = useThemeColors();
  const insets = useSafeAreaInsets();
  const toast = useToast();
  const existing = state.products.find((p) => p.id === params.id);

  const [id] = useState(() => existing?.id ?? `p-${Date.now().toString(36)}`);
  const [name, setName] = useState(existing?.name ?? "");
  const [brand, setBrand] = useState(existing?.brand ?? "");
  const [type, setType] = useState<ProductType>(existing?.type ?? "moisturiser");
  const [am, setAm] = useState(existing?.am ?? params.period !== "pm");
  const [pm, setPm] = useState(existing?.pm ?? params.period !== "am");
  const [error, setError] = useState("");

  const save = () => {
    const input = { id, name, brand, type, am, pm };
    const result = saveProduct(state, input);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    update((s) => {
      const saved = saveProduct(s, input);
      return saved.ok ? saved.state : s;
    });
    toast.show({ message: existing ? "Product updated" : "Added to your shelf", symbol: "checkmark.circle.fill" });
    router.back();
  };

  const remove = () => {
    if (!existing) return;
    update((s) => deleteProduct(s, existing.id));
    toast.show({
      message: `${existing.name} removed`,
      action: {
        label: "Undo",
        onPress: () =>
          update((s) => {
            const restored = saveProduct(s, existing);
            return restored.ok ? restored.state : s;
          }),
      },
    });
    router.back();
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: c.background }} behavior={Platform.OS === "ios" ? "padding" : "height"}>
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={[
          readable,
          { paddingHorizontal: space.margin, paddingTop: Platform.OS === "ios" ? space.inset : insets.top + space.stack, paddingBottom: insets.bottom + space.group },
        ]}
      >
        <Pressable accessibilityRole="button" onPress={() => router.back()} className="min-h-[44px] min-w-[44px] justify-center self-start active:opacity-60">
          <Text className="text-[17px] text-primary">Cancel</Text>
        </Pressable>
        <Text accessibilityRole="header" className="text-[28px] font-extrabold text-foreground" style={{ lineHeight: 34, letterSpacing: -0.6, marginTop: space.stack }}>
          {existing ? "Edit product" : "New product"}
        </Text>

        <View style={{ gap: space.item, marginTop: space.inset }}>
          <Input
            value={name}
            onChangeText={(v) => {
              setName(v);
              setError("");
            }}
            placeholder="Product name"
            placeholderTextColor={c.mutedForeground}
            accessibilityLabel="Product name"
            autoFocus={!existing}
            autoCapitalize="words"
            returnKeyType="next"
            maxLength={60}
            style={{ fontSize: 17 }}
          />
          <Input
            value={brand}
            onChangeText={setBrand}
            placeholder="Brand (optional)"
            placeholderTextColor={c.mutedForeground}
            accessibilityLabel="Brand"
            autoCapitalize="words"
            maxLength={40}
            style={{ fontSize: 17 }}
          />
        </View>

        <Text className="text-[17px] font-bold text-foreground" style={{ marginTop: space.group, marginBottom: space.item }}>
          What it is
        </Text>
        <View className="flex-row flex-wrap" style={{ gap: space.stack }}>
          {PRODUCT_TYPES.map((t) => (
            <Chip key={t} label={TYPE_LABEL[t]} selected={type === t} onPress={() => setType(t)} />
          ))}
        </View>

        <Text className="text-[17px] font-bold text-foreground" style={{ marginTop: space.group, marginBottom: space.stack }}>
          When you use it
        </Text>
        <View className="rounded-card bg-card" style={{ paddingHorizontal: space.inset, paddingVertical: space.inline }}>
          <Toggle
            label="Morning"
            value={am}
            onChange={(v) => {
              setAm(v);
              setError("");
            }}
          />
          <Toggle
            label="Evening"
            value={pm}
            onChange={(v) => {
              setPm(v);
              setError("");
            }}
          />
        </View>

        {error ? (
          <Text accessibilityRole="alert" className="text-[15px] font-semibold text-destructive" style={{ marginTop: space.item }}>
            {error}
          </Text>
        ) : null}

        <Pressable
          accessibilityRole="button"
          onPress={save}
          className="min-h-[52px] items-center justify-center rounded-full bg-primary active:opacity-80"
          style={{ marginTop: space.group }}
        >
          <Text className="text-[17px] font-bold text-primary-foreground">{existing ? "Save changes" : "Add to shelf"}</Text>
        </Pressable>
        {existing ? (
          <Pressable accessibilityRole="button" onPress={remove} className="min-h-[52px] items-center justify-center active:opacity-60" style={{ marginTop: space.stack }}>
            <Text className="text-[17px] font-semibold text-destructive">Remove from shelf</Text>
          </Pressable>
        ) : null}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
