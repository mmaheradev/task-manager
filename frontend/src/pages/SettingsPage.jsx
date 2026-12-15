import React, { useEffect, useState } from 'react';
import { Bell, Moon, Palette, Shield, Sun } from 'lucide-react';
import toast from 'react-hot-toast';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';
import { updateUserProfile } from '../services/userService';

const SettingsPage = () => {
  const { theme, setTheme } = useTheme();
  const { user, setUser } = useAuth();
  const [defaultView, setDefaultView] = useState(user?.preferences?.defaultView || 'grid');
  const [emailNotifications, setEmailNotifications] = useState(
    user?.preferences?.emailNotifications ?? true
  );
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (user?.preferences) {
      setDefaultView(user.preferences.defaultView || 'grid');
      setEmailNotifications(user.preferences.emailNotifications ?? true);
    }
  }, [user]);

  const handleSavePreferences = async () => {
    setSaving(true);
    try {
      const data = await updateUserProfile({
        preferences: { theme, defaultView, emailNotifications },
      });
      setUser(data.user);
      toast.success('Settings saved');
    } catch {
      toast.error('Could not save settings');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div>
        <h1 className="text-[28px] sm:text-[32px] leading-[1.15] font-medium tracking-tight text-[#171717] dark:text-[#ededed]">
          Settings
        </h1>
        <p className="mt-1 text-[14px] text-[#737373] dark:text-[#85858b]">
          Appearance, layout, and notification preferences
        </p>
      </div>

      <div className="rounded-xl bg-white dark:bg-[#19191b] p-6 border border-black/[0.08] dark:border-white/[0.08] shadow-card dark:shadow-none divide-y divide-black/[0.08] dark:divide-white/[0.08]">
        <div className="pb-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
          <div className="flex items-center gap-3">
            <Palette className="w-4 h-4 text-[#737373] dark:text-[#85858b]" strokeWidth={1.5} />
            <div>
              <h2 className="text-[14px] font-medium text-[#171717] dark:text-[#ededed]">
                Appearance
              </h2>
              <p className="text-[12px] text-[#737373] dark:text-[#85858b]">
                Light or dark workspace theme
              </p>
            </div>
          </div>

          <div className="inline-flex rounded-lg bg-[#f4f4f5] dark:bg-[#232325] p-1 border border-black/[0.06] dark:border-white/[0.06]">
            <button
              type="button"
              onClick={() => setTheme('light')}
              className={`inline-flex items-center gap-1.5 h-7 px-3 rounded-md text-[13px] font-medium transition-colors duration-150 ${
                theme === 'light'
                  ? 'bg-white text-[#171717] shadow-card'
                  : 'text-[#737373] dark:text-[#85858b]'
              }`}
            >
              <Sun className="w-3.5 h-3.5" strokeWidth={1.5} />
              Light
            </button>
            <button
              type="button"
              onClick={() => setTheme('dark')}
              className={`inline-flex items-center gap-1.5 h-7 px-3 rounded-md text-[13px] font-medium transition-colors duration-150 ${
                theme === 'dark'
                  ? 'bg-[#19191b] text-[#ededed]'
                  : 'text-[#737373] dark:text-[#85858b]'
              }`}
            >
              <Moon className="w-3.5 h-3.5" strokeWidth={1.5} />
              Dark
            </button>
          </div>
        </div>

        <div className="py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
          <div>
            <h3 className="text-[14px] font-medium text-[#171717] dark:text-[#ededed]">
              Default task view
            </h3>
            <p className="text-[12px] text-[#737373] dark:text-[#85858b]">
              Preferred layout when opening Tasks
            </p>
          </div>
          <select
            value={defaultView}
            onChange={(e) => setDefaultView(e.target.value)}
            aria-label="Default task view"
            className="h-9 px-3 rounded-lg bg-[#f4f4f5] dark:bg-[#232325] border border-black/[0.08] dark:border-white/[0.08] text-[13px] text-[#171717] dark:text-[#ededed]"
          >
            <option value="grid">Grid</option>
            <option value="list">List</option>
            <option value="board">Board</option>
          </select>
        </div>

        <div className="py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
          <div className="flex items-center gap-3">
            <Bell className="w-4 h-4 text-[#737373] dark:text-[#85858b]" strokeWidth={1.5} />
            <div>
              <h3 className="text-[14px] font-medium text-[#171717] dark:text-[#ededed]">
                Email notifications
              </h3>
              <p className="text-[12px] text-[#737373] dark:text-[#85858b]">
                Security and password reset emails
              </p>
            </div>
          </div>
          <input
            type="checkbox"
            checked={emailNotifications}
            onChange={(e) => setEmailNotifications(e.target.checked)}
            aria-label="Email notifications"
            className="w-4 h-4 rounded border-black/20 dark:border-white/20 text-[#01949a] focus:ring-[#01949a]"
          />
        </div>

        <div className="pt-5 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-[12px] font-mono text-[#737373] dark:text-[#85858b]">
            <Shield className="w-4 h-4 text-[#525252] dark:text-[#a1a1a6]" strokeWidth={1.5} />
            <span>Role: {user?.role || 'user'}</span>
          </div>
          <button
            type="button"
            onClick={handleSavePreferences}
            disabled={saving}
            className="h-9 px-4 rounded-lg bg-[#01949a] hover:bg-[#017a7f] dark:bg-[#dbe8d8] dark:hover:bg-[#cde0c9] text-white dark:text-[#0c2729] text-[13px] font-medium disabled:opacity-60 transition-colors duration-150"
          >
            {saving ? 'Saving' : 'Save settings'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default SettingsPage;
