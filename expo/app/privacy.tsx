import { Platform, ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { ModalTop } from "@/components/ModalTop";
import { readable } from "@/lib/layout";
import { space, useThemeColors } from "@/lib/theme";

const SECTIONS = [
  {
    title: "What stays on this phone",
    body: "Your routines, products, saved products, reviews, check-ins, notes, check-in photos, skin quiz answers and scan results are kept on this phone only. Removing the app removes them.",
  },
  {
    title: "Your account",
    body: "Skin scans need an account, which holds your email address and a password we can't read. RoseaSkin and Rose AI use the same accounts, so one email works in both.",
  },
  {
    title: "Skin scans",
    body: "A scan only runs after you agree on the scan screen. Your selfie, skin type and goals are then sent through our AI service provider, Lovable, to OpenAI to be read once. The selfie is not stored on our servers and is not used to identify you. We count how many scans each account makes so the service stays fair. You can switch your agreement off again on the scan screen.",
  },
  {
    title: "Product checks",
    body: "Checking a product needs an account. A barcode is looked up in Open Beauty Facts, a public product database, which receives only the barcode number. The ingredient list, or your photo of it, is then sent with your skin type through Lovable to OpenAI to be read once. The photo is not stored. Results are kept on this phone.",
  },
  {
    title: "Product library",
    body: "Searching the product library sends what you type to our server to find matching products.",
  },
  {
    title: "Deleting your data",
    body: "You can delete your account at any time under Account. If you use Rose AI with the same email, that account is deleted too. Scans, check-ins and products can each be deleted where you see them.",
  },
  {
    title: "Contact",
    body: "For privacy questions, or to ask us to delete your account or data, write to mariamitina.v@gmail.com.",
  },
] as const;

export default function PrivacyScreen() {
  const c = useThemeColors();
  const insets = useSafeAreaInsets();
  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: c.background }}
      contentContainerStyle={[
        readable,
        { paddingHorizontal: space.margin, paddingTop: Platform.OS === "ios" ? space.inset : insets.top + space.stack, paddingBottom: insets.bottom + space.group },
      ]}
    >
      <ModalTop label="Done" />
      <Text accessibilityRole="header" className="text-[28px] font-extrabold text-foreground" style={{ lineHeight: 34, letterSpacing: -0.6, marginTop: space.stack }}>
        Your data
      </Text>
      <View style={{ marginTop: space.inset, gap: space.margin }}>
        {SECTIONS.map((s) => (
          <View key={s.title} style={{ gap: space.inline }}>
            <Text className="text-[17px] font-bold text-foreground" style={{ lineHeight: 22 }}>
              {s.title}
            </Text>
            <Text selectable className="text-[17px] text-muted-foreground" style={{ lineHeight: 24 }}>
              {s.body}
            </Text>
          </View>
        ))}
      </View>
    </ScrollView>
  );
}
