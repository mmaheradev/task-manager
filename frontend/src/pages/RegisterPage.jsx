import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, UserPlus, X } from 'lucide-react';
import toast from 'react-hot-toast';
import GrowSyncLogo from '../assets/GrowSyncLogo';
import { useAuth } from '../context/AuthContext';

const RegisterPage = () => {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (form.name.trim().length < 2) {
      return setError('Name must be at least 2 characters');
    }
    if (form.password.length < 6) {
      return setError('Password must be at least 6 characters');
    }
    if (form.password !== form.confirmPassword) {
      return setError('Passwords do not match');
    }

    setSubmitting(true);
    try {
      await register({
        name: form.name.trim(),
        email: form.email.trim(),
        password: form.password,
      });
      navigate('/dashboard');
    } catch (err) {
      const msg = err.response?.data?.message || 'Registration failed';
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
              aria-label="Close create account"
              className="w-8 h-8 rounded-lg flex items-center justify-center text-[#737373] dark:text-[#85858b] hover:text-[#171717] dark:hover:text-[#ededed] hover:bg-[#f4f4f5] dark:hover:bg-[#232325] transition-colors duration-150"
            >
              <X className="w-4 h-4" strokeWidth={1.5} />
            </Link>
          </div>
          <h1 className="mt-6 text-[24px] leading-tight font-medium tracking-tight text-[#171717] dark:text-[#ededed]">
            Create account
          </h1>
          <p className="mt-1 text-[14px] text-[#737373] dark:text-[#85858b]">
            Set up your personal task workspace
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
              htmlFor="reg-name"
              className="block text-[13px] font-medium text-[#525252] dark:text-[#a1a1a6] mb-1.5"
            >
              Full name
            </label>
            <input
              id="reg-name"
              type="text"
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="Alex Rivera"
              className={inputClass}
            />
          </div>

          <div>
            <label
              htmlFor="reg-email"
              className="block text-[13px] font-medium text-[#525252] dark:text-[#a1a1a6] mb-1.5"
            >
              Email
            </label>
            <input
              id="reg-email"
              type="email"
              required
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              placeholder="you@example.com"
              className={inputClass}
            />
          </div>

          <div>
            <label
              htmlFor="reg-password"
              className="block text-[13px] font-medium text-[#525252] dark:text-[#a1a1a6] mb-1.5"
            >
              Password
            </label>
            <div className="relative">
              <input
                id="reg-password"
                type={showPassword ? 'text' : 'password'}
                required
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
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
              htmlFor="reg-confirm"
              className="block text-[13px] font-medium text-[#525252] dark:text-[#a1a1a6] mb-1.5"
            >
              Confirm password
            </label>
            <input
              id="reg-confirm"
              type={showPassword ? 'text' : 'password'}
              required
              value={form.confirmPassword}
              onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })}
              placeholder="Repeat password"
              className={inputClass}
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full h-10 mt-2 inline-flex items-center justify-center gap-2 rounded-lg bg-[#01949a] hover:bg-[#017a7f] dark:bg-[#dbe8d8] dark:hover:bg-[#cde0c9] text-white dark:text-[#0c2729] text-[14px] font-medium disabled:opacity-60 transition-colors duration-150"
          >
            <UserPlus className="w-4 h-4" strokeWidth={1.5} />
            {submitting ? 'Creating account' : 'Create account'}
          </button>
        </form>

        <p className="mt-6 text-[13px] text-[#737373] dark:text-[#85858b]">
          Already have an account?{' '}
          <Link
            to="/login"
            className="font-medium text-[#171717] dark:text-[#ededed] hover:underline"
          >
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
};

export default RegisterPage;
