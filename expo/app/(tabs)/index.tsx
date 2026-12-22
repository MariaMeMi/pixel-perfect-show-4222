import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { router, useIsFocused } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { SymbolView } from "expo-symbols";
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { TabActionFab } from "@/components/tab-action";
import { useToast } from "@/components/ui/Toast";
import { success, tick } from "@/lib/haptics";
import { readable } from "@/lib/layout";
import {
  dayKey,
  dayStatus,
  clearExamples as withoutExamples,
  GOAL_LABEL,
  isRoutineComplete,
  isStepDone,
  lastSevenDays,
  latestScan,
  type Period,
  routineFor,
  scoreWord,
  streak,
  toggleStep,
  TYPE_LABEL,
} from "@/lib/skin";
import { useStore } from "@/lib/store";
import { symbolProps } from "@/lib/symbols";
import { useTabPadding } from "@/lib/tab-padding";
import { tabAction } from "@/lib/tabs";
import { type RoutineColors, routineColors, space } from "@/lib/theme";

const ART = { am: require("../../assets/bottle-am.jpg"), pm: require("../../assets/bottle-pm.jpg") };
const NAME = { am: "Morning", pm: "Evening" } as const;
const GREETING = { am: "Good morning, Beauty", pm: "Good evening, Beauty" } as const;
const WEEKDAYS = ["S", "M", "T", "W", "T", "F", "S"];
const SHORTCUTS = [
  { label: "Find\nproducts", says: "Find products", icon: "magnifyingglass", android: "search", href: "/library" },
  { label: "Scan\nbarcode", says: "Scan barcode", icon: "barcode.viewfinder", android: "barcode_scanner", href: "/product-check" },
  { label: "Compare\nproducts", says: "Compare products", icon: "scalemass", android: "balance", href: "/compare" },
  { label: "Routine\nstarters", says: "Routine starters", icon: "sparkles", android: "auto_awesome", href: "/starters" },
  { label: "Review\nproducts", says: "Review products", icon: "star", android: "star", href: "/reviews" },
] as const;

