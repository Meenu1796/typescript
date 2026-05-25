// src/screens/HomeScreen.tsx
import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
  ScrollView,
  Alert,
} from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { logoutUser } from '../store';
import type { RootState, AppDispatch } from '../store';
import {
  getGreeting,
  getGreetingEmoji,
  getCurrentTime,
  getCurrentDate,
} from '../utils/greeting';
import { COLORS, SPACING, RADIUS } from '../theme';

// ─────────────────────────────────────────────────────────────────────────────
// COMPONENT
// ─────────────────────────────────────────────────────────────────────────────
export default function HomeScreen(): React.JSX.Element {
  const dispatch = useDispatch<AppDispatch>();
  const { user } = useSelector((state: RootState) => state.user);

  // ── Live clock — updates every minute ─────────────────────────────────
  const [currentTime, setCurrentTime] = useState<string>(getCurrentTime());
  const [greeting, setGreeting] = useState<string>(getGreeting());
  const [emoji, setEmoji] = useState<string>(getGreetingEmoji());

  useEffect(() => {
    // Update time and greeting every 60 seconds
    const interval = setInterval(() => {
      setCurrentTime(getCurrentTime());
      setGreeting(getGreeting());
      setEmoji(getGreetingEmoji());
    }, 60000);

    return () => clearInterval(interval);
  }, []);

  // ── Logout handler ─────────────────────────────────────────────────────
  const handleLogout = (): void => {
    Alert.alert(
      'Logout',
      'Are you sure you want to logout? Your data will be cleared.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Logout',
          style: 'destructive',
          onPress: () => dispatch(logoutUser()),
        },
      ],
    );
  };

  // ── Background colour based on time of day ────────────────────────────
  const hour = new Date().getHours();
  const gradientBg =
    hour >= 0 && hour < 12
      ? '#FEF3C7' // morning  — warm yellow
      : hour >= 12 && hour < 17
      ? '#DBEAFE' // afternoon — light blue
      : '#EDE9FE'; // evening  — soft purple

  const gradientText =
    hour >= 0 && hour < 12
      ? '#92400E'
      : hour >= 12 && hour < 17
      ? '#1E3A8A'
      : '#4C1D95';

  // ── Render ─────────────────────────────────────────────────────────────
  return (
    <SafeAreaView style={styles.root}>
      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
      >
        {/* Greeting banner */}
        <View style={[styles.greetingBanner, { backgroundColor: gradientBg }]}>
          <Text style={styles.greetingEmoji}>{emoji}</Text>
          <Text style={[styles.greetingText, { color: gradientText }]}>
            {greeting}!
          </Text>
          <Text style={[styles.timeText, { color: gradientText + 'CC' }]}>
            {currentTime}
          </Text>
        </View>

        {/* Welcome card */}
        <View style={styles.welcomeCard}>
          <View style={styles.avatarCircle}>
            <Text style={styles.avatarText}>
              {user?.name.charAt(0).toUpperCase() ?? '?'}
            </Text>
          </View>
          <Text style={styles.welcomeLabel}>Welcome back,</Text>
          <Text style={styles.userName}>{user?.name ?? 'User'}</Text>
          <View style={styles.placeRow}>
            <Text style={styles.placeIcon}>📍</Text>
            <Text style={styles.placeText}>{user?.place ?? 'Unknown'}</Text>
          </View>
        </View>

        {/* Date card */}
        <View style={styles.dateCard}>
          <Text style={styles.dateLabel}>Today</Text>
          <Text style={styles.dateText}>{getCurrentDate()}</Text>
        </View>

        {/* Info cards */}
        <View style={styles.infoGrid}>
          <InfoCard emoji="👤" label="Name" value={user?.name ?? '-'} />
          <InfoCard emoji="📍" label="Place" value={user?.place ?? '-'} />
        </View>

        {/* Storage note */}
        <View style={styles.storageNote}>
          <Text style={styles.storageNoteText}>
            ✅ Your data is saved in AsyncStorage on this device
          </Text>
        </View>

        {/* Logout button */}
        <TouchableOpacity
          style={styles.logoutBtn}
          onPress={handleLogout}
          activeOpacity={0.85}
        >
          <Text style={styles.logoutText}>Logout</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// INFO CARD COMPONENT
// ─────────────────────────────────────────────────────────────────────────────
interface InfoCardProps {
  emoji: string;
  label: string;
  value: string;
}

function InfoCard({ emoji, label, value }: InfoCardProps): React.JSX.Element {
  return (
    <View style={styles.infoCard}>
      <Text style={styles.infoCardEmoji}>{emoji}</Text>
      <Text style={styles.infoCardLabel}>{label}</Text>
      <Text style={styles.infoCardValue} numberOfLines={2}>
        {value}
      </Text>
    </View>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// STYLES
// ─────────────────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.background },
  scroll: { padding: SPACING.xl, paddingBottom: 40 },

  // Greeting banner
  greetingBanner: {
    borderRadius: RADIUS.xl,
    padding: SPACING.xxl,
    alignItems: 'center',
    marginBottom: SPACING.lg,
  },
  greetingEmoji: { fontSize: 56, marginBottom: SPACING.sm },
  greetingText: { fontSize: 28, fontWeight: '700', marginBottom: SPACING.xs },
  timeText: { fontSize: 18, fontWeight: '600' },

  // Welcome card
  welcomeCard: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.xl,
    padding: SPACING.xxl,
    alignItems: 'center',
    marginBottom: SPACING.lg,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 3,
  },
  avatarCircle: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: COLORS.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: SPACING.md,
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  avatarText: { fontSize: 30, fontWeight: '700', color: '#fff' },
  welcomeLabel: {
    fontSize: 14,
    color: COLORS.textSecondary,
    marginBottom: SPACING.xs,
  },
  userName: {
    fontSize: 26,
    fontWeight: '800',
    color: COLORS.textPrimary,
    marginBottom: SPACING.sm,
  },
  placeRow: { flexDirection: 'row', alignItems: 'center', gap: SPACING.xs },
  placeIcon: { fontSize: 14 },
  placeText: { fontSize: 14, color: COLORS.textSecondary, fontWeight: '500' },

  // Date card
  dateCard: {
    backgroundColor: COLORS.primaryLight,
    borderRadius: RADIUS.lg,
    padding: SPACING.lg,
    marginBottom: SPACING.lg,
    borderWidth: 1,
    borderColor: COLORS.primary + '30',
  },
  dateLabel: {
    fontSize: 12,
    color: COLORS.primary,
    fontWeight: '600',
    marginBottom: 4,
  },
  dateText: { fontSize: 15, color: COLORS.primary, fontWeight: '700' },

  // Info grid
  infoGrid: {
    flexDirection: 'row',
    gap: SPACING.md,
    marginBottom: SPACING.lg,
  },
  infoCard: {
    flex: 1,
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: SPACING.lg,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  infoCardEmoji: { fontSize: 28, marginBottom: SPACING.sm },
  infoCardLabel: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginBottom: 4,
    fontWeight: '600',
  },
  infoCardValue: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.textPrimary,
    textAlign: 'center',
  },

  // Storage note
  storageNote: {
    backgroundColor: COLORS.successLight,
    borderRadius: RADIUS.md,
    padding: SPACING.md,
    marginBottom: SPACING.xxl,
    borderWidth: 1,
    borderColor: COLORS.success + '40',
  },
  storageNoteText: {
    fontSize: 12,
    color: COLORS.success,
    textAlign: 'center',
    fontWeight: '600',
  },

  // Logout
  logoutBtn: {
    backgroundColor: COLORS.errorLight,
    borderRadius: RADIUS.md,
    padding: SPACING.lg,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.error + '40',
  },
  logoutText: { fontSize: 15, fontWeight: '700', color: COLORS.error },
});
