import { create } from 'zustand';
import type { ArticleDTO } from '@swiplash/types';
import { api } from '@/lib/api';

interface FeedState {
  articles: ArticleDTO[];
  currentIndex: number;
  isLoading: boolean;
  hasMore: boolean;
  page: number;
  category: string | null;

  fetchArticles: (reset?: boolean) => Promise<void>;
  nextArticle: () => void;
  prevArticle: () => void;
  setCategory: (cat: string | null) => void;
  bookmarkedIds: Set<string>;
  toggleBookmark: (id: string) => void;
}

export const useFeedStore = create<FeedState>((set, get) => ({
  articles: [],
  currentIndex: 0,
  isLoading: false,
  hasMore: true,
  page: 1,
  category: null,
  bookmarkedIds: new Set(),

  fetchArticles: async (reset = false) => {
    const { page, category, isLoading, hasMore } = get();
    if (isLoading || (!reset && !hasMore)) return;

    const currentPage = reset ? 1 : page;
    set({ isLoading: true });

    try {
      const params = new URLSearchParams({
        page: String(currentPage),
        pageSize: '20',
      });
      if (category) params.set('category', category);

      const { data } = await api.get(`/articles?${params}`);
      const newArticles = data.data as ArticleDTO[];

      set((state) => ({
        articles: reset ? newArticles : [...state.articles, ...newArticles],
        currentIndex: reset ? 0 : state.currentIndex,
        page: currentPage + 1,
        hasMore: data.hasMore,
        isLoading: false,
      }));
    } catch {
      set({ isLoading: false });
    }
  },

  nextArticle: () => {
    const { currentIndex, articles, fetchArticles, hasMore } = get();
    const next = currentIndex + 1;
    if (next < articles.length) {
      set({ currentIndex: next });
      // Prefetch more when 5 left
      if (articles.length - next <= 5 && hasMore) {
        fetchArticles();
      }
    }
  },

  prevArticle: () => {
    set((state) => ({
      currentIndex: Math.max(0, state.currentIndex - 1),
    }));
  },

  setCategory: (cat) => {
    set({ category: cat });
    get().fetchArticles(true);
  },

  toggleBookmark: (id: string) => {
    set((state) => {
      const next = new Set(state.bookmarkedIds);
      if (next.has(id)) {
        next.delete(id);
        api.delete(`/bookmarks/${id}`).catch(() => {});
      } else {
        next.add(id);
        api.post(`/bookmarks/${id}`).catch(() => {});
      }
      return { bookmarkedIds: next };
    });
  },
}));
