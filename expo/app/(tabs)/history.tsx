import { useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { Text, View } from "react-native";

import { SegmentedControl } from "@/components/native";
import { DiaryList } from "@/components/screens/DiaryList";
import { ShelfList } from "@/components/screens/ShelfList";
import { TabActionFab } from "@/components/tab-action";
import { readable } from "@/lib/layout";
import { useStore } from "@/lib/store";
import { tabAction } from "@/lib/tabs";
import { space } from "@/lib/theme";

type Section = "skin" | "products";

export default function HistoryScreen() {
  const params = useLocalSearchParams<{ show?: string }>();
  const { state } = useStore();
  const [section, setSection] = useState<Section>(params.show === "products" ? "products" : "skin");

  const top = (
    <View style={[readable, { paddingHorizontal: space.margin, paddingTop: space.inset, gap: space.inset }]}>
      <Text accessibilityRole="header" className="text-[34px] font-extrabold text-foreground" style={{ lineHeight: 41, letterSpacing: -0.8 }}>
        History
      </Text>
      <SegmentedControl<Section>
        options={[
          { value: "skin", label: `Skin checks (${state.checkins.length})` },
          { value: "products", label: `Products (${state.products.length})` },
        ]}
        value={section}
        onChange={setSection}
      />
    </View>
  );

  return (
    <View className="flex-1 bg-background">
      {section === "skin" ? <DiaryList top={top} /> : <ShelfList top={top} />}
      <TabActionFab action={tabAction} />
    </View>
  );
}
