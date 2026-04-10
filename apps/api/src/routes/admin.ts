import { Router } from 'express';
import { prisma } from '@swiplash/db';
import { requireAdmin } from '../middleware/auth';
import { sendPushToUsers } from '../services/pushNotification';
import { fetchAndProcessNews } from '../jobs/newsFetcher';
import { z } from 'zod';

const router = Router();

// All admin routes require admin role
router.use(requireAdmin);

// GET /admin/articles/pending
router.get('/articles/pending', async (_req, res, next) => {
  try {
    const articles = await prisma.article.findMany({
      where: { isApproved: false },
      orderBy: { createdAt: 'desc' },
    });
    res.json({ success: true, data: articles });
  } catch (error) {
    next(error);
  }
});

// PATCH /admin/articles/:id/approve
router.patch('/articles/:id/approve', async (req, res, next) => {
  try {
    const article = await prisma.article.update({
      where: { id: req.params.id },
      data: { isApproved: true },
    });
    res.json({ success: true, data: article });
  } catch (error) {
    next(error);
  }
});

// PATCH /admin/articles/:id/reject
router.patch('/articles/:id/reject', async (req, res, next) => {
  try {
    await prisma.article.delete({ where: { id: req.params.id } });
    res.json({ success: true });
  } catch (error) {
    next(error);
  }
});

// PATCH /admin/articles/:id/feature
router.patch('/articles/:id/feature', async (req, res, next) => {
  try {
    const article = await prisma.article.update({
      where: { id: req.params.id },
      data: { isFeatured: true, isApproved: true },
    });
    await sendPushToUsers(article);
    res.json({ success: true, data: article });
  } catch (error) {
    next(error);
  }
});

// POST /admin/articles/trigger-fetch
router.post('/articles/trigger-fetch', async (_req, res, next) => {
  try {
    // Run async, respond immediately
    fetchAndProcessNews().catch(console.error);
    res.json({ success: true, message: 'News fetch triggered' });
  } catch (error) {
    next(error);
  }
});

// POST /admin/notifications/send
router.post('/notifications/send', async (req, res, next) => {
  try {
    const body = z
      .object({
        articleId: z.string(),
        category: z.string().optional(),
      })
      .parse(req.body);

    const article = await prisma.article.findUnique({ where: { id: body.articleId } });
    if (!article) return res.status(404).json({ success: false, error: 'Article not found' });

    const count = await sendPushToUsers(article, body.category as string | undefined);
    res.json({ success: true, data: { sent: count } });
  } catch (error) {
    next(error);
  }
});

// GET /admin/stats
router.get('/stats', async (_req, res, next) => {
  try {
    const [totalUsers, totalArticles, pendingArticles, featuredArticles, notifLogs, fetchRuns] =
      await Promise.all([
        prisma.user.count(),
        prisma.article.count({ where: { isApproved: true } }),
        prisma.article.count({ where: { isApproved: false } }),
        prisma.article.count({ where: { isFeatured: true } }),
        prisma.notificationLog.aggregate({ _sum: { count: true } }),
        prisma.fetchLog.count(),
      ]);

    res.json({
      success: true,
      data: {
        totalUsers,
        totalArticles,
        pendingArticles,
        featuredArticles,
        totalNotificationsSent: notifLogs._sum.count ?? 0,
        totalFetchRuns: fetchRuns,
      },
    });
  } catch (error) {
    next(error);
  }
});

// GET /admin/fetch-logs
router.get('/fetch-logs', async (_req, res, next) => {
  try {
    const logs = await prisma.fetchLog.findMany({
      orderBy: { ranAt: 'desc' },
      take: 50,
    });
    res.json({ success: true, data: logs });
  } catch (error) {
    next(error);
  }
});

// GET /admin/users
router.get('/users', async (_req, res, next) => {
  try {
    const users = await prisma.user.findMany({
      orderBy: { createdAt: 'desc' },
      select: { id: true, clerkId: true, email: true, name: true, role: true, createdAt: true },
    });
    res.json({ success: true, data: users });
  } catch (error) {
    next(error);
  }
});

// PATCH /admin/users/:id/role
router.patch('/users/:id/role', async (req, res, next) => {
  try {
    const { role } = z.object({ role: z.enum(['USER', 'ADMIN']) }).parse(req.body);
    const user = await prisma.user.update({
      where: { id: req.params.id },
      data: { role },
    });
    res.json({ success: true, data: user });
  } catch (error) {
    next(error);
  }
});

export default router;
