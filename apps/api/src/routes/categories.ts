import { Router } from 'express';
import { CATEGORIES, CATEGORY_LABELS, CATEGORY_ICONS } from '@swiplash/types';

const router = Router();

// GET /categories
router.get('/', (_req, res) => {
  const categories = CATEGORIES.map((c) => ({
    value: c,
    label: CATEGORY_LABELS[c],
    icon: CATEGORY_ICONS[c],
  }));
  res.json({ success: true, data: categories });
});

export default router;
