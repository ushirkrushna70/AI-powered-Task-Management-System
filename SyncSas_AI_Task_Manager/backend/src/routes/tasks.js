import { Router } from 'express';
import mongoose from 'mongoose';
import Task from '../models/Task.js';
import { protect } from '../middleware/auth.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const router = Router();
router.use(protect);

function validate(body, partial = false) {
  if (!partial && !body.title?.trim()) return 'Task title is required.';
  if (body.title !== undefined && (!body.title.trim() || body.title.length > 120)) return 'Title must be 1 to 120 characters.';
  if (body.description !== undefined && body.description.length > 2000) return 'Description is too long.';
  if (body.priority !== undefined && !['Low', 'Medium', 'High'].includes(body.priority)) return 'Invalid priority.';
  if (body.status !== undefined && !['Pending', 'In Progress', 'Completed'].includes(body.status)) return 'Invalid status.';
  if (body.dueDate && Number.isNaN(Date.parse(body.dueDate))) return 'Invalid due date.';
  return null;
}
const ownerQuery = (req, id) => ({ _id: id, user: req.userId });

router.get('/', asyncHandler(async (req, res) => {
  const { search = '', status, priority, category, sort = 'newest' } = req.query;
  const query = { user: req.userId };
  if (status && ['Pending', 'In Progress', 'Completed'].includes(status)) query.status = status;
  if (priority && ['Low', 'Medium', 'High'].includes(priority)) query.priority = priority;
  if (category) query.category = category;
  if (search.trim()) query.$or = [{ title: { $regex: search.trim(), $options: 'i' } }, { description: { $regex: search.trim(), $options: 'i' } }];
  const sortMap = { newest: { createdAt: -1 }, oldest: { createdAt: 1 }, due: { dueDate: 1 }, priority: { priority: -1 } };
  const tasks = await Task.find(query).sort(sortMap[sort] || sortMap.newest).lean();
  res.json({ tasks });
}));

router.post('/', asyncHandler(async (req, res) => {
  const error = validate(req.body);
  if (error) return res.status(400).json({ message: error });
  const task = await Task.create({
    user: req.userId, title: req.body.title.trim(), description: req.body.description || '',
    category: req.body.category || 'Personal', priority: req.body.priority || 'Medium',
    status: req.body.status || 'Pending', dueDate: req.body.dueDate || null,
    steps: Array.isArray(req.body.steps) ? req.body.steps.slice(0, 12).map(text => ({ text: String(text).slice(0, 240) })) : []
  });
  res.status(201).json({ task });
}));

router.get('/:id', asyncHandler(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: 'Invalid task ID.' });
  const task = await Task.findOne(ownerQuery(req, req.params.id));
  if (!task) return res.status(404).json({ message: 'Task not found.' });
  res.json({ task });
}));

router.put('/:id', asyncHandler(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: 'Invalid task ID.' });
  const error = validate(req.body, true);
  if (error) return res.status(400).json({ message: error });
  const allowed = ['title', 'description', 'category', 'priority', 'status', 'dueDate', 'steps'];
  const updates = {};
  for (const key of allowed) if (req.body[key] !== undefined) updates[key] = req.body[key];
  if (updates.title) updates.title = updates.title.trim();
  const task = await Task.findOneAndUpdate(ownerQuery(req, req.params.id), updates, { new: true, runValidators: true });
  if (!task) return res.status(404).json({ message: 'Task not found.' });
  res.json({ task });
}));

router.delete('/:id', asyncHandler(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: 'Invalid task ID.' });
  const task = await Task.findOneAndDelete(ownerQuery(req, req.params.id));
  if (!task) return res.status(404).json({ message: 'Task not found.' });
  res.json({ message: 'Task deleted successfully.' });
}));

export default router;
