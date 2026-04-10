import { Router } from 'express';
import { prisma } from '@swiplash/db';
import { z } from 'zod';
import { PAGINATION_DEFAULTS } from '@swiplash/config';
import { protect } from '../middleware/auth';
import { getAuth } from '@clerk/express';

const router = Router();

const feedQuerySchema = z.object({
  category: z.string().optional(),
  source: z.string().optional(),
  page: z.coerce.number().min(1).default(PAGINATION_DEFAULTS.page),
  pageSize: z.coerce.number().min(1).max(PAGINATION_DEFAULTS.maxPageSize).default(PAGINATION_DEFAULTS.pageSize),
});

// GET /articles — paginated feed
router.get('/', async (req, res, next) => {
  try {
    const query = feedQuerySchema.parse(req.query);
    const skip = (query.page - 1) * query.pageSize;

    const where: Record<string, unknown> = { isApproved: true };
    if (query.category) where.category = query.category.toUpperCase();
    if (query.source) where.source = query.source;

    const [articles, total] = await Promise.all([
      prisma.article.findMany({
        where,
        orderBy: { publishedAt: 'desc' },
        skip,
        take: query.pageSize,
      }),
      prisma.article.count({ where }),
    ]);

    res.json({
      success: true,
      data: articles,
      total,
      page: query.page,
      pageSize: query.pageSize,
      hasMore: skip + articles.length < total,
    });
  } catch (error) {
    next(error);
  }
});

// GET /articles/featured
router.get('/featured', async (_req, res, next) => {
  try {
    const articles = await prisma.article.findMany({
      where: { isApproved: true, isFeatured: true },
      orderBy: { publishedAt: 'desc' },
      take: 10,
    });
    res.json({ success: true, data: articles });
  } catch (error) {
    next(error);
  }
});

// GET /articles/:id — single article + increment viewCount
router.get('/:id', async (req, res, next) => {
  try {
    const article = await prisma.article.update({
      where: { id: req.params.id },
      data: { viewCount: { increment: 1 } },
    });
    if (!article || !article.isApproved) {
      return res.status(404).json({ success: false, error: 'Article not found' });
    }
    res.json({ success: true, data: article });
  } catch (error) {
    next(error);
  }
});

export default router;
