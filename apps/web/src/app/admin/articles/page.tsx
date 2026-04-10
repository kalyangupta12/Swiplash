'use client';

import useSWR, { mutate } from 'swr';
import { api } from '@/lib/api';
import type { ArticleDTO } from '@swiplash/types';
import { Check, Star, Trash2, RefreshCw } from 'lucide-react';
import { CATEGORY_ICONS, CATEGORY_LABELS } from '@swiplash/types';
import { useState } from 'react';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const fetcher = (url: string): Promise<any> => api.get(url).then((r) => r.data);

export default function AdminArticlesPage() {
  const { data, isLoading } = useSWR<{ data: ArticleDTO[] }>('/admin/articles/pending', fetcher);
  const [triggerLoading, setTriggerLoading] = useState(false);
  const articles = data?.data ?? [];

  const triggerFetch = async () => {
    setTriggerLoading(true);
    try {
      await api.post('/admin/articles/trigger-fetch');
      setTimeout(() => mutate('/admin/articles/pending'), 5000);
    } finally {
      setTriggerLoading(false);
    }
  };

  const approve = async (id: string) => {
    await api.patch(`/admin/articles/${id}/approve`);
    mutate('/admin/articles/pending');
  };

  const feature = async (id: string) => {
    await api.patch(`/admin/articles/${id}/feature`);
    mutate('/admin/articles/pending');
  };

  const reject = async (id: string) => {
    await api.patch(`/admin/articles/${id}/reject`);
    mutate('/admin/articles/pending');
  };

  return (
    <div className="animate-fade-in">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-[var(--text-primary)]">
          Pending Articles
          {articles.length > 0 && (
            <span className="ml-2 text-base font-medium bg-apple-orange/10 text-orange-500 rounded-full px-2.5 py-0.5">
              {articles.length}
            </span>
          )}
        </h1>
        <button
          onClick={triggerFetch}
          disabled={triggerLoading}
          className="btn-secondary flex items-center gap-2"
        >
          <RefreshCw size={15} className={triggerLoading ? 'animate-spin' : ''} />
          {triggerLoading ? 'Fetching…' : 'Trigger Fetch'}
        </button>
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="card p-4 h-24 animate-pulse" />
          ))}
        </div>
      ) : articles.length === 0 ? (
        <div className="card p-10 text-center text-[var(--text-secondary)]">
          <p className="text-lg font-medium">All caught up!</p>
          <p className="text-sm mt-1">No articles pending review</p>
        </div>
      ) : (
        <div className="space-y-3">
          {articles.map((article) => (
            <div key={article.id} className="card p-4 flex gap-3">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-xs font-semibold text-[var(--text-tertiary)] uppercase">
                    {CATEGORY_ICONS[article.category]} {CATEGORY_LABELS[article.category]}
                  </span>
                  <span className="text-xs text-[var(--text-tertiary)] capitalize">
                    · {article.source}
                  </span>
                </div>
                <h3 className="font-medium text-[var(--text-primary)] line-clamp-2 text-sm mb-1">
                  {article.title}
                </h3>
                <p className="text-xs text-[var(--text-secondary)] line-clamp-2">{article.summary}</p>
              </div>
              {/* Action buttons */}
              <div className="flex items-start gap-2 shrink-0 pt-1">
                <button
                  onClick={() => approve(article.id)}
                  className="p-2 rounded-xl bg-green-500/10 text-green-600 dark:text-green-400 hover:bg-green-500/20 transition-colors"
                  title="Approve"
                >
                  <Check size={15} />
                </button>
                <button
                  onClick={() => feature(article.id)}
                  className="p-2 rounded-xl bg-yellow-500/10 text-yellow-600 dark:text-yellow-400 hover:bg-yellow-500/20 transition-colors"
                  title="Feature"
                >
                  <Star size={15} />
                </button>
                <button
                  onClick={() => reject(article.id)}
                  className="p-2 rounded-xl bg-red-500/10 text-red-600 dark:text-red-400 hover:bg-red-500/20 transition-colors"
                  title="Reject"
                >
                  <Trash2 size={15} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