export default function TodayScreen() {
  const { state, update, period, setPeriod } = useStore();
  const toast = useToast();
  const focused = useIsFocused();
  const pad = useTabPadding(true);
  const { width } = useWindowDimensions();
  const c = routineColors(period);
  const today = new Date();
  const day = dayKey(today);
  const steps = routineFor(state.products, period);
  const complete = isRoutineComplete(state, day, period);
  const run = streak(state, today);
  const insets = useSafeAreaInsets();
  const scan = latestScan(state);
  // The picture keeps its shape on a phone and stops growing on a tablet.
  const artHeight = Math.min(Math.round(width * 0.7), 360) + pad.top;

  const toggle = (id: string) => {
    const next = toggleStep(state, day, period, id);
    if (isRoutineComplete(next, day, period) && !complete) success();
    else tick();
    update((s) => toggleStep(s, day, period, id));
  };

  const clearExamples = () => {
    const before = state;
    update(withoutExamples);
    toast.show({ message: "Examples cleared", action: { label: "Undo", onPress: () => update(() => before) } });
  };

  return (
    <View style={{ flex: 1, backgroundColor: c.ground }}>
      {focused ? <StatusBar style={period === "pm" ? "light" : "dark"} /> : null}
      <ScrollView contentContainerStyle={{ paddingBottom: pad.bottom }}>
        <View style={{ height: artHeight, justifyContent: "flex-end" }}>
          <Image
            source={ART[period]}
            style={StyleSheet.absoluteFill}
            contentFit="cover"
            contentPosition="right bottom"
            accessibilityLabel="A rose glass dropper bottle"
          />
          <LinearGradient colors={[c.clear, c.ground]} style={styles.artFade} pointerEvents="none" />
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Account"
            onPress={() => router.push("/account")}
            className="active:opacity-60"
            style={[styles.account, { top: insets.top + space.inline }]}
          >
            <SymbolView {...symbolProps("person.circle")} size={28} tintColor={c.ink} />
          </Pressable>
          <View style={[readable, { paddingHorizontal: space.margin }]}>
            <Text style={{ color: c.soft, fontSize: 15, lineHeight: 20, fontWeight: "600" }}>
              {today.toLocaleDateString(undefined, { weekday: "long", day: "numeric", month: "long" })}
            </Text>
            <Text
              accessibilityRole="header"
              style={{ color: c.ink, fontSize: 44, lineHeight: 52, fontWeight: "800", letterSpacing: -1.2 }}
            >
              {GREETING[period]}
            </Text>
          </View>
        </View>

        <View style={[readable, { paddingTop: space.inset }]}>
          <Text style={{ color: c.ink, fontSize: 22, lineHeight: 28, fontWeight: "700", paddingHorizontal: space.margin }}>
            What do you want to do today?
          </Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ paddingHorizontal: space.margin, gap: space.item, paddingTop: space.item }}
          >
            {SHORTCUTS.map((shortcut) => (
              <Pressable
                key={shortcut.href}
                accessibilityRole="button"
                accessibilityLabel={shortcut.says}
                onPress={() => router.push(shortcut.href)}
                className="active:opacity-70"
                style={[styles.shortcut, { backgroundColor: c.fill }]}
              >
                <SymbolView {...symbolProps(shortcut.icon, { android: shortcut.android })} size={26} tintColor={c.ink} />
                <Text style={{ color: c.ink, fontSize: 17, lineHeight: 22, fontWeight: "700" }}>{shortcut.label}</Text>
              </Pressable>
            ))}
          </ScrollView>
        </View>

        <View style={[readable, { paddingHorizontal: space.margin, paddingTop: space.inset }]}>
          <Pressable
            accessibilityRole="button"
            onPress={() => router.push("/welcome")}
            className="active:opacity-60"
            style={{ minHeight: 44, justifyContent: "center", marginBottom: space.stack }}
          >
            <Text style={{ color: c.soft, fontSize: 15, lineHeight: 20 }}>
              {state.profile ? (
                <>
                  Your focus: <Text style={{ color: c.ink, fontWeight: "700" }}>{state.profile.goals.map((g) => GOAL_LABEL[g]).join(" · ")}</Text>
                </>
              ) : (
                <Text style={{ color: c.ink, fontWeight: "700" }}>Take the skin quiz to set your focus</Text>
              )}
            </Text>
          </Pressable>
          <Pressable
            accessibilityRole="button"
            onPress={() => (scan ? router.push({ pathname: "/scan-result", params: { id: scan.id } }) : router.push("/skin-scan"))}
            className="active:opacity-80"
            style={[styles.score, { backgroundColor: c.fill }]}
          >
            {scan ? (
              <>
                <Text style={{ color: c.ink, fontSize: 34, lineHeight: 41, fontWeight: "800", letterSpacing: -0.8, fontVariant: ["tabular-nums"] }}>
                  {scan.score}
                </Text>
                <View style={{ flex: 1 }}>
                  <Text style={{ color: c.ink, fontSize: 17, lineHeight: 22, fontWeight: "700" }}>Skin score</Text>
                  <Text style={{ color: c.soft, fontSize: 15, lineHeight: 20 }}>{scoreWord(scan.score)} at your last scan</Text>
                </View>
              </>
            ) : (
              <>
                <SymbolView {...symbolProps("face.smiling")} size={28} tintColor={c.ink} />
                <View style={{ flex: 1 }}>
                  <Text style={{ color: c.ink, fontSize: 17, lineHeight: 22, fontWeight: "700" }}>Get your skin score</Text>
                  <Text style={{ color: c.soft, fontSize: 15, lineHeight: 20 }}>Scan your face with a selfie</Text>
                </View>
              </>
            )}
            <SymbolView {...symbolProps("chevron.right")} size={16} tintColor={c.soft} />
          </Pressable>
          <View style={{ height: space.inset }} />
          <PeriodSwitch value={period} onChange={setPeriod} c={c} />

          <View style={{ flexDirection: "row", marginTop: space.group }} accessibilityLabel="The last seven days">
            {lastSevenDays(today).map((d) => (
              <DayMark key={dayKey(d)} date={d} status={dayStatus(state, dayKey(d))} isToday={dayKey(d) === day} c={c} />
            ))}
          </View>

          <View style={{ marginTop: space.group }}>
            {steps.length === 0 ? (
              <View style={{ gap: space.item, paddingVertical: space.inset }}>
                <Text style={{ color: c.ink, fontSize: 22, lineHeight: 28, fontWeight: "700" }}>
                  No {NAME[period].toLowerCase()} routine yet. Let us build one for your skin, or add your own products.
                </Text>
                <Pressable
                  accessibilityRole="button"
                  onPress={() => router.push("/build-routine")}
                  className="active:opacity-80"
                  style={[styles.button, { backgroundColor: c.ink }]}
                >
                  <Text style={{ color: c.ground, fontSize: 17, fontWeight: "700" }}>Build my routine</Text>
                </Pressable>
                <Pressable
                  accessibilityRole="button"
                  onPress={() => router.push({ pathname: "/product", params: { period } })}
                  className="active:opacity-80"
                  style={[styles.button, { backgroundColor: c.fill }]}
                >
                  <Text style={{ color: c.ink, fontSize: 17, fontWeight: "700" }}>Add a product</Text>
                </Pressable>
              </View>
            ) : (
              steps.map((p, i) => {
                const done = isStepDone(state, day, period, p.id);
                return (
                  <Pressable
                    key={p.id}
                    accessibilityRole="checkbox"
                    accessibilityState={{ checked: done }}
                    accessibilityLabel={`Step ${i + 1}, ${p.name}, ${TYPE_LABEL[p.type]}`}
                    onPress={() => toggle(p.id)}
                    className="active:opacity-60"
                    style={[styles.step, i > 0 ? { borderTopWidth: StyleSheet.hairlineWidth, borderColor: c.line } : null]}
                  >
                    <Text style={[styles.number, { color: done ? c.soft : c.ink }]}>{String(i + 1).padStart(2, "0")}</Text>
                    <View style={{ flex: 1 }}>
                      <Text
                        style={{
                          color: done ? c.soft : c.ink,
                          fontSize: 20,
                          lineHeight: 25,
                          fontWeight: "700",
                          letterSpacing: -0.3,
                          textDecorationLine: done ? "line-through" : "none",
                        }}
                      >
                        {p.name}
                      </Text>
                      <Text style={{ color: c.soft, fontSize: 13, lineHeight: 18, fontWeight: "600", letterSpacing: 0.6 }}>
                        {TYPE_LABEL[p.type].toUpperCase()}
                      </Text>
                    </View>
                    <View
                      style={[
                        styles.tick,
                        done ? { backgroundColor: c.ink } : { borderWidth: 2, borderColor: c.ink, opacity: 0.45 },
                      ]}
                    >
                      {done ? <SymbolView {...symbolProps("checkmark", { weight: "bold" })} size={18} tintColor={c.ground} /> : null}
                    </View>
                  </Pressable>
                );
              })
            )}
          </View>

          {steps.length > 0 ? (
            <View style={{ flexDirection: "row", gap: space.item, marginTop: space.inset }}>
              <Pressable
                accessibilityRole="button"
                onPress={() => router.push("/build-routine")}
                className="active:opacity-80"
                style={[styles.button, { flex: 1, backgroundColor: c.fill, paddingHorizontal: space.item }]}
              >
                <Text style={{ color: c.ink, fontSize: 15, fontWeight: "700" }}>Build my routine</Text>
              </Pressable>
              <Pressable
                accessibilityRole="button"
                onPress={() => router.push({ pathname: "/product", params: { period } })}
                className="active:opacity-80"
                style={[styles.button, { flex: 1, backgroundColor: c.fill, paddingHorizontal: space.item }]}
              >
                <Text style={{ color: c.ink, fontSize: 15, fontWeight: "700" }}>Add a product</Text>
              </Pressable>
            </View>
          ) : null}

          {complete ? (
            <View style={[styles.ending, { backgroundColor: c.fill }]}>
              <Text style={{ color: c.ink, fontSize: 28, lineHeight: 34, fontWeight: "800", letterSpacing: -0.6 }}>
                {NAME[period]} done.
              </Text>
              <Text style={{ color: c.soft, fontSize: 17, lineHeight: 22 }}>
                {run > 1 ? `${run} days in a row.` : "That's day one."} How does your skin feel?
              </Text>
              <Pressable
                accessibilityRole="button"
                onPress={() => router.push("/checkin")}
                className="active:opacity-80"
                style={[styles.button, { backgroundColor: c.ink, marginTop: space.stack }]}
              >
                <Text style={{ color: c.ground, fontSize: 17, fontWeight: "700" }}>Check in</Text>
              </Pressable>
              <Text style={{ color: c.soft, fontSize: 13, fontWeight: "800", letterSpacing: 2.4, marginTop: space.item }}>
                ROSEASKIN
              </Text>
            </View>
          ) : null}

          {state.sample ? (
            <View style={{ flexDirection: "row", alignItems: "center", marginTop: space.group }}>
              <Text style={{ flex: 1, color: c.soft, fontSize: 15, lineHeight: 20 }}>Example routine and entries</Text>
              <Pressable accessibilityRole="button" onPress={clearExamples} className="active:opacity-60" style={styles.textButton}>
                <Text style={{ color: c.ink, fontSize: 15, fontWeight: "700" }}>Clear examples</Text>
              </Pressable>
            </View>
          ) : null}
        </View>
      </ScrollView>
      <TabActionFab action={tabAction} />
    </View>
  );
}

