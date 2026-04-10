import axios from 'axios';
import RSSParser from 'rss-parser';
import { Category } from '@swiplash/types';
import { RSS_FEEDS, GOOGLE_NEWS_RSS_BASE } from '@swiplash/config';

const parser = new RSSParser();

export interface RawArticle {
  title: string;
  originalUrl: string;
  imageUrl?: string;
  source: string;
  category: Category;
  subCategory?: string;
  publishedAt: Date;
  fullText: string;
}

// ─── Google News RSS ───────────────────────────────────────────────
const GNEWS_QUERIES: Array<{ query: string; category: Category }> = [
  { query: 'technology', category: 'TECHNOLOGY' },
  { query: 'business', category: 'BUSINESS' },
  { query: 'world+news', category: 'WORLD' },
  { query: 'sports', category: 'SPORTS' },
  { query: 'science', category: 'SCIENCE' },
];

export async function fetchGoogleNewsRSS(): Promise<RawArticle[]> {
  const articles: RawArticle[] = [];
  for (const { query, category } of GNEWS_QUERIES) {
    try {
      const url = `${GOOGLE_NEWS_RSS_BASE}${query}&hl=en-US&gl=US&ceid=US:en`;
      const feed = await parser.parseURL(url);
      for (const item of feed.items.slice(0, 10)) {
        if (!item.link || !item.title) continue;
        articles.push({
          title: item.title,
          originalUrl: item.link,
          source: 'gnews',
          category,
          publishedAt: item.pubDate ? new Date(item.pubDate) : new Date(),
          fullText: item.contentSnippet || item.content || item.title,
        });
      }
    } catch (err) {
      console.error(`[GNews] Error fetching ${query}:`, err);
    }
  }
  return articles;
}

// ─── Guardian API ──────────────────────────────────────────────────
const GUARDIAN_SECTIONS: Array<{ section: string; category: Category }> = [
  { section: 'technology', category: 'TECHNOLOGY' },
  { section: 'business', category: 'BUSINESS' },
  { section: 'world', category: 'WORLD' },
  { section: 'sport', category: 'SPORTS' },
  { section: 'science', category: 'SCIENCE' },
];

export async function fetchGuardianAPI(): Promise<RawArticle[]> {
  const key = process.env.GUARDIAN_API_KEY;
  if (!key) return [];

  const articles: RawArticle[] = [];
  for (const { section, category } of GUARDIAN_SECTIONS) {
    try {
      const url = `https://content.guardianapis.com/${section}?api-key=${key}&show-fields=bodyText,thumbnail&page-size=5`;
      const { data } = await axios.get(url);
      for (const item of data.response.results) {
        articles.push({
          title: item.webTitle,
          originalUrl: item.webUrl,
          imageUrl: item.fields?.thumbnail,
          source: 'guardian',
          category,
          publishedAt: new Date(item.webPublicationDate),
          fullText: item.fields?.bodyText || item.webTitle,
        });
      }
    } catch (err) {
      console.error(`[Guardian] Error fetching ${section}:`, err);
    }
  }
  return articles;
}

// ─── CryptoPanic API ───────────────────────────────────────────────
export async function fetchCryptoPanicAPI(): Promise<RawArticle[]> {
  const key = process.env.CRYPTOPANIC_API_KEY;
  const url = key
    ? `https://cryptopanic.com/api/v1/posts/?auth_token=${key}&public=true`
    : 'https://cryptopanic.com/api/v1/posts/?public=true';

  try {
    const { data } = await axios.get(url);
    return data.results.slice(0, 20).map((item: Record<string, unknown>) => ({
      title: item.title as string,
      originalUrl: item.url as string,
      source: 'cryptopanic',
      category: 'CRYPTO' as Category,
      publishedAt: new Date(item.published_at as string),
      fullText: (item.title as string) || '',
    }));
  } catch (err) {
    console.error('[CryptoPanic] Error:', err);
    return [];
  }
}

// ─── Web3 RSS Feeds (Cointelegraph, Decrypt, The Block) ───────────
export async function fetchWeb3RSSFeeds(): Promise<RawArticle[]> {
  const articles: RawArticle[] = [];
  const sourceCategories: Record<string, Category> = {
    cointelegraph: 'CRYPTO',
    decrypt: 'WEB3',
    theblock: 'DEFI',
  };

  for (const [name, url] of Object.entries(RSS_FEEDS)) {
    try {
      const feed = await parser.parseURL(url);
      for (const item of feed.items.slice(0, 8)) {
        if (!item.link || !item.title) continue;
        articles.push({
          title: item.title,
          originalUrl: item.link,
          source: name,
          category: sourceCategories[name] || 'WEB3',
          publishedAt: item.pubDate ? new Date(item.pubDate) : new Date(),
          fullText: item.contentSnippet || item.content || item.title,
        });
      }
    } catch (err) {
      console.error(`[RSS:${name}] Error:`, err);
    }
  }
  return articles;
}

// ─── NewsData.io ───────────────────────────────────────────────────
export async function fetchNewsDataIO(): Promise<RawArticle[]> {
  const key = process.env.NEWSDATA_API_KEY;
  if (!key) return [];

  try {
    const url = `https://newsdata.io/api/1/news?apikey=${key}&language=en&category=technology,business,world,science,sports`;
    const { data } = await axios.get(url);
    const categoryMap: Record<string, Category> = {
      technology: 'TECHNOLOGY',
      business: 'BUSINESS',
      politics: 'WORLD',
      world: 'WORLD',
      science: 'SCIENCE',
      sports: 'SPORTS',
      entertainment: 'ENTERTAINMENT',
    };

    return (data.results || []).slice(0, 20).map((item: Record<string, unknown>) => ({
      title: item.title as string,
      originalUrl: item.link as string,
      imageUrl: item.image_url as string | undefined,
      source: 'newsdata',
      category: categoryMap[(item.category as string[])?.[0]?.toLowerCase()] || 'WORLD',
      publishedAt: new Date(item.pubDate as string),
      fullText: (item.description as string) || (item.title as string),
    }));
  } catch (err) {
    console.error('[NewsData] Error:', err);
    return [];
  }
}
