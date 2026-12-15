import React, { useCallback, useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  Kanban,
  LayoutGrid,
  List,
  Plus,
  Search,
  RotateCcw,
  Edit3,
  Trash2,
} from 'lucide-react';
import toast from 'react-hot-toast';
import TaskCard from '../components/TaskCard';
import ConfirmModal from '../components/ConfirmModal';
import EmptyState from '../components/EmptyState';
import Pagination from '../components/Pagination';
import StatusBadge from '../components/StatusBadge';
import PriorityBadge from '../components/PriorityBadge';
import { CardSkeleton } from '../components/SkeletonLoader';
import { useAuth } from '../context/AuthContext';
import useDebounce from '../hooks/useDebounce';
import { useSocket } from '../context/SocketContext';
import { deleteTask, getTasks, updateTaskStatus } from '../services/taskService';
import { formatDateTime, isTaskOverdue } from '../utils/formatDate';

const BOARD_COLUMNS = ['Pending', 'In Progress', 'Completed'];

const TasksPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const { user } = useAuth();
  const { socket } = useSocket();

  const [viewMode, setViewMode] = useState(() => user?.preferences?.defaultView || 'grid');
  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [status, setStatus] = useState(searchParams.get('status') || '');
  const [priority, setPriority] = useState(searchParams.get('priority') || '');
  const [category, setCategory] = useState(searchParams.get('category') || 'All');
  const [overdueOnly, setOverdueOnly] = useState(searchParams.get('overdue') === 'true');
  const [sortBy, setSortBy] = useState('createdAt');
  const [order, setOrder] = useState('desc');
  const [page, setPage] = useState(1);

  const [tasks, setTasks] = useState([]);
  const [categories, setCategories] = useState([]);
  const [pagination, setPagination] = useState({ total: 0, page: 1, totalPages: 1 });
  const [loading, setLoading] = useState(true);

  const [taskToDelete, setTaskToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [draggedTask, setDraggedTask] = useState(null);

  const debouncedSearch = useDebounce(search, 300);

  const fetchAllTasks = useCallback(async () => {
    setLoading(true);
    try {
      const params = {
        search: debouncedSearch,
        status: status || undefined,
        priority: priority || undefined,
        category: category !== 'All' ? category : undefined,
        overdue: overdueOnly ? 'true' : undefined,
        sortBy,
        order,
        page: viewMode === 'board' ? 1 : page,
        limit: viewMode === 'board' ? 100 : 9,
      };
      const data = await getTasks(params);
      const fetchedTasks = data.tasks || [];
      const fetchedPagination = data.pagination || { total: 0, page: 1, totalPages: 1 };
      if (
        viewMode !== 'board' &&
        fetchedTasks.length === 0 &&
        page > 1 &&
        page > fetchedPagination.totalPages
      ) {
        setPage(fetchedPagination.totalPages);
        return;
      }
      setTasks(fetchedTasks);
      setCategories(data.categories || []);
      setPagination(fetchedPagination);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to load tasks');
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch, status, priority, category, overdueOnly, sortBy, order, page, viewMode]);

  useEffect(() => {
    fetchAllTasks();
  }, [fetchAllTasks]);

  useEffect(() => {
    const nextSearch = searchParams.get('search') || '';
    const nextStatus = searchParams.get('status') || '';
    const nextPriority = searchParams.get('priority') || '';
    const nextCategory = searchParams.get('category') || 'All';
    const nextOverdue = searchParams.get('overdue') === 'true';

    setSearch(nextSearch);
    setStatus(nextStatus);
    setPriority(nextPriority);
    setCategory(nextCategory);
    setOverdueOnly(nextOverdue);
    setPage(1);
  }, [searchParams]);

  useEffect(() => {
    if (!socket) return undefined;
    const refresh = () => fetchAllTasks();
    socket.on('task:created', refresh);
    socket.on('task:updated', refresh);
    socket.on('task:deleted', refresh);
    socket.on('task:statusChanged', refresh);
    return () => {
      socket.off('task:created', refresh);
      socket.off('task:updated', refresh);
      socket.off('task:deleted', refresh);
      socket.off('task:statusChanged', refresh);
    };
  }, [socket, fetchAllTasks]);

  const handleStatusChange = async (taskId, nextStatus) => {
    try {
      await updateTaskStatus(taskId, nextStatus);
      toast.success(`Moved to ${nextStatus}`);
      fetchAllTasks();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not update status');
    }
  };

  const handleConfirmDelete = async () => {
    if (!taskToDelete) return;
    setDeleting(true);
    try {
      await deleteTask(taskToDelete._id);
      toast.success('Task deleted');
      setTaskToDelete(null);
      fetchAllTasks();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Delete failed');
    } finally {
      setDeleting(false);
    }
  };

  const handleDragStart = (e, task) => {
    setDraggedTask(task);
    e.dataTransfer.setData('text/plain', task._id);
  };

  const handleDropOnColumn = async (e, targetStatus) => {
    e.preventDefault();
    if (!draggedTask || draggedTask.status === targetStatus) {
      setDraggedTask(null);
      return;
    }
    const id = draggedTask._id;
    setDraggedTask(null);
    await handleStatusChange(id, targetStatus);
  };

  const clearFilters = () => {
    setSearch('');
    setStatus('');
    setPriority('');
    setCategory('All');
    setOverdueOnly(false);
    setPage(1);
    setSearchParams({});
  };

  const controlClass =
    'h-9 px-3 rounded-lg bg-[#f4f4f5] dark:bg-[#232325] border border-black/[0.08] dark:border-white/[0.08] text-[13px] text-[#171717] dark:text-[#ededed] focus:outline-none focus:ring-2 focus:ring-[#01949a]/30 dark:focus:ring-[#dbe8d8]/30';

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-[28px] sm:text-[32px] leading-[1.15] font-medium tracking-tight text-[#171717] dark:text-[#ededed]">
            Tasks
          </h1>
          <p className="mt-1 text-[13px] font-mono tabular-nums text-[#737373] dark:text-[#85858b]">
            {pagination.total} {pagination.total === 1 ? 'task' : 'tasks'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-lg bg-white dark:bg-[#19191b] p-1 border border-black/[0.08] dark:border-white/[0.08]">
            <button
              type="button"
              onClick={() => setViewMode('grid')}
              aria-label="Grid view"
              className={`h-7 w-8 rounded-md flex items-center justify-center transition-colors duration-150 ${
                viewMode === 'grid'
                  ? 'bg-[#f4f4f5] dark:bg-[#232325] text-[#171717] dark:text-[#ededed]'
                  : 'text-[#737373] dark:text-[#85858b] hover:text-[#171717] dark:hover:text-[#ededed]'
              }`}
            >
              <LayoutGrid className="w-4 h-4" strokeWidth={1.5} />
            </button>
            <button
              type="button"
              onClick={() => setViewMode('list')}
              aria-label="List view"
              className={`h-7 w-8 rounded-md flex items-center justify-center transition-colors duration-150 ${
                viewMode === 'list'
                  ? 'bg-[#f4f4f5] dark:bg-[#232325] text-[#171717] dark:text-[#ededed]'
                  : 'text-[#737373] dark:text-[#85858b] hover:text-[#171717] dark:hover:text-[#ededed]'
              }`}
            >
              <List className="w-4 h-4" strokeWidth={1.5} />
            </button>
            <button
              type="button"
              onClick={() => setViewMode('board')}
              aria-label="Board view"
              className={`h-7 w-8 rounded-md flex items-center justify-center transition-colors duration-150 ${
                viewMode === 'board'
                  ? 'bg-[#f4f4f5] dark:bg-[#232325] text-[#171717] dark:text-[#ededed]'
                  : 'text-[#737373] dark:text-[#85858b] hover:text-[#171717] dark:hover:text-[#ededed]'
              }`}
            >
              <Kanban className="w-4 h-4" strokeWidth={1.5} />
            </button>
          </div>

          <Link
            to="/tasks/new"
            className="h-9 px-4 rounded-lg bg-[#01949a] hover:bg-[#017a7f] dark:bg-[#dbe8d8] dark:hover:bg-[#cde0c9] text-white dark:text-[#0c2729] text-[13px] font-medium inline-flex items-center gap-1.5 transition-colors duration-150"
          >
            <Plus className="w-4 h-4" strokeWidth={1.5} />
            New task
          </Link>
        </div>
      </div>

      {/* Filters & Sorting Bar */}
      <div className="rounded-xl bg-white dark:bg-[#19191b] p-4 border border-black/[0.08] dark:border-white/[0.08] shadow-card dark:shadow-none space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-6 gap-3">
          <div className="relative sm:col-span-2 xl:col-span-2">
            <Search
              className="w-4 h-4 text-[#737373] dark:text-[#85858b] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              strokeWidth={1.5}
            />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search"
              className={`${controlClass} w-full pl-9 pr-3 placeholder-[#737373] dark:placeholder-[#85858b]`}
            />
          </div>

          <select
            value={status}
            onChange={(e) => {
              setStatus(e.target.value);
              setPage(1);
            }}
            aria-label="Filter by status"
            className={controlClass}
          >
            <option value="">All statuses</option>
            <option value="Pending">Pending</option>
            <option value="In Progress">In Progress</option>
            <option value="Completed">Completed</option>
          </select>

          <select
            value={priority}
            onChange={(e) => {
              setPriority(e.target.value);
              setPage(1);
            }}
            aria-label="Filter by priority"
            className={controlClass}
          >
            <option value="">All priorities</option>
            <option value="High">High priority</option>
            <option value="Medium">Medium priority</option>
            <option value="Low">Low priority</option>
          </select>

          <select
            value={category}
            onChange={(e) => {
              setCategory(e.target.value);
              setPage(1);
            }}
            aria-label="Filter by category"
            className={controlClass}
          >
            <option value="All">All categories</option>
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>

          <select
            value={`${sortBy}:${order}`}
            onChange={(e) => {
              const [field, dir] = e.target.value.split(':');
              setSortBy(field);
              setOrder(dir);
              setPage(1);
            }}
            aria-label="Sort tasks"
            className={controlClass}
          >
            <option value="createdAt:desc">Newest created</option>
            <option value="createdAt:asc">Oldest created</option>
            <option value="dueDate:asc">Deadline soonest</option>
            <option value="dueDate:desc">Deadline latest</option>
          </select>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
          <label className="inline-flex items-center gap-2 text-[13px] text-[#525252] dark:text-[#a1a1a6] cursor-pointer">
            <input
              type="checkbox"
              checked={overdueOnly}
              onChange={(e) => {
                setOverdueOnly(e.target.checked);
                setPage(1);
              }}
              className="rounded border-black/20 dark:border-white/20 text-[#01949a] focus:ring-[#01949a]"
            />
            Overdue only
          </label>

          {(search || status || priority || category !== 'All' || overdueOnly) && (
            <button
              type="button"
              onClick={clearFilters}
              className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[#525252] dark:text-[#a1a1a6] hover:text-[#171717] dark:hover:text-[#ededed] hover:underline"
            >
              <RotateCcw className="w-3.5 h-3.5" strokeWidth={1.5} />
              Reset filters
            </button>
          )}
        </div>
      </div>

      {/* Content Views */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <CardSkeleton key={n} />
          ))}
        </div>
      ) : tasks.length === 0 ? (
        <EmptyState />
      ) : viewMode === 'grid' ? (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {tasks.map((task) => (
              <TaskCard
                key={task._id}
                task={task}
                onStatusChange={handleStatusChange}
                onDeleteRequest={setTaskToDelete}
              />
            ))}
          </div>
          <Pagination
            page={pagination.page}
            totalPages={pagination.totalPages}
            onPageChange={setPage}
          />
        </>
      ) : viewMode === 'list' ? (
        <>
          <div className="rounded-xl bg-white dark:bg-[#19191b] border border-black/[0.08] dark:border-white/[0.08] shadow-card dark:shadow-none overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-black/[0.08] dark:border-white/[0.08] text-[12px] font-medium text-[#737373] dark:text-[#85858b]">
                    <th className="py-3 px-5 font-medium">Task</th>
                    <th className="py-3 px-4 font-medium">Category</th>
                    <th className="py-3 px-4 font-medium">Priority</th>
                    <th className="py-3 px-4 font-medium">Status</th>
                    <th className="py-3 px-4 font-medium">Due date</th>
                    <th className="py-3 px-5 text-right font-medium">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-black/[0.06] dark:divide-white/[0.06] text-[14px]">
                  {tasks.map((task) => {
                    const overdue = isTaskOverdue(task);
                    return (
                      <tr
                        key={task._id}
                        className="hover:bg-[#f4f4f5]/60 dark:hover:bg-[#232325]/60 focus-within:bg-[#f4f4f5]/60 dark:focus-within:bg-[#232325]/60 transition-colors duration-150"
                      >
                        <td className="py-3 px-5">
                          <Link
                            to={`/tasks/${task._id}`}
                            className="font-medium text-[#171717] dark:text-[#ededed] hover:underline focus:outline-none focus-visible:underline"
                          >
                            {task.title}
                          </Link>
                        </td>
                        <td className="py-3 px-4 text-[12px] font-mono text-[#737373] dark:text-[#85858b]">
                          {task.category}
                        </td>
                        <td className="py-3 px-4">
                          <PriorityBadge priority={task.priority} />
                        </td>
                        <td className="py-3 px-4">
                          <StatusBadge status={task.status} />
                        </td>
                        <td
                          className={`py-3 px-4 text-[12px] font-mono tabular-nums ${
                            overdue
                              ? 'text-[#dc2626] dark:text-[#e5484d]'
                              : 'text-[#737373] dark:text-[#85858b]'
                          }`}
                        >
                          {formatDateTime(task.dueDate)}
                        </td>
                        <td className="py-3 px-5 text-right">
                          <div className="inline-flex items-center gap-1">
                            <Link
                              to={`/tasks/${task._id}/edit`}
                              aria-label={`Edit ${task.title}`}
                              className="p-1.5 rounded-lg text-[#737373] dark:text-[#85858b] hover:text-[#171717] dark:hover:text-[#ededed] hover:bg-[#f4f4f5] dark:hover:bg-[#232325] transition-colors duration-150"
                            >
                              <Edit3 className="w-4 h-4" strokeWidth={1.5} />
                            </Link>
                            <button
                              type="button"
                              onClick={() => setTaskToDelete(task)}
                              aria-label={`Delete ${task.title}`}
                              className="p-1.5 rounded-lg text-[#737373] dark:text-[#85858b] hover:text-[#dc2626] dark:hover:text-[#e5484d] hover:bg-[#f4f4f5] dark:hover:bg-[#232325] transition-colors duration-150"
                            >
                              <Trash2 className="w-4 h-4" strokeWidth={1.5} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
          <Pagination
            page={pagination.page}
            totalPages={pagination.totalPages}
            onPageChange={setPage}
          />
        </>
      ) : (
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
          {BOARD_COLUMNS.map((colStatus) => {
            const columnTasks = tasks.filter((t) => t.status === colStatus);
            return (
              <div
                key={colStatus}
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => handleDropOnColumn(e, colStatus)}
                className="rounded-xl bg-[#f4f4f5]/70 dark:bg-[#0f0f10] p-4 border border-black/[0.08] dark:border-white/[0.08] min-h-96"
              >
                <div className="flex items-center justify-between px-1 pb-3">
                  <StatusBadge status={colStatus} />
                  <span className="text-[12px] font-mono tabular-nums text-[#737373] dark:text-[#85858b]">
                    {columnTasks.length}
                  </span>
                </div>
                <div className="space-y-3">
                  {columnTasks.map((task) => (
                    <TaskCard
                      key={task._id}
                      task={task}
                      draggable
                      onDragStart={handleDragStart}
                      onStatusChange={handleStatusChange}
                      onDeleteRequest={setTaskToDelete}
                    />
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}

      <ConfirmModal
        isOpen={Boolean(taskToDelete)}
        onClose={() => setTaskToDelete(null)}
        onConfirm={handleConfirmDelete}
        loading={deleting}
        title="Delete task"
        message={`Permanently delete "${taskToDelete?.title}"`}
      />
    </div>
  );
};

export default TasksPage;
