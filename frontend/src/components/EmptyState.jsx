import React from 'react';
import { FolderOpen, Plus } from 'lucide-react';
import { Link } from 'react-router-dom';

const EmptyState = ({
  title = 'No tasks found',
  description = 'Create a task to track deadlines and progress',
  actionLabel = 'New task',
  actionTo = '/tasks/new',
}) => {
  return (
    <div className="rounded-xl bg-white dark:bg-[#19191b] border border-dashed border-black/[0.12] dark:border-white/[0.12] p-10 text-center">
      <div className="mx-auto w-10 h-10 rounded-lg bg-[#f4f4f5] dark:bg-[#232325] text-[#737373] dark:text-[#85858b] flex items-center justify-center mb-4">
        <FolderOpen className="w-4 h-4" strokeWidth={1.5} />
      </div>
      <h3 className="text-[15px] font-medium text-[#171717] dark:text-[#ededed]">{title}</h3>
      <p className="mt-1.5 text-[13px] text-[#737373] dark:text-[#85858b] max-w-sm mx-auto">
        {description}
      </p>
      {actionLabel && (
        <Link
          to={actionTo}
          className="mt-5 inline-flex items-center gap-2 h-9 px-4 rounded-lg bg-[#01949a] hover:bg-[#017a7f] dark:bg-[#dbe8d8] dark:hover:bg-[#cde0c9] text-white dark:text-[#0c2729] text-[13px] font-medium transition-colors duration-150"
        >
          <Plus className="w-4 h-4" strokeWidth={1.5} />
          {actionLabel}
        </Link>
      )}
    </div>
  );
};

export default EmptyState;
