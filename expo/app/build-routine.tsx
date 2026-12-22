import { router, useLocalSearchParams } from "expo-router";
import { useCallback, useEffect, useMemo, useState } from "react";
import { Platform, Pressable, ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { ModalTop } from "@/components/ModalTop";
import { useToast } from "@/components/ui/Toast";
import { requestMessage } from "@/lib/account";
import { suggestRoutine, type SuggestRoutineOutput } from "@/lib/api.gen";
import { success } from "@/lib/haptics";
import { readable } from "@/lib/layout";
import { applyRoutine, BUDGET_LABEL, GOAL_LABEL, PRODUCT_TYPES, type ProductType, ROUTINE_STARTERS, SKIN_TYPE_LABEL, starterAnswers, TYPE_LABEL } from "@/lib/skin";
import { useStore } from "@/lib/store";
import { hairline, radius, space, useThemeColors } from "@/lib/theme";

type Step = SuggestRoutineOutput["morning"][number];

const kind = (type: string) => TYPE_LABEL[(PRODUCT_TYPES as readonly string[]).includes(type) ? (type as ProductType) : "treatment"];

export default function BuildRoutineScreen() {
  const c = useThemeColors();
  const insets = useSafeAreaInsets();
  const toast = useToast();
  const { state, update } = useStore();
  const params = useLocalSearchParams<{ starter?: string }>();
  const starter = ROUTINE_STARTERS.find((s) => s.key === params.starter && s.key !== "foryou");
  // A goal starter builds from its own goals; otherwise the routine follows the person's quiz answers.
  const profile = useMemo(() => (starter ? starterAnswers(state.profile, starter.key) : state.profile) ?? undefined, [starter, state.profile]);
  const [routine, setRoutine] = useState<SuggestRoutineOutput | null>(null);
  const [problem, setProblem] = useState("");

  const load = useCallback(async () => {
    if (!profile) return;
    setProblem("");
    setRoutine(null);
    try {
      setRoutine(await suggestRoutine({ skinType: profile.skinType, goals: profile.goals, budget: profile.budget }));
    } catch (e) {
      setProblem(requestMessage(e, "The routine didn't load. Check your connection and try again."));
    }
  }, [profile]);

  useEffect(() => {
    void load();
  }, [load]);

  const use = () => {
    if (!routine) return;
    const before = state;
    update((s) => applyRoutine(s, routine));
    success();
    toast.show({ message: "Routine added", action: { label: "Undo", onPress: () => update(() => before) } });
    if (router.canGoBack()) router.back();
    else router.replace("/");
  };

  const empty = routine !== null && routine.morning.length === 0 && routine.evening.length === 0;

  const list = (title: string, steps: Step[]) =>
    steps.length === 0 ? null : (
      <View className="bg-card" style={{ borderRadius: radius.hero, paddingHorizontal: space.margin, paddingVertical: space.inset }}>
        <Text className="text-[22px] font-extrabold text-card-foreground" style={{ lineHeight: 28, marginBottom: space.stack }}>
          {title}
        </Text>
        {steps.map((step, i) => (
          <View
            key={step.id}
            accessible
            accessibilityLabel={`${title} step ${i + 1}, ${kind(step.type)}, ${step.brand} ${step.name}`}
            style={[{ flexDirection: "row", gap: space.inset, paddingVertical: space.item }, i > 0 ? { borderTopWidth: hairline, borderColor: c.border } : null]}
          >
            <Text className="text-[15px] font-extrabold text-primary" style={{ width: 24, lineHeight: 22, fontVariant: ["tabular-nums"] }}>
              {String(i + 1).padStart(2, "0")}
            </Text>
            <View style={{ flex: 1 }}>
              <Text className="text-[13px] font-bold text-muted-foreground" style={{ lineHeight: 18, letterSpacing: 0.6 }}>
                {kind(step.type).toUpperCase()}
              </Text>
              <Text className="text-[17px] font-bold text-card-foreground" style={{ lineHeight: 22 }}>
                {step.name}
              </Text>
              <Text className="text-[15px] text-muted-foreground" style={{ lineHeight: 20 }}>
                {step.brand}
              </Text>
            </View>
          </View>
        ))}
      </View>
    );

  return (
    <View style={{ flex: 1, backgroundColor: c.background }}>
      <ScrollView
        contentContainerStyle={[
          readable,
          { paddingHorizontal: space.margin, paddingTop: Platform.OS === "ios" ? space.inset : insets.top + space.stack, paddingBottom: space.group },
        ]}
      >
        <ModalTop />
        <Text accessibilityRole="header" className="text-[28px] font-extrabold text-foreground" style={{ lineHeight: 34, letterSpacing: -0.6, marginTop: space.stack }}>
          {starter ? starter.title : "Your routine"}
        </Text>

        {!profile ? (
          <View style={{ marginTop: space.inset, gap: space.group }}>
            <Text className="text-[17px] text-muted-foreground" style={{ lineHeight: 22 }}>
              Answer three quick questions about your skin and we'll put a morning and evening routine together for you.
            </Text>
            <Pressable
              accessibilityRole="button"
              onPress={() => router.replace("/welcome")}
              className="min-h-[52px] items-center justify-center rounded-full bg-primary active:opacity-80"
            >
              <Text className="text-[17px] font-bold text-primary-foreground">Take the skin quiz</Text>
            </Pressable>
          </View>
        ) : (
          <View style={{ marginTop: space.inset, gap: space.inset }}>
            <Text className="text-[17px] text-muted-foreground" style={{ lineHeight: 22 }}>
              {starter ? `${starter.blurb} ` : ""}Picked for {SKIN_TYPE_LABEL[profile.skinType].name.toLowerCase()} skin, {profile.goals.map((g) => GOAL_LABEL[g].toLowerCase()).join(", ")} and{" "}
              {profile.budget === "any" ? "no set budget" : `a budget of ${BUDGET_LABEL[profile.budget].toLowerCase()} a month`}.
            </Text>
            {problem ? (
              <View style={{ gap: space.item }}>
                <Text accessibilityRole="alert" className="text-[15px] font-semibold text-destructive" style={{ lineHeight: 20 }}>
                  {problem}
                </Text>
                <Pressable accessibilityRole="button" onPress={load} className="min-h-[52px] items-center justify-center rounded-full bg-secondary active:opacity-80">
                  <Text className="text-[17px] font-bold text-secondary-foreground">Try again</Text>
                </Pressable>
              </View>
            ) : routine === null ? (
              <View style={{ gap: space.inset }} accessibilityLabel="Building your routine" accessibilityRole="progressbar">
                {[0, 1].map((i) => (
                  <View key={i} className="bg-muted" style={{ height: 220, borderRadius: radius.hero }} />
                ))}
              </View>
            ) : empty ? (
              <Text className="text-[17px] text-foreground" style={{ lineHeight: 22 }}>
                The library has no checked products to suggest yet. Add your own products from Home instead.
              </Text>
            ) : (
              <>
                {list("Morning", routine.morning)}
                {list("Evening", routine.evening)}
                <Text className="text-[13px] text-muted-foreground" style={{ lineHeight: 18 }}>
                  Suggestions from our product library, not medical advice. Your own products stay on your shelf, and you can change or remove
                  any step later.
                </Text>
              </>
            )}
          </View>
        )}
      </ScrollView>

      {profile && routine && !empty ? (
        <View style={[readable, { paddingHorizontal: space.margin, paddingTop: space.stack, paddingBottom: insets.bottom + space.inset }]}>
          <Pressable accessibilityRole="button" onPress={use} className="min-h-[56px] items-center justify-center rounded-full bg-primary active:opacity-80">
            <Text className="text-[17px] font-bold text-primary-foreground">Use this routine</Text>
          </Pressable>
        </View>
      ) : null}
    </View>
  );
}
