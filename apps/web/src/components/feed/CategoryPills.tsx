'use client';

import { usePathname, useRouter } from 'next/navigation';
import { CATEGORIES, CATEGORY_ICONS, CATEGORY_LABELS } from '@swiplash/types';
import { cn } from '@/lib/utils';

export function CategoryPills() {
  const pathname = usePathname();
  const router = useRouter();

  const isHome = pathname === '/';
  const currentCategory = pathname.startsWith('/category/')
    ? pathname.split('/')[2]?.toUpperCase()
    : null;

  return (
    <div className="flex items-center gap-2 overflow-x-auto pb-3 mb-4 no-scrollbar">
      <button
        onClick={() => router.push('/')}
        className={cn(
          'shrink-0 px-4 py-1.5 rounded-full text-sm font-medium transition-all',
          isHome
            ? 'bg-apple-blue text-white'
            : 'bg-apple-gray-6 dark:bg-[#2c2c2e] text-[var(--text-secondary)] hover:bg-apple-gray-5'
        )}
      >
        All
      </button>
      {CATEGORIES.map((cat) => (
        <button
          key={cat}
          onClick={() => router.push(`/category/${cat.toLowerCase()}`)}
          className={cn(
            'shrink-0 flex items-center gap-1.5 px-4 py-1.5 rounded-full text-sm font-medium transition-all',
            currentCategory === cat
              ? 'bg-apple-blue text-white'
              : 'bg-apple-gray-6 dark:bg-[#2c2c2e] text-[var(--text-secondary)] hover:bg-apple-gray-5'
          )}
        >
          <span>{CATEGORY_ICONS[cat]}</span>
          <span>{CATEGORY_LABELS[cat]}</span>
        </button>
      ))}
    </div>
  );
}
