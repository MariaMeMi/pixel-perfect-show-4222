import { router } from "expo-router";
import { Pressable, Text } from "react-native";

/** The leading text button every sheet in the app opens with. */
export function ModalTop({ label = "Cancel", onPress }: { label?: string; onPress?: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress ?? (() => (router.canGoBack() ? router.back() : router.replace("/")))}
      className="min-h-[44px] min-w-[44px] justify-center self-start active:opacity-60"
    >
      <Text className="text-[17px] text-primary">{label}</Text>
    </Pressable>
  );
}
