'use client';

import useSWR from 'swr';
import { api } from '@/lib/api';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowLeft, ExternalLink, Share2 } from 'lucide-react';
import { formatDate } from '@/lib/utils';
import { CATEGORY_ICONS, CATEGORY_LABELS } from '@swiplash/types';
import type { ArticleDTO } from '@swiplash/types';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const fetcher = (url: string): Promise<any> => api.get(url).then((r) => r.data);

export function ArticleDetail({ id }: { id: string }) {
  const { data, isLoading, error } = useSWR<{ data: ArticleDTO }>(`/articles/${id}`, fetcher);
  const article = data?.data;

  const share = async () => {
    if (!article) return;
    if (typeof window !== 'undefined' && 'share' in window.navigator) {
      await window.navigator.share({
        title: article.title,
        text: article.summary,
        url: window.location.href,
      });
    }
  };

  const canShare = typeof window !== 'undefined' && 'share' in window.navigator;

  if (isLoading) return null;
  if (error || !article) {
    return (
      <div className="text-center py-20 text-[var(--text-secondary)]">
        Article not found
      </div>
    );
  }

  return (
    <article className="py-4 animate-fade-in">
      {/* Back */}
      <Link
        href="/"
        className="inline-flex items-center gap-1.5 text-apple-blue text-sm font-medium mb-6 hover:underline"
      >
        <ArrowLeft size={15} /> Back
      </Link>

      {/* Category badge */}
      <div className="flex items-center gap-2 mb-3">
        <span className="text-xs font-semibold text-apple-blue uppercase tracking-wider">
          {CATEGORY_ICONS[article.category]} {CATEGORY_LABELS[article.category]}
        </span>
        <span className="text-xs text-[var(--text-tertiary)]">·</span>
        <span className="text-xs text-[var(--text-tertiary)] capitalize">{article.source}</span>
        <span className="text-xs text-[var(--text-tertiary)]">·</span>
        <span className="text-xs text-[var(--text-tertiary)]">{formatDate(article.publishedAt)}</span>
      </div>

      {/* Title */}
      <h1 className="text-2xl font-bold leading-tight text-[var(--text-primary)] mb-4">
        {article.title}
      </h1>

      {/* Image */}
      {article.imageUrl && (
        <div className="relative w-full h-56 rounded-2xl overflow-hidden mb-6 bg-apple-gray-5 dark:bg-[#2c2c2e]">
          <Image
            src={article.imageUrl}
            alt={article.title}
            fill
            className="object-cover"
            unoptimized
          />
        </div>
      )}

      {/* Summary card */}
      <div className="card p-5 mb-6">
        <p className="text-base leading-relaxed text-[var(--text-primary)]">{article.summary}</p>
      </div>

      {/* Actions */}
      <div className="flex items-center gap-3">
        <a
          href={article.originalUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="btn-primary flex-1 justify-center"
        >
          Read Full Story <ExternalLink size={15} />
        </a>
        {canShare && (
          <button onClick={share} className="btn-secondary px-4 py-2.5">
            <Share2 size={16} />
          </button>
        )}
      </div>
    </article>
  );
}

