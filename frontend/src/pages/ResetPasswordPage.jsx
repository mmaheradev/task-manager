import React, { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Eye, EyeOff, KeyRound, X } from 'lucide-react';
import toast from 'react-hot-toast';
import GrowSyncLogo from '../assets/GrowSyncLogo';
import { resetPasswordWithToken } from '../services/authService';
import { useAuth } from '../context/AuthContext';

const ResetPasswordPage = () => {
  const { token } = useParams();
  const navigate = useNavigate();
  const { setAuthSession } = useAuth();
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (password.length < 6) {
      return setError('Password must be at least 6 characters');
    }
    if (password !== confirmPassword) {
      return setError('Passwords do not match');
    }

    setSubmitting(true);
    try {
      const data = await resetPasswordWithToken({ token, password });
      setAuthSession(data.token, data.user);
      toast.success('Password updated');
      navigate('/dashboard');
    } catch (err) {
      const msg = err.response?.data?.message || 'Reset link is invalid or expired';
      setError(msg);
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  const inputClass =
    'w-full h-9 px-3 rounded-lg bg-[#f4f4f5] dark:bg-[#232325] border border-black/[0.08] dark:border-white/[0.08] text-[14px] text-[#171717] dark:text-[#ededed] placeholder-[#737373] dark:placeholder-[#85858b] focus:outline-none focus:ring-2 focus:ring-[#01949a]/30 dark:focus:ring-[#dbe8d8]/30';

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-12 bg-[#fafafa] dark:bg-[#141415]">
      <div className="w-full max-w-md rounded-2xl bg-white dark:bg-[#19191b] p-8 border border-black/[0.08] dark:border-white/[0.08] shadow-card dark:shadow-none">
        <div className="mb-6">
          <div className="flex items-center justify-between">
            <Link to="/" className="inline-block">
              <GrowSyncLogo />
            </Link>
            <Link
              to="/"
              aria-label="Close set new password"
              className="w-8 h-8 rounded-lg flex items-center justify-center text-[#737373] dark:text-[#85858b] hover:text-[#171717] dark:hover:text-[#ededed] hover:bg-[#f4f4f5] dark:hover:bg-[#232325] transition-colors duration-150"
            >
              <X className="w-4 h-4" strokeWidth={1.5} />
            </Link>
          </div>
          <h1 className="mt-6 text-[24px] leading-tight font-medium tracking-tight text-[#171717] dark:text-[#ededed]">
            Set new password
          </h1>
          <p className="mt-1 text-[14px] text-[#737373] dark:text-[#85858b]">
            Choose a new password for your account
          </p>
        </div>

        {error && (
          <div className="mb-4 p-3 rounded-lg bg-[#dc2626]/[0.08] dark:bg-[#e5484d]/10 border border-[#dc2626]/20 dark:border-[#e5484d]/25 text-[13px] text-[#dc2626] dark:text-[#e5484d]">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="reset-pass"
              className="block text-[13px] font-medium text-[#525252] dark:text-[#a1a1a6] mb-1.5"
            >
              New password
            </label>
            <div className="relative">
              <input
                id="reset-pass"
                type={showPassword ? 'text' : 'password'}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="At least 6 characters"
                className={`${inputClass} pr-10`}
              />
              <button
                type="button"
                onClick={() => setShowPassword((s) => !s)}
                aria-label="Toggle password visibility"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#737373] dark:text-[#85858b] hover:text-[#171717] dark:hover:text-[#ededed]"
              >
                {showPassword ? (
                  <EyeOff className="w-4 h-4" strokeWidth={1.5} />
                ) : (
                  <Eye className="w-4 h-4" strokeWidth={1.5} />
                )}
              </button>
            </div>
          </div>

          <div>
            <label
              htmlFor="reset-confirm"
              className="block text-[13px] font-medium text-[#525252] dark:text-[#a1a1a6] mb-1.5"
            >
              Confirm new password
            </label>
            <input
              id="reset-confirm"
              type={showPassword ? 'text' : 'password'}
              required
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Repeat new password"
              className={inputClass}
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full h-10 inline-flex items-center justify-center gap-2 rounded-lg bg-[#01949a] hover:bg-[#017a7f] dark:bg-[#dbe8d8] dark:hover:bg-[#cde0c9] text-white dark:text-[#0c2729] text-[14px] font-medium disabled:opacity-60 transition-colors duration-150"
          >
            <KeyRound className="w-4 h-4" strokeWidth={1.5} />
            {submitting ? 'Updating' : 'Reset password'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default ResetPasswordPage;
