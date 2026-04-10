import {
  View, Text, TouchableOpacity, StyleSheet,
  useColorScheme, ScrollView, Switch,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useUser, useClerk } from '@clerk/clerk-expo';
import { useRouter } from 'expo-router';
import { Colors, Radius, Spacing, Typography } from '@/constants/Colors';
import { ChevronRight, LogOut, User } from 'lucide-react-native';
import { useFeedStore } from '@/lib/feedStore';
import { CATEGORIES, CATEGORY_ICONS, CATEGORY_LABELS } from '@swiplash/types';
import { useState } from 'react';
import { api } from '@/lib/api';

export default function ProfileScreen() {
  const { isSignedIn, user } = useUser();
  const { signOut } = useClerk();
  const router = useRouter();
  const scheme = useColorScheme();
  const colors = scheme === 'dark' ? Colors.dark : Colors.light;
  const [selectedCategories, setSelectedCategories] = useState<Set<string>>(new Set());

  const toggleCategory = (cat: string) => {
    const next = new Set(selectedCategories);
    if (next.has(cat)) next.delete(cat);
    else next.add(cat);
    setSelectedCategories(next);
    api.put('/users/preferences', { categories: Array.from(next) }).catch(() => {});
  };

  if (!isSignedIn) {
    return (
      <SafeAreaView style={[styles.root, styles.center, { backgroundColor: colors.background }]} edges={['top']}>
        <User size={44} color={colors.tertiaryLabel} />
        <Text style={[styles.heading, { color: colors.label }]}>Sign in to personalize</Text>
        <TouchableOpacity
          onPress={() => router.push('/auth/sign-in')}
          style={[styles.btn, { backgroundColor: colors.accent }]}
        >
          <Text style={styles.btnText}>Sign In</Text>
        </TouchableOpacity>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.root, { backgroundColor: colors.background }]} edges={['top']}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <Text style={[styles.pageTitle, { color: colors.label }]}>Profile</Text>

        {/* User card */}
        <View style={[styles.card, { backgroundColor: colors.surface }]}>
          <View style={[styles.avatar, { backgroundColor: colors.accent }]}>
            <Text style={styles.avatarText}>
              {user?.firstName?.[0] ?? user?.emailAddresses[0]?.emailAddress[0] ?? '?'}
            </Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text style={[styles.name, { color: colors.label }]}>
              {user?.fullName || 'User'}
            </Text>
            <Text style={[styles.email, { color: colors.secondaryLabel }]}>
              {user?.emailAddresses[0]?.emailAddress}
            </Text>
          </View>
        </View>

        {/* Categories preference */}
        <Text style={[styles.sectionTitle, { color: colors.secondaryLabel }]}>
          INTERESTS
        </Text>
        <View style={[styles.card, { backgroundColor: colors.surface }]}>
          {CATEGORIES.map((cat, i) => (
            <View
              key={cat}
              style={[
                styles.row,
                i < CATEGORIES.length - 1 && { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.separator },
              ]}
            >
              <Text style={styles.catIcon}>{CATEGORY_ICONS[cat]}</Text>
              <Text style={[styles.catLabel, { color: colors.label }]}>
                {CATEGORY_LABELS[cat]}
              </Text>
              <Switch
                value={selectedCategories.has(cat)}
                onValueChange={() => toggleCategory(cat)}
                trackColor={{ false: colors.separator, true: colors.accent }}
                ios_backgroundColor={colors.separator}
              />
            </View>
          ))}
        </View>

        {/* Sign out */}
        <TouchableOpacity
          onPress={() => signOut()}
          style={[styles.card, styles.row, { backgroundColor: colors.surface }]}
          activeOpacity={0.75}
        >
          <LogOut size={18} color={colors.red} />
          <Text style={[styles.catLabel, { color: colors.red }]}>Sign Out</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  center: { alignItems: 'center', justifyContent: 'center', gap: Spacing.md },
  scroll: { paddingHorizontal: Spacing.md, paddingBottom: Spacing.xl },
  pageTitle: { ...Typography.largeTitle, marginBottom: Spacing.lg, marginTop: Spacing.sm },
  sectionTitle: { ...Typography.footnote, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.8, marginTop: Spacing.lg, marginBottom: Spacing.sm, marginLeft: Spacing.sm },
  card: {
    borderRadius: Radius.xl,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
    marginBottom: Spacing.sm,
  },
  row: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: Spacing.md, paddingVertical: 13, gap: Spacing.md },
  avatar: { width: 48, height: 48, borderRadius: 24, alignItems: 'center', justifyContent: 'center' },
  avatarText: { ...Typography.title3, color: '#fff' },
  name: { ...Typography.headline },
  email: { ...Typography.subheadline },
  catIcon: { fontSize: 18 },
  catLabel: { ...Typography.body, flex: 1 },
  btn: { paddingHorizontal: 24, paddingVertical: 12, borderRadius: Radius.full },
  btnText: { ...Typography.headline, color: '#fff' },
  heading: { ...Typography.title3 },
});
