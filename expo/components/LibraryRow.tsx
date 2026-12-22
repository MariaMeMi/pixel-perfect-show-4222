import { SymbolView } from "expo-symbols";
import { Pressable, Text, View } from "react-native";

import { useToast } from "@/components/ui/Toast";
import { tick } from "@/lib/haptics";
import { readable } from "@/lib/layout";
import { addFromLibrary, deleteProduct, isOnShelf, isSaved, libraryProductId, type LibraryItem, PRODUCT_TYPES, type ProductType, toggleSaved, TYPE_LABEL } from "@/lib/skin";
import { useStore } from "@/lib/store";
import { symbolProps } from "@/lib/symbols";
import { hairline, radius, space, useThemeColors } from "@/lib/theme";

// A kind this version of the app does not know yet is still listed, under a neutral label.
const typeLabel = (type: string) => ((PRODUCT_TYPES as readonly string[]).includes(type) ? TYPE_LABEL[type as ProductType] : "Other");

/** A library product in a list: tapping the row puts it on the shelf or takes it off, the bookmark saves it for later. */
export function LibraryRow({ item, first, last, unchecked = false }: { item: LibraryItem; first: boolean; last: boolean; unchecked?: boolean }) {
  const { state, update } = useStore();
  const c = useThemeColors();
  const toast = useToast();
  const added = isOnShelf(state, item.id);
  const saved = isSaved(state, item.id);

  const bookmark = () => {
    tick();
    update((s) => toggleSaved(s, item));
    if (saved) toast.show({ message: "Removed from saved", action: { label: "Undo", onPress: () => update((s) => (isSaved(s, item.id) ? s : toggleSaved(s, item))) } });
  };

  return (
    <View style={readable}>
      <View
        className="bg-card"
        style={[
          { minHeight: 68, paddingLeft: space.inset, paddingRight: space.inline },
          first ? { borderTopLeftRadius: radius.card, borderTopRightRadius: radius.card } : null,
          last ? { borderBottomLeftRadius: radius.card, borderBottomRightRadius: radius.card } : null,
        ]}
      >
        <View style={{ flex: 1, flexDirection: "row", alignItems: "center", borderTopWidth: first ? 0 : hairline, borderColor: c.border }}>
          <Pressable
            accessibilityRole="button"
            accessibilityState={{ selected: added }}
            accessibilityLabel={`${item.name}, ${item.brand}, ${typeLabel(item.type)}, ${added ? "on your shelf" : "add to shelf"}`}
            onPress={() => update((s) => (isOnShelf(s, item.id) ? deleteProduct(s, libraryProductId(item.id)) : addFromLibrary(s, item)))}
            className="active:opacity-60"
            style={{ flex: 1, flexDirection: "row", alignItems: "center", gap: space.item, paddingVertical: space.item, minHeight: 68 }}
          >
            <View style={{ flex: 1 }}>
              <Text className="text-[13px] font-semibold text-muted-foreground" style={{ letterSpacing: 0.6 }}>
                {typeLabel(item.type).toUpperCase()}
                {item.brand ? `  ·  ${item.brand}` : ""}
              </Text>
              <Text className="text-[17px] font-bold text-foreground" style={{ lineHeight: 22 }}>
                {item.name}
              </Text>
              {unchecked ? (
                <Text className="text-[13px] text-muted-foreground" style={{ lineHeight: 18 }}>
                  Details not checked yet
                </Text>
              ) : null}
            </View>
            <SymbolView {...symbolProps(added ? "checkmark.circle.fill" : "plus.circle")} size={26} tintColor={added ? c.primary : c.mutedForeground} />
          </Pressable>
          <Pressable
            accessibilityRole="button"
            accessibilityState={{ selected: saved }}
            accessibilityLabel={saved ? `Remove ${item.name} from saved` : `Save ${item.name} for later`}
            onPress={bookmark}
            className="h-[44px] w-[44px] items-center justify-center active:opacity-60"
          >
            <SymbolView {...symbolProps(saved ? "bookmark.fill" : "bookmark")} size={22} tintColor={saved ? c.primary : c.mutedForeground} />
          </Pressable>
        </View>
      </View>
    </View>
  );
}
