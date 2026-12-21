import { router } from "expo-router";
import { SymbolView } from "expo-symbols";
import { useState } from "react";
import { ActivityIndicator, Platform, Pressable, ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { ModalTop } from "@/components/ModalTop";
import { useToast } from "@/components/ui/Toast";
import { requestMessage } from "@/lib/account";
import { deleteAccount } from "@/lib/api.gen";
import { readable } from "@/lib/layout";
import { signOut, useSession } from "@/lib/supabase-auth";
import { symbolProps } from "@/lib/symbols";
import { space, useThemeColors } from "@/lib/theme";

export default function AccountScreen() {
  const c = useThemeColors();
  const insets = useSafeAreaInsets();
  const toast = useToast();
  const { session, loading } = useSession();
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const leave = async () => {
    await signOut();
    toast.show({ message: "Signed out" });
    router.back();
  };

  const remove = async () => {
    setBusy(true);
    setError("");
    try {
      await deleteAccount();
      await signOut();
      toast.show({ message: "Account deleted" });
      router.back();
    } catch (e) {
      setError(requestMessage(e, "Your account wasn't deleted. Check your connection and try again."));
      setBusy(false);
    }
  };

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
        Account
      </Text>

      {loading ? (
        <View className="bg-muted" style={{ height: 22, width: "60%", borderRadius: 11, marginTop: space.inset }} />
      ) : session ? (
        <>
          <Text className="text-[17px] text-muted-foreground" style={{ lineHeight: 22, marginTop: space.stack }}>
            Signed in as {session.user.email}
          </Text>
          <Pressable
            accessibilityRole="button"
            onPress={leave}
            className="min-h-[52px] items-center justify-center rounded-full bg-secondary active:opacity-80"
            style={{ marginTop: space.group }}
          >
            <Text className="text-[17px] font-bold text-secondary-foreground">Sign out</Text>
          </Pressable>
        </>
      ) : (
        <>
          <Text className="text-[17px] text-muted-foreground" style={{ lineHeight: 22, marginTop: space.stack }}>
            You're not signed in. An account is only needed for skin scans.
          </Text>
          <Pressable
            accessibilityRole="button"
            onPress={() => router.push("/sign-in")}
            className="min-h-[52px] items-center justify-center rounded-full bg-primary active:opacity-80"
            style={{ marginTop: space.group }}
          >
            <Text className="text-[17px] font-bold text-primary-foreground">Sign in or create an account</Text>
          </Pressable>
        </>
      )}

      <Pressable
        accessibilityRole="link"
        onPress={() => router.push("/privacy")}
        className="min-h-[52px] flex-row items-center active:opacity-60"
        style={{ marginTop: space.group }}
      >
        <Text className="flex-1 text-[17px] text-foreground">How RoseaSkin handles your data</Text>
        <SymbolView {...symbolProps("chevron.right")} size={16} tintColor={c.mutedForeground} />
      </Pressable>

      {session ? (
        confirming ? (
          <View style={{ marginTop: space.group, gap: space.item }}>
            <Text className="text-[17px] font-bold text-foreground" style={{ lineHeight: 22 }}>
              Delete your account for good?
            </Text>
            <Text className="text-[15px] text-muted-foreground" style={{ lineHeight: 20 }}>
              This can't be undone. If you use Rose AI with the same email, that account and what it saved are deleted too. Your routines,
              check-ins and scans stay on this phone.
            </Text>
            {error ? (
              <Text accessibilityRole="alert" className="text-[15px] font-semibold text-destructive" style={{ lineHeight: 20 }}>
                {error}
              </Text>
            ) : null}
            <Pressable
              accessibilityRole="button"
              accessibilityState={{ busy, disabled: busy }}
              disabled={busy}
              onPress={remove}
              className="min-h-[52px] items-center justify-center rounded-full bg-destructive active:opacity-80"
            >
              {busy ? <ActivityIndicator color={c.background} /> : <Text className="text-[17px] font-bold text-background">Delete permanently</Text>}
            </Pressable>
            <Pressable accessibilityRole="button" disabled={busy} onPress={() => setConfirming(false)} className="min-h-[44px] items-center justify-center active:opacity-60">
              <Text className="text-[17px] font-semibold text-primary">Keep my account</Text>
            </Pressable>
          </View>
        ) : (
          <Pressable accessibilityRole="button" onPress={() => setConfirming(true)} className="min-h-[52px] justify-center active:opacity-60" style={{ marginTop: space.pause }}>
            <Text className="text-[17px] font-semibold text-destructive">Delete account</Text>
          </Pressable>
        )
      ) : null}
    </ScrollView>
  );
}
