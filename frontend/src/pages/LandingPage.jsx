import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, BarChart3, Calendar, CheckCircle2, Moon, Sun, Zap } from 'lucide-react';
import GrowSyncLogo from '../assets/GrowSyncLogo';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';

const CAPABILITIES = [
  {
    icon: Zap,
    title: 'Real-time workspace sync',
    desc: 'Task edits, status updates, and deletions sync across active tabs over Socket.io',
  },
  {
    icon: Calendar,
    title: 'Grid, list, board, and calendar',
    desc: 'Switch layouts or drag tasks across Pending, In Progress, and Completed columns',
  },
  {
    icon: BarChart3,
    title: '7-day pace and focus tracking',
    desc: 'Monitor completion velocity, category volume, overdue items, and session time',
  },
];

const PREVIEW_TASKS = [
  {
    title: 'Audit Q4 API rate limits',
    category: 'Engineering',
    due: 'Dec 15, 14:00',
    status: 'In Progress',
    priority: 'High',
  },
  {
    title: 'Prepare release notes for v1.4',
    category: 'Product',
    due: 'Dec 16, 11:00',
    status: 'Pending',
    priority: 'Medium',
  },
  {
    title: 'Review database index coverage',
    category: 'Backend',
    due: 'Dec 14, 17:30',
    status: 'Completed',
    priority: 'Low',
  },
];

