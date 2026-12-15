import React, { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Activity, AlertCircle, CalendarClock, Plus } from 'lucide-react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import KpiCard from '../components/KpiCard';
import FocusTimer from '../components/FocusTimer';
import StatusBadge from '../components/StatusBadge';
import PriorityBadge from '../components/PriorityBadge';
import { DashboardSkeleton } from '../components/SkeletonLoader';
import { getTaskAnalytics } from '../services/taskService';
import { useSocket } from '../context/SocketContext';
import { useTheme } from '../context/ThemeContext';
import { formatDateTime, timeAgo } from '../utils/formatDate';

const DashboardPage = () => {
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const { socket } = useSocket();
  const { theme } = useTheme();

  const loadDashboard = useCallback(async () => {
    try {
      const data = await getTaskAnalytics();
      setAnalytics(data);
    } catch {
      // Handled gracefully with fallback empty state
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  useEffect(() => {
    if (!socket) return undefined;
    const refresh = () => loadDashboard();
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
  }, [socket, loadDashboard]);

  if (loading) return <DashboardSkeleton />;

  const summary = analytics?.summary || {
    totalTasks: 0,
    completedTasks: 0,
    inProgressTasks: 0,
    pendingTasks: 0,
    overdueTasks: 0,
    completionRate: 0,
  };

  const weeklyTrend = analytics?.weeklyTrend || [];
  const upcomingDeadlines = analytics?.upcomingDeadlines || [];
  const recentActivities = analytics?.recentActivities || [];
  const nextDeadline = upcomingDeadlines[0] || null;
  const accentColor = theme === 'dark' ? '#2cc2c8' : '#01949a';

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
      className="space-y-6"
    >
      {/* Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-[28px] sm:text-[32px] leading-[1.15] font-medium tracking-tight text-[#171717] dark:text-[#ededed]">
            Dashboard
          </h1>
          <p className="mt-1 text-[14px] text-[#737373] dark:text-[#85858b]">
            Overview of active work, deadlines, and 7-day completion pace
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Link
            to="/tasks"
            className="h-9 px-4 rounded-lg bg-white dark:bg-[#19191b] border border-black/[0.08] dark:border-white/[0.08] text-[#171717] dark:text-[#ededed] text-[13px] font-medium inline-flex items-center hover:bg-[#f4f4f5] dark:hover:bg-[#232325] transition-colors duration-150"
          >
            All tasks
          </Link>
          <Link
            to="/tasks/new"
            className="h-9 px-4 rounded-lg bg-[#01949a] hover:bg-[#017a7f] dark:bg-[#dbe8d8] dark:hover:bg-[#cde0c9] text-white dark:text-[#0c2729] text-[13px] font-medium inline-flex items-center gap-1.5 transition-colors duration-150"
          >
            <Plus className="w-4 h-4" strokeWidth={1.5} />
            New task
          </Link>
        </div>
      </div>

      {/* 4 Compact Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard
          title="Total tasks"
          value={summary.totalTasks}
          subtitle={`${summary.completionRate}% completion rate`}
          to="/tasks"
        />
        <KpiCard
          title="Completed"
          value={summary.completedTasks}
          subtitle="Marked done"
          to="/tasks?status=Completed"
          accent
        />
        <KpiCard
          title="In progress"
          value={summary.inProgressTasks}
          subtitle="Currently active"
          to="/tasks?status=In%20Progress"
        />
        <KpiCard
          title="Pending"
          value={summary.pendingTasks}
          subtitle={
            summary.overdueTasks > 0
              ? `${summary.overdueTasks} overdue`
              : '0 overdue'
          }
          to={summary.overdueTasks > 0 ? '/tasks?overdue=true' : '/tasks?status=Pending'}
        />
      </div>

      {/* Middle Row: Primary Velocity Chart (2/3) + Upcoming Deadlines List (1/3) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 rounded-xl bg-white dark:bg-[#19191b] p-6 border border-black/[0.08] dark:border-white/[0.08] shadow-card dark:shadow-none">
          <div className="flex flex-wrap items-start justify-between gap-4 mb-5">
            <div>
              <h2 className="text-[15px] font-medium text-[#171717] dark:text-[#ededed]">
                Completion velocity
              </h2>
              <div className="mt-1.5 flex items-baseline gap-2 tabular-nums">
                <span className="text-[28px] leading-none font-medium text-[#171717] dark:text-[#ededed]">
                  {summary.completedTasks}
                </span>
                <span className="text-[13px] font-mono text-[#737373] dark:text-[#85858b]">
                  of {summary.totalTasks} completed ({summary.completionRate}%)
                </span>
              </div>
            </div>
            {summary.overdueTasks > 0 && (
              <Link
                to="/tasks?overdue=true"
                className="inline-flex items-center gap-1.5 h-7 px-2.5 rounded-md text-[12px] font-mono text-[#dc2626] dark:text-[#e5484d] bg-[#dc2626]/[0.08] dark:bg-[#e5484d]/10 border border-[#dc2626]/20 dark:border-[#e5484d]/25"
              >
                <AlertCircle className="w-3.5 h-3.5" strokeWidth={1.5} />
                {summary.overdueTasks} overdue
              </Link>
            )}
          </div>

          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={weeklyTrend} margin={{ top: 8, right: 8, left: -24, bottom: 0 }}>
                <defs>
                  <linearGradient id="mossAreaFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={accentColor} stopOpacity={0.22} />
                    <stop offset="100%" stopColor={accentColor} stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <CartesianGrid
                  vertical={false}
                  stroke="rgba(115, 115, 115, 0.14)"
                  strokeDasharray="3 3"
                />
                <XAxis
                  dataKey="day"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: '#737373', fontSize: 12, fontFamily: 'IBM Plex Mono' }}
                />
                <YAxis
                  allowDecimals={false}
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: '#737373', fontSize: 12, fontFamily: 'IBM Plex Mono' }}
                />
                <Tooltip
                  contentStyle={{
                    borderRadius: '10px',
                    border: '1px solid rgba(255,255,255,0.1)',
                    backgroundColor: '#19191b',
                    color: '#ededed',
                    fontSize: '12px',
                    fontFamily: 'IBM Plex Mono, monospace',
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="completed"
                  name="Completed"
                  stroke={accentColor}
                  strokeWidth={2}
                  fill="url(#mossAreaFill)"
                />
                <Area
                  type="monotone"
                  dataKey="created"
                  name="Created"
                  stroke="#85858b"
                  strokeWidth={1.5}
                  strokeDasharray="4 4"
                  fill="transparent"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-xl bg-white dark:bg-[#19191b] p-6 border border-black/[0.08] dark:border-white/[0.08] shadow-card dark:shadow-none flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-2 mb-4">
              <div className="flex items-center gap-2">
                <CalendarClock className="w-4 h-4 text-[#737373] dark:text-[#85858b]" strokeWidth={1.5} />
                <h2 className="text-[15px] font-medium text-[#171717] dark:text-[#ededed]">
                  Upcoming deadlines
                </h2>
              </div>
              <span className="text-[12px] font-mono tabular-nums text-[#737373] dark:text-[#85858b]">
                {upcomingDeadlines.length}
              </span>
            </div>

            {nextDeadline ? (
              <div className="space-y-2">
                <Link
                  to={`/tasks/${nextDeadline._id}`}
                  className="block p-3.5 rounded-lg bg-[#f4f4f5] dark:bg-[#232325] border border-black/[0.06] dark:border-white/[0.06] hover:border-black/[0.14] dark:hover:border-white/[0.14] transition-colors duration-150"
                >
                  <div className="flex items-center justify-between gap-2 mb-1.5">
                    <span className="text-[12px] font-mono text-[#737373] dark:text-[#85858b]">
                      {nextDeadline.category}
                    </span>
                    <PriorityBadge priority={nextDeadline.priority} />
                  </div>
                  <p className="text-[14px] font-medium text-[#171717] dark:text-[#ededed] line-clamp-1">
                    {nextDeadline.title}
                  </p>
                  <p className="mt-1 text-[12px] font-mono tabular-nums text-[#525252] dark:text-[#a1a1a6]">
                    {formatDateTime(nextDeadline.dueDate)}
                  </p>
                </Link>

                <div className="divide-y divide-black/[0.06] dark:divide-white/[0.06]">
                  {upcomingDeadlines.slice(1, 5).map((item) => (
                    <Link
                      key={item._id}
                      to={`/tasks/${item._id}`}
                      className="flex items-center justify-between gap-3 py-2.5 px-1 hover:text-[#171717] dark:hover:text-[#ededed] transition-colors duration-150"
                    >
                      <span className="text-[13px] text-[#171717] dark:text-[#ededed] truncate">
                        {item.title}
                      </span>
                      <span className="text-[12px] font-mono tabular-nums text-[#737373] dark:text-[#85858b] shrink-0">
                        {formatDateTime(item.dueDate).split(',')[0]}
                      </span>
                    </Link>
                  ))}
                </div>
              </div>
            ) : (
              <p className="text-[13px] text-[#737373] dark:text-[#85858b] py-10 text-center">
                No upcoming deadlines scheduled
              </p>
            )}
          </div>

          <Link
            to={nextDeadline ? `/tasks/${nextDeadline._id}` : '/tasks/new'}
            className="mt-4 h-9 w-full rounded-lg bg-[#f4f4f5] dark:bg-[#232325] border border-black/[0.08] dark:border-white/[0.08] text-[#171717] dark:text-[#ededed] hover:bg-[#ececef] dark:hover:bg-[#2c2c30] text-[13px] font-medium inline-flex items-center justify-center transition-colors duration-150"
          >
            {nextDeadline ? 'Open next task' : 'Schedule a task'}
          </Link>
        </div>
      </div>

      {/* Bottom Row: Recent Activity + Focus Timer */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 rounded-xl bg-white dark:bg-[#19191b] p-6 border border-black/[0.08] dark:border-white/[0.08] shadow-card dark:shadow-none">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Activity className="w-4 h-4 text-[#737373] dark:text-[#85858b]" strokeWidth={1.5} />
              <h2 className="text-[15px] font-medium text-[#171717] dark:text-[#ededed]">
                Recent activity
              </h2>
            </div>
            <Link
              to="/tasks"
              className="text-[13px] font-medium text-[#525252] dark:text-[#a1a1a6] hover:text-[#171717] dark:hover:text-[#ededed] hover:underline"
            >
              View all
            </Link>
          </div>

          {recentActivities.length > 0 ? (
            <div className="divide-y divide-black/[0.06] dark:divide-white/[0.06]">
              {recentActivities.slice(0, 5).map((act) => (
                <div
                  key={act._id}
                  className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 sm:gap-4"
                >
                  <div className="min-w-0">
                    <p className="text-[14px] font-medium text-[#171717] dark:text-[#ededed] truncate">
                      {act.taskTitle}
                    </p>
                    <p className="mt-0.5 text-[12px] text-[#737373] dark:text-[#85858b] truncate">
                      {act.details || act.action}
                    </p>
                  </div>
                  <div className="flex items-center justify-between sm:justify-end gap-4 shrink-0">
                    <StatusBadge
                      status={
                        act.action === 'completed'
                          ? 'Completed'
                          : act.action === 'created'
                          ? 'Pending'
                          : 'In Progress'
                      }
                    />
                    <span className="text-[12px] font-mono tabular-nums text-[#737373] dark:text-[#85858b] sm:w-16 sm:text-right">
                      {timeAgo(act.createdAt)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="py-8 text-center text-[13px] text-[#737373] dark:text-[#85858b]">
              Task updates will appear here as you work
            </div>
          )}
        </div>

        <FocusTimer />
      </div>
    </motion.div>
  );
};

export default DashboardPage;
