import { View, Text, ScrollView, TouchableOpacity, StyleSheet, useColorScheme } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFeedStore } from '@/lib/feedStore';
import { Colors, Radius, Spacing, Typography } from '@/constants/Colors';
import { CATEGORIES, CATEGORY_ICONS, CATEGORY_LABELS } from '@swiplash/types';
import { useRouter } from 'expo-router';

export default function ExploreScreen() {
  const { setCategory } = useFeedStore();
  const router = useRouter();
  const scheme = useColorScheme();
  const colors = scheme === 'dark' ? Colors.dark : Colors.light;

  const selectCategory = (cat: string) => {
    setCategory(cat);
    router.push('/tabs');
  };

  return (
    <SafeAreaView style={[styles.root, { backgroundColor: colors.background }]} edges={['top']}>
      <Text style={[styles.title, { color: colors.label }]}>Explore</Text>
      <ScrollView contentContainerStyle={styles.grid} showsVerticalScrollIndicator={false}>
        {CATEGORIES.map((cat) => (
          <TouchableOpacity
            key={cat}
            onPress={() => selectCategory(cat)}
            style={[styles.tile, { backgroundColor: colors.surface }]}
            activeOpacity={0.75}
          >
            <Text style={styles.tileIcon}>{CATEGORY_ICONS[cat]}</Text>
            <Text style={[styles.tileLabel, { color: colors.label }]}>
              {CATEGORY_LABELS[cat]}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  title: { ...Typography.largeTitle, paddingHorizontal: Spacing.lg, marginBottom: Spacing.md, marginTop: Spacing.sm },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: Spacing.md,
    gap: Spacing.md,
    paddingBottom: Spacing.xl,
  },
  tile: {
    width: '45%',
    aspectRatio: 1.4,
    borderRadius: Radius.xl,
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  tileIcon: { fontSize: 32 },
  tileLabel: { ...Typography.headline, textAlign: 'center' },
});
