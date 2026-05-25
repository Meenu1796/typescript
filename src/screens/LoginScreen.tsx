// src/screens/LoginScreen.tsx
import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  KeyboardAvoidingView,
  ScrollView,
  Platform,
  SafeAreaView,
} from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import {
  loginUser,
  clearError,
  validateUserData,
  UserData,
  ValidationErrors,
} from '../store';
import type { RootState, AppDispatch } from '../store';
import { COLORS, SPACING, RADIUS } from '../theme';

// ─────────────────────────────────────────────────────────────────────────────
// COMPONENT
// ─────────────────────────────────────────────────────────────────────────────
export default function LoginScreen(): React.JSX.Element {
  const dispatch = useDispatch<AppDispatch>();
  const { loading, error } = useSelector((state: RootState) => state.user);

  // ── Local state ────────────────────────────────────────────────────────
  const [name, setName] = useState<string>('');
  const [place, setPlace] = useState<string>('');
  const [errors, setErrors] = useState<ValidationErrors>({});
  const [nameTouched, setNameTouched] = useState<boolean>(false);
  const [placeTouched, setPlaceTouched] = useState<boolean>(false);

  // Clear Redux error when user starts typing
  useEffect(() => {
    if (error) dispatch(clearError());
  }, [name, place]);

  // ── Real-time validation ───────────────────────────────────────────────
  useEffect(() => {
    if (nameTouched || placeTouched) {
      const validationErrors = validateUserData({ name, place });
      setErrors(validationErrors);
    }
  }, [name, place, nameTouched, placeTouched]);

  // ── Submit handler ─────────────────────────────────────────────────────
  const handleSubmit = async (): Promise<void> => {
    // Mark both fields as touched
    setNameTouched(true);
    setPlaceTouched(true);

    // Validate
    const validationErrors = validateUserData({ name, place });
    setErrors(validationErrors);

    if (Object.keys(validationErrors).length > 0) return;

    const userData: UserData = { name, place };
    await dispatch(loginUser(userData));
  };

  // ── Render ─────────────────────────────────────────────────────────────
  return (
    <SafeAreaView style={styles.root}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.scroll}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Logo / Header */}
          <View style={styles.header}>
            <Text style={styles.logo}>👋</Text>
            <Text style={styles.title}>Welcome!</Text>
            <Text style={styles.subtitle}>
              Enter your details to get started
            </Text>
          </View>

          {/* Form card */}
          <View style={styles.card}>
            {/* Name field */}
            <View style={styles.fieldGroup}>
              <Text style={styles.label}>Your Name</Text>
              <TextInput
                style={[
                  styles.input,
                  nameTouched && errors.name ? styles.inputError : null,
                  nameTouched && !errors.name && name
                    ? styles.inputSuccess
                    : null,
                ]}
                placeholder="Enter your full name"
                placeholderTextColor={COLORS.textLight}
                value={name}
                onChangeText={setName}
                onBlur={() => setNameTouched(true)}
                autoCapitalize="words"
                returnKeyType="next"
                maxLength={50}
              />
              {/* Error message */}
              {nameTouched && errors.name ? (
                <View style={styles.errorRow}>
                  <Text style={styles.errorText}>⚠ {errors.name}</Text>
                </View>
              ) : null}
              {/* Success tick */}
              {nameTouched && !errors.name && name ? (
                <View style={styles.successRow}>
                  <Text style={styles.successText}>✓ Looks good!</Text>
                </View>
              ) : null}
            </View>

            {/* Place field */}
            <View style={styles.fieldGroup}>
              <Text style={styles.label}>Your Place</Text>
              <TextInput
                style={[
                  styles.input,
                  placeTouched && errors.place ? styles.inputError : null,
                  placeTouched && !errors.place && place
                    ? styles.inputSuccess
                    : null,
                ]}
                placeholder="Enter your city or place"
                placeholderTextColor={COLORS.textLight}
                value={place}
                onChangeText={setPlace}
                onBlur={() => setPlaceTouched(true)}
                autoCapitalize="words"
                returnKeyType="done"
                onSubmitEditing={handleSubmit}
                maxLength={100}
              />
              {placeTouched && errors.place ? (
                <View style={styles.errorRow}>
                  <Text style={styles.errorText}>⚠ {errors.place}</Text>
                </View>
              ) : null}
              {placeTouched && !errors.place && place ? (
                <View style={styles.successRow}>
                  <Text style={styles.successText}>✓ Looks good!</Text>
                </View>
              ) : null}
            </View>

            {/* Redux error */}
            {error ? (
              <View style={styles.reduxError}>
                <Text style={styles.reduxErrorText}>❌ {error}</Text>
              </View>
            ) : null}

            {/* Submit button */}
            <TouchableOpacity
              style={[styles.button, loading && styles.buttonDisabled]}
              onPress={handleSubmit}
              disabled={loading}
              activeOpacity={0.85}
            >
              {loading ? (
                <View style={styles.buttonInner}>
                  <ActivityIndicator color="#fff" size="small" />
                  <Text style={styles.buttonText}>Saving...</Text>
                </View>
              ) : (
                <Text style={styles.buttonText}>Continue →</Text>
              )}
            </TouchableOpacity>
          </View>

          {/* Info note */}
          <View style={styles.infoNote}>
            <Text style={styles.infoNoteText}>
              🔒 Your data is stored locally on this device only
            </Text>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// STYLES
// ─────────────────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.background },
  scroll: { flexGrow: 1, padding: SPACING.xl, justifyContent: 'center' },

  header: { alignItems: 'center', marginBottom: SPACING.xxxl },
  logo: { fontSize: 64, marginBottom: SPACING.md },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginBottom: SPACING.sm,
  },
  subtitle: { fontSize: 15, color: COLORS.textSecondary, textAlign: 'center' },

  card: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.xl,
    padding: SPACING.xxl,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 4,
  },

  fieldGroup: { marginBottom: SPACING.lg },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.textSecondary,
    marginBottom: SPACING.sm,
  },

  input: {
    borderWidth: 1.5,
    borderColor: COLORS.border,
    borderRadius: RADIUS.md,
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.md,
    fontSize: 16,
    color: COLORS.textPrimary,
    backgroundColor: COLORS.background,
  },
  inputError: { borderColor: COLORS.error, backgroundColor: COLORS.errorLight },
  inputSuccess: {
    borderColor: COLORS.success,
    backgroundColor: COLORS.successLight,
  },

  errorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: SPACING.xs,
  },
  errorText: { fontSize: 12, color: COLORS.error, marginLeft: 4 },
  successRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: SPACING.xs,
  },
  successText: { fontSize: 12, color: COLORS.success, marginLeft: 4 },

  reduxError: {
    backgroundColor: COLORS.errorLight,
    borderRadius: RADIUS.md,
    padding: SPACING.md,
    marginBottom: SPACING.lg,
    borderWidth: 1,
    borderColor: COLORS.error + '40',
  },
  reduxErrorText: { fontSize: 13, color: COLORS.error, textAlign: 'center' },

  button: {
    backgroundColor: COLORS.primary,
    borderRadius: RADIUS.md,
    padding: SPACING.lg,
    alignItems: 'center',
    marginTop: SPACING.sm,
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  buttonDisabled: { opacity: 0.6 },
  buttonInner: { flexDirection: 'row', alignItems: 'center', gap: SPACING.sm },
  buttonText: { fontSize: 16, fontWeight: '700', color: '#fff' },

  infoNote: { alignItems: 'center', marginTop: SPACING.xl },
  infoNoteText: { fontSize: 12, color: COLORS.textLight, textAlign: 'center' },
});
