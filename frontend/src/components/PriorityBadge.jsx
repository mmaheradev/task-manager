import React from 'react';

const PRIORITY_STYLES = {
  High: 'text-[#dc2626] dark:text-[#e5484d] bg-[#dc2626]/[0.08] dark:bg-[#e5484d]/10 border-[#dc2626]/20 dark:border-[#e5484d]/25',
  Medium:
    'text-[#525252] dark:text-[#a1a1a6] bg-[#f4f4f5] dark:bg-[#232325] border-black/[0.08] dark:border-white/[0.08]',
  Low: 'text-[#737373] dark:text-[#85858b] bg-transparent border-black/[0.08] dark:border-white/[0.08]',
};

const PriorityBadge = ({ priority }) => {
  const style = PRIORITY_STYLES[priority] || PRIORITY_STYLES.Medium;
  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 rounded text-[12px] font-mono border ${style}`}
    >
      {priority}
    </span>
  );
};

export default PriorityBadge;
