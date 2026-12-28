import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { AuthProvider, useAuth } from './context/AuthContext';
import LandingPage from './views/LandingPage';
import Login from './views/auth/Login';
import Register from './views/auth/Register';
import ForgotPasswordModal from './views/auth/ForgotPasswordModal';

import DashboardHome from './views/candidate/DashboardHome';
import ResumeAnalyzer from './views/candidate/ResumeAnalyzer';
import CodingLab from './views/candidate/CodingLab';
import LearningRoadmapView from './views/candidate/LearningRoadmapView';
import QuestionBankView from './views/candidate/QuestionBankView';
import ProfilePage from './views/candidate/ProfilePage';
import InterviewScreen from './views/candidate/InterviewScreen';
import FeedbackReport from './views/candidate/FeedbackReport';
import TechnicalJourney from './views/candidate/TechnicalJourney';
import InstallAppButton from './components/common/InstallAppButton';

import RecruiterDashboard from './views/recruiter/RecruiterDashboard';
import AdminDashboard from './views/admin/AdminDashboard';

import { 
  Sparkles, LogOut, User, Moon, Sun, RefreshCw, AlertTriangle, 
  LayoutDashboard, FileText, Code2, Compass, Layers, ShieldCheck, 
  Briefcase, ArrowLeft, Mic, ChevronRight, Swords, X
} from 'lucide-react';

