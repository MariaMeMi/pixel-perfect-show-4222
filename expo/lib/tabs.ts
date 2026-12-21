import type { SFSymbol } from "sf-symbols-typescript";

import type { TabAction } from "@/components/tab-action-shared";

interface TabEntry {
  name: string;
  title: string;
  sf: { default: SFSymbol; selected: SFSymbol };
  md: string;
  web: string;
}

// The one list both tab layouts draw from. Today is the routine; it is what the app is opened for.
export const TABS: TabEntry[] = [
  { name: "index", title: "Today", sf: { default: "drop", selected: "drop.fill" }, md: "water_drop", web: "water_drop" },
  { name: "diary", title: "Diary", sf: { default: "calendar", selected: "calendar" }, md: "calendar_today", web: "calendar_today" },
  { name: "shelf", title: "Shelf", sf: { default: "books.vertical", selected: "books.vertical.fill" }, md: "shelves", web: "shelves" },
];

export const tabAction: TabAction = {
  title: "Skin check-in",
  sf: "plus",
  md: "add",
  web: "add",
  href: "/checkin",
};
