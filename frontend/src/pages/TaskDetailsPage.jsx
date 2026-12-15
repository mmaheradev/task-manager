import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Calendar, Clock, Edit3, Folder, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import StatusBadge from '../components/StatusBadge';
import PriorityBadge from '../components/PriorityBadge';
import ConfirmModal from '../components/ConfirmModal';
import { CardSkeleton } from '../components/SkeletonLoader';
import { deleteTask, getTaskById, updateTaskStatus } from '../services/taskService';
import { useSocket } from '../context/SocketContext';
import { formatDateTime, isTaskOverdue } from '../utils/formatDate';

const TaskDetailsPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { socket } = useSocket();
  const [task, setTask] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showDelete, setShowDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const loadTask = async () => {
      try {
        const data = await getTaskById(id);
        setTask(data.task);
      } catch (err) {
        toast.error(err.response?.data?.message || 'Task not found');
        navigate('/tasks');
      } finally {
        setLoading(false);
      }
    };
    loadTask();
  }, [id, navigate]);

  useEffect(() => {
    if (!socket) return undefined;
    const handleUpdated = (updated) => {
      if (updated?._id === id) setTask(updated);
    };
    const handleDeleted = (payload) => {
      if (payload?._id === id) {
        toast('This task was deleted');
        navigate('/tasks');
      }
    };
    socket.on('task:updated', handleUpdated);
    socket.on('task:statusChanged', handleUpdated);
    socket.on('task:deleted', handleDeleted);
    return () => {
      socket.off('task:updated', handleUpdated);
      socket.off('task:statusChanged', handleUpdated);
      socket.off('task:deleted', handleDeleted);
    };
  }, [socket, id, navigate]);

  const handleStatusUpdate = async (newStatus) => {
    try {
      const data = await updateTaskStatus(id, newStatus);
      setTask(data.task);
      toast.success(`Status updated to ${newStatus}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update status');
    }
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await deleteTask(id);
      toast.success('Task deleted');
      navigate('/tasks');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete task');
    } finally {
      setDeleting(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-3xl mx-auto">
        <CardSkeleton />
      </div>
    );
  }

  if (!task) return null;
  const overdue = isTaskOverdue(task);

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          to="/tasks"
          className="inline-flex items-center gap-2 text-[13px] font-medium text-[#525252] dark:text-[#a1a1a6] hover:text-[#171717] dark:hover:text-[#ededed] transition-colors duration-150"
        >
          <ArrowLeft className="w-4 h-4" strokeWidth={1.5} />
          All tasks
        </Link>

        <div className="flex items-center gap-2">
          <Link
            to={`/tasks/${task._id}/edit`}
            className="h-9 px-3.5 rounded-lg bg-white dark:bg-[#19191b] border border-black/[0.08] dark:border-white/[0.08] text-[13px] font-medium text-[#171717] dark:text-[#ededed] hover:bg-[#f4f4f5] dark:hover:bg-[#232325] inline-flex items-center gap-1.5 transition-colors duration-150"
          >
            <Edit3 className="w-4 h-4" strokeWidth={1.5} />
            Edit
          </Link>
          <button
            type="button"
            onClick={() => setShowDelete(true)}
            className="h-9 px-3.5 rounded-lg bg-[#dc2626]/[0.08] dark:bg-[#e5484d]/10 border border-[#dc2626]/20 dark:border-[#e5484d]/25 text-[#dc2626] dark:text-[#e5484d] text-[13px] font-medium hover:bg-[#dc2626]/15 inline-flex items-center gap-1.5 transition-colors duration-150"
          >
            <Trash2 className="w-4 h-4" strokeWidth={1.5} />
            Delete
          </button>
        </div>
      </div>

      <div className="rounded-xl bg-white dark:bg-[#19191b] p-6 border border-black/[0.08] dark:border-white/[0.08] shadow-card dark:shadow-none space-y-6">
        <div className="flex flex-wrap items-center gap-3">
          <span className="inline-flex items-center gap-1.5 text-[12px] font-mono text-[#737373] dark:text-[#85858b]">
            <Folder className="w-3.5 h-3.5" strokeWidth={1.5} />
            {task.category}
          </span>
          <PriorityBadge priority={task.priority} />
          <StatusBadge status={task.status} />
          {overdue && (
            <span className="text-[12px] font-mono text-[#dc2626] dark:text-[#e5484d]">
              Overdue
            </span>
          )}
        </div>

        <div>
          <h1 className="text-[24px] sm:text-[28px] leading-[1.2] font-medium tracking-tight text-[#171717] dark:text-[#ededed]">
            {task.title}
          </h1>
          <p className="mt-4 text-[14px] text-[#525252] dark:text-[#a1a1a6] whitespace-pre-line leading-relaxed">
            {task.description || 'No description provided'}
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-black/[0.08] dark:border-white/[0.08]">
          <div className="flex items-center gap-3 p-3.5 rounded-lg bg-[#f4f4f5] dark:bg-[#232325]">
            <Calendar className="w-4 h-4 text-[#737373] dark:text-[#85858b]" strokeWidth={1.5} />
            <div>
              <p className="text-[12px] text-[#737373] dark:text-[#85858b]">Due date</p>
              <p className="text-[13px] font-mono tabular-nums font-medium text-[#171717] dark:text-[#ededed]">
                {formatDateTime(task.dueDate)}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3 p-3.5 rounded-lg bg-[#f4f4f5] dark:bg-[#232325]">
            <Clock className="w-4 h-4 text-[#737373] dark:text-[#85858b]" strokeWidth={1.5} />
            <div>
              <p className="text-[12px] text-[#737373] dark:text-[#85858b]">Created</p>
              <p className="text-[13px] font-mono tabular-nums font-medium text-[#171717] dark:text-[#ededed]">
                {formatDateTime(task.createdAt)}
              </p>
            </div>
          </div>
        </div>

        <div className="pt-4 border-t border-black/[0.08] dark:border-white/[0.08]">
          <p className="text-[12px] text-[#737373] dark:text-[#85858b] mb-3">
            Update status
          </p>
          <div className="flex flex-wrap gap-2">
            {['Pending', 'In Progress', 'Completed'].map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => handleStatusUpdate(st)}
                className={`h-8 px-3.5 rounded-lg text-[13px] font-medium transition-colors duration-150 ${
                  task.status === st
                    ? 'bg-[#01949a] dark:bg-[#dbe8d8] text-white dark:text-[#0c2729]'
                    : 'bg-[#f4f4f5] dark:bg-[#232325] border border-black/[0.08] dark:border-white/[0.08] text-[#525252] dark:text-[#a1a1a6] hover:text-[#171717] dark:hover:text-[#ededed]'
                }`}
              >
                {st}
              </button>
            ))}
          </div>
        </div>
      </div>

      <ConfirmModal
        isOpen={showDelete}
        onClose={() => setShowDelete(false)}
        onConfirm={handleDelete}
        loading={deleting}
        title="Delete task"
        message={`Permanently delete "${task.title}"`}
      />
    </div>
  );
};

export default TaskDetailsPage;
