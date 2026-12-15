import Task from '../models/Task.js';
import Activity from '../models/Activity.js';
import { emitTaskEvent } from '../services/socketService.js';

const logActivity = async ({ userId, taskId, action, taskTitle, details = '' }) => {
  try {
    await Activity.create({ userId, taskId, action, taskTitle, details });
  } catch (err) {
    console.error('Activity log failed:', err.message);
  }
};

export const createTask = async (req, res, next) => {
  try {
    const { title, description, priority, status, category, dueDate } = req.body;

    const task = await Task.create({
      userId: req.user._id,
      title,
      description: description || '',
      priority: priority || 'Medium',
      status: status || 'Pending',
      category: category || 'General',
      dueDate,
    });

    await logActivity({
      userId: req.user._id,
      taskId: task._id,
      action: 'created',
      taskTitle: task.title,
      details: `Created in ${task.category} (${task.priority} priority)`,
    });

    emitTaskEvent(req.user._id, 'task:created', task);

    res.status(201).json({
      success: true,
      message: 'Task created successfully',
      task,
    });
  } catch (error) {
    next(error);
  }
};

export const getTasks = async (req, res, next) => {
  try {
    const {
      search = '',
      status,
      priority,
      category,
      overdue,
      startDate,
      endDate,
      sortBy = 'createdAt',
      order = 'desc',
      page = 1,
      limit = 12,
    } = req.query;

    const query = { userId: req.user._id };

    if (search && search.trim()) {
      const regex = new RegExp(search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      query.$or = [{ title: regex }, { description: regex }, { category: regex }];
    }

    if (status && ['Pending', 'In Progress', 'Completed'].includes(status)) {
      query.status = status;
    }

    if (priority && ['Low', 'Medium', 'High'].includes(priority)) {
      query.priority = priority;
    }

    if (category && category !== 'All') {
      query.category = category;
    }

    if (startDate || endDate) {
      const dueDateFilter = {};
      if (startDate) {
        const parsedStart = new Date(startDate);
        if (!Number.isNaN(parsedStart.getTime())) dueDateFilter.$gte = parsedStart;
      }
      if (endDate) {
        const parsedEnd = new Date(endDate);
        if (!Number.isNaN(parsedEnd.getTime())) dueDateFilter.$lte = parsedEnd;
      }
      if (Object.keys(dueDateFilter).length > 0) {
        query.dueDate = dueDateFilter;
      }
    }

    if (overdue === 'true') {
      const now = new Date();
      query.dueDate = query.dueDate
        ? { ...query.dueDate, $lt: query.dueDate.$lt && query.dueDate.$lt < now ? query.dueDate.$lt : now }
        : { $lt: now };

      if (query.status === 'Completed') {
        const categories = await Task.distinct('category', { userId: req.user._id });
        const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10) || 12));
        return res.status(200).json({
          success: true,
          tasks: [],
          categories,
          pagination: {
            total: 0,
            page: 1,
            limit: limitNum,
            totalPages: 1,
          },
        });
      }

      if (!query.status) {
        query.status = { $ne: 'Completed' };
      }
    }

    const allowedSortFields = ['createdAt', 'dueDate', 'priority', 'title', 'updatedAt'];
    const sortField = allowedSortFields.includes(sortBy) ? sortBy : 'createdAt';
    const sortOrder = order === 'asc' ? 1 : -1;

    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10) || 12));
    const skip = (pageNum - 1) * limitNum;

    const [tasks, total, categories] = await Promise.all([
      Task.find(query)
        .sort({ [sortField]: sortOrder })
        .skip(skip)
        .limit(limitNum),
      Task.countDocuments(query),
      Task.distinct('category', { userId: req.user._id }),
    ]);

    res.status(200).json({
      success: true,
      tasks,
      categories,
      pagination: {
        total,
        page: pageNum,
        limit: limitNum,
        totalPages: Math.max(1, Math.ceil(total / limitNum)),
      },
    });
  } catch (error) {
    next(error);
  }
};

export const getTaskById = async (req, res, next) => {
  try {
    const task = await Task.findById(req.params.id);

    if (!task) {
      return res.status(404).json({
        success: false,
        message: 'Task not found',
      });
    }

    if (task.userId.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to access this task',
      });
    }

    res.status(200).json({
      success: true,
      task,
    });
  } catch (error) {
    next(error);
  }
};

export const updateTask = async (req, res, next) => {
  try {
    const task = await Task.findById(req.params.id);

    if (!task) {
      return res.status(404).json({
        success: false,
        message: 'Task not found',
      });
    }

    if (task.userId.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update this task',
      });
    }

    const { title, description, priority, status, category, dueDate } = req.body;
    const previousStatus = task.status;

    if (title !== undefined) task.title = title;
    if (description !== undefined) task.description = description;
    if (priority !== undefined) task.priority = priority;
    if (status !== undefined) task.status = status;
    if (category !== undefined) task.category = category || 'General';
    if (dueDate !== undefined) task.dueDate = dueDate;

    const updatedTask = await task.save();

    await logActivity({
      userId: req.user._id,
      taskId: updatedTask._id,
      action:
        previousStatus !== 'Completed' && updatedTask.status === 'Completed'
          ? 'completed'
          : 'updated',
      taskTitle: updatedTask.title,
      details: `Updated (${updatedTask.status}, ${updatedTask.priority})`,
    });

    emitTaskEvent(req.user._id, 'task:updated', updatedTask);

    res.status(200).json({
      success: true,
      message: 'Task updated successfully',
      task: updatedTask,
    });
  } catch (error) {
    next(error);
  }
};

