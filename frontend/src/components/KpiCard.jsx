import React from 'react';
import { Link } from 'react-router-dom';

const KpiCard = ({ title, value, subtitle, to = '/tasks' }) => {
  return (
    <Link
      to={to}
      className="block rounded-xl bg-white dark:bg-[#19191b] p-5 border border-black/[0.08] dark:border-white/[0.08] shadow-card dark:shadow-none hover:bg-[#f4f4f5]/50 dark:hover:bg-[#232325]/60 transition-colors duration-150 ease-ease"
    >
      <span className="block text-[13px] font-normal text-[#525252] dark:text-[#a1a1a6]">
        {title}
      </span>
      <div className="mt-3 text-[28px] sm:text-[32px] leading-none font-medium tracking-tight tabular-nums text-[#171717] dark:text-[#ededed]">
        {value}
      </div>
      {subtitle && (
        <p className="mt-2.5 text-[12px] text-[#737373] dark:text-[#85858b] tabular-nums">
          {subtitle}
        </p>
      )}
    </Link>
  );
};

export default KpiCard;
