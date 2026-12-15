import React from 'react';

const GrowSyncLogo = ({ className = 'w-6 h-6', showText = true }) => {
  return (
    <div className="inline-flex items-center gap-2.5 select-none">
      <svg
        viewBox="0 0 24 24"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={`${className} text-[#01949a] dark:text-[#dbe8d8] shrink-0`}
        aria-hidden="true"
      >
        <rect
          x="3"
          y="3"
          width="18"
          height="18"
          rx="5"
          stroke="currentColor"
          strokeWidth="1.75"
        />
        <path
          d="M8 12.5L10.75 15.25L16.25 9.25"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      {showText && (
        <span className="text-[17px] font-medium tracking-tight text-[#171717] dark:text-[#ededed]">
          GrowSync
        </span>
      )}
    </div>
  );
};

export default GrowSyncLogo;
