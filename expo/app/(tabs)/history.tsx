import { useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import { Text, View } from "react-native";

import { SegmentedControl } from "@/components/native";
import { DiaryList } from "@/components/screens/DiaryList";
import { ScanList } from "@/components/screens/ScanList";
import { ShelfList } from "@/components/screens/ShelfList";
import { TabActionFab } from "@/components/tab-action";
import { readable } from "@/lib/layout";
import { productChecksOf, scansOf } from "@/lib/skin";
import { useStore } from "@/lib/store";
import { tabAction } from "@/lib/tabs";
import { space } from "@/lib/theme";

type Section = "scans" | "skin" | "products";

export default function HistoryScreen() {
  const params = useLocalSearchParams<{ show?: string }>();
  const { state } = useStore();
  const [section, setSection] = useState<Section>(
    params.show === "products" ? "products" : params.show === "skin" ? "skin" : "scans",
  );
  // Opened again from another screen with a section named, History shows that section.
  useEffect(() => {
    if (params.show === "products" || params.show === "skin" || params.show === "scans") setSection(params.show);
  }, [params.show]);

  const top = (
    <View style={[readable, { paddingHorizontal: space.margin, paddingTop: space.inset, gap: space.inset }]}>
      <Text accessibilityRole="header" className="text-[34px] font-extrabold text-foreground" style={{ lineHeight: 41, letterSpacing: -0.8 }}>
        History
      </Text>
      <SegmentedControl<Section>
        options={[
          { value: "scans", label: `Scans (${scansOf(state).length + productChecksOf(state).length})` },
          { value: "skin", label: `Check-ins (${state.checkins.length})` },
          { value: "products", label: `Products (${state.products.length})` },
        ]}
        value={section}
        onChange={setSection}
      />
    </View>
  );

  return (
    <View className="flex-1 bg-background">
      {section === "scans" ? <ScanList top={top} /> : section === "skin" ? <DiaryList top={top} /> : <ShelfList top={top} />}
      <TabActionFab action={tabAction} />
    </View>
  );
}
