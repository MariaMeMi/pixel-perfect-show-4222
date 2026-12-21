import { Redirect } from "expo-router";
import { NativeTabs } from "expo-router/native-tabs";

import { usePlatformTabsOptions } from "@/components/native";
import { tabActionTrigger } from "@/components/tab-action-trigger";
import { needsWelcome } from "@/lib/skin";
import { useStore } from "@/lib/store";
import { tabAction, TABS } from "@/lib/tabs";
import { useThemeColors } from "@/lib/theme";

export default function TabsLayout() {
  const tabs = usePlatformTabsOptions();
  const c = useThemeColors();
  const { ready, state } = useStore();
  // A new person meets the welcome and skin quiz first; nothing draws until the phone's saved state is read.
  if (!ready) return null;
  if (needsWelcome(state)) return <Redirect href="/welcome" />;
  return (
    <NativeTabs {...tabs} tintColor={c.primary} labelVisibilityMode="labeled">
      {TABS.map((tab) => (
        // Today's picture runs under the status bar, so that screen pads itself.
        <NativeTabs.Trigger key={tab.name} name={tab.name} disableAutomaticContentInsets={tab.name === "index"}>
          <NativeTabs.Trigger.Icon sf={tab.sf} md={tab.md as never} />
          <NativeTabs.Trigger.Label>{tab.title}</NativeTabs.Trigger.Label>
        </NativeTabs.Trigger>
      ))}
      {tabActionTrigger(tabAction)}
    </NativeTabs>
  );
}
