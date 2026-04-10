import { Router } from 'express';
import { prisma } from '@swiplash/db';
import { protect } from '../middleware/auth';
import { getAuth } from '@clerk/express';

const router = Router();

// All bookmark routes require auth
router.use(protect);

// GET /bookmarks
router.get('/', async (req, res, next) => {
  try {
    const { userId: clerkId } = getAuth(req);
    const user = await prisma.user.findUnique({ where: { clerkId: clerkId! } });
    if (!user) return res.status(404).json({ success: false, error: 'User not found' });

    const bookmarks = await prisma.bookmark.findMany({
      where: { userId: user.id },
      include: { article: true },
      orderBy: { createdAt: 'desc' },
    });

    res.json({ success: true, data: bookmarks });
  } catch (error) {
    next(error);
  }
});

// POST /bookmarks/:articleId
router.post('/:articleId', async (req, res, next) => {
  try {
    const { userId: clerkId } = getAuth(req);
    const user = await prisma.user.findUnique({ where: { clerkId: clerkId! } });
    if (!user) return res.status(404).json({ success: false, error: 'User not found' });

    const bookmark = await prisma.bookmark.create({
      data: { userId: user.id, articleId: req.params.articleId },
    });

    res.status(201).json({ success: true, data: bookmark });
  } catch (error) {
    next(error);
  }
});

// DELETE /bookmarks/:articleId
router.delete('/:articleId', async (req, res, next) => {
  try {
    const { userId: clerkId } = getAuth(req);
    const user = await prisma.user.findUnique({ where: { clerkId: clerkId! } });
    if (!user) return res.status(404).json({ success: false, error: 'User not found' });

    await prisma.bookmark.deleteMany({
      where: { userId: user.id, articleId: req.params.articleId },
    });

    res.json({ success: true });
  } catch (error) {
    next(error);
  }
});

export default router;
