import React from 'react';

export const CardSkeleton = () => (
  <div className="rounded-xl bg-white dark:bg-[#19191b] p-5 border border-black/[0.08] dark:border-white/[0.08]">
    <div className="flex justify-between items-center mb-3">
      <div className="h-3.5 w-20 bg-[#f4f4f5] dark:bg-[#232325] rounded" />
      <div className="h-5 w-14 bg-[#f4f4f5] dark:bg-[#232325] rounded" />
    </div>
    <div className="h-4 w-3/4 bg-[#f4f4f5] dark:bg-[#232325] rounded mb-2" />
    <div className="h-3 w-full bg-[#f4f4f5] dark:bg-[#232325] rounded mb-1.5" />
    <div className="h-3 w-2/3 bg-[#f4f4f5] dark:bg-[#232325] rounded mb-5" />
    <div className="flex justify-between items-center pt-3 border-t border-black/[0.06] dark:border-white/[0.06]">
      <div className="h-3.5 w-24 bg-[#f4f4f5] dark:bg-[#232325] rounded" />
      <div className="h-6 w-16 bg-[#f4f4f5] dark:bg-[#232325] rounded" />
    </div>
  </div>
);

export const DashboardSkeleton = () => (
  <div className="space-y-6">
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      {[1, 2, 3, 4].map((i) => (
        <div
          key={i}
          className="h-32 rounded-xl bg-white dark:bg-[#19191b] border border-black/[0.08] dark:border-white/[0.08]"
        />
      ))}
    </div>
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div className="lg:col-span-2 h-80 rounded-xl bg-white dark:bg-[#19191b] border border-black/[0.08] dark:border-white/[0.08]" />
      <div className="h-80 rounded-xl bg-white dark:bg-[#19191b] border border-black/[0.08] dark:border-white/[0.08]" />
    </div>
  </div>
);
