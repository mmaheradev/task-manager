import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

const Pagination = ({ page, totalPages, onPageChange }) => {
  if (totalPages <= 1) return null;

  return (
    <div className="flex items-center justify-between pt-4">
      <p className="text-[12px] font-mono tabular-nums text-[#737373] dark:text-[#85858b]">
        Page <span className="text-[#171717] dark:text-[#ededed] font-medium">{page}</span> of{' '}
        <span className="text-[#171717] dark:text-[#ededed] font-medium">{totalPages}</span>
      </p>
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => onPageChange(page - 1)}
          disabled={page <= 1}
          className="inline-flex items-center gap-1 h-8 px-3 rounded-lg text-[13px] font-medium bg-white dark:bg-[#19191b] border border-black/[0.08] dark:border-white/[0.08] text-[#525252] dark:text-[#a1a1a6] hover:text-[#171717] dark:hover:text-[#ededed] disabled:opacity-40 transition-colors duration-150"
        >
          <ChevronLeft className="w-4 h-4" strokeWidth={1.5} />
          Prev
        </button>
        <button
          type="button"
          onClick={() => onPageChange(page + 1)}
          disabled={page >= totalPages}
          className="inline-flex items-center gap-1 h-8 px-3 rounded-lg text-[13px] font-medium bg-white dark:bg-[#19191b] border border-black/[0.08] dark:border-white/[0.08] text-[#525252] dark:text-[#a1a1a6] hover:text-[#171717] dark:hover:text-[#ededed] disabled:opacity-40 transition-colors duration-150"
        >
          Next
          <ChevronRight className="w-4 h-4" strokeWidth={1.5} />
        </button>
      </div>
    </div>
  );
};

export default Pagination;
