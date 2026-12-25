import React, { useState } from 'react';
import axios from 'axios';
import { Mail, Lock, Key, ArrowRight, CheckCircle2, AlertCircle, RefreshCw, X, Sparkles } from 'lucide-react';

export default function ForgotPasswordModal({ isOpen, onClose, onSwitchToLogin }) {
  const [step, setStep] = useState(1); // 1: request token, 2: reset password
  const [email, setEmail] = useState('');
  const [token, setToken] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  if (!isOpen) return null;

  const handleRequestToken = async (e) => {
    e.preventDefault();
    if (!email) {
      setError('Please provide your registered email address.');
      return;
    }
    setError('');
    setLoading(true);

    try {
      const res = await axios.post('http://localhost:8080/api/auth/forgot-password', { email });
      setLoading(false);
      if (res.data.resetToken) {
        setToken(res.data.resetToken);
        setSuccess('Reset token generated successfully! You can now set your new password.');
      } else {
        setSuccess(res.data.message || 'If an account exists, a reset code has been sent.');
      }
      setStep(2);
    } catch (err) {
      setLoading(false);
      setError(err.response?.data?.error || 'Failed to request reset token');
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    if (!token || !newPassword) {
      setError('Please provide both the reset token and your new password.');
      return;
    }
    if (newPassword.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setError('');
    setLoading(true);

    try {
      const res = await axios.post('http://localhost:8080/api/auth/reset-password', {
        token,
        newPassword
      });
      setLoading(false);
      setSuccess(res.data.message || 'Password successfully updated!');
      setTimeout(() => {
        onClose();
        if (onSwitchToLogin) onSwitchToLogin();
      }, 2000);
    } catch (err) {
      setLoading(false);
      setError(err.response?.data?.error || 'Failed to reset password');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fadeIn">
      <div className="relative w-full max-w-md glass-panel p-8 rounded-3xl shadow-2xl border border-brand-lightBorder dark:border-brand-darkBorder theme-transition">
        
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-5 right-5 p-2 rounded-xl text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-all"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="flex justify-center mb-5">
          <div className="p-3 rounded-2xl bg-blue-600/10 text-blue-600 dark:text-indigo-400">
            <Key className="h-6 w-6" />
          </div>
        </div>

        <div className="text-center mb-6">
          <h2 className="text-xl font-black text-brand-textPrimaryLight dark:text-brand-textPrimaryDark mb-1">
            {step === 1 ? 'Reset Your Password' : 'Enter New Password'}
          </h2>
          <p className="text-xs text-brand-textSecondaryLight dark:text-brand-textSecondaryDark">
            {step === 1
              ? 'Enter your account email to receive your password reset token'
              : 'Enter the verification token and choose a new secure password'}
          </p>
        </div>

        {error && (
          <div className="mb-4 flex items-start space-x-2 p-3.5 rounded-2xl bg-red-500/5 border border-red-500/20 text-red-600 dark:text-red-400 text-xs">
            <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {success && (
          <div className="mb-4 flex items-start space-x-2 p-3.5 rounded-2xl bg-emerald-500/5 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 text-xs">
            <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" />
            <span>{success}</span>
          </div>
        )}

        {step === 1 ? (
          <form onSubmit={handleRequestToken} className="space-y-4">
            <div>
              <label className="text-[10px] uppercase font-black tracking-wider text-brand-textSecondaryLight dark:text-brand-textSecondaryDark block mb-1.5">
                Registered Email
              </label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="w-full pl-10 pr-4 py-2.5 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-brand-lightBorder dark:border-brand-darkBorder text-xs text-brand-textPrimaryLight dark:text-brand-textPrimaryDark outline-none focus:border-blue-600"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-black py-3 rounded-2xl text-xs flex items-center justify-center space-x-2 shadow-md shadow-blue-600/10 transition-all disabled:opacity-50 mt-4"
            >
              {loading ? (
                <RefreshCw className="h-4 w-4 animate-spin" />
              ) : (
                <>
                  <span>Send Reset Instructions</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </>
              )}
            </button>
          </form>
        ) : (
          <form onSubmit={handleResetPassword} className="space-y-4">
            <div>
              <label className="text-[10px] uppercase font-black tracking-wider text-brand-textSecondaryLight dark:text-brand-textSecondaryDark block mb-1.5">
                Reset Token
              </label>
              <div className="relative">
                <Key className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
                <input
                  type="text"
                  required
                  value={token}
                  onChange={(e) => setToken(e.target.value)}
                  placeholder="Paste reset token"
                  className="w-full pl-10 pr-4 py-2.5 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-brand-lightBorder dark:border-brand-darkBorder text-xs text-brand-textPrimaryLight dark:text-brand-textPrimaryDark outline-none focus:border-blue-600 font-mono"
                />
              </div>
            </div>

            <div>
              <label className="text-[10px] uppercase font-black tracking-wider text-brand-textSecondaryLight dark:text-brand-textSecondaryDark block mb-1.5">
                New Password
              </label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
                <input
                  type="password"
                  required
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Min 6 characters"
                  className="w-full pl-10 pr-4 py-2.5 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-brand-lightBorder dark:border-brand-darkBorder text-xs text-brand-textPrimaryLight dark:text-brand-textPrimaryDark outline-none focus:border-blue-600"
                />
              </div>
            </div>

            <div>
              <label className="text-[10px] uppercase font-black tracking-wider text-brand-textSecondaryLight dark:text-brand-textSecondaryDark block mb-1.5">
                Confirm New Password
              </label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
                <input
                  type="password"
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter password"
                  className="w-full pl-10 pr-4 py-2.5 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-brand-lightBorder dark:border-brand-darkBorder text-xs text-brand-textPrimaryLight dark:text-brand-textPrimaryDark outline-none focus:border-blue-600"
                />
              </div>
            </div>

            <div className="flex space-x-2 pt-2">
              <button
                type="button"
                onClick={() => setStep(1)}
                className="w-1/3 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-bold py-2.5 rounded-2xl text-xs"
              >
                Back
              </button>
              <button
                type="submit"
                disabled={loading}
                className="w-2/3 bg-emerald-600 hover:bg-emerald-700 text-white font-black py-2.5 rounded-2xl text-xs flex items-center justify-center space-x-1.5 disabled:opacity-50"
              >
                {loading ? (
                  <RefreshCw className="h-4 w-4 animate-spin" />
                ) : (
                  <span>Update Password</span>
                )}
              </button>
            </div>
          </form>
        )}

      </div>
    </div>
  );
}
