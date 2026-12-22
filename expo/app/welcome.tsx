import { Image } from "expo-image";
import { router, useFocusEffect } from "expo-router";
import { SymbolView } from "expo-symbols";
import { useCallback, useRef, useState } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { readable } from "@/lib/layout";
import {
  type Budget,
  BUDGET_LABEL,
  BUDGETS,
  type Goal,
  GOAL_LABEL,
  GOALS,
  saveProfile,
  scansOf,
  shouldOfferFirstScan,
  SKIN_TYPE_LABEL,
  SKIN_TYPES,
  type SkinType,
  skipQuiz,
} from "@/lib/skin";
import { useStore } from "@/lib/store";
import { symbolProps } from "@/lib/symbols";
import { radius, routineColors, space, useThemeColors } from "@/lib/theme";

const ART = require("../assets/bottle-am.jpg");
const PHOTO_ART = require("../assets/bottle-pm.jpg");
const QUESTIONS = ["What is your skin type?", "What do you want for your skin?", "What do you spend on skincare a month?"] as const;

export default function WelcomeScreen() {
  const { state, update } = useStore();
  const c = useThemeColors();
  const insets = useSafeAreaInsets();
  // Step 0 is the welcome; 1 to 3 are the questions; 4 offers a new person their first skin photo.
  // Someone editing their answers starts at the first question and is not offered the photo again.
  const [step, setStep] = useState(state.onboarded ? 1 : 0);
  const [skinType, setSkinType] = useState<SkinType | null>(state.profile?.skinType ?? null);
  const [goals, setGoals] = useState<Goal[]>(state.profile?.goals ?? []);
  const [budget, setBudget] = useState<Budget | null>(state.profile?.budget ?? null);
  const [error, setError] = useState("");
  const [offerPhoto] = useState(() => shouldOfferFirstScan(state));
  const openedScan = useRef(false);

  const leave = () => (router.canGoBack() ? router.back() : router.replace("/"));

  // Back from the scan with a result: the welcome is finished. Closed without one: the offer stays, with Not now.
  const scanned = scansOf(state).length > 0;
  useFocusEffect(
    useCallback(() => {
      if (openedScan.current && scanned) leave();
    }, [scanned]),
  );

  const startScan = () => {
    openedScan.current = true;
    router.push("/skin-scan");
  };

  const skip = () => {
    update(skipQuiz);
    leave();
  };

  const next = () => {
    if (step === 1 && !skinType) return setError("Choose your skin type.");
    if (step === 2 && goals.length === 0) return setError("Choose at least one goal.");
    if (step < 3) {
      setError("");
      return setStep(step + 1);
    }
    const input = { skinType, goals, budget };
    const result = saveProfile(state, input);
    if (!result.ok) return setError(result.error);
    update((s) => {
      const saved = saveProfile(s, input);
      return saved.ok ? saved.state : s;
    });
    if (offerPhoto) return setStep(4);
    leave();
  };

  const back = () => {
    setError("");
    if (step > 1 || (step === 1 && !state.onboarded)) setStep(step - 1);
    else leave();
  };

  if (step === 0) {
    const ground = routineColors("am");
    return (
      <View style={{ flex: 1, backgroundColor: ground.ground }}>
        <Image source={ART} style={{ flex: 1 }} contentFit="cover" contentPosition="right bottom" accessibilityLabel="A rose glass dropper bottle" />
        <View style={[readable, { paddingHorizontal: space.margin, paddingTop: space.inset, paddingBottom: insets.bottom + space.inset, gap: space.item }]}>
          <Text style={{ color: ground.soft, fontSize: 13, fontWeight: "800", letterSpacing: 2.4 }}>ROSEASKIN</Text>
          <Text accessibilityRole="header" style={{ color: ground.ink, fontSize: 40, lineHeight: 46, fontWeight: "800", letterSpacing: -1 }}>
            Skincare that fits your skin
          </Text>
          <Text style={{ color: ground.soft, fontSize: 17, lineHeight: 24 }}>
            Three quick questions set up your routine, skin checks and product picks.
          </Text>
          <Pressable
            accessibilityRole="button"
            onPress={() => setStep(1)}
            className="min-h-[56px] items-center justify-center rounded-full bg-primary active:opacity-80"
            style={{ marginTop: space.inset }}
          >
            <Text className="text-[17px] font-bold text-primary-foreground">Continue</Text>
          </Pressable>
          <Pressable accessibilityRole="button" onPress={skip} className="min-h-[44px] items-center justify-center active:opacity-60">
            <Text style={{ color: ground.ink, fontSize: 15, fontWeight: "600" }}>Skip for now</Text>
          </Pressable>
        </View>
      </View>
    );
  }

  if (step === 4) {
    const ground = routineColors("pm");
    return (
      <View style={{ flex: 1, backgroundColor: ground.ground }}>
        <Image source={PHOTO_ART} style={{ flex: 1 }} contentFit="cover" contentPosition="right bottom" accessibilityLabel="A glass dropper bottle" />
        <View style={[readable, { paddingHorizontal: space.margin, paddingTop: space.inset, paddingBottom: insets.bottom + space.inset, gap: space.item }]}>
          <Text style={{ color: ground.soft, fontSize: 13, fontWeight: "800", letterSpacing: 2.4 }}>LAST STEP</Text>
          <Text accessibilityRole="header" style={{ color: ground.ink, fontSize: 36, lineHeight: 42, fontWeight: "800", letterSpacing: -1 }}>
            Take your first skin photo
          </Text>
          <Text style={{ color: ground.soft, fontSize: 17, lineHeight: 24 }}>
            One selfie gives you a skin score out of 100 and what to work on first. It needs a free account, and you choose before anything is sent.
          </Text>
          <Pressable
            accessibilityRole="button"
            onPress={startScan}
            className="min-h-[56px] items-center justify-center rounded-full active:opacity-80"
            style={{ marginTop: space.inset, backgroundColor: ground.ink }}
          >
            <Text style={{ color: ground.ground, fontSize: 17, fontWeight: "700" }}>Take my photo</Text>
          </Pressable>
          <Pressable accessibilityRole="button" onPress={leave} className="min-h-[44px] items-center justify-center active:opacity-60">
            <Text style={{ color: ground.ink, fontSize: 15, fontWeight: "600" }}>Not now</Text>
          </Pressable>
        </View>
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: c.background }}>
      <ScrollView
        contentContainerStyle={[readable, { paddingHorizontal: space.margin, paddingTop: insets.top + space.stack, paddingBottom: space.group }]}
      >
        <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Back"
            onPress={back}
            className="h-[44px] w-[44px] items-center justify-center rounded-full bg-muted active:opacity-60"
          >
            <SymbolView {...symbolProps("chevron.left", { weight: "semibold" })} size={20} tintColor={c.foreground} />
          </Pressable>
          <Text className="text-[15px] font-semibold text-muted-foreground" accessibilityLabel={`Question ${step} of 3`}>
            {step} of 3
          </Text>
          {state.onboarded ? (
            <View style={{ width: 44 }} />
          ) : (
            <Pressable accessibilityRole="button" onPress={skip} className="min-h-[44px] min-w-[44px] items-end justify-center active:opacity-60">
              <Text className="text-[15px] font-semibold text-primary">Skip</Text>
            </Pressable>
          )}
        </View>

        <Text accessibilityRole="header" className="text-[30px] font-extrabold text-foreground" style={{ lineHeight: 36, letterSpacing: -0.6, marginTop: space.group }}>
          {QUESTIONS[step - 1]}
        </Text>
        {step === 2 ? (
          <Text className="text-[15px] text-muted-foreground" style={{ lineHeight: 20, marginTop: space.inline }}>
            Choose as many as you like.
          </Text>
        ) : null}

        <View style={{ gap: space.item, marginTop: space.inset + space.stack }}>
          {step === 1
            ? SKIN_TYPES.map((t) => (
                <Option key={t} label={SKIN_TYPE_LABEL[t].name} hint={SKIN_TYPE_LABEL[t].hint} selected={skinType === t} kind="radio" onPress={() => (setSkinType(t), setError(""))} />
              ))
            : step === 2
              ? GOALS.map((g) => (
                  <Option
                    key={g}
                    label={GOAL_LABEL[g]}
                    selected={goals.includes(g)}
                    kind="checkbox"
                    onPress={() => (setGoals((current) => (current.includes(g) ? current.filter((x) => x !== g) : [...current, g])), setError(""))}
                  />
                ))
              : BUDGETS.map((b) => (
                  <Option key={b} label={BUDGET_LABEL[b]} selected={budget === b} kind="radio" onPress={() => (setBudget(b), setError(""))} />
                ))}
        </View>

        {error ? (
          <Text accessibilityRole="alert" className="text-[15px] font-semibold text-destructive" style={{ marginTop: space.item }}>
            {error}
          </Text>
        ) : null}
      </ScrollView>

      <View style={[readable, { paddingHorizontal: space.margin, paddingTop: space.stack, paddingBottom: insets.bottom + space.inset }]}>
        <Pressable accessibilityRole="button" onPress={next} className="min-h-[56px] items-center justify-center rounded-full bg-primary active:opacity-80">
          <Text className="text-[17px] font-bold text-primary-foreground">{step === 3 ? (offerPhoto ? "Continue" : "Save") : "Continue"}</Text>
        </Pressable>
      </View>
    </View>
  );

  function Option({ label, hint, selected, kind, onPress }: { label: string; hint?: string; selected: boolean; kind: "radio" | "checkbox"; onPress: () => void }) {
    return (
      <Pressable
        accessibilityRole={kind}
        accessibilityState={{ checked: selected }}
        accessibilityLabel={label}
        onPress={onPress}
        className={selected ? "bg-secondary active:opacity-80" : "bg-card active:opacity-80"}
        style={{ minHeight: 64, borderRadius: radius.card, paddingHorizontal: space.margin, paddingVertical: space.item, flexDirection: "row", alignItems: "center", gap: space.item }}
      >
        <View style={{ flex: 1 }}>
          <Text className={selected ? "text-[17px] font-bold text-secondary-foreground" : "text-[17px] font-semibold text-foreground"} style={{ lineHeight: 22 }}>
            {label}
          </Text>
          {hint ? (
            <Text className={selected ? "text-[14px] text-secondary-foreground" : "text-[14px] text-muted-foreground"} style={{ lineHeight: 19, opacity: selected ? 0.75 : 1 }}>
              {hint}
            </Text>
          ) : null}
        </View>
        <View
          style={{
            width: 26,
            height: 26,
            borderRadius: 13,
            alignItems: "center",
            justifyContent: "center",
            backgroundColor: selected ? c.primary : "transparent",
            borderWidth: selected ? 0 : 1.5,
            borderColor: c.border,
          }}
        >
          {selected ? <SymbolView {...symbolProps("checkmark", { weight: "bold" })} size={15} tintColor={c.primaryForeground} /> : null}
        </View>
      </Pressable>
    );
  }
}
