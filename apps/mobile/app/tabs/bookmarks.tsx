import { useEffect, useState } from 'react';
import {
  View, Text, FlatList, TouchableOpacity, Image,
  StyleSheet, useColorScheme, ActivityIndicator, Linking,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useUser } from '@clerk/clerk-expo';
import { useRouter } from 'expo-router';
import { api } from '@/lib/api';
import { Colors, Radius, Spacing, Typography } from '@/constants/Colors';
import { CATEGORY_ICONS, CATEGORY_LABELS } from '@swiplash/types';
import type { ArticleDTO } from '@swiplash/types';
import { Bookmark, ExternalLink } from 'lucide-react-native';

export default function BookmarksScreen() {
  const { isSignedIn } = useUser();
  const router = useRouter();
  const scheme = useColorScheme();
  const colors = scheme === 'dark' ? Colors.dark : Colors.light;
  const [bookmarks, setBookmarks] = useState<Array<{ article: ArticleDTO }>>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isSignedIn) return;
    api.get('/bookmarks').then((r) => setBookmarks(r.data.data || [])).finally(() => setLoading(false));
  }, [isSignedIn]);

  if (!isSignedIn) {
    return (
      <SafeAreaView style={[styles.root, styles.center, { backgroundColor: colors.background }]} edges={['top']}>
        <Bookmark size={44} color={colors.tertiaryLabel} />
        <Text style={[styles.emptyTitle, { color: colors.label }]}>Sign in to view bookmarks</Text>
        <TouchableOpacity onPress={() => router.push('/auth/sign-in')} style={[styles.btn, { backgroundColor: colors.accent }]}>
          <Text style={styles.btnText}>Sign In</Text>
        </TouchableOpacity>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.root, { backgroundColor: colors.background }]} edges={['top']}>
      <Text style={[styles.title, { color: colors.label }]}>Bookmarks</Text>
      {loading ? (
        <ActivityIndicator style={{ flex: 1 }} color={colors.accent} />
      ) : bookmarks.length === 0 ? (
        <View style={[styles.center, { flex: 1 }]}>
          <Bookmark size={44} color={colors.tertiaryLabel} />
          <Text style={[styles.emptyTitle, { color: colors.label }]}>No bookmarks yet</Text>
          <Text style={[styles.emptySubtitle, { color: colors.secondaryLabel }]}>Swipe right on an article to save it</Text>
        </View>
      ) : (
        <FlatList
          data={bookmarks}
          keyExtractor={(b) => b.article.id}
          contentContainerStyle={styles.list}
          renderItem={({ item: { article } }) => (
            <TouchableOpacity
              onPress={() => Linking.openURL(article.originalUrl)}
              style={[styles.card, { backgroundColor: colors.surface }]}
              activeOpacity={0.75}
            >
              {article.imageUrl && (
                <Image source={{ uri: article.imageUrl }} style={styles.cardImage} />
              )}
              <View style={styles.cardBody}>
                <Text style={[styles.cardCat, { color: colors.accent }]}>
                  {CATEGORY_ICONS[article.category]} {CATEGORY_LABELS[article.category]}
                </Text>
                <Text style={[styles.cardTitle, { color: colors.label }]} numberOfLines={2}>
                  {article.title}
                </Text>
                <Text style={[styles.cardSummary, { color: colors.secondaryLabel }]} numberOfLines={3}>
                  {article.summary}
                </Text>
              </View>
            </TouchableOpacity>
          )}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  center: { alignItems: 'center', justifyContent: 'center', gap: Spacing.md },
  title: { ...Typography.largeTitle, paddingHorizontal: Spacing.lg, marginBottom: Spacing.md, marginTop: Spacing.sm },
  list: { paddingHorizontal: Spacing.md, gap: Spacing.md, paddingBottom: Spacing.xl },
  card: {
    borderRadius: Radius.xl,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  cardImage: { width: '100%', height: 140 },
  cardBody: { padding: Spacing.md, gap: 6 },
  cardCat: { ...Typography.caption1, fontWeight: '700', textTransform: 'uppercase' },
  cardTitle: { ...Typography.headline },
  cardSummary: { ...Typography.subheadline, lineHeight: 20 },
  btn: { paddingHorizontal: 24, paddingVertical: 12, borderRadius: Radius.full },
  btnText: { ...Typography.headline, color: '#fff' },
  emptyTitle: { ...Typography.title3 },
  emptySubtitle: { ...Typography.subheadline },
});
