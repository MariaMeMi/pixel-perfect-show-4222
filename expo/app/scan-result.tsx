import { Image } from "expo-image";
import { router, useLocalSearchParams } from "expo-router";
import { Platform, Pressable, ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { ModalTop } from "@/components/ModalTop";
import { useToast } from "@/components/ui/Toast";
import { readable } from "@/lib/layout";
import { photoUri, removePhoto } from "@/lib/photo";
import { deleteScan, saveScan, scansOf, scoreChange, scoreWord } from "@/lib/skin";
import { useStore } from "@/lib/store";
import { hairline, space, useThemeColors } from "@/lib/theme";

export default function ScanResultScreen() {
  const params = useLocalSearchParams<{ id?: string }>();
  const { state, update } = useStore();
  const c = useThemeColors();
  const insets = useSafeAreaInsets();
  const toast = useToast();
  const scan = scansOf(state).find((s) => s.id === params.id);
  const change = scan ? scoreChange(state, scan.id) : null;

  const remove = () => {
    if (!scan) return;
    update((s) => deleteScan(s, scan.id));
    // The selfie goes once Undo can no longer bring the scan back.
    const cleanup = setTimeout(() => removePhoto(scan.photo), 7000);
    toast.show({
      message: "Scan deleted",
      action: {
        label: "Undo",
        onPress: () => {
          clearTimeout(cleanup);
          update((s) => saveScan(s, scan));
        },
      },
    });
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
      <ModalTop label="Done" />
      {!scan ? (
        <Text className="text-[17px] text-muted-foreground" style={{ lineHeight: 22, marginTop: space.inset }}>
          This scan isn't on this phone any more.
        </Text>
      ) : (
        <>
          <View style={{ flexDirection: "row", alignItems: "flex-end", marginTop: space.group, gap: space.inset }}>
            <View style={{ flex: 1 }}>
              <Text className="text-[15px] font-semibold text-muted-foreground" style={{ lineHeight: 20 }}>
                {new Date(scan.at).toLocaleDateString(undefined, { weekday: "long", day: "numeric", month: "long" })}
              </Text>
              <View
                accessible
                accessibilityLabel={`Skin score ${scan.score} out of 100, ${scoreWord(scan.score)}`}
                style={{ flexDirection: "row", alignItems: "baseline", gap: space.stack }}
              >
                <Text className="font-extrabold text-primary" style={{ fontSize: 96, lineHeight: 112, letterSpacing: -3, fontVariant: ["tabular-nums"] }}>
                  {scan.score}
                </Text>
                <Text className="text-[22px] font-bold text-muted-foreground">/ 100</Text>
              </View>
            </View>
            {scan.photo ? (
              <Image
                source={{ uri: photoUri(scan.photo) }}
                style={{ width: 84, height: 84, borderRadius: 42, borderWidth: hairline, borderColor: c.border, marginBottom: space.inset }}
                contentFit="cover"
                accessibilityLabel="The selfie this scan read"
              />
            ) : null}
          </View>
          <Text accessibilityRole="header" className="text-[28px] font-extrabold text-foreground" style={{ lineHeight: 34, letterSpacing: -0.6 }}>
            {scoreWord(scan.score)}
          </Text>
          {change !== null && change !== 0 ? (
            <Text className="text-[15px] font-semibold text-muted-foreground" style={{ lineHeight: 20, marginTop: space.inline }}>
              {change > 0 ? `Up ${change}` : `Down ${-change}`} from your last scan
            </Text>
          ) : null}
          {scan.summary ? (
            <Text className="text-[17px] text-foreground" style={{ lineHeight: 24, marginTop: space.item }}>
              {scan.summary}
            </Text>
          ) : null}

          <View style={{ marginTop: space.group, gap: space.margin }}>
            {scan.areas.map((area) => (
              <View key={area.key} accessible accessibilityLabel={`${area.label}, ${area.score} out of 100. ${area.note}`} style={{ gap: space.stack }}>
                <View style={{ flexDirection: "row", alignItems: "baseline" }}>
                  <Text className="flex-1 text-[17px] font-bold text-foreground" style={{ lineHeight: 22 }}>
                    {area.label}
                  </Text>
                  <Text className="text-[17px] font-bold text-foreground" style={{ fontVariant: ["tabular-nums"] }}>
                    {area.score}
                  </Text>
                </View>
                <View className="bg-muted" style={{ height: 8, borderRadius: 4, overflow: "hidden" }}>
                  <View className="bg-primary" style={{ height: 8, borderRadius: 4, width: `${area.score}%` }} />
                </View>
                {area.note ? (
                  <Text className="text-[15px] text-muted-foreground" style={{ lineHeight: 20 }}>
                    {area.note}
                  </Text>
                ) : null}
              </View>
            ))}
          </View>

          {scan.tips.length > 0 ? (
            <View className="bg-accent" style={{ borderRadius: 28, padding: space.margin, marginTop: space.group, gap: space.item }}>
              <Text className="text-[22px] font-bold text-accent-foreground" style={{ lineHeight: 28 }}>
                To try this week
              </Text>
              {scan.tips.map((tip, i) => (
                <View key={tip} style={{ flexDirection: "row", gap: space.item }}>
                  <Text className="text-[17px] font-extrabold text-accent-foreground" style={{ lineHeight: 22, width: 20 }}>
                    {i + 1}
                  </Text>
                  <Text className="flex-1 text-[17px] text-accent-foreground" style={{ lineHeight: 22 }}>
                    {tip}
                  </Text>
                </View>
              ))}
            </View>
          ) : null}

          <Text className="text-[13px] text-muted-foreground" style={{ lineHeight: 18, marginTop: space.group }}>
            A reading of how your skin looks in one photo, not medical advice. See a doctor about anything that worries you.
          </Text>
          <Pressable accessibilityRole="button" onPress={remove} className="min-h-[52px] items-center justify-center active:opacity-60" style={{ marginTop: space.stack }}>
            <Text className="text-[17px] font-semibold text-destructive">Delete scan</Text>
          </Pressable>
        </>
      )}
    </ScrollView>
  );
}