const LandingPage = () => {
  const { theme, toggleTheme } = useTheme();
  const { isAuthenticated } = useAuth();

  return (
    <div className="min-h-screen bg-[#dbe8d8] dark:bg-[#141415] text-[#171717] dark:text-[#ededed]">
      <header className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3 border-b border-black/[0.08] dark:border-white/[0.08]">
        <Link to="/" className="shrink-0">
          <GrowSyncLogo />
        </Link>
        <div className="flex items-center gap-2.5 sm:gap-4 shrink-0">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label="Toggle theme"
            className="w-9 h-9 rounded-lg bg-white/85 dark:bg-[#19191b] border border-black/[0.08] dark:border-white/[0.08] flex items-center justify-center text-[#525252] dark:text-[#a1a1a6] hover:text-[#171717] dark:hover:text-[#ededed] hover:bg-white dark:hover:bg-[#232325] transition-colors duration-150"
          >
            {theme === 'dark' ? (
              <Sun className="w-4 h-4" strokeWidth={1.5} />
            ) : (
              <Moon className="w-4 h-4" strokeWidth={1.5} />
            )}
          </button>
          {isAuthenticated ? (
            <Link
              to="/dashboard"
              className="h-9 px-3 sm:px-4 rounded-lg bg-[#01949a] hover:bg-[#017a7f] dark:bg-[#dbe8d8] dark:hover:bg-[#cde0c9] text-white dark:text-[#171717] text-[13px] font-medium inline-flex items-center whitespace-nowrap transition-colors duration-150"
            >
              Open dashboard
            </Link>
          ) : (
            <>
              <Link
                to="/login"
                className="text-[13px] font-medium text-[#525252] dark:text-[#a1a1a6] hover:text-[#171717] dark:hover:text-[#ededed] whitespace-nowrap transition-colors duration-150"
              >
                Sign in
              </Link>
              <Link
                to="/register"
                className="h-9 px-3 sm:px-4 rounded-lg bg-[#01949a] hover:bg-[#017a7f] dark:bg-[#dbe8d8] dark:hover:bg-[#cde0c9] text-white dark:text-[#171717] text-[13px] font-medium inline-flex items-center whitespace-nowrap transition-colors duration-150"
              >
                Create account
              </Link>
            </>
          )}
        </div>
      </header>

      <main className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 pt-10 sm:pt-16 lg:pt-20 pb-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          <div className="lg:col-span-6">
            <h1 className="text-[36px] sm:text-[48px] xl:text-[52px] leading-[1.06] font-medium tracking-[-0.025em] text-[#171717] dark:text-[#ededed]">
              Keep tasks, deadlines, and daily pace in one place
            </h1>
            <p className="mt-5 text-[16px] sm:text-[18px] leading-[1.6] text-[#525252] dark:text-[#a1a1a6] max-w-[34rem]">
              Organize upcoming work across grid, list, Kanban board, and monthly calendar views with live multi-tab updates
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link
                to={isAuthenticated ? '/dashboard' : '/register'}
                className="h-11 px-5 rounded-lg bg-[#01949a] hover:bg-[#017a7f] dark:bg-[#dbe8d8] dark:hover:bg-[#cde0c9] text-white dark:text-[#171717] text-[14px] font-medium inline-flex items-center gap-2 transition-colors duration-150"
              >
                <span>{isAuthenticated ? 'Open dashboard' : 'Create free account'}</span>
                <ArrowRight className="w-4 h-4" strokeWidth={1.5} />
              </Link>
              <Link
                to={isAuthenticated ? '/tasks' : '/login'}
                className="h-11 px-5 rounded-lg bg-white/85 dark:bg-[#19191b] border border-black/[0.08] dark:border-white/[0.08] text-[#171717] dark:text-[#ededed] hover:bg-white dark:hover:bg-[#232325] text-[14px] font-medium inline-flex items-center transition-colors duration-150"
              >
                {isAuthenticated ? 'View tasks' : 'Sign in'}
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="rounded-2xl bg-white dark:bg-[#19191b] border border-black/[0.08] dark:border-white/[0.08] shadow-popover dark:shadow-popover-dark overflow-hidden">
              <div className="px-4 sm:px-5 py-3.5 border-b border-black/[0.08] dark:border-white/[0.08] flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <CheckCircle2
                    className="w-4 h-4 text-[#525252] dark:text-[#a1a1a6]"
                    strokeWidth={1.5}
                  />
                  <span className="text-[13px] font-medium text-[#171717] dark:text-[#ededed]">
                    Active queue
                  </span>
                </div>
                <span className="text-[12px] font-mono tabular-nums text-[#737373] dark:text-[#85858b]">
                  3 items, Focus 00:24:18
                </span>
              </div>

              <div className="divide-y divide-black/[0.06] dark:divide-white/[0.06]">
                {PREVIEW_TASKS.map((item) => (
                  <div
                    key={item.title}
                    className="px-4 sm:px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 sm:gap-4"
                  >
                    <div className="min-w-0">
                      <p className="text-[14px] font-medium text-[#171717] dark:text-[#ededed] truncate">
                        {item.title}
                      </p>
                      <div className="mt-1 flex items-center gap-3 text-[12px] font-mono tabular-nums text-[#737373] dark:text-[#85858b]">
                        <span>{item.category}</span>
                        <span>{item.due}</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 shrink-0">
                      <span className="text-[12px] font-medium text-[#525252] dark:text-[#a1a1a6]">
                        {item.status}
                      </span>
                      <span className="px-2 py-0.5 rounded text-[11px] font-mono border border-black/[0.08] dark:border-white/[0.1] text-[#737373] dark:text-[#85858b]">
                        {item.priority}
                      </span>
                    </div>
                  </div>
                ))}
              </div>

              <div className="px-4 sm:px-5 py-3.5 bg-[#01949a] dark:bg-[#232325] text-white dark:text-[#ededed] flex items-center justify-between">
                <span className="text-[12px] font-medium">Weekly completion</span>
                <div className="flex items-center gap-3">
                  <div className="w-24 sm:w-28 h-1.5 rounded-full bg-white/25 dark:bg-white/15 overflow-hidden">
                    <div className="h-full w-2/3 rounded-full bg-[#dbe8d8]" />
                  </div>
                  <span className="text-[12px] font-mono tabular-nums">68%</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <section className="mt-16 sm:mt-20 pt-10 sm:pt-12 border-t border-black/[0.08] dark:border-white/[0.08] grid grid-cols-1 md:grid-cols-3 gap-8">
          {CAPABILITIES.map((cap) => {
            const Icon = cap.icon;
            return (
              <div key={cap.title} className="space-y-2">
                <div className="flex items-center gap-2 text-[#171717] dark:text-[#ededed]">
                  <Icon
                    className="w-4 h-4 text-[#525252] dark:text-[#a1a1a6] shrink-0"
                    strokeWidth={1.5}
                  />
                  <h2 className="text-[15px] font-medium">{cap.title}</h2>
                </div>
                <p className="text-[14px] text-[#525252] dark:text-[#a1a1a6] leading-relaxed">
                  {cap.desc}
                </p>
              </div>
            );
          })}
        </section>
      </main>
    </div>
  );
};

export default LandingPage;
