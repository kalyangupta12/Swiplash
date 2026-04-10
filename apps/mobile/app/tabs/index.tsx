import { useEffect } from 'react';
import { View, StyleSheet, Dimensions, useColorScheme } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFeedStore } from '@/lib/feedStore';
import { SwipeCard } from '@/components/cards/SwipeCard';
import { LoadingBubble } from '@/components/ui/LoadingBubble';
import { CategoryPillsBar } from '@/components/feed/CategoryPillsBar';
import { Colors } from '@/constants/Colors';

const { height } = Dimensions.get('window');

export default function HomeScreen() {
  const { articles, currentIndex, isLoading, fetchArticles } = useFeedStore();
  const scheme = useColorScheme();
  const colors = scheme === 'dark' ? Colors.dark : Colors.light;

  useEffect(() => {
    fetchArticles(true);
  }, []);

  const article = articles[currentIndex];

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <SafeAreaView style={styles.safe} edges={['top']}>
        <CategoryPillsBar />
        {isLoading && articles.length === 0 ? (
          <View style={styles.center}>
            <LoadingBubble color={colors.accent} />
          </View>
        ) : article ? (
          <SwipeCard key={article.id} article={article} />
        ) : null}
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  safe: { flex: 1 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
});
