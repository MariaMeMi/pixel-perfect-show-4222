import { Image } from "expo-image";
import { router } from "expo-router";
import { FlatList, Pressable, Text, View } from "react-native";

import { TabActionFab } from "@/components/tab-action";
import { MonthGrid } from "@/components/ui/MonthGrid";
import { readable } from "@/lib/layout";
import { photoUri } from "@/lib/photo";
import { type CheckIn, CONCERN_LABEL, dayKey, FEEL_LABEL, streak } from "@/lib/skin";
import { useStore } from "@/lib/store";
import { useTabPadding } from "@/lib/tab-padding";
import { tabAction } from "@/lib/tabs";
import { hairline, space, useThemeColors } from "@/lib/theme";

const fromKey = (key: string) => {
  const [y, m, d] = key.split("-").map(Number);
  return new Date(y ?? 1970, (m ?? 1) - 1, d ?? 1);
};

export default function DiaryScreen() {
  const { state } = useStore();
  const c = useThemeColors();
  const pad = useTabPadding();
  const today = new Date();
  const run = streak(state, today);

  const marks = Object.fromEntries(
    state.checkins.map((e) => [
      e.day,
      { level: (e.feel >= 4 ? 3 : e.feel === 3 ? 2 : 1) as 1 | 2 | 3, label: `skin felt ${FEEL_LABEL[e.feel]?.toLowerCase()}` },
    ]),
  );

  const open = (day: string) => {
    if (day > dayKey(today)) return;
    router.push({ pathname: "/checkin", params: { day } });
  };

  const header = (
    <View>
      <View style={[readable, { paddingHorizontal: space.margin, paddingTop: space.inset }]}>
        <Text accessibilityRole="header" className="text-[34px] font-extrabold text-foreground" style={{ lineHeight: 41, letterSpacing: -0.8 }}>
          Diary
        </Text>
        <Text className="text-[15px] text-muted-foreground" style={{ lineHeight: 20 }}>
          {run > 0 ? `${run} ${run === 1 ? "day" : "days"} of routine in a row` : "Finish a routine to start a run"}
        </Text>
      </View>
      <View style={[readable, { marginTop: space.inset }]}>
        <MonthGrid marks={marks} onSelect={open} tint={c.primary} onTint={c.primaryForeground} today={today} />
      </View>
      <View style={[readable, { paddingHorizontal: space.margin, marginTop: space.group, marginBottom: space.inline }]}>
        <Text className="text-[22px] font-bold text-foreground" style={{ lineHeight: 28 }}>
          Check-ins
        </Text>
      </View>
    </View>
  );

  return (
    <View className="flex-1 bg-background">
      <FlatList
        data={state.checkins}
        keyExtractor={(e) => e.day}
        ListHeaderComponent={header}
        ListEmptyComponent={
          <View style={[readable, { paddingHorizontal: space.margin, paddingTop: space.stack, gap: space.item }]}>
            <Text className="text-[17px] text-muted-foreground" style={{ lineHeight: 22 }}>
              How your skin felt each day will build up here.
            </Text>
            <Pressable
              accessibilityRole="button"
              onPress={() => router.push("/checkin")}
              className="min-h-[52px] items-center justify-center rounded-full bg-primary active:opacity-80"
            >
              <Text className="text-[17px] font-bold text-primary-foreground">Check in today</Text>
            </Pressable>
          </View>
        }
        renderItem={({ item, index }) => <Entry entry={item} first={index === 0} onPress={() => open(item.day)} />}
        contentContainerStyle={{ paddingTop: pad.top, paddingBottom: pad.bottom }}
      />
      <TabActionFab action={tabAction} />
    </View>
  );

  function Entry({ entry, first, onPress }: { entry: CheckIn; first: boolean; onPress: () => void }) {
    const date = fromKey(entry.day);
    return (
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${date.toLocaleDateString(undefined, { weekday: "long", day: "numeric", month: "long" })}, skin felt ${FEEL_LABEL[entry.feel]}`}
        onPress={onPress}
        className="active:bg-secondary"
      >
        <View
          style={[
            readable,
            { flexDirection: "row", gap: space.inset, paddingHorizontal: space.margin, paddingVertical: space.item, minHeight: 64 },
          ]}
        >
          <View style={{ width: 44, alignItems: "center" }}>
            <Text className="text-[13px] font-semibold text-muted-foreground">
              {date.toLocaleDateString(undefined, { weekday: "short" }).toUpperCase()}
            </Text>
            <Text className="text-[22px] font-extrabold text-foreground" style={{ lineHeight: 28, fontVariant: ["tabular-nums"] }}>
              {date.getDate()}
            </Text>
          </View>
          <View style={{ flex: 1, borderTopWidth: first ? 0 : hairline, borderColor: c.border, marginTop: -space.item, paddingTop: space.item }}>
            <Text className="text-[17px] font-bold text-foreground" style={{ lineHeight: 22 }}>
              {FEEL_LABEL[entry.feel]}
              {entry.concerns.length > 0 ? (
                <Text className="font-normal text-muted-foreground">{`  ${entry.concerns.map((k) => CONCERN_LABEL[k]).join(", ")}`}</Text>
              ) : null}
            </Text>
            {entry.note ? (
              <Text className="text-[15px] text-muted-foreground" style={{ lineHeight: 20 }}>
                {entry.note}
              </Text>
            ) : null}
          </View>
          {entry.photo ? (
            <Image
              source={{ uri: photoUri(entry.photo) }}
              style={{ width: 52, height: 52, borderRadius: 12, borderWidth: hairline, borderColor: c.border }}
              contentFit="cover"
              accessibilityLabel="Skin photo"
            />
          ) : null}
        </View>
      </Pressable>
    );
  }
}
