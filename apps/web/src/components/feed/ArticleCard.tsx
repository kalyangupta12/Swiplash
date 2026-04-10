'use client';

import { useRouter } from 'next/navigation';
import Image from 'next/image';
import { Bookmark, BookmarkCheck, ExternalLink } from 'lucide-react';
import { useState } from 'react';
import { useUser } from '@clerk/nextjs';
import { formatDate } from '@/lib/utils';
import { api } from '@/lib/api';
import { CATEGORY_ICONS, CATEGORY_LABELS } from '@swiplash/types';
import type { ArticleDTO } from '@swiplash/types';

interface ArticleCardProps {
  article: ArticleDTO;
}

const CATEGORY_COLORS: Record<string, string> = {
  TECHNOLOGY: 'bg-blue-500/10 text-blue-600 dark:text-blue-400',
  BUSINESS: 'bg-green-500/10 text-green-600 dark:text-green-400',
  WORLD: 'bg-purple-500/10 text-purple-600 dark:text-purple-400',
  SPORTS: 'bg-orange-500/10 text-orange-600 dark:text-orange-400',
  SCIENCE: 'bg-teal-500/10 text-teal-600 dark:text-teal-400',
  CRYPTO: 'bg-yellow-500/10 text-yellow-600 dark:text-yellow-400',
  WEB3: 'bg-indigo-500/10 text-indigo-600 dark:text-indigo-400',
  DEFI: 'bg-pink-500/10 text-pink-600 dark:text-pink-400',
  NFT: 'bg-rose-500/10 text-rose-600 dark:text-rose-400',
  ENTERTAINMENT: 'bg-red-500/10 text-red-600 dark:text-red-400',
};

export function ArticleCard({ article }: ArticleCardProps) {
  const router = useRouter();
  const { isSignedIn } = useUser();
  const [bookmarked, setBookmarked] = useState(false);
  const [bookmarkLoading, setBookmarkLoading] = useState(false);

  const toggleBookmark = async (e: React.MouseEvent) => {
    e.preventDefault();
    if (!isSignedIn || bookmarkLoading) return;
    setBookmarkLoading(true);
    try {
      if (bookmarked) {
        await api.delete(`/bookmarks/${article.id}`);
        setBookmarked(false);
      } else {
        await api.post(`/bookmarks/${article.id}`);
        setBookmarked(true);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setBookmarkLoading(false);
    }
  };

  const categoryColor = CATEGORY_COLORS[article.category] || 'bg-gray-500/10 text-gray-600';
  const categoryIcon = CATEGORY_ICONS[article.category];
  const categoryLabel = CATEGORY_LABELS[article.category];

  return (
    <div
      role="article"
      onClick={() => router.push(`/article/${article.id}`)}
      onKeyDown={(e) => e.key === 'Enter' && router.push(`/article/${article.id}`)}
      tabIndex={0}
      className="cursor-pointer"
    >
      <article className="card p-4 flex gap-4 hover:shadow-apple-md transition-all duration-200 group">
        <div className="flex-1 min-w-0 flex flex-col gap-2">
          {/* Category + source + time */}
          <div className="flex items-center gap-2 flex-wrap">
            <span
              className={`inline-flex items-center gap-1 text-xs font-semibold px-2 py-0.5 rounded-full ${categoryColor}`}
            >
              {categoryIcon} {categoryLabel}
            </span>
            <span className="text-xs text-[var(--text-tertiary)] capitalize">{article.source}</span>
            <span className="text-xs text-[var(--text-tertiary)]">·</span>
            <span className="text-xs text-[var(--text-tertiary)]">
              {formatDate(article.publishedAt)}
            </span>
          </div>

          {/* Title */}
          <h2 className="font-semibold text-[15px] leading-snug text-[var(--text-primary)] line-clamp-2 group-hover:text-apple-blue transition-colors">
            {article.title}
          </h2>

          {/* Summary */}
          <p className="text-sm text-[var(--text-secondary)] leading-relaxed line-clamp-3">
            {article.summary}
          </p>

          {/* Actions */}
          <div className="flex items-center gap-3 mt-auto pt-1">
            <a
              href={article.originalUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(e) => e.stopPropagation()}
              className="inline-flex items-center gap-1 text-xs text-apple-blue hover:underline"
            >
              Read original <ExternalLink size={11} />
            </a>
            {isSignedIn && (
              <button
                onClick={toggleBookmark}
                disabled={bookmarkLoading}
                className={`ml-auto p-1.5 rounded-xl transition-colors ${
                  bookmarked
                    ? 'text-apple-blue'
                    : 'text-[var(--text-tertiary)] hover:text-apple-blue'
                }`}
                aria-label={bookmarked ? 'Remove bookmark' : 'Bookmark'}
              >
                {bookmarked ? <BookmarkCheck size={17} /> : <Bookmark size={17} />}
              </button>
            )}
          </div>
        </div>

        {/* Image */}
        {article.imageUrl && (
          <div className="shrink-0 w-24 h-24 md:w-28 md:h-28 rounded-xl overflow-hidden bg-apple-gray-5 dark:bg-[#2c2c2e]">
            <Image
              src={article.imageUrl}
              alt={article.title}
              width={112}
              height={112}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
              unoptimized
            />
          </div>
        )}
      </article>
    </div>
  );
}