function Header({ 
  darkMode, 
  onToggleTheme, 
  activeNav, 
  onNavigate, 
  onShowAuth 
}) {
  const { user, logout } = useAuth();

  return (
    <header className="border-b border-purple-500/25 py-3.5 px-4 sm:px-6 bg-[#0E0620]/80 backdrop-blur-xl sticky top-0 z-50 transition-all theme-transition shadow-lg shadow-purple-950/25">
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
        
        {/* Logo */}
        <div 
          onClick={() => user ? onNavigate('dashboard') : onNavigate('landing')}
          className="flex items-center space-x-2.5 cursor-pointer select-none group"
        >
          <div className="bg-gradient-to-tr from-purple-600 to-indigo-500 p-2 rounded-2xl text-white shadow-md shadow-purple-600/30 group-hover:scale-105 transition-transform">
            <Sparkles className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-base sm:text-lg font-black tracking-tight text-white leading-none">
              AI Interview Platform
            </h1>
            <p className="text-[9px] text-purple-300 uppercase tracking-widest font-black mt-0.5">
              Enterprise Ecosystem
            </p>
          </div>
        </div>

        {/* Center Navigation for Authenticated Candidate */}
        {user && user.role === 'ROLE_CANDIDATE' && (
          <nav className="hidden lg:flex items-center space-x-1 bg-[#1A0E38]/80 p-1 rounded-2xl border border-purple-500/25 backdrop-blur-md">
            <button
              onClick={() => onNavigate('dashboard')}
              className={`flex items-center space-x-1.5 py-1.5 px-3 rounded-xl text-xs font-bold transition-all ${
                activeNav === 'dashboard'
                  ? 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white shadow-md shadow-purple-600/30'
                  : 'text-purple-200 hover:text-white hover:bg-purple-500/15'
              }`}
            >
              <LayoutDashboard className="h-3.5 w-3.5" />
              <span>Dashboard</span>
            </button>

            <button
              onClick={() => onNavigate('resume')}
              className={`flex items-center space-x-1.5 py-1.5 px-3 rounded-xl text-xs font-bold transition-all ${
                activeNav === 'resume'
                  ? 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white shadow-md shadow-purple-600/30'
                  : 'text-purple-200 hover:text-white hover:bg-purple-500/15'
              }`}
            >
              <FileText className="h-3.5 w-3.5" />
              <span>Resume ATS</span>
            </button>

            <button
              onClick={() => onNavigate('coding')}
              className={`flex items-center space-x-1.5 py-1.5 px-3 rounded-xl text-xs font-bold transition-all ${
                activeNav === 'coding'
                  ? 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white shadow-md shadow-purple-600/30'
                  : 'text-purple-200 hover:text-white hover:bg-purple-500/15'
              }`}
            >
              <Code2 className="h-3.5 w-3.5" />
              <span>Coding Lab</span>
            </button>

            <button
              onClick={() => onNavigate('roadmap')}
              className={`flex items-center space-x-1.5 py-1.5 px-3 rounded-xl text-xs font-bold transition-all ${
                activeNav === 'roadmap'
                  ? 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white shadow-md shadow-purple-600/30'
                  : 'text-purple-200 hover:text-white hover:bg-purple-500/15'
              }`}
            >
              <Compass className="h-3.5 w-3.5" />
              <span>Roadmap</span>
            </button>

            <button
              onClick={() => onNavigate('questions')}
              className={`flex items-center space-x-1.5 py-1.5 px-3 rounded-xl text-xs font-bold transition-all ${
                activeNav === 'questions'
                  ? 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white shadow-md shadow-purple-600/30'
                  : 'text-purple-200 hover:text-white hover:bg-purple-500/15'
              }`}
            >
              <Layers className="h-3.5 w-3.5" />
              <span>Questions</span>
            </button>

            <button
              onClick={() => onNavigate('technical')}
              className={`flex items-center space-x-1.5 py-1.5 px-3 rounded-xl text-xs font-bold transition-all ${
                activeNav === 'technical'
                  ? 'bg-gradient-to-r from-violet-600 to-indigo-600 text-white shadow-md shadow-violet-600/30'
                  : 'text-violet-300 hover:text-white hover:bg-violet-500/20'
              }`}
            >
              <Swords className="h-3.5 w-3.5" />
              <span>Technical Quest</span>
            </button>
          </nav>
        )}

        {/* Admin Multi-view Switcher */}
        {user && user.role === 'ROLE_ADMIN' && (
          <div className="hidden sm:flex items-center space-x-1 bg-[#1A0E38]/80 p-1 rounded-2xl border border-purple-500/25">
            <button
              onClick={() => onNavigate('admin')}
              className={`py-1.5 px-3 rounded-xl text-xs font-bold transition-all ${
                activeNav === 'admin'
                  ? 'bg-purple-600 text-white shadow-sm'
                  : 'text-purple-200 hover:text-white'
              }`}
            >
              Admin Cockpit
            </button>
            <button
              onClick={() => onNavigate('recruiter')}
              className={`py-1.5 px-3 rounded-xl text-xs font-bold transition-all ${
                activeNav === 'recruiter'
                  ? 'bg-purple-600 text-white shadow-sm'
                  : 'text-purple-200 hover:text-white'
              }`}
            >
              Recruiter Cockpit
            </button>
            <button
              onClick={() => onNavigate('dashboard')}
              className={`py-1.5 px-3 rounded-xl text-xs font-bold transition-all ${
                activeNav === 'dashboard' || activeNav === 'resume' || activeNav === 'coding' || activeNav === 'roadmap' || activeNav === 'questions' || activeNav === 'technical'
                  ? 'bg-purple-600 text-white shadow-sm'
                  : 'text-purple-200 hover:text-white'
              }`}
            >
              Candidate Preview
            </button>
          </div>
        )}

        {/* Right side controls */}
        <div className="flex items-center space-x-2 sm:space-x-3">
          <InstallAppButton />

          {/* Theme Toggle */}
          <button
            onClick={onToggleTheme}
            className="p-2 rounded-2xl bg-[#1A0E38]/80 border border-purple-500/25 text-purple-200 hover:bg-purple-500/20 transition-all"
            aria-label="Toggle Theme"
          >
            {darkMode ? <Sun className="h-4 w-4 text-amber-400" /> : <Moon className="h-4 w-4 text-purple-300" />}
          </button>

          {user ? (
            <div className="flex items-center space-x-3">
              {/* User Profile Badge */}
              <div 
                onClick={() => onNavigate('profile')}
                className="cursor-pointer hidden sm:flex items-center space-x-2 bg-[#1A0E38]/80 border border-purple-500/25 py-1.5 px-3 rounded-2xl text-xs hover:border-purple-400 transition-all"
              >
                <User className="h-3.5 w-3.5 text-purple-400" />
                <span className="font-black text-white">{user.name}</span>
                <span className="text-purple-200 font-bold text-[9px] uppercase px-1.5 py-0.5 rounded-md bg-purple-500/20 border border-purple-500/30">
                  {user.role.replace('ROLE_', '')}
                </span>
              </div>

              {/* Logout Button */}
              <button
                onClick={logout}
                className="bg-red-500/10 hover:bg-red-500/20 border border-red-500/20 text-red-400 py-1.5 px-3 rounded-2xl text-xs font-bold flex items-center space-x-1.5 transition-all"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Sign Out</span>
              </button>
            </div>
          ) : (
            <div className="flex items-center space-x-2">
              <button
                onClick={() => onShowAuth('login')}
                className="text-xs font-bold py-2 px-4 rounded-xl text-purple-200 hover:text-white hover:bg-purple-500/20 transition-all"
              >
                Sign In
              </button>
              <button
                onClick={() => onShowAuth('register')}
                className="text-xs font-black py-2 px-4 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white shadow-md shadow-purple-600/30 transition-all"
              >
                Get Started
              </button>
            </div>
          )}
        </div>

      </div>

      {/* Mobile Sub-Navigation Bar for Candidate */}
      {user && user.role === 'ROLE_CANDIDATE' && (
        <div className="lg:hidden flex items-center justify-around pt-3 border-t border-purple-500/25 mt-2.5 overflow-x-auto text-[11px] font-bold">
          <button 
            onClick={() => onNavigate('dashboard')} 
            className={`px-2 py-1 rounded-lg ${activeNav === 'dashboard' ? 'text-purple-400 font-black' : 'text-purple-300'}`}
          >
            Dashboard
          </button>
          <button 
            onClick={() => onNavigate('resume')} 
            className={`px-2 py-1 rounded-lg ${activeNav === 'resume' ? 'text-purple-400 font-black' : 'text-purple-300'}`}
          >
            Resume ATS
          </button>
          <button 
            onClick={() => onNavigate('coding')} 
            className={`px-2 py-1 rounded-lg ${activeNav === 'coding' ? 'text-purple-400 font-black' : 'text-purple-300'}`}
          >
            Coding Lab
          </button>
          <button 
            onClick={() => onNavigate('roadmap')} 
            className={`px-2 py-1 rounded-lg ${activeNav === 'roadmap' ? 'text-purple-400 font-black' : 'text-purple-300'}`}
          >
            Roadmap
          </button>
          <button 
            onClick={() => onNavigate('questions')} 
            className={`px-2 py-1 rounded-lg ${activeNav === 'questions' ? 'text-purple-400 font-black' : 'text-purple-300'}`}
          >
            Questions
          </button>
          <button 
            onClick={() => onNavigate('technical')} 
            className={`px-2 py-1 rounded-lg ${activeNav === 'technical' ? 'text-violet-400 font-extrabold' : 'text-purple-300'}`}
          >
            Quest
          </button>
        </div>
      )}
    </header>
  );
}

