// src/components/library/CreatePlaylistDialog.tsx (owner: Adrian)
import { Ionicons } from "@expo/vector-icons";
import { useState } from "react";
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  TextInput,
  View,
} from "react-native";

import { AppText, Button } from "@/components/ui";
import { colors, fonts, radius, sizes, spacing } from "@/theme";

export type CreatePlaylistDialogProps = {
  visible: boolean;
  existingNames: string[];
  onClose: () => void;
  onSubmit: (name: string) => Promise<{ error: string | null }>;
};

export function CreatePlaylistDialog({
  visible,
  existingNames,
  onClose,
  onSubmit,
}: CreatePlaylistDialogProps) {
  const [name, setName] = useState("");
  const [focused, setFocused] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  // Clear the form each time the dialog opens, so a name that was typed and then
  // cancelled is not still sitting in the field on the next open.
  //
  // This compares the prop during render rather than in an effect. An effect runs
  // after the dialog has already painted, so the stale name would be visible for a
  // frame and the reset would force a second render on top of it - the cascading
  // render that react-hooks/set-state-in-effect exists to catch. Adjusting state
  // during render is React's documented answer: it re-runs this component before
  // anything reaches the screen, so the user only ever sees the empty form.
  const [wasVisible, setWasVisible] = useState(visible);
  if (visible !== wasVisible) {
    setWasVisible(visible);
    if (visible) {
      setName("");
      setSubmitError(null);
      setSubmitting(false);
    }
  }

  const trimmed = name.trim();
  const isDuplicate =
    trimmed.length > 0 &&
    existingNames.some(
      (existing) => existing.trim().toLowerCase() === trimmed.toLowerCase(),
    );

  const errorMessage = isDuplicate
    ? `You already have a playlist called ${trimmed}.`
    : submitError;

  const canSave = trimmed.length > 0 && !isDuplicate && !submitting;

  async function handleSave() {
    if (!canSave) return;
    setSubmitting(true);
    setSubmitError(null);
    const result = await onSubmit(trimmed);
    setSubmitting(false);
    if (result.error) {
      setSubmitError(result.error);
    }
  }

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      statusBarTranslucent
      onRequestClose={onClose}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        style={styles.scrim}
      >
        <Pressable
          style={StyleSheet.absoluteFill}
          onPress={onClose}
          accessibilityLabel="Close dialog"
        />

        <View
          style={styles.card}
          accessibilityViewIsModal
          accessibilityLabel="New playlist dialog"
        >
          <AppText variant="title">New playlist</AppText>

          <View style={styles.fieldGroup}>
            <AppText variant="small" color="text">
              Name
            </AppText>
            <TextInput
              value={name}
              onChangeText={(next) => {
                setName(next);
                if (submitError) setSubmitError(null);
              }}
              onFocus={() => setFocused(true)}
              onBlur={() => setFocused(false)}
              placeholder="For example, Road trip"
              placeholderTextColor={colors.textMuted}
              autoFocus
              returnKeyType="done"
              onSubmitEditing={handleSave}
              maxLength={60}
              accessibilityLabel="Playlist name"
              style={[
                styles.input,
                focused && styles.inputFocused,
                Boolean(errorMessage) && styles.inputError,
              ]}
            />

            {errorMessage ? (
              <View
                style={styles.errorRow}
                accessible
                accessibilityRole="alert"
                accessibilityLabel={errorMessage}
              >
                <Ionicons
                  name="alert-circle-outline"
                  size={16}
                  color={colors.danger}
                />
                <AppText
                  variant="small"
                  color="danger"
                  style={styles.errorText}
                >
                  {errorMessage}
                </AppText>
              </View>
            ) : (
              <AppText variant="small" color="textMuted">
                You can rename it later
              </AppText>
            )}
          </View>

          <View style={styles.actions}>
            <Pressable
              onPress={onClose}
              accessibilityRole="button"
              accessibilityLabel="Cancel"
              style={({ pressed }) => [
                styles.cancelBtn,
                pressed && styles.pressed,
              ]}
            >
              <AppText variant="button" color="text">
                Cancel
              </AppText>
            </Pressable>
            <Button
              title="Save"
              onPress={handleSave}
              disabled={!canSave}
              loading={submitting}
              style={styles.saveBtn}
            />
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  scrim: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.6)",
    justifyContent: "flex-start",
    paddingTop: 120,
    paddingHorizontal: spacing.xl,
  },
  card: {
    backgroundColor: colors.surfaceRaised,
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.xl,
    gap: spacing.lg,
  },
  fieldGroup: {
    gap: spacing.sm,
  },
  input: {
    height: 52,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    paddingHorizontal: spacing.lg,
    color: colors.text,
    fontFamily: fonts.body,
    fontSize: 16,
  },
  inputFocused: {
    borderColor: colors.accent,
    borderWidth: 2,
  },
  inputError: {
    borderColor: colors.danger,
    borderWidth: 2,
  },
  errorRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs,
  },
  errorText: {
    flex: 1,
  },
  actions: {
    flexDirection: "row",
    justifyContent: "flex-end",
    alignItems: "center",
    gap: spacing.sm,
  },
  cancelBtn: {
    minHeight: sizes.touchTarget,
    minWidth: sizes.touchTarget,
    paddingHorizontal: spacing.lg,
    alignItems: "center",
    justifyContent: "center",
  },
  saveBtn: {
    minWidth: 96,
  },
  pressed: {
    opacity: 0.7,
  },
});
