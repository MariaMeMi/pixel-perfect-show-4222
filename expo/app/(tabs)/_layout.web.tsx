import { Tabs } from "expo-router/js-tabs";
import { SymbolView } from "expo-symbols";

import { FloatingTabBar } from "@/components/floating-tab-bar";
import { tabAction, TABS } from "@/lib/tabs";
import { useStore } from "@/lib/store";
import { routineColors, useThemeColors } from "@/lib/theme";

export default function TabsLayout() {
  const c = useThemeColors();
  const { period } = useStore();
  return (
    <Tabs
      screenOptions={{ headerShown: false, tabBarActiveTintColor: c.primary }}
      tabBar={(props) => (
        // Today's ground is the routine's own colour, so the fade under the bar follows it there.
        <FloatingTabBar
          {...props}
          action={tabAction}
          {...(props.state.routes[props.state.index]?.name === "index" ? { ground: routineColors(period).ground } : {})}
        />
      )}
    >
      {TABS.map((tab) => (
        <Tabs.Screen
          key={tab.name}
          name={tab.name}
          options={{
            title: tab.title,
            tabBarIcon: ({ color, size }) => (
              <SymbolView name={{ web: tab.web } as never} tintColor={color} size={size} />
            ),
          }}
        />
      ))}
      <Tabs.Screen name="action" options={{ href: null }} />
    </Tabs>
  );
}
