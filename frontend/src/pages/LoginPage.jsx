import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, LogIn, X } from 'lucide-react';
import toast from 'react-hot-toast';
import GrowSyncLogo from '../assets/GrowSyncLogo';
import { useAuth } from '../context/AuthContext';

const LoginPage = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = location.state?.from?.pathname || '/dashboard';

  const [form, setForm] = useState({ email: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      await login({ email: form.email.trim(), password: form.password });
      navigate(redirectTo, { replace: true });
    } catch (err) {
      const msg = err.response?.data?.message || 'Invalid email or password';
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
              aria-label="Close sign in"
              className="w-8 h-8 rounded-lg flex items-center justify-center text-[#737373] dark:text-[#85858b] hover:text-[#171717] dark:hover:text-[#ededed] hover:bg-[#f4f4f5] dark:hover:bg-[#232325] transition-colors duration-150"
            >
              <X className="w-4 h-4" strokeWidth={1.5} />
            </Link>
          </div>
          <h1 className="mt-6 text-[24px] leading-tight font-medium tracking-tight text-[#171717] dark:text-[#ededed]">
            Sign in
          </h1>
          <p className="mt-1 text-[14px] text-[#737373] dark:text-[#85858b]">
            Access your tasks and schedule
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
              htmlFor="login-email"
              className="block text-[13px] font-medium text-[#525252] dark:text-[#a1a1a6] mb-1.5"
            >
              Email
            </label>
            <input
              id="login-email"
              type="email"
              required
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              placeholder="you@example.com"
              className={inputClass}
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label
                htmlFor="login-password"
                className="text-[13px] font-medium text-[#525252] dark:text-[#a1a1a6]"
              >
                Password
              </label>
              <Link
                to="/forgot-password"
                className="text-[12px] font-medium text-[#525252] dark:text-[#a1a1a6] hover:text-[#171717] dark:hover:text-[#ededed] hover:underline"
              >
                Forgot password
              </Link>
            </div>
            <div className="relative">
              <input
                id="login-password"
                type={showPassword ? 'text' : 'password'}
                required
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                placeholder="Password"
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

          <button
            type="submit"
            disabled={submitting}
            className="w-full h-10 mt-2 inline-flex items-center justify-center gap-2 rounded-lg bg-[#01949a] hover:bg-[#017a7f] dark:bg-[#dbe8d8] dark:hover:bg-[#cde0c9] text-white dark:text-[#0c2729] text-[14px] font-medium disabled:opacity-60 transition-colors duration-150"
          >
            <LogIn className="w-4 h-4" strokeWidth={1.5} />
            {submitting ? 'Signing in' : 'Sign in'}
          </button>
        </form>

        <p className="mt-6 text-[13px] text-[#737373] dark:text-[#85858b]">
          No account yet?{' '}
          <Link
            to="/register"
            className="font-medium text-[#171717] dark:text-[#ededed] hover:underline"
          >
            Create one
          </Link>
        </p>
      </div>
    </div>
  );
};

export default LoginPage;