function MainApp() {
  const { user, loading, updateUser } = useAuth();
  const [authView, setAuthView] = useState('landing'); // 'landing', 'login', 'register'
  const [authEmail, setAuthEmail] = useState('');
  const [showForgotModal, setShowForgotModal] = useState(false);
  const [darkMode, setDarkMode] = useState(false);

  // App navigation view state with /technical route support
  const getInitialNav = () => {
    if (typeof window !== 'undefined' && window.location.pathname.startsWith('/technical')) {
      return 'technical';
    }
    return 'dashboard';
  };
  const [activeNav, setActiveNav] = useState(getInitialNav);
  const [activeQuestion, setActiveQuestion] = useState(null);
  const [reportData, setReportData] = useState(null);
  const [loadingInterview, setLoadingInterview] = useState(false);
  const [startingTrack, setStartingTrack] = useState(null);
  const [loadingReport, setLoadingReport] = useState(false);
  const [error, setError] = useState('');

  // Handle direct URL back/forward navigation
  useEffect(() => {
    const handlePopState = () => {
      if (window.location.pathname.startsWith('/technical')) {
        setActiveNav('technical');
      } else {
        setActiveNav('dashboard');
      }
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const handleNavigate = (nav) => {
    setActiveNav(nav);
    setError('');
    if (typeof window !== 'undefined') {
      if (nav === 'technical') {
        window.history.pushState(null, '', '/technical');
      } else if (window.location.pathname.startsWith('/technical')) {
        window.history.pushState(null, '', '/');
      }
    }
  };

  // Sync theme
  useEffect(() => {
    const isDark = localStorage.getItem('theme') === 'dark';
    setDarkMode(isDark);
    if (isDark) {
      document.body.classList.add('dark');
    } else {
      document.body.classList.remove('dark');
    }
  }, []);

  const toggleTheme = () => {
    const newDark = !darkMode;
    setDarkMode(newDark);
    localStorage.setItem('theme', newDark ? 'dark' : 'light');
    if (newDark) {
      document.body.classList.add('dark');
    } else {
      document.body.classList.remove('dark');
    }
  };

  // Mock Interview flow handlers
  const handleStartInterview = async ({ jobTitle, techStack, experienceYears, resumeText, difficulty, category, trackId }) => {
    if (loadingInterview) return;
    setLoadingInterview(true);
    setStartingTrack(trackId || jobTitle);
    setError('');

    // Pre-unlock Web Speech API & AudioContext from this direct user click gesture
    if (typeof window !== 'undefined') {
      if (window.speechSynthesis) {
        try {
          const u = new SpeechSynthesisUtterance("");
          window.speechSynthesis.speak(u);
        } catch (e) {}
      }
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        try {
          const dummy = new AudioCtx();
          if (dummy.state === 'suspended') dummy.resume();
          dummy.close();
        } catch (e) {}
      }
    }

    try {
      const response = await axios.post('/api/interviews/start', {
        jobTitle,
        techStack,
        experienceYears,
        resumeText,
        difficulty,
        category
      });
      setActiveQuestion(response.data);
      setActiveNav('interview');
    } catch (err) {
      console.error("Start interview error:", err);
      if (err.response?.status === 401 || err.response?.status === 403) {
        setError('Session expired or unauthorized. Please sign in again to launch this interview track.');
      } else {
        setError(err.response?.data?.error || err.response?.data?.message || 'Failed to start interview session. Please verify backend service.');
      }
    } finally {
      setLoadingInterview(false);
      setStartingTrack(null);
    }
  };

  const handleSubmitAnswer = async (answerText) => {
    if (loadingInterview || activeNav === 'report') return;
    setLoadingInterview(true);
    setError('');
    try {
      const response = await axios.post('/api/interviews/submit-answer', {
        sessionId: activeQuestion.sessionId,
        answerText
      });

      if (response.data.isCompleted || response.data.completed) {
        fetchEvaluationReport(activeQuestion.sessionId);
      } else {
        setActiveQuestion(response.data);
      }
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.error || 'Failed to submit response');
    } finally {
      setLoadingInterview(false);
    }
  };

  const fetchEvaluationReport = async (sessionId) => {
    setLoadingReport(true);
    setActiveNav('report');
    try {
      await new Promise(resolve => setTimeout(resolve, 300));
      const res = await axios.get(`/api/interviews/${sessionId}/report`);
      setReportData(res.data);
    } catch (err) {
      console.error("Report retrieval failed:", err);
      setError("Failed to fetch evaluation scores. Try checking your database records.");
    } finally {
      setLoadingReport(false);
      setLoadingInterview(false);
    }
  };

  const handleResetInterview = () => {
    setReportData(null);
    setActiveQuestion(null);
    setActiveNav('dashboard');
  };

  if (loading) {
    return (
      <div className="min-h-screen vibrant-gradient-bg flex items-center justify-center text-slate-100 theme-transition">
        <div className="text-center">
          <RefreshCw className="h-8 w-8 text-purple-400 animate-spin mx-auto mb-4" />
          <p className="text-purple-200 text-xs font-black uppercase tracking-wider">
            Loading session configuration...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen vibrant-gradient-bg flex flex-col justify-between text-slate-100 transition-all theme-transition relative overflow-x-hidden">
      {/* Background ambient orbs */}
      <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
        <div className="absolute -top-32 -left-32 w-[32rem] h-[32rem] bg-purple-600/25 rounded-full blur-3xl animate-pulse-slow" />
        <div className="absolute top-1/3 -right-32 w-[28rem] h-[28rem] bg-indigo-600/20 rounded-full blur-3xl animate-pulse-slow" style={{ animationDelay: '2s' }} />
        <div className="absolute -bottom-32 left-1/4 w-[36rem] h-[36rem] bg-violet-600/20 rounded-full blur-3xl animate-pulse-slow" style={{ animationDelay: '4s' }} />
      </div>

      <div className="relative z-10 flex flex-col min-h-screen justify-between">
        <Header 
          darkMode={darkMode} 
          onToggleTheme={toggleTheme}
          activeNav={activeNav}
          onNavigate={handleNavigate}
          onShowAuth={(view) => setAuthView(view)}
        />

        <main className="max-w-7xl w-full mx-auto px-4 sm:px-6 py-8 flex-grow">
        {error && (
          <div className="max-w-3xl mx-auto mb-6 flex items-start space-x-2.5 p-4 rounded-2xl bg-red-500/10 border border-red-500/30 text-red-600 dark:text-red-400 text-xs sm:text-sm shadow-lg shadow-red-500/10">
            <AlertTriangle className="h-5 w-5 shrink-0 mt-0.5" />
            <div className="flex-1">
              <span>{error}</span>
            </div>
            <button
              type="button"
              onClick={() => setError('')}
              className="p-1 hover:bg-red-500/20 rounded-lg transition-colors text-red-500 dark:text-red-400"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        )}

        {/* Unauthenticated Experience */}
        {!user ? (
          authView === 'landing' ? (
            <LandingPage 
              onGetStarted={() => setAuthView('register')} 
              onLogin={() => setAuthView('login')} 
            />
          ) : (
            <div className="py-6">
              <button
                onClick={() => setAuthView('landing')}
                className="mb-6 flex items-center space-x-1.5 text-xs font-bold text-slate-500 hover:text-blue-600 transition-colors"
              >
                <ArrowLeft className="h-4 w-4" />
                <span>Back to Home</span>
              </button>

              {authView === 'login' ? (
                <Login 
                  initialEmail={authEmail}
                  onSwitchToRegister={(email) => {
                    if (email) setAuthEmail(email);
                    setAuthView('register');
                  }}
                  onForgotPassword={() => setShowForgotModal(true)}
                />
              ) : (
                <Register 
                  initialEmail={authEmail}
                  onSwitchToLogin={(email) => {
                    if (email) setAuthEmail(email);
                    setAuthView('login');
                  }}
                />
              )}
            </div>
          )
        ) : (
          /* Authenticated Experience */
          <div>
            {/* Admin Dedicated View */}
            {user.role === 'ROLE_ADMIN' && activeNav === 'admin' && (
              <AdminDashboard />
            )}

            {/* Recruiter Dedicated View */}
            {(user.role === 'ROLE_RECRUITER' || (user.role === 'ROLE_ADMIN' && activeNav === 'recruiter')) && activeNav !== 'dashboard' && activeNav !== 'resume' && activeNav !== 'coding' && activeNav !== 'roadmap' && activeNav !== 'questions' && activeNav !== 'technical' && (
              <RecruiterDashboard />
            )}

            {/* Candidate Views */}
            {(user.role === 'ROLE_CANDIDATE' || (user.role === 'ROLE_ADMIN' && (activeNav === 'dashboard' || activeNav === 'resume' || activeNav === 'coding' || activeNav === 'roadmap' || activeNav === 'questions' || activeNav === 'profile' || activeNav === 'interview' || activeNav === 'report' || activeNav === 'technical'))) && (
              <>
                {activeNav === 'dashboard' && (
                  <DashboardHome 
                    user={user}
                    onStartInterview={handleStartInterview}
                    onViewReport={(sessionId) => fetchEvaluationReport(sessionId)}
                    onNavigate={(target) => handleNavigate(target)}
                    loadingInterview={loadingInterview}
                    startingTrack={startingTrack}
                    interviewError={error}
                  />
                )}

                {activeNav === 'technical' && (
                  <TechnicalJourney 
                    user={user}
                    onStartInterview={handleStartInterview}
                    onNavigateHome={() => handleNavigate('dashboard')}
                  />
                )}

                {activeNav === 'resume' && (
                  <ResumeAnalyzer />
                )}

                {activeNav === 'coding' && (
                  <CodingLab />
                )}

                {activeNav === 'roadmap' && (
                  <LearningRoadmapView />
                )}

                {activeNav === 'questions' && (
                  <QuestionBankView />
                )}

                {activeNav === 'profile' && (
                  <ProfilePage
                    user={user}
                    onBack={() => handleNavigate('dashboard')}
                    onUpdateUserSession={(updatedFields) => updateUser(updatedFields)}
                  />
                )}

                {activeNav === 'interview' && activeQuestion && (
                  <InterviewScreen 
                    questionData={activeQuestion} 
                    onSubmit={handleSubmitAnswer} 
                    loading={loadingInterview}
                    onExit={handleResetInterview}
                  />
                )}

                {activeNav === 'report' && (
                  loadingReport ? (
                    <div className="max-w-md mx-auto w-full text-center py-20">
                      <div className="glass-panel p-8 rounded-3xl shadow-card-soft flex flex-col items-center theme-transition">
                        <RefreshCw className="h-10 w-10 text-blue-600 dark:text-indigo-400 animate-spin mb-4" />
                        <h3 className="text-lg font-black text-brand-textPrimaryLight dark:text-brand-textPrimaryDark mb-1">
                          Synthesizing Performance Analytics
                        </h3>
                        <p className="text-xs text-brand-textSecondaryLight dark:text-brand-textSecondaryDark leading-relaxed">
                          Evaluating your verbal speech depth, relevance, and conceptual completeness with Gemini AI...
                        </p>
                      </div>
                    </div>
                  ) : (
                    reportData && <FeedbackReport report={reportData} onReset={handleResetInterview} />
                  )
                )}
              </>
            )}
          </div>
        )}
      </main>

      {/* Forgot Password Modal */}
      <ForgotPasswordModal 
        isOpen={showForgotModal}
        onClose={() => setShowForgotModal(false)}
        onSwitchToLogin={() => {
          setShowForgotModal(false);
          setAuthView('login');
        }}
      />

      <footer className="border-t border-purple-500/25 py-6 text-center text-xs text-purple-300 theme-transition bg-[#0E0620]/60 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-2">
          <p>© 2026 AI-Powered Interview Platform. All rights reserved.</p>
          <div className="flex items-center space-x-4 text-[11px] font-bold">
            <span className="text-emerald-400 flex items-center space-x-1">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping inline-block mr-1"></span>
              All Systems Operational
            </span>
            <span className="hover:text-purple-200 cursor-pointer">Privacy & Compliance</span>
            <span className="hover:text-purple-200 cursor-pointer">Documentation</span>
          </div>
        </div>
      </footer>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <MainApp />
    </AuthProvider>
  );
}
