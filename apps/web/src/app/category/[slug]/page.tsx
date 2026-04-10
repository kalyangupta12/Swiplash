import { Suspense } from 'react';
import { ArticleFeed } from '@/components/feed/ArticleFeed';
import { CategoryPills } from '@/components/feed/CategoryPills';
import { CATEGORY_LABELS, CATEGORY_ICONS, CATEGORIES } from '@swiplash/types';
import type { Category } from '@swiplash/types';

interface CategoryPageProps {
  params: { slug: string };
}

export function generateStaticParams() {
  return CATEGORIES.map((cat) => ({ slug: cat.toLowerCase() }));
}

export default function CategoryPage({ params }: CategoryPageProps) {
  const category = params.slug.toUpperCase() as Category;
  const label = CATEGORY_LABELS[category] ?? params.slug;
  const icon = CATEGORY_ICONS[category] ?? '📰';

  return (
    <div className="max-w-3xl mx-auto px-4">
      <div className="mb-4 pt-2">
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <span>{icon}</span> {label}
        </h1>
      </div>
      <CategoryPills />
      <Suspense
        fallback={
          <div className="space-y-4">
            {Array.from({ length: 5 }).map((_, i) => (
              <div
                key={i}
                className="h-36 rounded-2xl bg-apple-gray-5 dark:bg-[#2c2c2e] animate-pulse"
              />
            ))}
          </div>
        }
      >
        <ArticleFeed category={category} />
      </Suspense>
    </div>
  );
}
