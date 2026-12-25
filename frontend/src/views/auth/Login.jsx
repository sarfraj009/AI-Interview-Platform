import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { Mail, Lock, ArrowRight, AlertCircle, RefreshCw, Sparkles } from 'lucide-react';

function Login({ onSwitchToRegister, onForgotPassword, initialEmail = '' }) {
  const { login } = useAuth();
  const [email, setEmail] = useState(initialEmail || '');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  React.useEffect(() => {
    if (initialEmail) {
      setEmail(initialEmail);
    }
  }, [initialEmail]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !password) {
      setError('Please provide both email and password.');
      return;
    }
    setError('');
    setLoading(true);

    const result = await login(email, password);
    setLoading(false);

    if (!result.success) {
      setError(result.error);
    }
  };

  return (
    <div className="w-full max-w-md mx-auto relative px-4">
      {/* Background soft glow decoration */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-72 h-72 bg-blue-500/5 dark:bg-indigo-500/5 rounded-full blur-[60px] pointer-events-none"></div>

      <div className="glass-panel p-8 rounded-3xl relative z-10 theme-transition">
        
        {/* Logo Icon */}
        <div className="flex justify-center mb-6">
          <div className="bg-blue-600/10 dark:bg-indigo-500/10 p-3 rounded-2xl text-blue-600 dark:text-indigo-400">
            <Sparkles className="h-6 w-6" />
          </div>
        </div>

        <div className="text-center mb-8">
          <h2 className="text-2xl font-extrabold text-brand-textPrimaryLight dark:text-brand-textPrimaryDark mb-1.5 tracking-tight">
            Welcome back
          </h2>
          <p className="text-sm text-brand-textSecondaryLight dark:text-brand-textSecondaryDark">
            Sign in to start or evaluate AI interviews
          </p>
        </div>

        {error && (
          <div className="mb-6 flex items-start space-x-2.5 p-4 rounded-2xl bg-red-500/5 border border-red-500/20 text-red-600 dark:text-red-400 text-sm">
            <AlertCircle className="h-5 w-5 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Email input */}
          <div className="space-y-1.5">
            <label 
              className="text-[11px] uppercase tracking-wider text-brand-textSecondaryLight dark:text-brand-textSecondaryDark font-extrabold block" 
              htmlFor="email"
            >
              Email Address
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-4 flex items-center text-slate-400 dark:text-slate-500">
                <Mail className="h-4.5 w-4.5" />
              </span>
              <input
                id="email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@company.com"
                className="w-full pl-11 pr-4 py-3 rounded-2xl bg-white dark:bg-slate-900/60 border border-brand-lightBorder dark:border-brand-darkBorder focus:border-brand-primary dark:focus:border-indigo-500 focus:ring-1 focus:ring-brand-primary dark:focus:ring-indigo-500 text-brand-textPrimaryLight dark:text-brand-textPrimaryDark placeholder:text-slate-400 dark:placeholder:text-slate-600 outline-none transition-all text-sm theme-transition"
              />
            </div>
          </div>

          {/* Password input */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label 
                className="text-[11px] uppercase tracking-wider text-brand-textSecondaryLight dark:text-brand-textSecondaryDark font-extrabold block" 
                htmlFor="password"
              >
                Password
              </label>
              {onForgotPassword && (
                <button
                  type="button"
                  onClick={onForgotPassword}
                  className="text-[11px] text-blue-600 dark:text-indigo-400 hover:underline font-bold"
                >
                  Forgot password?
                </button>
              )}
            </div>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-4 flex items-center text-slate-400 dark:text-slate-500">
                <Lock className="h-4.5 w-4.5" />
              </span>
              <input
                id="password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full pl-11 pr-4 py-3 rounded-2xl bg-white dark:bg-slate-900/60 border border-brand-lightBorder dark:border-brand-darkBorder focus:border-brand-primary dark:focus:border-indigo-500 focus:ring-1 focus:ring-brand-primary dark:focus:ring-indigo-500 text-brand-textPrimaryLight dark:text-brand-textPrimaryDark placeholder:text-slate-400 dark:placeholder:text-slate-600 outline-none transition-all text-sm theme-transition"
              />
            </div>
          </div>

          {/* Submit button */}
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 text-white font-bold py-3.5 px-4 rounded-2xl flex items-center justify-center space-x-2 shadow-md shadow-blue-600/10 active:scale-[0.98] transition-all disabled:opacity-50 mt-8"
          >
            {loading ? (
              <RefreshCw className="h-5 w-5 animate-spin" />
            ) : (
              <>
                <span>Continue</span>
                <ArrowRight className="h-4 w-4" />
              </>
            )}
          </button>
        </form>

        <div className="mt-8 pt-6 border-t border-brand-lightBorder dark:border-brand-darkBorder/40 text-center">
          <p className="text-sm text-brand-textSecondaryLight dark:text-brand-textSecondaryDark">
            Don't have an account?{' '}
            <button
              onClick={() => onSwitchToRegister && onSwitchToRegister(email)}
              className="text-blue-600 dark:text-indigo-400 hover:text-blue-500 dark:hover:text-indigo-300 font-bold transition-all hover:underline"
            >
              Sign up
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}

export default Login;
