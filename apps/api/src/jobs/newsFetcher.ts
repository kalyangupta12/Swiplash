import cron from 'node-cron';
import { prisma } from '@swiplash/db';
import { CRON_SCHEDULE } from '@swiplash/config';
import { summarizeArticle } from '../services/gemini';
import {
  fetchGoogleNewsRSS,
  fetchGuardianAPI,
  fetchCryptoPanicAPI,
  fetchWeb3RSSFeeds,
  fetchNewsDataIO,
  RawArticle,
} from '../services/newsSources';

// Sources that get auto-approved (trusted)
const AUTO_APPROVE_SOURCES = new Set(['guardian']);

export async function fetchAndProcessNews(): Promise<void> {
  console.log('[NewsFetcher] Starting fetch cycle...');
  const startTime = Date.now();

  const sourceStats: Record<string, { fetched: number; saved: number; errors: number }> = {};

  const allSourceResults = await Promise.allSettled([
    fetchGoogleNewsRSS(),
    fetchGuardianAPI(),
    fetchCryptoPanicAPI(),
    fetchWeb3RSSFeeds(),
    fetchNewsDataIO(),
  ]);

  const rawArticles: RawArticle[] = [];
  for (const result of allSourceResults) {
    if (result.status === 'fulfilled') {
      rawArticles.push(...result.value);
    }
  }

  // Deduplicate by URL
  const seen = new Set<string>();
  const deduped = rawArticles.filter((a) => {
    if (seen.has(a.originalUrl)) return false;
    seen.add(a.originalUrl);
    return true;
  });

  console.log(`[NewsFetcher] Fetched ${rawArticles.length}, deduped to ${deduped.length}`);

  let saved = 0;
  let errors = 0;

  for (const article of deduped) {
    if (!sourceStats[article.source]) {
      sourceStats[article.source] = { fetched: 0, saved: 0, errors: 0 };
    }
    sourceStats[article.source].fetched++;

    try {
      // Check if already exists
      const existing = await prisma.article.findUnique({
        where: { originalUrl: article.originalUrl },
      });
      if (existing) continue;

      // Summarize with Gemini
      const summary = await summarizeArticle(article.fullText);

      await prisma.article.create({
        data: {
          title: article.title,
          summary,
          originalUrl: article.originalUrl,
          imageUrl: article.imageUrl,
          source: article.source,
          category: article.category,
          subCategory: article.subCategory,
          publishedAt: article.publishedAt,
          isApproved: AUTO_APPROVE_SOURCES.has(article.source),
        },
      });

      sourceStats[article.source].saved++;
      saved++;
    } catch (err) {
      console.error(`[NewsFetcher] Error saving article: ${article.originalUrl}`, err);
      sourceStats[article.source].errors++;
      errors++;
    }
  }

  // Log fetch results
  await Promise.all(
    Object.entries(sourceStats).map(([source, stats]) =>
      prisma.fetchLog.create({
        data: {
          source,
          fetched: stats.fetched,
          saved: stats.saved,
          errors: stats.errors,
        },
      })
    )
  );

  const elapsed = ((Date.now() - startTime) / 1000).toFixed(1);
  console.log(
    `[NewsFetcher] Done in ${elapsed}s — saved ${saved} new articles, ${errors} errors`
  );
}

export function startCronJobs(): void {
  console.log(`[Cron] Scheduling news fetch: ${CRON_SCHEDULE}`);
  cron.schedule(CRON_SCHEDULE, () => {
    fetchAndProcessNews().catch(console.error);
  });

  // Run once on startup
  fetchAndProcessNews().catch(console.error);
}
