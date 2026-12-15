import React from 'react';
import { Calendar, CheckCircle2, Clock, Edit3, Trash2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import StatusBadge from './StatusBadge';
import PriorityBadge from './PriorityBadge';
import { formatDateTime, isTaskOverdue } from '../utils/formatDate';

const TaskCard = ({
  task,
  onStatusChange,
  onDeleteRequest,
  draggable = false,
  onDragStart,
}) => {
  const overdue = isTaskOverdue(task);

  return (
    <div
      draggable={draggable}
      onDragStart={(e) => onDragStart && onDragStart(e, task)}
      className={`group rounded-xl bg-white dark:bg-[#19191b] p-5 border shadow-card dark:shadow-none transition-colors duration-150 ease-ease ${
        overdue
          ? 'border-[#dc2626]/30 dark:border-[#e5484d]/30'
          : 'border-black/[0.08] dark:border-white/[0.08] hover:border-black/[0.16] dark:hover:border-white/[0.16]'
      } ${draggable ? 'cursor-grab active:cursor-grabbing' : ''}`}
    >
      <div className="flex items-start justify-between gap-3">
        <Link to={`/tasks/${task._id}`} className="min-w-0 flex-1">
          <h3 className="text-[15px] font-medium text-[#171717] dark:text-[#ededed] transition-colors duration-150 line-clamp-1">
            {task.title}
          </h3>
        </Link>
        <PriorityBadge priority={task.priority} />
      </div>

      <Link to={`/tasks/${task._id}`} className="block mt-1.5">
        <p className="text-[13px] text-[#525252] dark:text-[#a1a1a6] line-clamp-2 min-h-10">
          {task.description || 'No description'}
        </p>
      </Link>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-3 min-w-0">
          <StatusBadge status={task.status} />
          <span className="text-[12px] font-mono text-[#737373] dark:text-[#85858b] truncate">
            {task.category || 'General'}
          </span>
        </div>
        <span
          className={`inline-flex items-center gap-1.5 text-[12px] font-mono tabular-nums ${
            overdue
              ? 'text-[#dc2626] dark:text-[#e5484d]'
              : 'text-[#737373] dark:text-[#85858b]'
          }`}
        >
          {overdue ? (
            <Clock className="w-3.5 h-3.5 shrink-0" strokeWidth={1.5} />
          ) : (
            <Calendar className="w-3.5 h-3.5 shrink-0" strokeWidth={1.5} />
          )}
          <span>
            {overdue ? 'Overdue, ' : ''}
            {formatDateTime(task.dueDate)}
          </span>
        </span>
      </div>

      <div className="mt-4 pt-3 border-t border-black/[0.06] dark:border-white/[0.06] flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() =>
            onStatusChange(
              task._id,
              task.status === 'Completed'
                ? 'Pending'
                : task.status === 'Pending'
                ? 'In Progress'
                : 'Completed'
            )
          }
          className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[#171717] dark:text-[#ededed] hover:opacity-75 transition-opacity duration-150"
        >
          <CheckCircle2 className="w-4 h-4 shrink-0" strokeWidth={1.5} />
          <span>
            {task.status === 'Completed'
              ? 'Reopen'
              : task.status === 'Pending'
              ? 'Start progress'
              : 'Mark done'}
          </span>
        </button>

        <div className="flex items-center gap-1">
          <Link
            to={`/tasks/${task._id}/edit`}
            aria-label={`Edit ${task.title}`}
            className="p-1.5 rounded-lg text-[#737373] dark:text-[#85858b] hover:text-[#171717] dark:hover:text-[#ededed] hover:bg-[#f4f4f5] dark:hover:bg-[#232325] transition-colors duration-150"
          >
            <Edit3 className="w-4 h-4" strokeWidth={1.5} />
          </Link>
          <button
            type="button"
            onClick={() => onDeleteRequest(task)}
            aria-label={`Delete ${task.title}`}
            className="p-1.5 rounded-lg text-[#737373] dark:text-[#85858b] hover:text-[#dc2626] dark:hover:text-[#e5484d] hover:bg-[#f4f4f5] dark:hover:bg-[#232325] transition-colors duration-150"
          >
            <Trash2 className="w-4 h-4" strokeWidth={1.5} />
          </button>
        </div>
      </div>
    </div>
  );
};

export default TaskCard;
