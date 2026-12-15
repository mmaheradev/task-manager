import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Mail, X } from 'lucide-react';
import toast from 'react-hot-toast';
import GrowSyncLogo from '../assets/GrowSyncLogo';
import { requestPasswordReset } from '../services/authService';

const ForgotPasswordPage = () => {
  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [sentMessage, setSentMessage] = useState('');
  const [devToken, setDevToken] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setSentMessage('');
    setDevToken('');

    try {
      const res = await requestPasswordReset(email.trim());
      setSentMessage(res.message);
      if (res.devResetToken) {
        setDevToken(res.devResetToken);
      }
      toast.success('Reset instructions sent');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not process request');
    } finally {
      setSubmitting(false);
    }
  };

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
              aria-label="Close reset password"
              className="w-8 h-8 rounded-lg flex items-center justify-center text-[#737373] dark:text-[#85858b] hover:text-[#171717] dark:hover:text-[#ededed] hover:bg-[#f4f4f5] dark:hover:bg-[#232325] transition-colors duration-150"
            >
              <X className="w-4 h-4" strokeWidth={1.5} />
            </Link>
          </div>
          <h1 className="mt-6 text-[24px] leading-tight font-medium tracking-tight text-[#171717] dark:text-[#ededed]">
            Reset password
          </h1>
          <p className="mt-1 text-[14px] text-[#737373] dark:text-[#85858b]">
            Enter your email to receive a password reset link
          </p>
        </div>

        {sentMessage && (
          <div className="mb-4 p-3.5 rounded-lg bg-[#16a34a]/[0.08] dark:bg-[#4cc38a]/10 border border-[#16a34a]/20 dark:border-[#4cc38a]/25 text-[13px] text-[#16a34a] dark:text-[#4cc38a] space-y-1.5">
            <p>{sentMessage}</p>
            {devToken && (
              <p>
                Development link:{' '}
                <Link to={`/reset-password/${devToken}`} className="underline font-medium">
                  Open reset page
                </Link>
              </p>
            )}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="forgot-email"
              className="block text-[13px] font-medium text-[#525252] dark:text-[#a1a1a6] mb-1.5"
            >
              Email
            </label>
            <input
              id="forgot-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full h-9 px-3 rounded-lg bg-[#f4f4f5] dark:bg-[#232325] border border-black/[0.08] dark:border-white/[0.08] text-[14px] text-[#171717] dark:text-[#ededed] placeholder-[#737373] dark:placeholder-[#85858b] focus:outline-none focus:ring-2 focus:ring-[#01949a]/30 dark:focus:ring-[#dbe8d8]/30"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full h-10 inline-flex items-center justify-center gap-2 rounded-lg bg-[#01949a] hover:bg-[#017a7f] dark:bg-[#dbe8d8] dark:hover:bg-[#cde0c9] text-white dark:text-[#0c2729] text-[14px] font-medium disabled:opacity-60 transition-colors duration-150"
          >
            <Mail className="w-4 h-4" strokeWidth={1.5} />
            {submitting ? 'Sending' : 'Send reset link'}
          </button>
        </form>

        <div className="mt-6">
          <Link
            to="/login"
            className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[#525252] dark:text-[#a1a1a6] hover:text-[#171717] dark:hover:text-[#ededed]"
          >
            <ArrowLeft className="w-4 h-4" strokeWidth={1.5} />
            Back to sign in
          </Link>
        </div>
      </div>
    </div>
  );
};

export default ForgotPasswordPage;
