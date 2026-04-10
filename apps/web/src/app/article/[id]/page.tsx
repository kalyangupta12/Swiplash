import { Suspense } from 'react';
import { ArticleDetail } from '@/components/feed/ArticleDetail';

interface ArticlePageProps {
  params: { id: string };
}

export default function ArticlePage({ params }: ArticlePageProps) {
  return (
    <div className="max-w-2xl mx-auto px-4">
      <Suspense
        fallback={
          <div className="space-y-4 pt-4">
            <div className="h-8 w-2/3 rounded-full bg-apple-gray-5 dark:bg-[#2c2c2e] animate-pulse" />
            <div className="h-4 w-full rounded-full bg-apple-gray-5 dark:bg-[#2c2c2e] animate-pulse" />
            <div className="h-4 w-5/6 rounded-full bg-apple-gray-5 dark:bg-[#2c2c2e] animate-pulse" />
          </div>
        }
      >
        <ArticleDetail id={params.id} />
      </Suspense>
    </div>
  );
}
