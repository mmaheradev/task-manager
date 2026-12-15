import React from 'react';
import { NavLink, Link, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  CheckSquare,
  Plus,
  Calendar,
  BarChart3,
  User,
  Settings,
  LogOut,
  X,
} from 'lucide-react';
import GrowSyncLogo from '../assets/GrowSyncLogo';
import { useAuth } from '../context/AuthContext';

const Sidebar = ({ open, onClose, pendingCount = 0 }) => {
  const { logout } = useAuth();
  const navigate = useNavigate();

  const workspaceItems = [
    { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/tasks', label: 'Tasks', icon: CheckSquare, badge: pendingCount },
    { to: '/tasks/new', label: 'New task', icon: Plus },
    { to: '/calendar', label: 'Calendar', icon: Calendar },
    { to: '/analytics', label: 'Analytics', icon: BarChart3 },
  ];

  const accountItems = [
    { to: '/profile', label: 'Profile', icon: User },
    { to: '/settings', label: 'Settings', icon: Settings },
  ];

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const navLinkClass = ({ isActive }) =>
    `flex items-center justify-between h-9 px-3 rounded-lg text-[14px] transition-colors duration-150 ease-ease ${
      isActive
        ? 'bg-[#dbe8d8]/60 dark:bg-[#232325] text-[#171717] dark:text-[#ededed] font-medium border border-[#01949a]/20 dark:border-white/[0.08]'
        : 'text-[#525252] dark:text-[#a1a1a6] font-normal hover:text-[#171717] dark:hover:text-[#ededed] hover:bg-[#f4f4f5]/60 dark:hover:bg-[#19191b]'
    }`;

  return (
    <>
      {open && (
        <div
          onClick={onClose}
          className="fixed inset-0 z-30 bg-black/40 backdrop-blur-sm lg:hidden"
        />
      )}

      <aside
        className={`fixed lg:static inset-y-0 left-0 z-40 w-60 shrink-0 bg-white dark:bg-[#0f0f10] border-r border-black/[0.08] dark:border-white/[0.08] flex flex-col justify-between p-4 transition-transform duration-200 ease-ease ${
          open ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <div>
          <div className="flex items-center justify-between h-10 px-2">
            <Link to="/dashboard" onClick={onClose} className="focus:outline-none focus-visible:ring-2 focus-visible:ring-[#01949a] dark:focus-visible:ring-[#dbe8d8] rounded-md">
              <GrowSyncLogo />
            </Link>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close sidebar"
              className="lg:hidden p-1.5 rounded-lg text-[#737373] dark:text-[#85858b] hover:text-[#171717] dark:hover:text-[#ededed] hover:bg-[#f4f4f5] dark:hover:bg-[#232325] transition-colors duration-150"
            >
              <X className="w-4 h-4" strokeWidth={1.5} />
            </button>
          </div>

          <div className="mt-6">
            <nav className="space-y-1">
              {workspaceItems.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.to === '/tasks'}
                    onClick={onClose}
                    className={navLinkClass}
                  >
                    {({ isActive }) => (
                      <>
                        <span className="flex items-center gap-2.5 min-w-0">
                          <Icon
                            className={`w-4 h-4 shrink-0 ${
                              isActive
                                ? 'text-[#171717] dark:text-[#ededed]'
                                : 'text-[#737373] dark:text-[#85858b]'
                            }`}
                            strokeWidth={1.5}
                          />
                          <span className="truncate">{item.label}</span>
                        </span>
                        {typeof item.badge === 'number' && item.badge > 0 && (
                          <span className="font-mono text-[12px] tabular-nums text-[#737373] dark:text-[#85858b]">
                            {item.badge}
                          </span>
                        )}
                      </>
                    )}
                  </NavLink>
                );
              })}
            </nav>
          </div>

          <div className="mt-4 pt-4 border-t border-black/[0.08] dark:border-white/[0.08]">
            <nav className="space-y-1">
              {accountItems.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    onClick={onClose}
                    className={navLinkClass}
                  >
                    {({ isActive }) => (
                      <span className="flex items-center gap-2.5 min-w-0">
                        <Icon
                          className={`w-4 h-4 shrink-0 ${
                            isActive
                              ? 'text-[#171717] dark:text-[#ededed]'
                              : 'text-[#737373] dark:text-[#85858b]'
                          }`}
                          strokeWidth={1.5}
                        />
                        <span className="truncate">{item.label}</span>
                      </span>
                    )}
                  </NavLink>
                );
              })}
            </nav>
          </div>
        </div>

        <div className="pt-4 border-t border-black/[0.08] dark:border-white/[0.08]">
          <button
            type="button"
            onClick={handleLogout}
            className="w-full h-9 flex items-center gap-2.5 px-3 rounded-lg text-[14px] text-[#525252] dark:text-[#a1a1a6] hover:text-[#dc2626] dark:hover:text-[#e5484d] hover:bg-[#f4f4f5]/60 dark:hover:bg-[#19191b] transition-colors duration-150 ease-ease"
          >
            <LogOut className="w-4 h-4 shrink-0 text-[#737373] dark:text-[#85858b]" strokeWidth={1.5} />
            <span>Sign out</span>
          </button>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
