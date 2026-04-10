import { Suspense } from 'react';
import { ArticleFeed } from '@/components/feed/ArticleFeed';
import { FeaturedBanner } from '@/components/feed/FeaturedBanner';
import { CategoryPills } from '@/components/feed/CategoryPills';

export default function HomePage() {
  return (
    <div className="max-w-3xl mx-auto px-4">
      <Suspense fallback={<FeaturedSkeleton />}>
        <FeaturedBanner />
      </Suspense>
      <CategoryPills />
      <Suspense fallback={<FeedSkeleton />}>
        <ArticleFeed />
      </Suspense>
    </div>
  );
}

function FeaturedSkeleton() {
  return (
    <div className="h-56 rounded-3xl bg-apple-gray-5 dark:bg-[#2c2c2e] animate-pulse mb-6" />
  );
}

function FeedSkeleton() {
  return (
    <div className="space-y-4">
      {Array.from({ length: 5 }).map((_, i) => (
        <div key={i} className="h-36 rounded-2xl bg-apple-gray-5 dark:bg-[#2c2c2e] animate-pulse" />
      ))}
    </div>
  );
}
