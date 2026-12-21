import { router } from "expo-router";
import { useState } from "react";
import { ActivityIndicator, KeyboardAvoidingView, Platform, Pressable, ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { ModalTop } from "@/components/ModalTop";
import { SegmentedControl } from "@/components/native";
import { Input } from "@/components/ui/Input";
import { createAccount } from "@/lib/account";
import { authMessage, credentialProblem } from "@/lib/account-rules";
import { readable } from "@/lib/layout";
import { signIn } from "@/lib/supabase-auth";
import { space, useThemeColors } from "@/lib/theme";

type Mode = "create" | "signin";

export default function SignInScreen() {
  const c = useThemeColors();
  const insets = useSafeAreaInsets();
  const [mode, setMode] = useState<Mode>("create");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [sentTo, setSentTo] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async () => {
    const problem = credentialProblem(email, password, mode === "create");
    if (problem) return setError(problem);
    setError("");
    setBusy(true);
    try {
      const address = email.trim();
      if (mode === "create") {
        const signedIn = await createAccount(address, password);
        if (!signedIn) {
          setSentTo(address);
          setMode("signin");
          return;
        }
      } else {
        await signIn(address, password);
      }
      router.back();
    } catch (e) {
      setError(authMessage(e));
    } finally {
      setBusy(false);
    }
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: c.background }} behavior={Platform.OS === "ios" ? "padding" : "height"}>
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={[
          readable,
          { paddingHorizontal: space.margin, paddingTop: Platform.OS === "ios" ? space.inset : insets.top + space.stack, paddingBottom: insets.bottom + space.group },
        ]}
      >
        <ModalTop />
        <Text accessibilityRole="header" className="text-[28px] font-extrabold text-foreground" style={{ lineHeight: 34, letterSpacing: -0.6, marginTop: space.stack }}>
          {mode === "create" ? "Create your account" : "Sign in"}
        </Text>
        <Text className="text-[17px] text-muted-foreground" style={{ lineHeight: 22, marginTop: space.stack }}>
          An account is only needed for skin scans. Your routines and check-ins stay on this phone.
        </Text>

        <View style={{ marginTop: space.group, gap: space.item }}>
          <SegmentedControl<Mode>
            options={[
              { value: "create", label: "New account" },
              { value: "signin", label: "Sign in" },
            ]}
            value={mode}
            onChange={(next) => {
              setMode(next);
              setError("");
            }}
          />
          {sentTo ? (
            <View className="rounded-control bg-accent" style={{ padding: space.inset }}>
              <Text className="text-[17px] font-bold text-accent-foreground" style={{ lineHeight: 22 }}>
                Check your email
              </Text>
              <Text className="text-[15px] text-accent-foreground" style={{ lineHeight: 20 }}>
                We sent a link to {sentTo}. Open it to confirm, then sign in here.
              </Text>
            </View>
          ) : null}
          <Input
            value={email}
            onChangeText={(v) => {
              setEmail(v);
              setError("");
            }}
            placeholder="Email"
            placeholderTextColor={c.mutedForeground}
            accessibilityLabel="Email"
            autoCapitalize="none"
            autoCorrect={false}
            keyboardType="email-address"
            textContentType="emailAddress"
            autoComplete="email"
            style={{ fontSize: 17, minHeight: 52 }}
          />
          <Input
            value={password}
            onChangeText={(v) => {
              setPassword(v);
              setError("");
            }}
            placeholder={mode === "create" ? "Password, 8 characters or more" : "Password"}
            placeholderTextColor={c.mutedForeground}
            accessibilityLabel="Password"
            secureTextEntry
            autoCapitalize="none"
            textContentType={mode === "create" ? "newPassword" : "password"}
            autoComplete={mode === "create" ? "new-password" : "current-password"}
            onSubmitEditing={submit}
            style={{ fontSize: 17, minHeight: 52 }}
          />
          {error ? (
            <Text accessibilityRole="alert" className="text-[15px] font-semibold text-destructive" style={{ lineHeight: 20 }}>
              {error}
            </Text>
          ) : null}
        </View>

        <Pressable
          accessibilityRole="button"
          accessibilityState={{ busy, disabled: busy }}
          disabled={busy}
          onPress={submit}
          className="min-h-[52px] items-center justify-center rounded-full bg-primary active:opacity-80"
          style={{ marginTop: space.group }}
        >
          {busy ? (
            <ActivityIndicator color={c.primaryForeground} />
          ) : (
            <Text className="text-[17px] font-bold text-primary-foreground">{mode === "create" ? "Create account" : "Sign in"}</Text>
          )}
        </Pressable>
        <Pressable accessibilityRole="link" onPress={() => router.push("/privacy")} className="min-h-[44px] items-center justify-center active:opacity-60" style={{ marginTop: space.stack }}>
          <Text className="text-[15px] font-semibold text-primary">How RoseaSkin handles your data</Text>
        </Pressable>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
