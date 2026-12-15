import React from 'react';

const TEXT_COLOR = {
  Completed: 'text-[#171717] dark:text-[#ededed]',
  'In Progress': 'text-[#525252] dark:text-[#a1a1a6]',
  Pending: 'text-[#737373] dark:text-[#85858b]',
};

const StatusBadge = ({ status }) => {
  const text = TEXT_COLOR[status] || TEXT_COLOR.Pending;
  return (
    <span className={`inline-flex items-center text-[12px] font-medium ${text}`}>
      {status}
    </span>
  );
};

export default StatusBadge;
