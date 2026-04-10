export type Category =
  | 'TECHNOLOGY'
  | 'BUSINESS'
  | 'WORLD'
  | 'SPORTS'
  | 'SCIENCE'
  | 'CRYPTO'
  | 'WEB3'
  | 'DEFI'
  | 'NFT'
  | 'ENTERTAINMENT';

export type Role = 'USER' | 'ADMIN';

export interface UserPreferences {
  categories: Category[];
  sources: string[];
}

export interface ArticleDTO {
  id: string;
  title: string;
  summary: string;
  originalUrl: string;
  imageUrl?: string | null;
  source: string;
  category: Category;
  subCategory?: string | null;
  publishedAt: string; // ISO string
  isApproved: boolean;
  isFeatured: boolean;
  viewCount: number;
  createdAt: string;
}

export interface UserDTO {
  id: string;
  clerkId: string;
  email: string;
  name?: string | null;
  role: Role;
  preferences?: UserPreferences | null;
  createdAt: string;
}

export interface BookmarkDTO {
  id: string;
  articleId: string;
  userId: string;
  article?: ArticleDTO;
  createdAt: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  pageSize: number;
  hasMore: boolean;
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
}

export interface FetchLogDTO {
  id: string;
  source: string;
  fetched: number;
  saved: number;
  errors: number;
  ranAt: string;
}

export interface StatsDTO {
  totalUsers: number;
  totalArticles: number;
  pendingArticles: number;
  featuredArticles: number;
  totalNotificationsSent: number;
  totalFetchRuns: number;
}

export interface PushNotificationPayload {
  title: string;
  body: string;
  data?: Record<string, string>;
  category?: Category;
}

export const CATEGORIES: Category[] = [
  'TECHNOLOGY',
  'BUSINESS',
  'WORLD',
  'SPORTS',
  'SCIENCE',
  'CRYPTO',
  'WEB3',
  'DEFI',
  'NFT',
  'ENTERTAINMENT',
];

export const CATEGORY_LABELS: Record<Category, string> = {
  TECHNOLOGY: 'Technology',
  BUSINESS: 'Business',
  WORLD: 'World',
  SPORTS: 'Sports',
  SCIENCE: 'Science',
  CRYPTO: 'Crypto',
  WEB3: 'Web3',
  DEFI: 'DeFi',
  NFT: 'NFT',
  ENTERTAINMENT: 'Entertainment',
};

export const CATEGORY_ICONS: Record<Category, string> = {
  TECHNOLOGY: '💻',
  BUSINESS: '📈',
  WORLD: '🌍',
  SPORTS: '⚽',
  SCIENCE: '🔬',
  CRYPTO: '₿',
  WEB3: '🌐',
  DEFI: '🏦',
  NFT: '🎨',
  ENTERTAINMENT: '🎬',
};
