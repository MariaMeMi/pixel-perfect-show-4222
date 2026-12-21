import { Pressable, Text } from "react-native";

import { tick } from "@/lib/haptics";
import { cn } from "@/lib/utils";

interface ChipProps {
  label: string;
  selected: boolean;
  onPress: () => void;
}

/** A choice that can be switched on or off; several can be on at once. */
export function Chip({ label, selected, onPress }: ChipProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected }}
      onPress={() => {
        tick();
        onPress();
      }}
      className={cn(
        "min-h-[44px] min-w-[44px] items-center justify-center rounded-full px-[16px] active:opacity-70",
        selected ? "bg-foreground" : "bg-secondary",
      )}
    >
      <Text className={cn("text-[15px] font-semibold", selected ? "text-background" : "text-foreground")}>{label}</Text>
    </Pressable>
  );
}
