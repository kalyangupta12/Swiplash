export const API_VERSION = 'v1';
export const API_PREFIX = `/api/${API_VERSION}`;

export const PAGINATION_DEFAULTS = {
  page: 1,
  pageSize: 20,
  maxPageSize: 100,
};

export const RATE_LIMIT = {
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100,
};

export const GEMINI_SUMMARY_PROMPT = (text: string) =>
  `Summarize the following news article in exactly 60 words or fewer. Be concise, factual, and neutral. Do not include opinions or speculation.\n\n${text}`;

export const CRON_SCHEDULE = '*/15 * * * *'; // every 15 minutes

export const EXPO_PUSH_URL = 'https://exp.host/--/api/v2/push/send';
export const EXPO_PUSH_CHUNK_SIZE = 100;

export const NEWS_SOURCES = {
  GOOGLE_NEWS: 'gnews',
  GUARDIAN: 'guardian',
  NEWSDATA: 'newsdata',
  CRYPTOPANIC: 'cryptopanic',
  FREE_CRYPTO: 'free-crypto-news',
  COINTELEGRAPH: 'cointelegraph',
  DECRYPT: 'decrypt',
  THE_BLOCK: 'theblock',
} as const;

export type NewsSource = (typeof NEWS_SOURCES)[keyof typeof NEWS_SOURCES];

export const RSS_FEEDS: Record<string, string> = {
  cointelegraph: 'https://cointelegraph.com/rss',
  decrypt: 'https://decrypt.co/feed',
  theblock: 'https://www.theblock.co/rss.xml',
};

export const GOOGLE_NEWS_RSS_BASE = 'https://news.google.com/rss/search?q=';
