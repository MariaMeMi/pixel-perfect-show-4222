import { router } from "expo-router";
import { SymbolView } from "expo-symbols";
import { useEffect, useState } from "react";
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { askForBarcodeCamera, BarcodeCamera } from "@/components/BarcodeCamera";
import { ModalTop } from "@/components/ModalTop";
import { Input } from "@/components/ui/Input";
import { requestMessage } from "@/lib/account";
import { ApiError, checkProduct } from "@/lib/api.gen";
import { success } from "@/lib/haptics";
import { readable } from "@/lib/layout";
import { barcodeCameraAvailable, scanCameraAvailable, takeLabelPhoto } from "@/lib/photo";
import { barcodeFrom, type IngredientFlag, type ProductCheck, saveProductCheck } from "@/lib/skin";
import { useStore } from "@/lib/store";
import { signOut, useSession } from "@/lib/supabase-auth";
import { symbolProps } from "@/lib/symbols";
import { radius, space, useThemeColors } from "@/lib/theme";

type Asked = { barcode: string } | { image: string };

const knownFlag = (flag: string): IngredientFlag => (flag === "high" || flag === "moderate" ? flag : "none");

export default function ProductCheckScreen() {
  const c = useThemeColors();
  const insets = useSafeAreaInsets();
  const { state, update } = useStore();
  const { session, loading } = useSession();
  const [camera, setCamera] = useState(false);
  const [typed, setTyped] = useState("");
  const [checking, setChecking] = useState(false);
  const [slow, setSlow] = useState(false);
  const [problem, setProblem] = useState("");
  // Set when a barcode wasn't found, so the label photo becomes the main action.
  const [unknown, setUnknown] = useState(false);
  const [last, setLast] = useState<Asked | null>(null);

  useEffect(() => {
    if (!checking) return setSlow(false);
    const timer = setTimeout(() => setSlow(true), 8000);
    return () => clearTimeout(timer);
  }, [checking]);

  const check = async (asked: Asked) => {
    setCamera(false);
    setProblem("");
    setUnknown(false);
    setLast(asked);
    setChecking(true);
    try {
      const result = await checkProduct({ ...asked, ...(state.profile ? { skinType: state.profile.skinType } : {}) });
      const saved: ProductCheck = {
        id: `check-${Date.now()}`,
        at: new Date().toISOString(),
        productName: result.productName,
        brand: result.brand,
        summary: result.summary,
        ingredients: result.ingredients.map((i) => ({ name: i.name, flag: knownFlag(i.flag), reason: i.reason })),
        source: "barcode" in asked ? "barcode" : "label",
        ...("barcode" in asked ? { barcode: asked.barcode } : {}),
      };
      update((s) => saveProductCheck(s, saved));
      success();
      router.replace({ pathname: "/product-result", params: { id: saved.id } });
    } catch (e) {
      if (e instanceof ApiError && e.status === 401) await signOut();
      if (e instanceof ApiError && e.status === 404 && "barcode" in asked) {
        setUnknown(true);
        setProblem("We don't know this product yet. Photograph its ingredient list instead.");
      } else {
        setProblem(requestMessage(e, "The check didn't finish. Check your connection and try again."));
      }
      setChecking(false);
    }
  };

  const openCamera = async () => {
    setProblem("");
    if (await askForBarcodeCamera()) setCamera(true);
    else setProblem("Camera access is off for RoseaSkin. Turn it on in your phone's settings, or type the number under the barcode.");
  };

  const checkTyped = () => {
    const barcode = barcodeFrom(typed);
    if (!barcode) return setProblem("Type the 8 to 14 digits printed under the barcode.");
    void check({ barcode });
  };

  const photographLabel = async () => {
    setProblem("");
    const result = await takeLabelPhoto();
    if (result.status === "taken") await check({ image: result.dataUrl });
    else if (result.status === "denied") setProblem("Camera access is off for RoseaSkin. Turn it on in your phone's settings to photograph the list.");
    else if (result.status === "unavailable") setProblem("The camera couldn't open on this device.");
  };

  const labelButton = (primary: boolean) => (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: !scanCameraAvailable }}
      disabled={!scanCameraAvailable}
      onPress={photographLabel}
      className={
        primary
          ? "min-h-[52px] flex-row items-center justify-center rounded-full bg-primary active:opacity-80"
          : "min-h-[52px] flex-row items-center justify-center rounded-full bg-secondary active:opacity-80"
      }
      style={{ gap: space.stack, opacity: scanCameraAvailable ? 1 : 0.5 }}
    >
      <SymbolView {...symbolProps("doc.text")} size={20} tintColor={primary ? c.primaryForeground : c.secondaryForeground} />
      <Text className={primary ? "text-[17px] font-bold text-primary-foreground" : "text-[17px] font-bold text-secondary-foreground"}>
        Photograph the ingredient list
      </Text>
    </Pressable>
  );

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: c.background }} behavior={Platform.OS === "ios" ? "padding" : "height"}>
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={[
          readable,
          { paddingHorizontal: space.margin, paddingTop: Platform.OS === "ios" ? space.inset : insets.top + space.stack, paddingBottom: insets.bottom + space.group },
        ]}
      >
        <ModalTop />
        <Text accessibilityRole="header" className="text-[28px] font-extrabold text-foreground" style={{ lineHeight: 34, letterSpacing: -0.6, marginTop: space.stack }}>
          {checking ? "Reading the ingredients" : "Check a product"}
        </Text>

        {checking ? (
          <View style={{ marginTop: space.inset, gap: space.inset }} accessibilityLabel="Reading the ingredients" accessibilityRole="progressbar">
            <Text className="text-[17px] text-muted-foreground" style={{ lineHeight: 22 }}>
              {slow ? "Still reading. This can take up to half a minute." : "Going through the list, one ingredient at a time."}
            </Text>
            <View className="bg-muted" style={{ height: 56, width: "70%", borderRadius: radius.control }} />
            {[0, 1, 2, 3, 4].map((i) => (
              <View key={i} className="bg-muted" style={{ height: 20, width: i === 4 ? "55%" : "100%", borderRadius: 10 }} />
            ))}
          </View>
        ) : (
          <View style={{ marginTop: space.inset }}>
            <Text className="text-[17px] text-muted-foreground" style={{ lineHeight: 22 }}>
              Scan the barcode to see what's inside and which ingredients are worth a look for your skin. If we don't know the product,
              photograph its ingredient list.
            </Text>

            {problem ? (
              <Text accessibilityRole="alert" className="text-[15px] font-semibold text-destructive" style={{ lineHeight: 20, marginTop: space.inset }}>
                {problem}
              </Text>
            ) : null}

            {loading ? (
              <View className="bg-muted" style={{ minHeight: 52, borderRadius: 26, marginTop: space.group }} />
            ) : !session ? (
              <View style={{ marginTop: space.group, gap: space.stack }}>
                <Pressable
                  accessibilityRole="button"
                  onPress={() => router.push("/sign-in")}
                  className="min-h-[52px] items-center justify-center rounded-full bg-primary active:opacity-80"
                >
                  <Text className="text-[17px] font-bold text-primary-foreground">Create a free account to check products</Text>
                </Pressable>
                <Text className="text-[13px] text-muted-foreground" style={{ lineHeight: 18, textAlign: "center" }}>
                  Product checks need an account. Everything else in RoseaSkin works without one.
                </Text>
              </View>
            ) : (
              <View style={{ marginTop: space.group, gap: space.item }}>
                {unknown ? labelButton(true) : null}
                {last && problem && !unknown ? (
                  <Pressable
                    accessibilityRole="button"
                    onPress={() => check(last)}
                    className="min-h-[52px] items-center justify-center rounded-full bg-primary active:opacity-80"
                  >
                    <Text className="text-[17px] font-bold text-primary-foreground">Try again</Text>
                  </Pressable>
                ) : null}

                {camera ? (
                  <>
                    <BarcodeCamera onRead={(code) => check({ barcode: code })} />
                    <Text className="text-[15px] text-muted-foreground" style={{ lineHeight: 20, textAlign: "center" }}>
                      Hold the barcode inside the picture.
                    </Text>
                  </>
                ) : barcodeCameraAvailable ? (
                  <Pressable
                    accessibilityRole="button"
                    onPress={openCamera}
                    className={
                      unknown || (last && problem)
                        ? "min-h-[52px] flex-row items-center justify-center rounded-full bg-secondary active:opacity-80"
                        : "min-h-[52px] flex-row items-center justify-center rounded-full bg-primary active:opacity-80"
                    }
                    style={{ gap: space.stack }}
                  >
                    <SymbolView
                      {...symbolProps("barcode.viewfinder")}
                      size={20}
                      tintColor={unknown || (last && problem) ? c.secondaryForeground : c.primaryForeground}
                    />
                    <Text
                      className={
                        unknown || (last && problem) ? "text-[17px] font-bold text-secondary-foreground" : "text-[17px] font-bold text-primary-foreground"
                      }
                    >
                      {unknown ? "Scan another barcode" : "Scan the barcode"}
                    </Text>
                  </Pressable>
                ) : null}

                <View className="bg-card" style={{ borderRadius: radius.card, padding: space.inset, gap: space.stack }}>
                  <Text className="text-[15px] font-semibold text-card-foreground" style={{ lineHeight: 20 }}>
                    {barcodeCameraAvailable ? "Or type the number under the barcode" : "Type the number under the barcode"}
                  </Text>
                  <View style={{ flexDirection: "row", gap: space.stack, alignItems: "center" }}>
                    <View style={{ flex: 1 }}>
                    <Input
                      value={typed}
                      onChangeText={(v) => {
                        setTyped(v);
                        setProblem("");
                      }}
                      placeholder="Barcode number"
                      placeholderTextColor={c.mutedForeground}
                      accessibilityLabel="Barcode number"
                      keyboardType="number-pad"
                      returnKeyType="done"
                      onSubmitEditing={checkTyped}
                      style={{ fontSize: 17, minHeight: 52 }}
                    />
                    </View>
                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel="Check this barcode"
                      onPress={checkTyped}
                      className="min-h-[52px] min-w-[72px] items-center justify-center rounded-full bg-secondary px-4 active:opacity-80"
                    >
                      <Text className="text-[17px] font-bold text-secondary-foreground">Check</Text>
                    </Pressable>
                  </View>
                </View>

                {unknown ? null : labelButton(false)}
                {scanCameraAvailable ? null : (
                  <Text className="text-[13px] text-muted-foreground" style={{ lineHeight: 18, textAlign: "center" }}>
                    Photographing the list isn't in this version of the app yet. Update the app to use it.
                  </Text>
                )}

                <Text className="text-[13px] text-muted-foreground" style={{ lineHeight: 18 }}>
                  A barcode is looked up in Open Beauty Facts, a public product database. The ingredient list, or your photo of it, is read once
                  by OpenAI and the photo isn't kept. The result is saved on this phone.
                </Text>
                <Pressable accessibilityRole="link" onPress={() => router.push("/privacy")} className="min-h-[44px] justify-center active:opacity-60">
                  <Text className="text-[15px] font-semibold text-primary">How RoseaSkin handles your data</Text>
                </Pressable>
              </View>
            )}
          </View>
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
