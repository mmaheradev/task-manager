import React, { useEffect, useState } from 'react';
import { Pause, Play, RotateCcw } from 'lucide-react';

const FocusTimer = () => {
  const [seconds, setSeconds] = useState(0);
  const [running, setRunning] = useState(false);

  useEffect(() => {
    if (!running) return undefined;
    const interval = setInterval(() => {
      setSeconds((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(interval);
  }, [running]);

  const formatTime = (total) => {
    const hrs = String(Math.floor(total / 3600)).padStart(2, '0');
    const mins = String(Math.floor((total % 3600) / 60)).padStart(2, '0');
    const secs = String(total % 60).padStart(2, '0');
    return `${hrs}:${mins}:${secs}`;
  };

  return (
    <div className="rounded-xl bg-white dark:bg-[#19191b] p-5 border border-black/[0.08] dark:border-white/[0.08] shadow-card dark:shadow-none flex flex-col justify-between">
      <div className="flex items-center justify-between">
        <span className="text-[14px] font-medium text-[#171717] dark:text-[#ededed]">
          Focus timer
        </span>
        <span
          className={`text-[12px] font-mono ${
            running
              ? 'text-[#171717] dark:text-[#ededed]'
              : 'text-[#737373] dark:text-[#85858b]'
          }`}
        >
          {running ? 'Running' : 'Paused'}
        </span>
      </div>

      <div className="my-6 font-mono text-[32px] leading-none font-medium tracking-tight tabular-nums text-[#171717] dark:text-[#ededed]">
        {formatTime(seconds)}
      </div>

      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => setRunning((r) => !r)}
          aria-label={running ? 'Pause focus timer' : 'Start focus timer'}
          className="flex-1 h-9 px-3 rounded-lg bg-[#01949a] hover:bg-[#017a7f] dark:bg-[#dbe8d8] dark:hover:bg-[#cde0c9] text-white dark:text-[#0c2729] text-[13px] font-medium inline-flex items-center justify-center gap-2 transition-colors duration-150 ease-ease active:scale-[0.98]"
        >
          {running ? (
            <>
              <Pause className="w-4 h-4" strokeWidth={1.5} />
              Pause
            </>
          ) : (
            <>
              <Play className="w-4 h-4" strokeWidth={1.5} />
              Start
            </>
          )}
        </button>
        <button
          type="button"
          onClick={() => {
            setRunning(false);
            setSeconds(0);
          }}
          disabled={seconds === 0 && !running}
          aria-label="Reset focus timer"
          className="h-9 px-3 rounded-lg bg-[#f4f4f5] dark:bg-[#232325] border border-black/[0.08] dark:border-white/[0.08] text-[#525252] dark:text-[#a1a1a6] hover:text-[#171717] dark:hover:text-[#ededed] disabled:opacity-40 text-[13px] font-medium inline-flex items-center justify-center gap-1.5 transition-colors duration-150 ease-ease"
        >
          <RotateCcw className="w-4 h-4" strokeWidth={1.5} />
          Reset
        </button>
      </div>
    </div>
  );
};

export default FocusTimer;
