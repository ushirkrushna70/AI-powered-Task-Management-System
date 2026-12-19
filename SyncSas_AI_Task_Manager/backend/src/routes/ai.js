import { Router } from 'express';
import { protect } from '../middleware/auth.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { generateWithAI } from '../services/aiService.js';

const router = Router();
router.use(protect);

router.post('/generate', asyncHandler(async (req, res) => {
  const { title, description = '' } = req.body;
  if (!title?.trim()) return res.status(400).json({ message: 'Add a task title first.' });
  if (title.length > 120 || description.length > 1000) return res.status(400).json({ message: 'Input is too long.' });
  res.json(await generateWithAI('generate', title, description));
}));

router.post('/breakdown', asyncHandler(async (req, res) => {
  const { title, description = '' } = req.body;
  if (!title?.trim()) return res.status(400).json({ message: 'Add a task title first.' });
  if (title.length > 120 || description.length > 1000) return res.status(400).json({ message: 'Input is too long.' });
  res.json(await generateWithAI('breakdown', title, description));
}));

export default router;
