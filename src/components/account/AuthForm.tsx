// src/components/account/AuthForm.tsx
import { Ionicons } from "@expo/vector-icons";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "expo-router";
import { useState } from "react";
import {
  Controller,
  useForm,
  type Control,
  type FieldValues,
  type Path,
} from "react-hook-form";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  type TextInputProps,
} from "react-native";
import { useAuth } from "../../context/AuthContext";
import {
  signInSchema,
  signUpSchema,
  type SignInValues,
  type SignUpValues,
} from "../../schemas/auth";

import { colors } from "@/theme";

// short aliases for David's theme roles, so the styles below stay the same
const c = {
  bg: colors.background,
  surface: colors.surface,
  border: colors.border,
  text: colors.text,
  muted: colors.textMuted,
  accent: colors.accent,
  danger: colors.danger,
  onAccent: colors.onAccent, // dark text on the accent button
};

type FieldProps<T extends FieldValues> = {
  control: Control<T>;
  name: Path<T>;
  label: string;
} & Omit<TextInputProps, "value" | "onChangeText" | "onBlur">;

// Labelled input wired to react-hook-form; shows its own Zod format error
function Field<T extends FieldValues>({
  control,
  name,
  label,
  ...input
}: FieldProps<T>) {
  return (
    <Controller
      control={control}
      name={name}
      render={({
        field: { value, onChange, onBlur },
        fieldState: { error },
      }) => (
        <View style={s.field}>
          <Text style={s.label}>{label}</Text>
          <TextInput
            style={[s.input, error && s.inputError]}
            value={value}
            onChangeText={onChange}
            onBlur={onBlur}
            placeholderTextColor={c.muted}
            accessibilityLabel={label}
            {...input}
          />
          {error && <Text style={s.fieldError}>{error.message}</Text>}
        </View>
      )}
    />
  );
}

// Server errors go here, never on a field, so it doesn't hint which one was wrong
function ErrorBanner({ message }: { message: string }) {
  return (
    <View style={s.banner} accessibilityRole="alert">
      <Ionicons name="alert-circle-outline" size={20} color={c.danger} />
      <Text style={s.bannerText}>{message}</Text>
    </View>
  );
}

function PrimaryButton({
  label,
  loading,
  onPress,
}: {
  label: string;
  loading: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      style={[s.button, loading && s.buttonDisabled]}
      onPress={onPress}
      disabled={loading} // blocks double taps while the request runs
      accessibilityRole="button"
      accessibilityState={{ disabled: loading, busy: loading }}
    >
      {loading ? (
        <ActivityIndicator color={c.onAccent} />
      ) : (
        <Text style={s.buttonText}>{label}</Text>
      )}
    </Pressable>
  );
}

function SignInForm({ onDone }: { onDone: () => void }) {
  const { signIn } = useAuth();
  const [formError, setFormError] = useState<string | null>(null);
  const {
    control,
    handleSubmit,
    resetField,
    formState: { isSubmitting },
  } = useForm<SignInValues>({
    resolver: zodResolver(signInSchema),
    defaultValues: { email: "", password: "" },
  });

  const onSubmit = async (data: SignInValues) => {
    setFormError(null);
    const { error } = await signIn(data.email, data.password);
    if (error) {
      setFormError(error);
      resetField("password"); // don't leave a rejected password on screen
      return;
    }
    onDone();
  };

  return (
    <>
      {formError && <ErrorBanner message={formError} />}
      <Field
        control={control}
        name="email"
        label="Email"
        keyboardType="email-address"
        autoCapitalize="none"
        autoComplete="email"
        textContentType="emailAddress"
      />
      <Field
        control={control}
        name="password"
        label="Password"
        secureTextEntry
        autoCapitalize="none"
        autoComplete="password"
        textContentType="password"
      />
      <PrimaryButton
        label="Sign in"
        loading={isSubmitting}
        onPress={handleSubmit(onSubmit)}
      />
    </>
  );
}

