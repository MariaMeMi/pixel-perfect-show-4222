import type { SFSymbol } from "sf-symbols-typescript";

import type { TabAction } from "@/components/tab-action-shared";

interface TabEntry {
  name: string;
  title: string;
  sf: { default: SFSymbol; selected: SFSymbol };
  md: string;
  web: string;
}

// The one list both tab layouts draw from. Home is the routine; History holds skin checks and products; You holds lists, routines and skin settings.
export const TABS: TabEntry[] = [
  { name: "index", title: "Home", sf: { default: "house", selected: "house.fill" }, md: "home", web: "home" },
  { name: "history", title: "History", sf: { default: "clock", selected: "clock.fill" }, md: "schedule", web: "schedule" },
  { name: "you", title: "You", sf: { default: "person", selected: "person.fill" }, md: "person", web: "person" },
];

export const tabAction: TabAction = {
  title: "Scan",
  sf: "viewfinder",
  md: "center_focus_weak",
  web: "center_focus_weak",
  href: "/scan",
};
