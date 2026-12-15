import React, { useCallback, useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, Plus } from 'lucide-react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { getTasks } from '../services/taskService';
import StatusBadge from '../components/StatusBadge';
import PriorityBadge from '../components/PriorityBadge';
import { useSocket } from '../context/SocketContext';

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

const CalendarPage = () => {
  const [currentDate, setCurrentDate] = useState(() => new Date());
  const [tasks, setTasks] = useState([]);
  const [selectedDay, setSelectedDay] = useState(() => new Date().getDate());
  const { socket } = useSocket();

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();
  const firstDayOfMonth = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const today = new Date();

  const loadTasks = useCallback(async () => {
    try {
      const monthStart = new Date(year, month, 1, 0, 0, 0, 0).toISOString();
      const monthEnd = new Date(year, month + 1, 0, 23, 59, 59, 999).toISOString();
      const data = await getTasks({ limit: 100, startDate: monthStart, endDate: monthEnd });
      setTasks(data.tasks || []);
    } catch {
      toast.error('Failed to load calendar tasks');
    }
  }, [year, month]);

  useEffect(() => {
    loadTasks();
  }, [loadTasks]);

  useEffect(() => {
    if (!socket) return undefined;
    const refresh = () => loadTasks();
    socket.on('task:created', refresh);
    socket.on('task:updated', refresh);
    socket.on('task:deleted', refresh);
    socket.on('task:statusChanged', refresh);
    return () => {
      socket.off('task:created', refresh);
      socket.off('task:updated', refresh);
      socket.off('task:deleted', refresh);
      socket.off('task:statusChanged', refresh);
    };
  }, [socket, loadTasks]);

  const prevMonth = () => {
    setCurrentDate(new Date(year, month - 1, 1));
    setSelectedDay(1);
  };

  const nextMonth = () => {
    setCurrentDate(new Date(year, month + 1, 1));
    setSelectedDay(1);
  };

  const tasksForDay = (day) =>
    tasks.filter((t) => {
      const d = new Date(t.dueDate);
      return d.getFullYear() === year && d.getMonth() === month && d.getDate() === day;
    });

  const selectedDayTasks = tasksForDay(selectedDay);
  const monthLabel = currentDate.toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-[28px] sm:text-[32px] leading-[1.15] font-medium tracking-tight text-[#171717] dark:text-[#ededed]">
            Calendar
          </h1>
          <p className="mt-1 text-[14px] text-[#737373] dark:text-[#85858b]">
            Monthly deadline schedule
          </p>
        </div>

        <Link
          to="/tasks/new"
          className="h-9 px-4 rounded-lg bg-[#01949a] hover:bg-[#017a7f] dark:bg-[#dbe8d8] dark:hover:bg-[#cde0c9] text-white dark:text-[#0c2729] text-[13px] font-medium inline-flex items-center gap-1.5 self-start transition-colors duration-150"
        >
          <Plus className="w-4 h-4" strokeWidth={1.5} />
          New task
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 rounded-xl bg-white dark:bg-[#19191b] p-4 sm:p-6 border border-black/[0.08] dark:border-white/[0.08] shadow-card dark:shadow-none">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-[16px] font-medium text-[#171717] dark:text-[#ededed]">
              {monthLabel}
            </h2>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={prevMonth}
                aria-label="Previous month"
                className="w-8 h-8 rounded-lg bg-[#f4f4f5] dark:bg-[#232325] border border-black/[0.08] dark:border-white/[0.08] flex items-center justify-center text-[#525252] dark:text-[#a1a1a6] hover:text-[#171717] dark:hover:text-[#ededed] transition-colors duration-150"
              >
                <ChevronLeft className="w-4 h-4" strokeWidth={1.5} />
              </button>
              <button
                type="button"
                onClick={nextMonth}
                aria-label="Next month"
                className="w-8 h-8 rounded-lg bg-[#f4f4f5] dark:bg-[#232325] border border-black/[0.08] dark:border-white/[0.08] flex items-center justify-center text-[#525252] dark:text-[#a1a1a6] hover:text-[#171717] dark:hover:text-[#ededed] transition-colors duration-150"
              >
                <ChevronRight className="w-4 h-4" strokeWidth={1.5} />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-7 gap-1 sm:gap-2 text-center mb-2">
            {WEEKDAYS.map((day) => (
              <div
                key={day}
                className="text-[11px] sm:text-[12px] font-mono text-[#737373] dark:text-[#85858b] py-1"
              >
                {day}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-1 sm:gap-2">
            {Array.from({ length: firstDayOfMonth }).map((_, idx) => (
              <div key={`empty-${idx}`} className="h-12 sm:h-20 rounded-lg" />
            ))}

            {Array.from({ length: daysInMonth }).map((_, idx) => {
              const day = idx + 1;
              const dayTasks = tasksForDay(day);
              const isSelected = day === selectedDay;
              const isToday =
                day === today.getDate() &&
                month === today.getMonth() &&
                year === today.getFullYear();

              return (
                <button
                  key={day}
                  type="button"
                  onClick={() => setSelectedDay(day)}
                  className={`h-12 sm:h-20 rounded-lg p-1.5 sm:p-2 flex flex-col justify-between text-left border transition-colors duration-150 ${
                    isSelected
                      ? 'bg-[#01949a] dark:bg-[#dbe8d8] text-white dark:text-[#0c2729] border-transparent'
                      : isToday
                      ? 'bg-[#dbe8d8]/50 dark:bg-[#232325] border-[#01949a]/50 dark:border-[#dbe8d8]/50 text-[#171717] dark:text-[#ededed]'
                      : 'bg-[#fafafa] dark:bg-[#141415] border-black/[0.06] dark:border-white/[0.06] text-[#171717] dark:text-[#ededed] hover:bg-[#f4f4f5] dark:hover:bg-[#232325]'
                  }`}
                >
                  <span className="text-[12px] font-mono tabular-nums font-medium">{day}</span>
                  {dayTasks.length > 0 && (
                    <span
                      className={`text-[11px] font-mono tabular-nums truncate ${
                        isSelected
                          ? 'text-white/95 dark:text-[#0c2729]/90'
                          : 'text-[#525252] dark:text-[#a1a1a6]'
                      }`}
                    >
                      {dayTasks.length}
                      <span className="hidden sm:inline">
                        {' '}
                        {dayTasks.length === 1 ? 'task' : 'tasks'}
                      </span>
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        <div className="rounded-xl bg-white dark:bg-[#19191b] p-6 border border-black/[0.08] dark:border-white/[0.08] shadow-card dark:shadow-none">
          <h3 className="text-[15px] font-medium text-[#171717] dark:text-[#ededed] mb-4">
            {monthLabel.split(' ')[0]} <span className="font-mono tabular-nums">{selectedDay}</span>
          </h3>

          {selectedDayTasks.length === 0 ? (
            <p className="text-[13px] text-[#737373] dark:text-[#85858b] py-10 text-center">
              No tasks due on this date
            </p>
          ) : (
            <div className="space-y-2.5">
              {selectedDayTasks.map((t) => (
                <Link
                  key={t._id}
                  to={`/tasks/${t._id}`}
                  className="block p-3.5 rounded-lg bg-[#f4f4f5] dark:bg-[#232325] border border-black/[0.06] dark:border-white/[0.06] hover:border-black/[0.14] dark:hover:border-white/[0.14] transition-colors duration-150 space-y-2"
                >
                  <p className="font-medium text-[14px] text-[#171717] dark:text-[#ededed] line-clamp-1">
                    {t.title}
                  </p>
                  <div className="flex items-center justify-between gap-2">
                    <StatusBadge status={t.status} />
                    <PriorityBadge priority={t.priority} />
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default CalendarPage;
