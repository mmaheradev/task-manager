import React, { useCallback, useEffect, useState } from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import toast from 'react-hot-toast';
import { getTaskAnalytics } from '../services/taskService';
import { DashboardSkeleton } from '../components/SkeletonLoader';
import { useSocket } from '../context/SocketContext';
import { useTheme } from '../context/ThemeContext';

const TOOLTIP_STYLE = {
  borderRadius: '10px',
  border: '1px solid rgba(255,255,255,0.1)',
  backgroundColor: '#19191b',
  color: '#ededed',
  fontSize: '12px',
  fontFamily: 'IBM Plex Mono, monospace',
};

const AnalyticsPage = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const { socket } = useSocket();
  const { theme } = useTheme();

  const load = useCallback(async () => {
    try {
      const res = await getTaskAnalytics();
      setData(res);
    } catch {
      toast.error('Could not load analytics');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    if (!socket) return undefined;
    const refresh = () => load();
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
  }, [socket, load]);

  if (loading) return <DashboardSkeleton />;

  const summary = data?.summary || {};
  const weeklyTrend = data?.weeklyTrend || [];
  const priorityBreakdown = data?.priorityBreakdown || [];
  const categoryBreakdown = [...(data?.categoryBreakdown || [])].sort(
    (a, b) => b.total - a.total
  );
  const maxCategoryTotal = Math.max(1, ...categoryBreakdown.map((c) => c.total || 0));
  const accentColor = theme === 'dark' ? '#2cc2c8' : '#01949a';

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-[28px] sm:text-[32px] leading-[1.15] font-medium tracking-tight text-[#171717] dark:text-[#ededed]">
          Analytics
        </h1>
        <p className="mt-1 text-[14px] text-[#737373] dark:text-[#85858b]">
          Completion pace, priority split, and category volume
        </p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-xl bg-white dark:bg-[#19191b] p-5 border border-black/[0.08] dark:border-white/[0.08] shadow-card dark:shadow-none">
          <p className="text-[13px] text-[#525252] dark:text-[#a1a1a6]">Completion rate</p>
          <p className="mt-3 text-[28px] leading-none font-medium tabular-nums text-[#171717] dark:text-[#ededed]">
            {summary.completionRate || 0}%
          </p>
        </div>
        <div className="rounded-xl bg-white dark:bg-[#19191b] p-5 border border-black/[0.08] dark:border-white/[0.08] shadow-card dark:shadow-none">
          <p className="text-[13px] text-[#525252] dark:text-[#a1a1a6]">Completed</p>
          <p className="mt-3 text-[28px] leading-none font-medium tabular-nums text-[#171717] dark:text-[#ededed]">
            {summary.completedTasks || 0}
          </p>
        </div>
        <div className="rounded-xl bg-white dark:bg-[#19191b] p-5 border border-black/[0.08] dark:border-white/[0.08] shadow-card dark:shadow-none">
          <p className="text-[13px] text-[#525252] dark:text-[#a1a1a6]">In progress</p>
          <p className="mt-3 text-[28px] leading-none font-medium tabular-nums text-[#171717] dark:text-[#ededed]">
            {summary.inProgressTasks || 0}
          </p>
        </div>
        <div className="rounded-xl bg-white dark:bg-[#19191b] p-5 border border-black/[0.08] dark:border-white/[0.08] shadow-card dark:shadow-none">
          <p className="text-[13px] text-[#525252] dark:text-[#a1a1a6]">Overdue</p>
          <p
            className={`mt-3 text-[28px] leading-none font-medium tabular-nums ${
              (summary.overdueTasks || 0) > 0
                ? 'text-[#dc2626] dark:text-[#e5484d]'
                : 'text-[#171717] dark:text-[#ededed]'
            }`}
          >
            {summary.overdueTasks || 0}
          </p>
        </div>
      </div>

      {/* Main Chart (2/3) + Secondary Priority Comparison (1/3) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 rounded-xl bg-white dark:bg-[#19191b] p-6 border border-black/[0.08] dark:border-white/[0.08] shadow-card dark:shadow-none">
          <h2 className="text-[15px] font-medium text-[#171717] dark:text-[#ededed] mb-4">
            7-day completion velocity
          </h2>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={weeklyTrend} margin={{ top: 8, right: 8, left: -24, bottom: 0 }}>
                <defs>
                  <linearGradient id="analyticsFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={accentColor} stopOpacity={0.22} />
                    <stop offset="100%" stopColor={accentColor} stopOpacity={0} />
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
                <Tooltip contentStyle={TOOLTIP_STYLE} />
                <Area
                  type="monotone"
                  dataKey="completed"
                  name="Completed"
                  stroke={accentColor}
                  strokeWidth={2}
                  fill="url(#analyticsFill)"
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

        <div className="rounded-xl bg-white dark:bg-[#19191b] p-6 border border-black/[0.08] dark:border-white/[0.08] shadow-card dark:shadow-none">
          <h2 className="text-[15px] font-medium text-[#171717] dark:text-[#ededed] mb-4">
            By priority
          </h2>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={priorityBreakdown} margin={{ top: 8, right: 4, left: -24, bottom: 0 }}>
                <CartesianGrid
                  vertical={false}
                  stroke="rgba(115, 115, 115, 0.14)"
                  strokeDasharray="3 3"
                />
                <XAxis
                  dataKey="name"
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
                <Tooltip contentStyle={TOOLTIP_STYLE} />
                <Bar dataKey="count" name="Total" fill="#85858b" radius={[4, 4, 0, 0]} />
                <Bar dataKey="completed" name="Completed" fill={accentColor} radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Category Ranked Breakdown */}
      <div className="rounded-xl bg-white dark:bg-[#19191b] p-6 border border-black/[0.08] dark:border-white/[0.08] shadow-card dark:shadow-none">
        <h2 className="text-[15px] font-medium text-[#171717] dark:text-[#ededed] mb-4">
          Categories
        </h2>
        {categoryBreakdown.length === 0 ? (
          <p className="text-[13px] text-[#737373] dark:text-[#85858b] py-8 text-center">
            No categories recorded yet
          </p>
        ) : (
          <div className="divide-y divide-black/[0.06] dark:divide-white/[0.06]">
            {categoryBreakdown.map((cat) => {
              const totalWidth = Math.round((cat.total / maxCategoryTotal) * 100);
              const doneRatio = cat.total > 0 ? Math.round((cat.completed / cat.total) * 100) : 0;
              return (
                <div key={cat.name} className="py-3 space-y-2">
                  <div className="flex items-center justify-between gap-4">
                    <span className="text-[14px] font-medium text-[#171717] dark:text-[#ededed]">
                      {cat.name}
                    </span>
                    <span className="text-[12px] font-mono tabular-nums text-[#737373] dark:text-[#85858b]">
                      {cat.completed}/{cat.total} done ({doneRatio}%)
                    </span>
                  </div>
                  <div className="h-1.5 w-full rounded-full bg-[#f4f4f5] dark:bg-[#232325] overflow-hidden">
                    <div
                      className="h-full rounded-full bg-[#01949a] dark:bg-[#dbe8d8]"
                      style={{ width: `${totalWidth}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default AnalyticsPage;
