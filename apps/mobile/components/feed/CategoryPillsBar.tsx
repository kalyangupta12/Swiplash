import { useRef } from 'react';
import { ScrollView, Text, TouchableOpacity, StyleSheet, useColorScheme } from 'react-native';
import { CATEGORIES, CATEGORY_ICONS, CATEGORY_LABELS } from '@swiplash/types';
import { useFeedStore } from '@/lib/feedStore';
import { Colors, Radius, Spacing, Typography } from '@/constants/Colors';

export function CategoryPillsBar() {
  const { category: activeCategory, setCategory } = useFeedStore();
  const scheme = useColorScheme();
  const colors = scheme === 'dark' ? Colors.dark : Colors.light;
  const scrollRef = useRef<ScrollView>(null);

  return (
    <ScrollView
      ref={scrollRef}
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.container}
      style={styles.scroll}
    >
      {/* All */}
      <TouchableOpacity
        onPress={() => setCategory(null)}
        style={[
          styles.pill,
          {
            backgroundColor:
              activeCategory === null ? colors.accent : colors.surfaceElevated,
          },
        ]}
        activeOpacity={0.75}
      >
        <Text
          style={[
            styles.pillText,
            { color: activeCategory === null ? '#fff' : colors.secondaryLabel },
          ]}
        >
          All
        </Text>
      </TouchableOpacity>

      {CATEGORIES.map((cat) => {
        const isActive = activeCategory === cat;
        return (
          <TouchableOpacity
            key={cat}
            onPress={() => setCategory(cat)}
            style={[
              styles.pill,
              {
                backgroundColor: isActive ? colors.accent : colors.surfaceElevated,
              },
            ]}
            activeOpacity={0.75}
          >
            <Text style={styles.pillIcon}>{CATEGORY_ICONS[cat]}</Text>
            <Text
              style={[styles.pillText, { color: isActive ? '#fff' : colors.secondaryLabel }]}
            >
              {CATEGORY_LABELS[cat]}
            </Text>
          </TouchableOpacity>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: {
    flexGrow: 0,
    paddingVertical: Spacing.sm,
  },
  container: {
    paddingHorizontal: Spacing.md,
    gap: Spacing.sm,
    flexDirection: 'row',
    alignItems: 'center',
  },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: Radius.full,
  },
  pillIcon: {
    fontSize: 13,
  },
  pillText: {
    ...Typography.caption1,
    fontWeight: '600',
  },
});
