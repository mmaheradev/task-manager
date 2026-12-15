import React, { useEffect, useRef, useState } from 'react';
import { Bell, Menu, Moon, Search, Sun } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { useSocket } from '../context/SocketContext';
import useKeyboardShortcut from '../hooks/useKeyboardShortcut';

const Topbar = ({ onOpenSidebar, overdueCount = 0 }) => {
  const { user } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const { connected } = useSocket();
  const [searchValue, setSearchValue] = useState('');
  const [avatarError, setAvatarError] = useState(false);
  const searchRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    setAvatarError(false);
  }, [user?.profileImage]);

  useKeyboardShortcut('f', () => {
    searchRef.current?.focus();
  });

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const q = searchValue.trim();
    navigate(q ? `/tasks?search=${encodeURIComponent(q)}` : '/tasks');
  };

  const initials = (user?.name || 'U')
    .split(' ')
    .map((n) => n[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <header className="sticky top-0 z-20 h-16 bg-[#fafafa]/95 dark:bg-[#141415]/95 backdrop-blur-sm border-b border-black/[0.08] dark:border-white/[0.08] px-4 sm:px-6 lg:px-8 flex items-center">
      <div className="flex items-center justify-between gap-4 w-full max-w-[1440px] mx-auto">
        <div className="flex items-center gap-3 flex-1 max-w-sm">
          <button
            type="button"
            onClick={onOpenSidebar}
            aria-label="Open navigation menu"
            className="lg:hidden h-9 w-9 rounded-lg bg-white dark:bg-[#19191b] border border-black/[0.08] dark:border-white/[0.08] flex items-center justify-center text-[#525252] dark:text-[#a1a1a6] hover:text-[#171717] dark:hover:text-[#ededed] transition-colors duration-150"
          >
            <Menu className="w-4 h-4" strokeWidth={1.5} />
          </button>

          <form onSubmit={handleSearchSubmit} className="relative flex-1">
            <Search
              className="w-4 h-4 text-[#737373] dark:text-[#85858b] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              strokeWidth={1.5}
            />
            <input
              ref={searchRef}
              type="text"
              value={searchValue}
              onChange={(e) => setSearchValue(e.target.value)}
              placeholder="Search"
              aria-label="Search tasks"
              className="w-full h-9 pl-9 pr-14 rounded-lg bg-white dark:bg-[#19191b] border border-black/[0.08] dark:border-white/[0.08] text-[14px] text-[#171717] dark:text-[#ededed] placeholder-[#737373] dark:placeholder-[#85858b] focus:outline-none focus:ring-2 focus:ring-[#01949a]/30 dark:focus:ring-[#dbe8d8]/30"
            />
            <span className="hidden sm:inline-flex items-center gap-0.5 absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none">
              <kbd className="px-1.5 py-0.5 rounded text-[11px] font-mono bg-[#f4f4f5] dark:bg-[#232325] border border-black/[0.08] dark:border-white/[0.08] text-[#737373] dark:text-[#85858b]">
                ⌘F
              </kbd>
            </span>
          </form>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <span
            title={connected ? 'Real-time sync connected' : 'Sync offline'}
            className={`hidden md:inline-flex items-center h-9 px-2.5 rounded-lg text-[12px] font-mono ${
              connected
                ? 'text-[#171717] dark:text-[#ededed]'
                : 'text-[#737373] dark:text-[#85858b]'
            }`}
          >
            {connected ? 'Live' : 'Offline'}
          </span>

          <button
            type="button"
            onClick={toggleTheme}
            aria-label="Toggle light or dark theme"
            className="w-9 h-9 rounded-lg bg-white dark:bg-[#19191b] border border-black/[0.08] dark:border-white/[0.08] flex items-center justify-center text-[#525252] dark:text-[#a1a1a6] hover:text-[#171717] dark:hover:text-[#ededed] transition-colors duration-150"
          >
            {theme === 'dark' ? (
              <Sun className="w-4 h-4" strokeWidth={1.5} />
            ) : (
              <Moon className="w-4 h-4" strokeWidth={1.5} />
            )}
          </button>

          <Link
            to="/tasks?overdue=true"
            aria-label={
              overdueCount > 0
                ? `${overdueCount} overdue tasks`
                : 'View overdue and upcoming tasks'
            }
            className={`w-9 h-9 rounded-lg bg-white dark:bg-[#19191b] border flex items-center justify-center transition-colors duration-150 ${
              overdueCount > 0
                ? 'border-[#dc2626]/30 dark:border-[#e5484d]/30 text-[#dc2626] dark:text-[#e5484d]'
                : 'border-black/[0.08] dark:border-white/[0.08] text-[#525252] dark:text-[#a1a1a6] hover:text-[#171717] dark:hover:text-[#ededed]'
            }`}
          >
            <Bell className="w-4 h-4" strokeWidth={1.5} />
          </Link>

          <Link
            to="/profile"
            className="flex items-center gap-2.5 h-9 p-1.5 sm:pl-1.5 sm:pr-3 rounded-lg bg-white dark:bg-[#19191b] border border-black/[0.08] dark:border-white/[0.08] hover:bg-[#f4f4f5] dark:hover:bg-[#232325] transition-colors duration-150"
          >
            {user?.profileImage && !avatarError ? (
              <img
                src={user.profileImage}
                alt={user.name}
                onError={() => setAvatarError(true)}
                className="w-6 h-6 rounded-md object-cover"
              />
            ) : (
              <div className="w-6 h-6 rounded-md bg-[#f4f4f5] dark:bg-[#232325] border border-black/[0.08] dark:border-white/[0.08] text-[#171717] dark:text-[#ededed] text-[11px] font-medium flex items-center justify-center">
                {initials}
              </div>
            )}
            <span className="hidden sm:block text-[13px] font-medium text-[#171717] dark:text-[#ededed] truncate max-w-[128px]">
              {user?.name || 'Account'}
            </span>
          </Link>
        </div>
      </div>
    </header>
  );
};

export default Topbar;