function SignUpForm({ onDone }: { onDone: () => void }) {
  const { signUp } = useAuth();
  const [formError, setFormError] = useState<string | null>(null);
  const {
    control,
    handleSubmit,
    resetField,
    formState: { isSubmitting },
  } = useForm<SignUpValues>({
    resolver: zodResolver(signUpSchema),
    defaultValues: { email: "", password: "", confirmPassword: "" },
  });

  const onSubmit = async (data: SignUpValues) => {
    setFormError(null);
    const { error } = await signUp(data.email, data.password);
    if (error) {
      setFormError(error);
      resetField("password");
      resetField("confirmPassword");
      return;
    }
    onDone(); // "Confirm email" is off, so sign-up also signs in
  };

  return (
    <>
      {formError && <ErrorBanner message={formError} />}
      <Field
        control={control}
        name="email"
        label="Email"
        keyboardType="email-address"
        autoCapitalize="none"
        autoComplete="email"
        textContentType="emailAddress"
      />
      <Field
        control={control}
        name="password"
        label="Password"
        secureTextEntry
        autoCapitalize="none"
        autoComplete="new-password"
        textContentType="newPassword"
      />
      <Field
        control={control}
        name="confirmPassword"
        label="Confirm password"
        secureTextEntry
        autoCapitalize="none"
        autoComplete="new-password"
        textContentType="newPassword"
      />
      <PrimaryButton
        label="Create account"
        loading={isSubmitting}
        onPress={handleSubmit(onSubmit)}
      />
    </>
  );
}

// The sign-in route renders this
export function AuthScreen() {
  const router = useRouter();
  const { user, loading, signOut } = useAuth();
  const [mode, setMode] = useState<"signIn" | "signUp">("signIn");

  // back to where they came from, or Library if opened directly
  const leave = () =>
    router.canGoBack() ? router.back() : router.replace("/");

  if (loading) {
    return (
      <View style={[s.screen, s.center]}>
        <ActivityIndicator color={c.accent} />
      </View>
    );
  }

  // Already signed in: show the account and Sign out
  if (user) {
    return (
      <View style={[s.screen, s.center]}>
        <Ionicons name="person-circle-outline" size={64} color={c.muted} />
        <Text style={s.title}>Signed in</Text>
        <Text style={s.muted}>{user.email}</Text>
        <PrimaryButton label="Sign out" loading={false} onPress={signOut} />
        <Pressable style={s.link} onPress={leave} accessibilityRole="button">
          <Text style={s.linkText}>Back to music</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      style={s.screen}
      behavior={Platform.OS === "ios" ? "padding" : undefined} // iOS needs help keeping fields above the keyboard
    >
      <ScrollView
        contentContainerStyle={s.content}
        keyboardShouldPersistTaps="handled"
      >
        <Text style={s.title}>
          {mode === "signIn" ? "Sign in" : "Create account"}
        </Text>
        <Text style={s.muted}>
          An account backs up your playlists. Music works without one.
        </Text>

        {/* key remounts the form, so switching modes clears fields and errors */}
        {mode === "signIn" ? (
          <SignInForm key="in" onDone={leave} />
        ) : (
          <SignUpForm key="up" onDone={leave} />
        )}

        <Pressable
          style={s.link}
          onPress={() => setMode(mode === "signIn" ? "signUp" : "signIn")}
          accessibilityRole="button"
        >
          <Text style={s.linkText}>
            {mode === "signIn"
              ? "No account? Create one"
              : "Have an account? Sign in"}
          </Text>
        </Pressable>

        <Pressable style={s.link} onPress={leave} accessibilityRole="button">
          <Text style={s.linkMuted}>Continue without an account</Text>
        </Pressable>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: c.bg },
  center: {
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
    padding: 24,
  },
  content: { padding: 24, paddingTop: 48, gap: 16 },
  title: { color: c.text, fontSize: 28, fontWeight: "700" },
  muted: { color: c.muted, fontSize: 15 },
  field: { gap: 6 },
  label: { color: c.text, fontSize: 14, fontWeight: "600" },
  input: {
    minHeight: 48,
    borderWidth: 1,
    borderColor: c.border,
    borderRadius: 12,
    paddingHorizontal: 14,
    color: c.text,
    backgroundColor: c.surface,
    fontSize: 16, // 16+ stops iOS zooming in on focus
  },
  inputError: { borderColor: c.danger },
  fieldError: { color: c.danger, fontSize: 13 },
  banner: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: c.danger,
  },
  bannerText: { color: c.text, flex: 1, fontSize: 14 },
  button: {
    minHeight: 48,
    borderRadius: 999,
    backgroundColor: c.accent,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 24,
    alignSelf: "stretch",
  },
  buttonDisabled: { opacity: 0.6 },
  buttonText: { color: c.onAccent, fontSize: 16, fontWeight: "700" }, // dark text on accent, per the design rules
  link: { minHeight: 48, justifyContent: "center", alignItems: "center" },
  linkText: { color: c.accent, fontSize: 15, fontWeight: "600" },
  linkMuted: { color: c.muted, fontSize: 15 },
});
