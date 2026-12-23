import { z } from 'zod';
import mongoose from 'mongoose';
import Task, { STATUSES, PRIORITIES } from '../models/Task.js';
import ApiError from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const createTaskSchema = z.object({
  title: z.string().trim().min(1, 'Title is required').max(120),
  description: z.string().trim().max(500).optional(),
  status: z.enum(STATUSES).optional(),
  priority: z.enum(PRIORITIES).optional(),
  dueDate: z.coerce.date().nullable().optional(),
});

export const updateTaskSchema = createTaskSchema.partial();

const SORT_OPTIONS = {
  newest: { createdAt: -1 },
  oldest: { createdAt: 1 },
  due: { dueDate: 1 },
};

const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// GET /api/tasks?status=&priority=&search=&sort=&page=&limit=
export const getTasks = asyncHandler(async (req, res) => {
  const { status, priority, search, sort = 'newest' } = req.query;
  const page = Math.max(parseInt(req.query.page) || 1, 1);
  const limit = Math.min(parseInt(req.query.limit) || 10, 50);

  const filter = { user: req.user._id };
  if (STATUSES.includes(status)) filter.status = status;
  if (PRIORITIES.includes(priority)) filter.priority = priority;
  if (search?.trim()) filter.title = { $regex: escapeRegex(search.trim()), $options: 'i' };

  const [tasks, total] = await Promise.all([
    Task.find(filter)
      .sort(SORT_OPTIONS[sort] || SORT_OPTIONS.newest)
      .skip((page - 1) * limit)
      .limit(limit),
    Task.countDocuments(filter),
  ]);

  res.json({
    tasks,
    pagination: { page, limit, total, pages: Math.ceil(total / limit) || 1 },
  });
});

export const createTask = asyncHandler(async (req, res) => {
  const task = await Task.create({ ...req.body, user: req.user._id });
  res.status(201).json({ task });
});

export const updateTask = asyncHandler(async (req, res) => {
  // Scoping by user means you can never edit someone else's task
  const task = await Task.findOne({ _id: req.params.id, user: req.user._id });
  if (!task) throw new ApiError(404, 'Task not found');

  task.set(req.body);
  if (task.isModified('status')) {
    task.completedAt = task.status === 'done' ? new Date() : undefined;
  }
  await task.save();

  res.json({ task });
});

export const deleteTask = asyncHandler(async (req, res) => {
  const task = await Task.findOneAndDelete({ _id: req.params.id, user: req.user._id });
  if (!task) throw new ApiError(404, 'Task not found');
  res.status(204).send();
});

// GET /api/tasks/stats - one aggregation pipeline using $facet for several results
export const getStats = asyncHandler(async (req, res) => {
  const userId = new mongoose.Types.ObjectId(req.user._id);
  const now = new Date();
  const weekAgo = new Date(now);
  weekAgo.setDate(now.getDate() - 6);
  weekAgo.setHours(0, 0, 0, 0);

  const [result] = await Task.aggregate([
    { $match: { user: userId } },
    {
      $facet: {
        byStatus: [{ $group: { _id: '$status', count: { $sum: 1 } } }],
        overdue: [
          { $match: { status: { $ne: 'done' }, dueDate: { $lt: now } } },
          { $count: 'count' },
        ],
        completedPerDay: [
          { $match: { completedAt: { $gte: weekAgo } } },
          {
            $group: {
              _id: { $dateToString: { format: '%Y-%m-%d', date: '$completedAt' } },
              count: { $sum: 1 },
            },
          },
        ],
      },
    },
  ]);

  const counts = { todo: 0, 'in-progress': 0, done: 0 };
  result.byStatus.forEach(({ _id, count }) => (counts[_id] = count));
  const total = counts.todo + counts['in-progress'] + counts.done;

  // Fill missing days with 0 so the frontend always receives 7 entries
  const perDayMap = Object.fromEntries(result.completedPerDay.map((d) => [d._id, d.count]));
  const last7Days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(weekAgo);
    d.setDate(weekAgo.getDate() + i);
    const key = d.toISOString().slice(0, 10);
    return { date: key, count: perDayMap[key] || 0 };
  });

  res.json({
    total,
    ...counts,
    overdue: result.overdue[0]?.count || 0,
    completionRate: total ? Math.round((counts.done / total) * 100) : 0,
    last7Days,
  });
});
