import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { Mail, Lock, User, UserCheck, AlertCircle, RefreshCw, Briefcase, GraduationCap, Sparkles } from 'lucide-react';

function Register({ onSwitchToLogin, onForgotPassword, initialEmail = '' }) {
  const { register, login } = useAuth();
  const [name, setName] = useState('');
  const [email, setEmail] = useState(initialEmail || '');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('ROLE_CANDIDATE'); // 'ROLE_CANDIDATE' or 'ROLE_RECRUITER'
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);
  const [accountExistsNotice, setAccountExistsNotice] = useState(false);

  React.useEffect(() => {
    if (initialEmail) {
      setEmail(initialEmail);
    }
  }, [initialEmail]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name || !email || !password) {
      setError('Please fill in all fields.');
      return;
    }
    setError('');
    setSuccess('');
    setAccountExistsNotice(false);
    setLoading(true);

    const result = await register(name, email, password, role);

    if (result.success) {
      if (result.autoLogin) {
        setSuccess('Account recognized! Logging you in...');
        // User session automatically set in AuthContext
        return;
      }
      setSuccess('Account created successfully! Redirecting to sign in...');
      setTimeout(() => {
        onSwitchToLogin && onSwitchToLogin(email);
      }, 1500);
      setLoading(false);
      return;
    }

    // If account already exists with this email, attempt auto-login with entered password!
    if (result.alreadyExists || (result.error && result.error.toLowerCase().includes('already registered'))) {
      setSuccess('Account already exists with this email. Logging you in...');
      const loginResult = await login(email, password);
      setLoading(false);

      if (loginResult.success) {
        // Successfully logged in! App.jsx will automatically show the Dashboard
        return;
      }

      // Password didn't match existing account
      setSuccess('');
      setAccountExistsNotice(true);
      setError('This email is already registered, but the password was incorrect.');
      return;
    }

    setLoading(false);
    setError(result.error);
  };

  return (
    <div className="w-full max-w-md mx-auto relative px-4">
      {/* Glow decoration */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-72 h-72 bg-purple-500/5 dark:bg-purple-500/5 rounded-full blur-[60px] pointer-events-none"></div>

      <div className="glass-panel p-8 rounded-3xl relative z-10 theme-transition">
        
        {/* Logo Icon */}
        <div className="flex justify-center mb-5">
          <div className="bg-purple-600/10 dark:bg-purple-500/10 p-3 rounded-2xl text-purple-600 dark:text-purple-400">
            <Sparkles className="h-6 w-6" />
          </div>
        </div>

        <div className="text-center mb-6">
          <h2 className="text-2xl font-extrabold text-brand-textPrimaryLight dark:text-brand-textPrimaryDark mb-1.5 tracking-tight">
            Create Account
          </h2>
          <p className="text-sm text-brand-textSecondaryLight dark:text-brand-textSecondaryDark">
            Join to run or participate in AI-driven interviews
          </p>
        </div>

        {error && (
          <div className="mb-6 p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-amber-200 text-sm space-y-3 animate-fadeIn">
            <div className="flex items-start space-x-2.5">
              <AlertCircle className="h-5 w-5 shrink-0 text-amber-400 mt-0.5" />
              <div className="flex-1 text-xs">
                <span className="font-bold block text-white">{error}</span>
                {accountExistsNotice && (
                  <span className="text-amber-200/90 text-[11px] block mt-1">
                    An account already exists for {email}. Please enter your existing password to sign in.
                  </span>
                )}
              </div>
            </div>
            {accountExistsNotice && (
              <div className="flex items-center space-x-2 pt-2 border-t border-amber-500/20">
                <button
                  type="button"
                  onClick={() => onSwitchToLogin && onSwitchToLogin(email)}
                  className="flex-1 py-2 px-3 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white rounded-xl text-xs font-black shadow-md transition-all text-center"
                >
                  Sign In Directly
                </button>
                {onForgotPassword && (
                  <button
                    type="button"
                    onClick={onForgotPassword}
                    className="py-2 px-3 bg-white/10 hover:bg-white/20 text-white rounded-xl text-xs font-bold transition-all"
                  >
                    Forgot Password?
                  </button>
                )}
              </div>
            )}
          </div>
        )}

        {success && (
          <div className="mb-6 flex items-start space-x-2.5 p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-sm animate-fadeIn">
            <UserCheck className="h-5 w-5 shrink-0 mt-0.5" />
            <span className="font-bold">{success}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          
          {/* Role selector */}
          <div className="space-y-1.5">
            <label className="text-[11px] uppercase tracking-wider text-brand-textSecondaryLight dark:text-brand-textSecondaryDark font-extrabold block">
              I am registering as:
            </label>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setRole('ROLE_CANDIDATE')}
                className={`p-3.5 rounded-2xl border text-left transition-all ${
                  role === 'ROLE_CANDIDATE'
                    ? 'border-blue-500 bg-blue-500/5 text-slate-800 dark:text-white shadow-sm ring-1 ring-blue-500/10'
                    : 'border-brand-lightBorder dark:border-brand-darkBorder bg-white dark:bg-brand-darkCard/30 text-brand-textSecondaryLight dark:text-brand-textSecondaryDark hover:border-slate-300 dark:hover:border-slate-600'
                }`}
              >
                <GraduationCap className={`h-5 w-5 mb-2 ${role === 'ROLE_CANDIDATE' ? 'text-blue-500' : 'text-slate-400'}`} />
                <div className="font-bold text-xs">Candidate</div>
                <div className="text-[9px] opacity-75 mt-0.5">Take AI interviews</div>
              </button>

              <button
                type="button"
                onClick={() => setRole('ROLE_RECRUITER')}
                className={`p-3.5 rounded-2xl border text-left transition-all ${
                  role === 'ROLE_RECRUITER'
                    ? 'border-purple-500 bg-purple-500/5 text-slate-800 dark:text-white shadow-sm ring-1 ring-purple-500/10'
                    : 'border-brand-lightBorder dark:border-brand-darkBorder bg-white dark:bg-brand-darkCard/30 text-brand-textSecondaryLight dark:text-brand-textSecondaryDark hover:border-slate-300 dark:hover:border-slate-600'
                }`}
              >
                <Briefcase className={`h-5 w-5 mb-2 ${role === 'ROLE_RECRUITER' ? 'text-purple-500' : 'text-slate-400'}`} />
                <div className="font-bold text-xs">Recruiter</div>
                <div className="text-[9px] opacity-75 mt-0.5">Evaluate talent</div>
              </button>
            </div>
          </div>

          {/* Full Name */}
          <div className="space-y-1.5">
            <label className="text-[11px] uppercase tracking-wider text-brand-textSecondaryLight dark:text-brand-textSecondaryDark font-extrabold block" htmlFor="name">
              Full Name
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-4 flex items-center text-slate-400 dark:text-slate-500">
                <User className="h-4.5 w-4.5" />
              </span>
              <input
                id="name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="John Doe"
                className="w-full pl-11 pr-4 py-2.5 rounded-2xl bg-white dark:bg-slate-900/60 border border-brand-lightBorder dark:border-brand-darkBorder focus:border-brand-primary dark:focus:border-indigo-500 focus:ring-1 focus:ring-brand-primary dark:focus:ring-indigo-500 text-brand-textPrimaryLight dark:text-brand-textPrimaryDark placeholder:text-slate-400 dark:placeholder:text-slate-600 outline-none transition-all text-sm theme-transition"
              />
            </div>
          </div>

          {/* Email */}
          <div className="space-y-1.5">
            <label className="text-[11px] uppercase tracking-wider text-brand-textSecondaryLight dark:text-brand-textSecondaryDark font-extrabold block" htmlFor="email">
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
                placeholder="john@example.com"
                className="w-full pl-11 pr-4 py-2.5 rounded-2xl bg-white dark:bg-slate-900/60 border border-brand-lightBorder dark:border-brand-darkBorder focus:border-brand-primary dark:focus:border-indigo-500 focus:ring-1 focus:ring-brand-primary dark:focus:ring-indigo-500 text-brand-textPrimaryLight dark:text-brand-textPrimaryDark placeholder:text-slate-400 dark:placeholder:text-slate-600 outline-none transition-all text-sm theme-transition"
              />
            </div>
          </div>

          {/* Password */}
          <div className="space-y-1.5">
            <label className="text-[11px] uppercase tracking-wider text-brand-textSecondaryLight dark:text-brand-textSecondaryDark font-extrabold block" htmlFor="password">
              Password
            </label>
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
                className="w-full pl-11 pr-4 py-2.5 rounded-2xl bg-white dark:bg-slate-900/60 border border-brand-lightBorder dark:border-brand-darkBorder focus:border-brand-primary dark:focus:border-indigo-500 focus:ring-1 focus:ring-brand-primary dark:focus:ring-indigo-500 text-brand-textPrimaryLight dark:text-brand-textPrimaryDark placeholder:text-slate-400 dark:placeholder:text-slate-600 outline-none transition-all text-sm theme-transition"
              />
            </div>
          </div>

          {/* Submit */}
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 text-white font-bold py-3 px-4 rounded-2xl flex items-center justify-center space-x-2 shadow-lg shadow-blue-600/10 active:scale-[0.98] transition-all disabled:opacity-50 mt-6"
          >
            {loading ? (
              <RefreshCw className="h-5 w-5 animate-spin" />
            ) : (
              <span>Create Account</span>
            )}
          </button>
        </form>

        <div className="mt-6 pt-5 border-t border-brand-lightBorder dark:border-brand-darkBorder/40 text-center">
          <p className="text-sm text-brand-textSecondaryLight dark:text-brand-textSecondaryDark">
            Already have an account?{' '}
            <button
              onClick={() => onSwitchToLogin && onSwitchToLogin(email)}
              className="text-blue-600 dark:text-indigo-400 hover:text-blue-500 dark:hover:text-indigo-300 font-bold transition-all hover:underline"
            >
              Sign in
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}

export default Register;