function PeriodSwitch({ value, onChange, c }: { value: Period; onChange: (p: Period) => void; c: RoutineColors }) {
  return (
    <View accessibilityRole="tablist" style={[styles.switch, { backgroundColor: c.fill }]}>
      {(["am", "pm"] as const).map((p) => {
        const selected = p === value;
        return (
          <Pressable
            key={p}
            accessibilityRole="tab"
            accessibilityState={{ selected }}
            onPress={() => {
              if (!selected) tick();
              onChange(p);
            }}
            style={[styles.segment, selected ? { backgroundColor: c.ink } : null]}
          >
            <SymbolView {...symbolProps(p === "am" ? "sun.max.fill" : "moon.fill")} size={18} tintColor={selected ? c.ground : c.ink} />
            <Text style={{ color: selected ? c.ground : c.ink, fontSize: 15, fontWeight: "700" }}>{NAME[p]}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

function DayMark({ date, status, isToday, c }: { date: Date; status: "full" | "part" | "none"; isToday: boolean; c: RoutineColors }) {
  const said = status === "full" ? "both routines done" : status === "part" ? "partly done" : "nothing logged";
  return (
    <View
      accessible
      accessibilityLabel={`${date.toLocaleDateString(undefined, { weekday: "long" })}, ${said}`}
      style={{ flex: 1, alignItems: "center", gap: space.stack }}
    >
      <Text style={{ color: isToday ? c.ink : c.soft, fontSize: 13, fontWeight: isToday ? "800" : "600" }}>
        {WEEKDAYS[date.getDay()]}
      </Text>
      <View
        style={[
          styles.day,
          status === "full" ? { backgroundColor: c.ink } : { backgroundColor: c.fill },
          isToday && status !== "full" ? { borderWidth: 2, borderColor: c.ink } : null,
        ]}
      >
        {status === "full" ? (
          <SymbolView {...symbolProps("checkmark", { weight: "bold" })} size={15} tintColor={c.ground} />
        ) : status === "part" ? (
          <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: c.ink }} />
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  account: { position: "absolute", right: space.inset, width: 44, height: 44, alignItems: "center", justifyContent: "center" },
  shortcut: { width: 132, minHeight: 116, borderRadius: 24, padding: space.inset, justifyContent: "space-between", gap: space.item },
  score: { flexDirection: "row", alignItems: "center", gap: space.inset, minHeight: 72, borderRadius: 24, paddingHorizontal: space.inset, paddingVertical: space.item },
  artFade: { position: "absolute", left: 0, right: 0, bottom: 0, height: 72 },
  switch: { flexDirection: "row", borderRadius: 26, padding: 4 },
  segment: { flex: 1, minHeight: 44, borderRadius: 22, flexDirection: "row", gap: 8, alignItems: "center", justifyContent: "center" },
  day: { width: 34, height: 34, borderRadius: 17, alignItems: "center", justifyContent: "center" },
  step: { flexDirection: "row", alignItems: "center", gap: space.inset, minHeight: 72, paddingVertical: space.item },
  number: { width: 30, fontSize: 15, fontWeight: "800", fontVariant: ["tabular-nums"], letterSpacing: 0.5 },
  tick: { width: 32, height: 32, borderRadius: 16, alignItems: "center", justifyContent: "center" },
  ending: { marginTop: space.group, borderRadius: 28, padding: space.margin, gap: space.inline },
  button: { minHeight: 52, borderRadius: 26, alignItems: "center", justifyContent: "center", paddingHorizontal: space.margin },
  textButton: { minHeight: 44, justifyContent: "center", paddingLeft: space.item },
});
