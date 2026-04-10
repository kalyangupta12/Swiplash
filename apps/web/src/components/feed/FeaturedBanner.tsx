'use client';

import useSWR from 'swr';
import { api } from '@/lib/api';
import Link from 'next/link';
import Image from 'next/image';
import type { ArticleDTO } from '@swiplash/types';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const fetcher = (url: string): Promise<any> => api.get(url).then((r) => r.data);

export function FeaturedBanner() {
  const { data, isLoading } = useSWR<{ data: ArticleDTO[] }>('/articles/featured', fetcher);
  const article = data?.data?.[0];

  if (isLoading || !article) {
    return (
      <div className="h-52 rounded-3xl bg-apple-gray-5 dark:bg-[#2c2c2e] animate-pulse mb-6" />
    );
  }

  return (
    <Link href={`/article/${article.id}`}>
      <div className="relative rounded-3xl overflow-hidden h-52 mb-6 group cursor-pointer">
        {article.imageUrl ? (
          <Image
            src={article.imageUrl}
            alt={article.title}
            fill
            className="object-cover group-hover:scale-105 transition-transform duration-500"
            unoptimized
          />
        ) : (
          <div className="absolute inset-0 bg-gradient-to-br from-apple-blue to-apple-indigo" />
        )}
        {/* Gradient overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />
        {/* Content */}
        <div className="absolute bottom-0 left-0 right-0 p-5">
          <span className="inline-block text-xs font-semibold text-white/80 uppercase tracking-wider mb-1">
            Featured
          </span>
          <h2 className="text-white font-bold text-lg leading-tight line-clamp-2">
            {article.title}
          </h2>
          <p className="text-white/70 text-sm mt-1 line-clamp-2">{article.summary}</p>
        </div>
      </div>
    </Link>
  );
}
