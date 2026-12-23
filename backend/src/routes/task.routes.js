import { Router } from 'express';
import {
  getTasks, createTask, updateTask, deleteTask, getStats,
  createTaskSchema, updateTaskSchema,
} from '../controllers/task.controller.js';
import { validate } from '../middleware/validate.js';
import { protect } from '../middleware/auth.js';

const router = Router();

router.use(protect); // every route below requires login

router.get('/stats', getStats); // must be above '/:id'
router.route('/').get(getTasks).post(validate(createTaskSchema), createTask);
router.route('/:id').patch(validate(updateTaskSchema), updateTask).delete(deleteTask);

export default router;
