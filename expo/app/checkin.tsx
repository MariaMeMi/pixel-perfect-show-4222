import { Image } from "expo-image";
import { router, useLocalSearchParams } from "expo-router";
import { SymbolView } from "expo-symbols";
import { useState } from "react";
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Chip } from "@/components/Chip";
import { Input } from "@/components/ui/Input";
import { RatingInput, ratingGlyphs } from "@/components/ui/RatingInput";
import { useToast } from "@/components/ui/Toast";
import { success } from "@/lib/haptics";
import { readable } from "@/lib/layout";
import { cameraAvailable, photoUri, removePhoto, takeSkinPhoto } from "@/lib/photo";
import { checkInFor, type Concern, CONCERN_LABEL, CONCERNS, dayKey, deleteCheckIn, FEEL_LABEL, saveCheckIn } from "@/lib/skin";
import { useStore } from "@/lib/store";
import { symbolProps } from "@/lib/symbols";
import { hairline, space, useThemeColors } from "@/lib/theme";

export default function CheckInScreen() {
  const params = useLocalSearchParams<{ day?: string }>();
  const { state, update } = useStore();
  const c = useThemeColors();
  const insets = useSafeAreaInsets();
  const toast = useToast();
  const todayKey = dayKey(new Date());
  const day = typeof params.day === "string" && /^\d{4}-\d{2}-\d{2}$/.test(params.day) ? params.day : todayKey;
  const existing = checkInFor(state, day);

  const [feel, setFeel] = useState(existing?.feel ?? 0);
  const [concerns, setConcerns] = useState<Concern[]>(existing?.concerns ?? []);
  const [note, setNote] = useState(existing?.note ?? "");
  const [photo, setPhoto] = useState<string | undefined>(existing?.photo);
  const [error, setError] = useState("");
  const [photoNote, setPhotoNote] = useState(
    cameraAvailable ? "" : "The camera isn't in this version of the app yet. Update the app to add photos.",
  );
  const [busy, setBusy] = useState(false);

  const [y, m, d] = day.split("-").map(Number);
  const date = new Date(y ?? 1970, (m ?? 1) - 1, d ?? 1);
  const title = day === todayKey ? "Today" : date.toLocaleDateString(undefined, { weekday: "long", day: "numeric", month: "long" });

  const addPhoto = async () => {
    setBusy(true);
    const result = await takeSkinPhoto();
    setBusy(false);
    if (result.status === "taken") {
      if (photo && photo !== existing?.photo) removePhoto(photo);
      setPhoto(result.photo);
      setPhotoNote("");
    } else if (result.status === "denied") {
      setPhotoNote("Camera access is off for RoseaSkin. Turn it on in your phone's settings to add a photo.");
    } else if (result.status === "unavailable") {
      setPhotoNote("The camera couldn't open on this device.");
    }
  };

  const save = () => {
    const result = saveCheckIn(state, { day, feel, concerns, note, photo });
    if (!result.ok) {
      setError(result.error);
      return;
    }
    update((s) => {
      const saved = saveCheckIn(s, { day, feel, concerns, note, photo });
      return saved.ok ? saved.state : s;
    });
    if (existing?.photo && existing.photo !== photo) removePhoto(existing.photo);
    success();
    toast.show({ message: existing ? "Check-in updated" : "Check-in saved", symbol: "checkmark.circle.fill" });
    router.back();
  };

  const remove = () => {
    if (!existing) return;
    update((s) => deleteCheckIn(s, day));
    toast.show({
      message: "Check-in deleted",
      action: {
        label: "Undo",
        onPress: () =>
          update((s) => {
            const restored = saveCheckIn(s, existing);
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
        <View style={{ flexDirection: "row", alignItems: "center", minHeight: 44 }}>
          <Pressable accessibilityRole="button" onPress={() => router.back()} className="min-h-[44px] min-w-[44px] justify-center active:opacity-60">
            <Text className="text-[17px] text-primary">Cancel</Text>
          </Pressable>
        </View>

        <Text className="text-[15px] font-semibold text-muted-foreground" style={{ marginTop: space.stack }}>
          {title}
        </Text>
        <Text accessibilityRole="header" className="text-[28px] font-extrabold text-foreground" style={{ lineHeight: 34, letterSpacing: -0.6 }}>
          How does your skin feel?
        </Text>

        <View style={{ marginTop: space.inset, gap: space.stack }}>
          <RatingInput
            value={feel}
            onChange={(v) => {
              setFeel(v);
              setError("");
            }}
            accessibilityLabel="How your skin feels"
            glyph={ratingGlyphs.drop}
            size={44}
            gap={12}
            tint={c.primary}
            describe={(v) => FEEL_LABEL[v] ?? ""}
          />
          <Text className="text-[17px] font-bold text-foreground" style={{ lineHeight: 22 }}>
            {feel > 0 ? FEEL_LABEL[feel] : "Tap a drop: one is rough, five is great"}
          </Text>
          {error ? (
            <Text accessibilityRole="alert" className="text-[15px] font-semibold text-destructive">
              {error}
            </Text>
          ) : null}
        </View>

        <Text className="text-[17px] font-bold text-foreground" style={{ marginTop: space.group, marginBottom: space.item }}>
          Anything you notice
        </Text>
        <View className="flex-row flex-wrap" style={{ gap: space.stack }}>
          {CONCERNS.map((k) => (
            <Chip
              key={k}
              label={CONCERN_LABEL[k]}
              selected={concerns.includes(k)}
              onPress={() => setConcerns((cur) => (cur.includes(k) ? cur.filter((x) => x !== k) : [...cur, k]))}
            />
          ))}
        </View>

        <Text className="text-[17px] font-bold text-foreground" style={{ marginTop: space.group, marginBottom: space.item }}>
          Note
        </Text>
        <Input
          value={note}
          onChangeText={setNote}
          placeholder="New moisturiser, a facial, little sleep…"
          placeholderTextColor={c.mutedForeground}
          accessibilityLabel="Note"
          multiline
          maxLength={500}
          style={{ minHeight: 96, textAlignVertical: "top", fontSize: 17 }}
        />

        <Text className="text-[17px] font-bold text-foreground" style={{ marginTop: space.group, marginBottom: space.item }}>
          Photo
        </Text>
        {photo ? (
          <View style={{ flexDirection: "row", alignItems: "center", gap: space.inset }}>
            <Image
              source={{ uri: photoUri(photo) }}
              style={{ width: 96, height: 128, borderRadius: 14, borderWidth: hairline, borderColor: c.border }}
              contentFit="cover"
              accessibilityLabel="Your skin photo"
            />
            <View style={{ flex: 1, gap: space.stack }}>
              <Pressable accessibilityRole="button" onPress={addPhoto} className="min-h-[44px] justify-center active:opacity-60">
                <Text className="text-[17px] font-semibold text-primary">Retake</Text>
              </Pressable>
              <Pressable
                accessibilityRole="button"
                onPress={() => {
                  if (photo !== existing?.photo) removePhoto(photo);
                  setPhoto(undefined);
                }}
                className="min-h-[44px] justify-center active:opacity-60"
              >
                <Text className="text-[17px] font-semibold text-destructive">Remove photo</Text>
              </Pressable>
            </View>
          </View>
        ) : (
          <Pressable
            accessibilityRole="button"
            accessibilityState={{ disabled: !cameraAvailable || busy }}
            disabled={!cameraAvailable || busy}
            onPress={addPhoto}
            className="min-h-[52px] flex-row items-center justify-center rounded-control bg-secondary active:opacity-70"
            style={{ gap: space.stack, opacity: cameraAvailable ? 1 : 0.5 }}
          >
            <SymbolView {...symbolProps("camera.fill")} size={20} tintColor={c.foreground} />
            <Text className="text-[17px] font-semibold text-foreground">Take a photo</Text>
          </Pressable>
        )}
        <Text className="text-[13px] text-muted-foreground" style={{ lineHeight: 18, marginTop: space.stack }}>
          {photoNote || "Photos stay on this phone."}
        </Text>

        <Pressable
          accessibilityRole="button"
          onPress={save}
          className="min-h-[52px] items-center justify-center rounded-full bg-primary active:opacity-80"
          style={{ marginTop: space.group }}
        >
          <Text className="text-[17px] font-bold text-primary-foreground">{existing ? "Save changes" : "Save check-in"}</Text>
        </Pressable>
        {existing ? (
          <Pressable accessibilityRole="button" onPress={remove} className="min-h-[52px] items-center justify-center active:opacity-60" style={{ marginTop: space.stack }}>
            <Text className="text-[17px] font-semibold text-destructive">Delete check-in</Text>
          </Pressable>
        ) : null}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
