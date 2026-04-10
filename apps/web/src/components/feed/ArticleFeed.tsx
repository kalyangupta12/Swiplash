'use client';

import useSWR from 'swr';
import { api } from '@/lib/api';
import { ArticleCard } from './ArticleCard';
import type { ArticleDTO, PaginatedResponse } from '@swiplash/types';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const fetcher = (url: string): Promise<any> => api.get(url).then((r) => r.data);

export function ArticleFeed({ category }: { category?: string }) {
  const url = category ? `/articles?category=${category}&pageSize=20` : '/articles?pageSize=20';
  const { data, error, isLoading } = useSWR<PaginatedResponse<ArticleDTO>>(url, fetcher, {
    refreshInterval: 60000,
  });

  if (isLoading) {
    return (
      <div className="space-y-4">
        {Array.from({ length: 6 }).map((_, i) => (
          <ArticleCardSkeleton key={i} />
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-16 text-[var(--text-secondary)]">
        <p className="text-lg font-medium">Couldn't load news</p>
        <p className="text-sm mt-1">Check your connection and try again</p>
      </div>
    );
  }

  const articles = data?.data ?? [];

  if (articles.length === 0) {
    return (
      <div className="text-center py-16 text-[var(--text-secondary)]">
        <p className="text-lg font-medium">No articles yet</p>
        <p className="text-sm mt-1">Check back shortly</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {articles.map((article, i) => (
        <div
          key={article.id}
          className="animate-slide-up"
          style={{ animationDelay: `${i * 30}ms`, animationFillMode: 'both' }}
        >
          <ArticleCard article={article} />
        </div>
      ))}
    </div>
  );
}

function ArticleCardSkeleton() {
  return (
    <div className="card p-4 flex gap-4 animate-pulse">
      <div className="flex-1 space-y-2.5">
        <div className="h-3 w-16 rounded-full bg-apple-gray-5 dark:bg-[#3a3a3c]" />
        <div className="h-4 w-full rounded-full bg-apple-gray-5 dark:bg-[#3a3a3c]" />
        <div className="h-4 w-4/5 rounded-full bg-apple-gray-5 dark:bg-[#3a3a3c]" />
        <div className="h-3 w-full rounded-full bg-apple-gray-5 dark:bg-[#3a3a3c]" />
        <div className="h-3 w-3/4 rounded-full bg-apple-gray-5 dark:bg-[#3a3a3c]" />
      </div>
      <div className="w-24 h-24 rounded-xl bg-apple-gray-5 dark:bg-[#3a3a3c] shrink-0" />
    </div>
  );
}
