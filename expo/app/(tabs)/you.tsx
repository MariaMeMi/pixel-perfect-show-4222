import { type Href, router } from "expo-router";
import { SymbolView } from "expo-symbols";
import type { SFSymbol } from "sf-symbols-typescript";
import type { AndroidSymbol } from "expo-symbols";
import { Pressable, ScrollView, Text, View } from "react-native";

import { TabActionFab } from "@/components/tab-action";
import { readable } from "@/lib/layout";
import { GOAL_LABEL, productChecksOf, reviewsOf, savedOf, scansOf, SKIN_TYPE_LABEL } from "@/lib/skin";
import { SAMPLE_EMAIL, sampleDataOn } from "@/lib/sample-data";
import { useStore } from "@/lib/store";
import { useSession } from "@/lib/supabase-auth";
import { symbolProps } from "@/lib/symbols";
import { useTabPadding } from "@/lib/tab-padding";
import { tabAction } from "@/lib/tabs";
import { hairline, radius, space, useThemeColors } from "@/lib/theme";

interface RowSpec {
  label: string;
  detail?: string;
  icon: SFSymbol;
  android?: AndroidSymbol;
  onPress: () => void;
}

const open = (href: Href) => () => router.push(href);

export default function YouScreen() {
  const c = useThemeColors();
  const pad = useTabPadding();
  const { state } = useStore();
  const { session } = useSession();
  const profile = state.profile;
  const checked = productChecksOf(state).length;
  const counts = [
    { n: state.products.length, label: "in use" },
    { n: savedOf(state).length, label: "saved" },
    { n: reviewsOf(state).length, label: "reviewed" },
    { n: checked, label: "checked" },
  ];

  const sections: { title: string; rows: RowSpec[] }[] = [
    {
      title: "Your products",
      rows: [
        { label: "Your shelf", detail: String(state.products.length), icon: "books.vertical", onPress: () => router.navigate({ pathname: "/history", params: { show: "products" } }) },
        { label: "Saved products", detail: String(savedOf(state).length), icon: "bookmark", onPress: open("/saved") },
        { label: "Reviewed products", detail: String(reviewsOf(state).length), icon: "star", onPress: open("/reviews") },
        { label: "Checked products", detail: String(checked + scansOf(state).length), icon: "barcode.viewfinder", onPress: () => router.navigate({ pathname: "/history", params: { show: "scans" } }) },
        { label: "Compare products", icon: "scalemass", android: "balance", onPress: open("/compare") },
      ],
    },
    {
      title: "Routines",
      rows: [
        { label: "Routine starters", icon: "sparkles", android: "auto_awesome", onPress: open("/starters") },
        { label: "Build my routine", icon: "checklist", onPress: open("/build-routine") },
      ],
    },
    {
      title: "Skin settings",
      rows: [
        {
          label: profile ? `${SKIN_TYPE_LABEL[profile.skinType].name} skin` : "Take the skin quiz",
          ...(profile ? { detail: profile.goals.map((g) => GOAL_LABEL[g]).join(", ") } : {}),
          icon: "slider.horizontal.3",
          onPress: open("/welcome"),
        },
      ],
    },
    {
      title: "Account",
      rows: [
        { label: sampleDataOn() ? SAMPLE_EMAIL : session ? (session.user.email ?? "Account") : "Sign in or create an account", icon: "person.circle", onPress: open("/account") },
        { label: "Your data", icon: "lock", android: "lock", onPress: open("/privacy") },
      ],
    },
  ];

  return (
    <View className="flex-1 bg-background">
      <ScrollView contentContainerStyle={[readable, { paddingHorizontal: space.inset, paddingTop: pad.top + space.inset, paddingBottom: pad.bottom }]}>
        <Text accessibilityRole="header" className="text-[34px] font-extrabold text-foreground" style={{ lineHeight: 41, letterSpacing: -0.8, paddingHorizontal: space.inline }}>
          You
        </Text>

        <View style={{ flexDirection: "row", marginTop: space.inset, paddingHorizontal: space.inline }}>
          {counts.map((count) => (
            <View key={count.label} style={{ flex: 1 }} accessible accessibilityLabel={`${count.n} ${count.label}`}>
              <Text className="text-[28px] font-extrabold text-foreground" style={{ lineHeight: 34, letterSpacing: -0.6, fontVariant: ["tabular-nums"] }}>
                {count.n}
              </Text>
              <Text className="text-[13px] text-muted-foreground" style={{ lineHeight: 18 }}>
                {count.label}
              </Text>
            </View>
          ))}
        </View>

        {sections.map((section) => (
          <View key={section.title} style={{ marginTop: space.group }}>
            <Text className="text-[15px] font-bold text-muted-foreground" style={{ lineHeight: 20, marginBottom: space.item, paddingHorizontal: space.inline }}>
              {section.title}
            </Text>
            <View className="bg-card" style={{ borderRadius: radius.card, overflow: "hidden" }}>
              {section.rows.map((row, i) => (
                <Pressable
                  key={row.label}
                  accessibilityRole="button"
                  accessibilityLabel={row.detail ? `${row.label}, ${row.detail}` : row.label}
                  onPress={row.onPress}
                  className="active:bg-secondary"
                  style={{ minHeight: 56, paddingHorizontal: space.inset }}
                >
                  <View style={{ flex: 1, flexDirection: "row", alignItems: "center", gap: space.item, paddingVertical: space.stack, borderTopWidth: i === 0 ? 0 : hairline, borderColor: c.border }}>
                    <SymbolView {...symbolProps(row.icon, row.android ? { android: row.android } : {})} size={22} tintColor={c.primary} />
                    <Text numberOfLines={1} className="flex-1 text-[17px] text-foreground" style={{ lineHeight: 22 }}>
                      {row.label}
                    </Text>
                    {row.detail ? (
                      <Text numberOfLines={1} className="text-[15px] text-muted-foreground" style={{ lineHeight: 20, maxWidth: "45%" }}>
                        {row.detail}
                      </Text>
                    ) : null}
                    <SymbolView {...symbolProps("chevron.right")} size={14} tintColor={c.mutedForeground} />
                  </View>
                </Pressable>
              ))}
            </View>
          </View>
        ))}
      </ScrollView>
      <TabActionFab action={tabAction} />
    </View>
  );
}