export const updateTaskStatus = async (req, res, next) => {
  try {
    const task = await Task.findById(req.params.id);

    if (!task) {
      return res.status(404).json({
        success: false,
        message: 'Task not found',
      });
    }

    if (task.userId.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update this task',
      });
    }

    const previousStatus = task.status;
    task.status = req.body.status;
    const updatedTask = await task.save();

    await logActivity({
      userId: req.user._id,
      taskId: updatedTask._id,
      action: updatedTask.status === 'Completed' ? 'completed' : 'status_changed',
      taskTitle: updatedTask.title,
      details: `${previousStatus} → ${updatedTask.status}`,
    });

    emitTaskEvent(req.user._id, 'task:statusChanged', updatedTask);

    res.status(200).json({
      success: true,
      message: `Task marked as ${updatedTask.status}`,
      task: updatedTask,
    });
  } catch (error) {
    next(error);
  }
};

export const deleteTask = async (req, res, next) => {
  try {
    const task = await Task.findById(req.params.id);

    if (!task) {
      return res.status(404).json({
        success: false,
        message: 'Task not found',
      });
    }

    if (task.userId.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to delete this task',
      });
    }

    const deletedTitle = task.title;
    const deletedId = task._id;
    await task.deleteOne();

    await logActivity({
      userId: req.user._id,
      taskId: null,
      action: 'deleted',
      taskTitle: deletedTitle,
      details: 'Task removed',
    });

    emitTaskEvent(req.user._id, 'task:deleted', { _id: deletedId });

    res.status(200).json({
      success: true,
      message: 'Task deleted successfully',
      deletedId,
    });
  } catch (error) {
    next(error);
  }
};

export const getTaskAnalytics = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const now = new Date();

    const [allTasks, recentActivities] = await Promise.all([
      Task.find({ userId }).sort({ dueDate: 1 }),
      Activity.find({ userId }).sort({ createdAt: -1 }).limit(10),
    ]);

    const totalTasks = allTasks.length;
    const pendingTasks = allTasks.filter((t) => t.status === 'Pending').length;
    const inProgressTasks = allTasks.filter((t) => t.status === 'In Progress').length;
    const completedTasks = allTasks.filter((t) => t.status === 'Completed').length;
    const overdueTasks = allTasks.filter(
      (t) => t.status !== 'Completed' && new Date(t.dueDate) < now
    ).length;

    const completionRate =
      totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

    // Priority distribution
    const priorityBreakdown = ['High', 'Medium', 'Low'].map((level) => ({
      name: level,
      count: allTasks.filter((t) => t.priority === level).length,
      completed: allTasks.filter((t) => t.priority === level && t.status === 'Completed').length,
    }));

    // Category distribution
    const categoryMap = new Map();
    for (const task of allTasks) {
      const cat = task.category || 'General';
      const entry = categoryMap.get(cat) || { name: cat, total: 0, completed: 0 };
      entry.total += 1;
      if (task.status === 'Completed') entry.completed += 1;
      categoryMap.set(cat, entry);
    }
    const categoryBreakdown = Array.from(categoryMap.values());

    // 7-day activity & completion trend
    const dayLabels = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const weeklyTrend = [];
    for (let i = 6; i >= 0; i -= 1) {
      const dayStart = new Date(now);
      dayStart.setHours(0, 0, 0, 0);
      dayStart.setDate(dayStart.getDate() - i);

      const dayEnd = new Date(dayStart);
      dayEnd.setHours(23, 59, 59, 999);

      const createdCount = allTasks.filter((t) => {
        const created = new Date(t.createdAt);
        return created >= dayStart && created <= dayEnd;
      }).length;

      const completedCount = allTasks.filter((t) => {
        if (t.status !== 'Completed') return false;
        const done = new Date(t.completedAt || t.updatedAt);
        return done >= dayStart && done <= dayEnd;
      }).length;

      const localDate = [
        dayStart.getFullYear(),
        String(dayStart.getMonth() + 1).padStart(2, '0'),
        String(dayStart.getDate()).padStart(2, '0'),
      ].join('-');

      weeklyTrend.push({
        day: dayLabels[dayStart.getDay()],
        date: localDate,
        created: createdCount,
        completed: completedCount,
      });
    }

    const upcomingDeadlines = allTasks
      .filter((t) => t.status !== 'Completed' && new Date(t.dueDate) >= now)
      .slice(0, 5);

    res.status(200).json({
      success: true,
      summary: {
        totalTasks,
        pendingTasks,
        inProgressTasks,
        completedTasks,
        overdueTasks,
        completionRate,
      },
      priorityBreakdown,
      categoryBreakdown,
      weeklyTrend,
      upcomingDeadlines,
      recentActivities,
    });
  } catch (error) {
    next(error);
  }
};
