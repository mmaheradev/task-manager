import React, { useEffect, useState } from 'react';
import { KeyRound, Save, UserCheck } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { changeUserPassword, updateUserProfile } from '../services/userService';

const ProfilePage = () => {
  const { user, setUser } = useAuth();
  const [profileForm, setProfileForm] = useState({
    name: user?.name || '',
    email: user?.email || '',
    profileImage: user?.profileImage || '',
  });

  useEffect(() => {
    if (user) {
      setProfileForm({
        name: user.name || '',
        email: user.email || '',
        profileImage: user.profileImage || '',
      });
    }
  }, [user]);

  const [savingProfile, setSavingProfile] = useState(false);

  const [pwForm, setPwForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [savingPw, setSavingPw] = useState(false);

  const handleProfileSave = async (e) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      const data = await updateUserProfile(profileForm);
      setUser(data.user);
      toast.success('Profile updated');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update profile');
    } finally {
      setSavingProfile(false);
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    if (pwForm.newPassword.length < 6) {
      return toast.error('New password must be at least 6 characters');
    }
    if (pwForm.newPassword !== pwForm.confirmPassword) {
      return toast.error('Passwords do not match');
    }
    setSavingPw(true);
    try {
      await changeUserPassword({
        currentPassword: pwForm.currentPassword,
        newPassword: pwForm.newPassword,
      });
      toast.success('Password updated');
      setPwForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not change password');
    } finally {
      setSavingPw(false);
    }
  };

  const inputClass =
    'w-full h-9 px-3 rounded-lg bg-[#f4f4f5] dark:bg-[#232325] border border-black/[0.08] dark:border-white/[0.08] text-[14px] text-[#171717] dark:text-[#ededed] placeholder-[#737373] dark:placeholder-[#85858b] focus:outline-none focus:ring-2 focus:ring-[#01949a]/30 dark:focus:ring-[#dbe8d8]/30';

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-[28px] sm:text-[32px] leading-[1.15] font-medium tracking-tight text-[#171717] dark:text-[#ededed]">
          Profile
        </h1>
        <p className="mt-1 text-[14px] text-[#737373] dark:text-[#85858b]">
          Personal information and account security
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <form
          onSubmit={handleProfileSave}
          className="rounded-xl bg-white dark:bg-[#19191b] p-6 border border-black/[0.08] dark:border-white/[0.08] shadow-card dark:shadow-none space-y-4"
        >
          <div className="flex items-center gap-2 pb-1">
            <UserCheck className="w-4 h-4 text-[#737373] dark:text-[#85858b]" strokeWidth={1.5} />
            <h2 className="text-[15px] font-medium text-[#171717] dark:text-[#ededed]">
              Personal details
            </h2>
          </div>

          <div>
            <label
              htmlFor="prof-name"
              className="block text-[13px] font-medium text-[#525252] dark:text-[#a1a1a6] mb-1.5"
            >
              Full name
            </label>
            <input
              id="prof-name"
              type="text"
              required
              value={profileForm.name}
              onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })}
              className={inputClass}
            />
          </div>

          <div>
            <label
              htmlFor="prof-email"
              className="block text-[13px] font-medium text-[#525252] dark:text-[#a1a1a6] mb-1.5"
            >
              Email address
            </label>
            <input
              id="prof-email"
              type="email"
              required
              value={profileForm.email}
              onChange={(e) => setProfileForm({ ...profileForm, email: e.target.value })}
              className={inputClass}
            />
          </div>

          <div>
            <label
              htmlFor="prof-img"
              className="block text-[13px] font-medium text-[#525252] dark:text-[#a1a1a6] mb-1.5"
            >
              Avatar URL
            </label>
            <input
              id="prof-img"
              type="url"
              value={profileForm.profileImage}
              onChange={(e) => setProfileForm({ ...profileForm, profileImage: e.target.value })}
              placeholder="https://example.com/avatar.jpg"
              className={inputClass}
            />
          </div>

          <button
            type="submit"
            disabled={savingProfile}
            className="h-9 px-4 rounded-lg bg-[#01949a] hover:bg-[#017a7f] dark:bg-[#dbe8d8] dark:hover:bg-[#cde0c9] text-white dark:text-[#0c2729] text-[13px] font-medium disabled:opacity-60 inline-flex items-center gap-2 transition-colors duration-150"
          >
            <Save className="w-4 h-4" strokeWidth={1.5} />
            {savingProfile ? 'Saving' : 'Save profile'}
          </button>
        </form>

        <form
          onSubmit={handlePasswordChange}
          className="rounded-xl bg-white dark:bg-[#19191b] p-6 border border-black/[0.08] dark:border-white/[0.08] shadow-card dark:shadow-none space-y-4"
        >
          <div className="flex items-center gap-2 pb-1">
            <KeyRound className="w-4 h-4 text-[#737373] dark:text-[#85858b]" strokeWidth={1.5} />
            <h2 className="text-[15px] font-medium text-[#171717] dark:text-[#ededed]">
              Change password
            </h2>
          </div>

          <div>
            <label
              htmlFor="cur-pw"
              className="block text-[13px] font-medium text-[#525252] dark:text-[#a1a1a6] mb-1.5"
            >
              Current password
            </label>
            <input
              id="cur-pw"
              type="password"
              required
              value={pwForm.currentPassword}
              onChange={(e) => setPwForm({ ...pwForm, currentPassword: e.target.value })}
              className={inputClass}
            />
          </div>

          <div>
            <label
              htmlFor="new-pw"
              className="block text-[13px] font-medium text-[#525252] dark:text-[#a1a1a6] mb-1.5"
            >
              New password
            </label>
            <input
              id="new-pw"
              type="password"
              required
              value={pwForm.newPassword}
              onChange={(e) => setPwForm({ ...pwForm, newPassword: e.target.value })}
              className={inputClass}
            />
          </div>

          <div>
            <label
              htmlFor="conf-pw"
              className="block text-[13px] font-medium text-[#525252] dark:text-[#a1a1a6] mb-1.5"
            >
              Confirm new password
            </label>
            <input
              id="conf-pw"
              type="password"
              required
              value={pwForm.confirmPassword}
              onChange={(e) => setPwForm({ ...pwForm, confirmPassword: e.target.value })}
              className={inputClass}
            />
          </div>

          <button
            type="submit"
            disabled={savingPw}
            className="h-9 px-4 rounded-lg bg-[#f4f4f5] dark:bg-[#232325] border border-black/[0.08] dark:border-white/[0.08] text-[#171717] dark:text-[#ededed] hover:bg-[#ececef] dark:hover:bg-[#2c2c30] text-[13px] font-medium disabled:opacity-60 inline-flex items-center gap-2 transition-colors duration-150"
          >
            <KeyRound className="w-4 h-4" strokeWidth={1.5} />
            {savingPw ? 'Updating' : 'Update password'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default ProfilePage;
