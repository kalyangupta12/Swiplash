import { Dimensions, Image, Linking, StyleSheet, Text, TouchableOpacity, View, useColorScheme } from 'react-native';
import { GestureDetector, Gesture } from 'react-native-gesture-handler';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
  runOnJS,
  interpolate,
  Extrapolation,
} from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { BookmarkIcon, ExternalLink, ChevronUp, ChevronDown } from 'lucide-react-native';
import { useFeedStore } from '@/lib/feedStore';
import { Colors, Radius, Spacing, Typography } from '@/constants/Colors';
import { CATEGORY_ICONS, CATEGORY_LABELS } from '@swiplash/types';
import type { ArticleDTO } from '@swiplash/types';

const { height: SCREEN_HEIGHT, width: SCREEN_WIDTH } = Dimensions.get('window');
const SWIPE_THRESHOLD = SCREEN_HEIGHT * 0.2;
const SPRING_CONFIG = { damping: 20, stiffness: 180, mass: 0.8 };

interface SwipeCardProps {
  article: ArticleDTO;
}

export function SwipeCard({ article }: SwipeCardProps) {
  const { nextArticle, prevArticle, bookmarkedIds, toggleBookmark } = useFeedStore();
  const scheme = useColorScheme();
  const colors = scheme === 'dark' ? Colors.dark : Colors.light;

  const translateY = useSharedValue(0);
  const opacity = useSharedValue(1);

  const doNext = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    nextArticle();
  };

  const doPrev = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    prevArticle();
  };

  const pan = Gesture.Pan()
    .activeOffsetY([-10, 10])
    .onUpdate((e) => {
      translateY.value = e.translationY;
    })
    .onEnd((e) => {
      if (e.translationY < -SWIPE_THRESHOLD) {
        // Swipe up → next
        translateY.value = withTiming(-SCREEN_HEIGHT, { duration: 250 });
        opacity.value = withTiming(0, { duration: 200 }, () => {
          translateY.value = 0;
          opacity.value = withTiming(1, { duration: 150 });
          runOnJS(doNext)();
        });
      } else if (e.translationY > SWIPE_THRESHOLD) {
        // Swipe down → prev
        translateY.value = withTiming(SCREEN_HEIGHT, { duration: 250 });
        opacity.value = withTiming(0, { duration: 200 }, () => {
          translateY.value = 0;
          opacity.value = withTiming(1, { duration: 150 });
          runOnJS(doPrev)();
        });
      } else {
        translateY.value = withSpring(0, SPRING_CONFIG);
      }
    });

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.value }],
    opacity: opacity.value,
  }));

  const overlayOpacity = useAnimatedStyle(() => ({
    opacity: interpolate(Math.abs(translateY.value), [0, 80], [0, 0.15], Extrapolation.CLAMP),
    backgroundColor: translateY.value < 0 ? colors.accent : colors.purple,
  }));

  const isBookmarked = bookmarkedIds.has(article.id);

  return (
    <GestureDetector gesture={pan}>
      <Animated.View style={[styles.card, { backgroundColor: colors.surface }, animatedStyle]}>
        {/* Gesture color flash */}
        <Animated.View style={[StyleSheet.absoluteFill, styles.overlay, overlayOpacity]} />

        {/* Image */}
        {article.imageUrl ? (
          <Image
            source={{ uri: article.imageUrl }}
            style={styles.image}
            resizeMode="cover"
          />
        ) : (
          <View
            style={[
              styles.imagePlaceholder,
              { backgroundColor: colors.surfaceElevated },
            ]}
          />
        )}

        {/* Content area */}
        <View style={[styles.content, { backgroundColor: colors.surface }]}>
          {/* Category + source */}
          <View style={styles.meta}>
            <Text style={[styles.category, { color: colors.accent }]}>
              {CATEGORY_ICONS[article.category]} {CATEGORY_LABELS[article.category]}
            </Text>
            <Text style={[styles.source, { color: colors.secondaryLabel }]}>
              {article.source}
            </Text>
          </View>

          {/* Title */}
          <Text style={[styles.title, { color: colors.label }]} numberOfLines={3}>
            {article.title}
          </Text>

          {/* Summary */}
          <Text style={[styles.summary, { color: colors.secondaryLabel }]} numberOfLines={5}>
            {article.summary}
          </Text>

          {/* Action row */}
          <View style={styles.actions}>
            <TouchableOpacity
              onPress={() => Linking.openURL(article.originalUrl)}
              style={[styles.readBtn, { backgroundColor: colors.accent }]}
              activeOpacity={0.75}
            >
              <ExternalLink size={14} color="#fff" />
              <Text style={styles.readBtnText}>Read original</Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
                toggleBookmark(article.id);
              }}
              style={[
                styles.iconBtn,
                {
                  backgroundColor: isBookmarked ? `${colors.accent}18` : colors.surfaceElevated,
                },
              ]}
              activeOpacity={0.7}
            >
              <BookmarkIcon
                size={18}
                color={isBookmarked ? colors.accent : colors.secondaryLabel}
                fill={isBookmarked ? colors.accent : 'none'}
              />
            </TouchableOpacity>
          </View>
        </View>

        {/* Swipe hint arrows */}
        <View style={styles.hints}>
          <ChevronUp size={16} color={colors.tertiaryLabel} />
        </View>
        <View style={[styles.hints, styles.hintsBottom]}>
          <ChevronDown size={16} color={colors.tertiaryLabel} />
        </View>
      </Animated.View>
    </GestureDetector>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    marginHorizontal: Spacing.md,
    marginBottom: Spacing.sm,
    borderRadius: Radius.xxl,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 16,
    elevation: 5,
  },
  overlay: {
    zIndex: 10,
    borderRadius: Radius.xxl,
  },
  image: {
    width: '100%',
    height: '42%',
  },
  imagePlaceholder: {
    width: '100%',
    height: '42%',
  },
  content: {
    flex: 1,
    padding: Spacing.lg,
    paddingTop: Spacing.md,
  },
  meta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    marginBottom: Spacing.sm,
  },
  category: {
    ...Typography.caption1,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  source: {
    ...Typography.caption1,
    textTransform: 'capitalize',
  },
  title: {
    ...Typography.title3,
    marginBottom: Spacing.sm,
    lineHeight: 26,
  },
  summary: {
    ...Typography.subheadline,
    lineHeight: 22,
    flex: 1,
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    marginTop: Spacing.md,
  },
  readBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 12,
    borderRadius: Radius.xl,
  },
  readBtnText: {
    ...Typography.subheadline,
    color: '#fff',
    fontWeight: '600',
  },
  iconBtn: {
    width: 46,
    height: 46,
    borderRadius: Radius.lg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  hints: {
    position: 'absolute',
    top: 12,
    left: 0,
    right: 0,
    alignItems: 'center',
  },
  hintsBottom: {
    top: undefined,
    bottom: 12,
  },
});
