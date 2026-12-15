import express from 'express';
import {
  createTask,
  getTasks,
  getTaskById,
  updateTask,
  deleteTask,
  updateTaskStatus,
  getTaskAnalytics,
} from '../controllers/taskController.js';
import { protect } from '../middleware/authMiddleware.js';
import {
  taskValidation,
  taskUpdateValidation,
  taskStatusValidation,
  idParamValidation,
} from '../middleware/validateMiddleware.js';

const router = express.Router();

router.use(protect);

router.get('/analytics', getTaskAnalytics);
router.route('/').get(getTasks).post(taskValidation, createTask);
router
  .route('/:id')
  .get(idParamValidation, getTaskById)
  .put(taskUpdateValidation, updateTask)
  .delete(idParamValidation, deleteTask);
router.patch('/:id/status', taskStatusValidation, updateTaskStatus);

export default router;
