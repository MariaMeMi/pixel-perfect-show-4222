import { Image } from "expo-image";
import { router } from "expo-router";
import { SymbolView } from "expo-symbols";
import { useEffect, useState } from "react";
import { Platform, Pressable, ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { ModalTop } from "@/components/ModalTop";
import { Toggle } from "@/components/native";
import { requestMessage } from "@/lib/account";
import { ApiError, scanSkin } from "@/lib/api.gen";
import { success } from "@/lib/haptics";
import { readable } from "@/lib/layout";
import { removePhoto, scanCameraAvailable, takeScanPhoto } from "@/lib/photo";
import { hasScanConsent, saveScan, setScanConsent, type SkinScan } from "@/lib/skin";
import { useStore } from "@/lib/store";
import { signOut, useSession } from "@/lib/supabase-auth";
import { symbolProps } from "@/lib/symbols";
import { hairline, radius, space, useThemeColors } from "@/lib/theme";

interface Shot {
  dataUrl: string;
  photo?: string;
}

export default function SkinScanScreen() {
  const c = useThemeColors();
  const insets = useSafeAreaInsets();
  const { state, update } = useStore();
  const { session, loading } = useSession();
  const [shot, setShot] = useState<Shot | null>(null);
  const [scanning, setScanning] = useState(false);
  const [slow, setSlow] = useState(false);
  const agreed = hasScanConsent(state);
  const [problem, setProblem] = useState(
    scanCameraAvailable ? "" : "Skin scans aren't in this version of the app yet. Update the app to scan.",
  );

  useEffect(() => {
    if (!scanning) return setSlow(false);
    const timer = setTimeout(() => setSlow(true), 8000);
    return () => clearTimeout(timer);
  }, [scanning]);

  const read = async (picture: Shot) => {
    setProblem("");
    setScanning(true);
    try {
      const result = await scanSkin({
        consent: true,
        image: picture.dataUrl,
        ...(state.profile ? { skinType: state.profile.skinType, goals: state.profile.goals } : {}),
      });
      const scan: SkinScan = {
        id: `scan-${Date.now()}`,
        at: new Date().toISOString(),
        score: result.score,
        summary: result.summary,
        areas: result.areas,
        tips: result.tips,
        ...(picture.photo ? { photo: picture.photo } : {}),
      };
      update((s) => saveScan(s, scan));
      success();
      router.replace({ pathname: "/scan-result", params: { id: scan.id } });
    } catch (e) {
      if (e instanceof ApiError && e.status === 401) await signOut();
      setProblem(requestMessage(e, "The scan didn't finish. Check your connection and try again."));
      setScanning(false);
    }
  };

  const takeSelfie = async () => {
    if (!agreed) return;
    const result = await takeScanPhoto();
    if (result.status === "taken") {
      if (shot?.photo) removePhoto(shot.photo);
      const picture: Shot = { dataUrl: result.dataUrl, ...(result.photo ? { photo: result.photo } : {}) };
      setShot(picture);
      await read(picture);
    } else if (result.status === "denied") {
      setProblem("Camera access is off for RoseaSkin. Turn it on in your phone's settings to scan.");
    } else if (result.status === "unavailable") {
      setProblem("The camera couldn't open on this device.");
    }
  };

  const leave = () => {
    // A selfie that never got a result is not kept.
    if (shot?.photo && !scanning) removePhoto(shot.photo);
    router.back();
  };

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: c.background }}
      contentContainerStyle={[
        readable,
        { paddingHorizontal: space.margin, paddingTop: Platform.OS === "ios" ? space.inset : insets.top + space.stack, paddingBottom: insets.bottom + space.group },
      ]}
    >
      <ModalTop onPress={leave} />
      <Text accessibilityRole="header" className="text-[28px] font-extrabold text-foreground" style={{ lineHeight: 34, letterSpacing: -0.6, marginTop: space.stack }}>
        {scanning ? "Reading your skin" : "Scan your skin"}
      </Text>

      {scanning ? (
        <View style={{ marginTop: space.inset, gap: space.inset }} accessibilityLabel="Reading your skin" accessibilityRole="progressbar">
          <Text className="text-[17px] text-muted-foreground" style={{ lineHeight: 22 }}>
            {slow ? "Still reading. This can take up to half a minute." : "Looking at hydration, texture, tone, clarity and radiance."}
          </Text>
          {shot ? (
            <Image
              source={{ uri: shot.dataUrl }}
              style={{ width: "100%", aspectRatio: 1, borderRadius: radius.hero, borderWidth: hairline, borderColor: c.border }}
              contentFit="cover"
              accessibilityLabel="Your selfie"
            />
          ) : null}
          <View className="bg-muted" style={{ height: 56, width: "45%", borderRadius: radius.control }} />
          {[0, 1, 2].map((i) => (
            <View key={i} className="bg-muted" style={{ height: 20, width: i === 2 ? "60%" : "100%", borderRadius: 10 }} />
          ))}
        </View>
      ) : (
        <View style={{ marginTop: space.inset }}>
          <Text className="text-[17px] text-muted-foreground" style={{ lineHeight: 22 }}>
            Take a selfie in daylight, facing the camera. You get a skin score out of 100 and what to work on.
          </Text>

          <View className="bg-secondary" style={{ borderRadius: radius.hero, padding: space.margin, marginTop: space.group, gap: space.item }}>
            <SymbolView {...symbolProps("lock")} size={24} tintColor={c.primary} />
            <Text className="text-[17px] text-secondary-foreground" style={{ lineHeight: 22 }}>
              To score your skin, your selfie, skin type and goals are sent to OpenAI, an outside AI service, and read once. We don't keep
              the selfie on our servers. The result is saved on this phone.
            </Text>
            <Toggle
              label="I agree to send my selfie to be read"
              value={agreed}
              onChange={(next) => update((s) => setScanConsent(s, next, new Date()))}
            />
            <Pressable accessibilityRole="link" onPress={() => router.push("/privacy")} className="min-h-[44px] justify-center active:opacity-60">
              <Text className="text-[15px] font-semibold text-primary">How RoseaSkin handles your data</Text>
            </Pressable>
          </View>

          {problem ? (
            <Text accessibilityRole="alert" className="text-[15px] font-semibold text-destructive" style={{ lineHeight: 20, marginTop: space.inset }}>
              {problem}
            </Text>
          ) : null}

          {loading ? (
            <View className="bg-muted" style={{ minHeight: 52, borderRadius: 26, marginTop: space.group }} />
          ) : session ? (
            <View style={{ marginTop: space.group, gap: space.stack }}>
              {shot && problem && agreed ? (
                <Pressable
                  accessibilityRole="button"
                  onPress={() => read(shot)}
                  className="min-h-[52px] items-center justify-center rounded-full bg-primary active:opacity-80"
                >
                  <Text className="text-[17px] font-bold text-primary-foreground">Try again with this selfie</Text>
                </Pressable>
              ) : null}
              <Pressable
                accessibilityRole="button"
                accessibilityState={{ disabled: !scanCameraAvailable || !agreed }}
                disabled={!scanCameraAvailable || !agreed}
                onPress={takeSelfie}
                className={
                  shot && problem
                    ? "min-h-[52px] items-center justify-center rounded-full bg-secondary active:opacity-80"
                    : "min-h-[52px] items-center justify-center rounded-full bg-primary active:opacity-80"
                }
                style={{ opacity: scanCameraAvailable && agreed ? 1 : 0.5 }}
              >
                <Text className={shot && problem ? "text-[17px] font-bold text-secondary-foreground" : "text-[17px] font-bold text-primary-foreground"}>
                  {shot ? "Take a new selfie" : "Take a selfie"}
                </Text>
              </Pressable>
              {agreed ? null : (
                <Text className="text-[13px] text-muted-foreground" style={{ lineHeight: 18, textAlign: "center" }}>
                  Turn on the switch above to scan. You can turn it off again at any time.
                </Text>
              )}
            </View>
          ) : (
            <View style={{ marginTop: space.group, gap: space.stack }}>
              <Pressable
                accessibilityRole="button"
                onPress={() => router.push("/sign-in")}
                className="min-h-[52px] items-center justify-center rounded-full bg-primary active:opacity-80"
              >
                <Text className="text-[17px] font-bold text-primary-foreground">Create a free account to scan</Text>
              </Pressable>
              <Text className="text-[13px] text-muted-foreground" style={{ lineHeight: 18, textAlign: "center" }}>
                Scans need an account. Everything else in RoseaSkin works without one.
              </Text>
            </View>
          )}
        </View>
      )}
    </ScrollView>
  );
}
