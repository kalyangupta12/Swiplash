import { Router } from 'express';
import { prisma } from '@swiplash/db';
import { z } from 'zod';
import { protect } from '../middleware/auth';
import { getAuth } from '@clerk/express';

const router = Router();

const registerSchema = z.object({
  email: z.string().email(),
  name: z.string().optional(),
  pushToken: z.string().optional(),
});

const preferencesSchema = z.object({
  categories: z.array(z.string()).optional(),
  sources: z.array(z.string()).optional(),
});

// POST /users/register — sync Clerk user to DB
router.post('/register', protect, async (req, res, next) => {
  try {
    const { userId } = getAuth(req);
    const body = registerSchema.parse(req.body);

    const user = await prisma.user.upsert({
      where: { clerkId: userId! },
      update: {
        email: body.email,
        name: body.name,
        ...(body.pushToken ? { pushToken: body.pushToken } : {}),
      },
      create: {
        clerkId: userId!,
        email: body.email,
        name: body.name,
        pushToken: body.pushToken,
      },
    });

    res.json({ success: true, data: user });
  } catch (error) {
    next(error);
  }
});

// PUT /users/preferences
router.put('/preferences', protect, async (req, res, next) => {
  try {
    const { userId } = getAuth(req);
    const body = preferencesSchema.parse(req.body);

    const user = await prisma.user.update({
      where: { clerkId: userId! },
      data: { preferences: body },
    });

    res.json({ success: true, data: user });
  } catch (error) {
    next(error);
  }
});

// POST /users/push-token
router.post('/push-token', protect, async (req, res, next) => {
  try {
    const { userId } = getAuth(req);
    const { token } = z.object({ token: z.string().min(1) }).parse(req.body);

    await prisma.user.update({
      where: { clerkId: userId! },
      data: { pushToken: token },
    });

    res.json({ success: true });
  } catch (error) {
    next(error);
  }
});

export default router;
