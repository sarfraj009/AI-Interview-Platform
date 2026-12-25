import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { 
  Play, Award, TrendingUp, Clock, Briefcase, Code, Terminal, 
  UserCheck, Shield, ChevronRight, ArrowRight, User, PlusCircle, 
  FileText, Code2, Compass, Layers, Download, CheckCircle2, 
  Sparkles, Filter, RefreshCw, Swords
} from 'lucide-react';
import { 
  ResponsiveContainer, AreaChart, Area, XAxis, YAxis, 
  Tooltip, CartesianGrid, Legend 
} from 'recharts';

export default function DashboardHome({ 
  user, 
  onStartInterview, 
  onViewReport, 
  onNavigate,
  loadingInterview = false,
  startingTrack = null,
  interviewError = ''
}) {
  const [localLaunchingId, setLocalLaunchingId] = useState(null);
  const [analytics, setAnalytics] = useState({
    totalInterviews: 0,
    averageScore: 0,
    technicalAverage: 0,
    communicationAverage: 0,
    problemSolvingAverage: 0,
    codingTotalSubmissions: 0,
    codingAccepted: 0,
    latestResumeAtsScore: 0,
    scoreTrend: []
  });
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState(false);
  const [customRole, setCustomRole] = useState('');
  const [showCustomModal, setShowCustomModal] = useState(false);
  const [selectedRoleFilter, setSelectedRoleFilter] = useState('ALL');

  useEffect(() => {
    fetchDashboardAnalytics();
  }, []);

  const fetchDashboardAnalytics = async () => {
    setLoading(true);
    try {
      const [analyticsRes, historyRes] = await Promise.all([
        axios.get('http://localhost:8080/api/analytics/dashboard'),
        axios.get('http://localhost:8080/api/interviews/history')
      ]);
      setAnalytics(analyticsRes.data);
      setHistory(historyRes.data);
    } catch (err) {
      console.error("Failed to load dashboard data:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleExportCSV = async () => {
    setExporting(true);
    try {
      const response = await axios.get('http://localhost:8080/api/analytics/export', {
        responseType: 'blob'
      });
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `interview_analytics_${new Date().toISOString().slice(0, 10)}.csv`);
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (err) {
      console.error("CSV Export failed:", err);
      alert("Failed to export analytics CSV.");
    } finally {
      setExporting(false);
    }
  };

  const quickTools = [
    {
      id: 'quest',
      title: 'Technical Quest',
      desc: 'Gamified 5-level adventure journey with challenges',
      icon: Swords,
      color: 'from-violet-600 via-purple-600 to-indigo-600',
      action: () => onNavigate && onNavigate('technical')
    },
    {
      id: 'mock',
      title: 'AI Mock Interview',
      desc: 'Adaptive speech recognition and follow-up questions',
      icon: Terminal,
      color: 'from-blue-600 to-indigo-600',
      action: () => setShowCustomModal(true)
    },
    {
      id: 'resume',
      title: 'Resume ATS Analyzer',
      desc: 'PDF/DOCX extraction & ATS match scoring',
      icon: FileText,
      color: 'from-purple-600 to-pink-600',
      action: () => onNavigate && onNavigate('resume')
    },
    {
      id: 'coding',
      title: 'Coding Sandbox Lab',
      desc: 'Monaco Editor with isolated test runner',
      icon: Code2,
      color: 'from-emerald-600 to-teal-600',
      action: () => onNavigate && onNavigate('coding')
    },
    {
      id: 'roadmap',
      title: 'Learning Roadmap',
      desc: 'Weekly milestone tasks & topic checklists',
      icon: Compass,
      color: 'from-amber-600 to-orange-600',
      action: () => onNavigate && onNavigate('roadmap')
    },
    {
      id: 'questions',
      title: 'Curated Question Bank',
      desc: '500+ tech & HR questions with model outlines',
      icon: Layers,
      color: 'from-cyan-600 to-blue-600',
      action: () => onNavigate && onNavigate('questions')
    },
    {
      id: 'profile',
      title: 'Profile & Credentials',
      desc: 'Update bio, target roles, and resume link',
      icon: User,
      color: 'from-rose-600 to-red-600',
      action: () => onNavigate && onNavigate('profile')
    }
  ];

  const categories = [
    {
      id: 'technical',
      title: 'Technical Quest (5-Level Journey)',
      description: 'Progressive levels: DSA, Web Dev, Algorithms & timed challenges with reward points.',
      icon: Swords,
      jobTitle: 'Software Engineer',
      techStack: 'Data Structures, Algorithms, System Design, Web Development',
      color: 'bg-violet-500/10 text-violet-600 dark:text-violet-400'
    },
    {
      id: 'java',
      title: 'Java Spring Developer',
      description: 'Multithreading, Spring Boot 3, MongoDB/JPA transactions, and microservice patterns.',
      icon: Code,
      jobTitle: 'Java Developer',
      techStack: 'Java 17, Spring Boot, MongoDB, PostgreSQL, REST',
      color: 'bg-amber-500/10 text-amber-600 dark:text-amber-400'
    },
    {
      id: 'frontend',
      title: 'React / Frontend Engineer',
      description: 'Component architecture, state management, hooks, modern CSS, and web performance.',
      icon: Briefcase,
      jobTitle: 'Frontend Developer',
      techStack: 'React.js, JavaScript ES6+, Tailwind CSS, Web APIs',
      color: 'bg-purple-500/10 text-purple-600 dark:text-purple-400'
    },
    {
      id: 'hr',
      title: 'HR & Behavioral Round',
      description: 'STAR methodology, cultural alignment, leadership scenarios, and conflict resolution.',
      icon: UserCheck,
      jobTitle: 'HR Specialist',
      techStack: 'Behavioral, Leadership, Communication, Situational',
      color: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
    }
  ];

  const handleStartCategory = async (cat) => {
    if (loadingInterview || localLaunchingId) return;

    if (cat.id === 'technical' && onNavigate) {
      onNavigate('technical');
      return;
    }

    setLocalLaunchingId(cat.id);
    try {
      await onStartInterview({
        jobTitle: cat.jobTitle,
        techStack: cat.techStack,
        experienceYears: 3,
        category: cat.id,
        trackId: cat.id
      });
    } finally {
      setLocalLaunchingId(null);
    }
  };

  const handleCustomRoleSubmit = (e) => {
    e.preventDefault();
    if (!customRole.trim()) return;
    setShowCustomModal(false);
    onStartInterview({
      jobTitle: customRole.trim(),
      techStack: 'Core Engineering, Problem Solving, System Design',
      experienceYears: 3,
      category: 'CUSTOM',
      trackId: 'custom'
    });
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'Recent';
    const d = new Date(dateString);
    return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
  };

  // Format chart data
  const chartData = (analytics.scoreTrend && analytics.scoreTrend.length > 0)
    ? analytics.scoreTrend.map((item, idx) => ({
        name: `Round ${idx + 1}`,
        overall: item.overall || 0,
        technical: item.technical || 0,
        communication: item.communication || 0
      }))
    : [
        { name: 'Baseline', overall: 65, technical: 60, communication: 70 },
        { name: 'Target', overall: 85, technical: 85, communication: 85 }
      ];

  const filteredHistory = history.filter(item => {
    if (selectedRoleFilter === 'ALL') return true;
    return item.role?.toLowerCase().includes(selectedRoleFilter.toLowerCase());
  });

  return (
    <div className="space-y-10 animate-fadeIn">
      
      {/* Welcome Banner */}
      <div className="glass-panel p-8 rounded-3xl relative overflow-hidden flex flex-col md:flex-row justify-between items-start md:items-center gap-6 theme-transition">
        <div className="z-10">
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-600 dark:text-indigo-400 text-xs font-black uppercase tracking-wider mb-2">
            <Sparkles className="h-3.5 w-3.5" />
            <span>Candidate Intelligence Center</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-black text-brand-textPrimaryLight dark:text-brand-textPrimaryDark mb-1">
            Welcome Back, {user?.name || 'Candidate'}
          </h2>
          <p className="text-xs sm:text-sm text-brand-textSecondaryLight dark:text-brand-textSecondaryDark max-w-xl leading-relaxed">
            Ready to sharpen your interview responses? Track your performance trajectory, analyze your resume, and complete coding drills below.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 z-10">
          <button
            onClick={handleExportCSV}
            disabled={exporting}
            className="bg-white dark:bg-slate-900 border border-brand-lightBorder dark:border-brand-darkBorder text-brand-textPrimaryLight dark:text-brand-textPrimaryDark hover:bg-slate-50 dark:hover:bg-slate-800 font-bold py-2.5 px-4 rounded-2xl text-xs flex items-center space-x-1.5 transition-all shadow-sm"
          >
            <Download className="h-3.5 w-3.5" />
            <span>{exporting ? 'Exporting...' : 'Export CSV'}</span>
          </button>

          <button 
            onClick={() => onNavigate && onNavigate('profile')}
            className="bg-blue-600 hover:bg-blue-700 text-white font-black py-2.5 px-5 rounded-2xl text-xs flex items-center space-x-1.5 transition-all shadow-md shadow-blue-600/10"
          >
            <User className="h-3.5 w-3.5" />
            <span>Edit Profile</span>
          </button>
        </div>

        <div className="absolute right-0 bottom-0 top-0 w-1/3 bg-gradient-to-l from-blue-500/10 via-purple-500/5 to-transparent pointer-events-none" />
      </div>

      {/* Numerical Stats KPI Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="glass-panel p-5 rounded-3xl flex items-center space-x-4 theme-transition">
          <div className="p-3.5 rounded-2xl bg-blue-500/10 text-blue-600 dark:text-indigo-400">
            <Play className="h-5 w-5" />
          </div>
          <div>
            <p className="text-[10px] text-brand-textSecondaryLight dark:text-brand-textSecondaryDark uppercase tracking-wider font-extrabold">
              Completed Interviews
            </p>
            <h3 className="text-xl font-black text-brand-textPrimaryLight dark:text-brand-textPrimaryDark">
              {analytics.totalInterviews}
            </h3>
          </div>
        </div>

        <div className="glass-panel p-5 rounded-3xl flex items-center space-x-4 theme-transition">
          <div className="p-3.5 rounded-2xl bg-purple-500/10 text-purple-600 dark:text-purple-400">
            <TrendingUp className="h-5 w-5" />
          </div>
          <div>
            <p className="text-[10px] text-brand-textSecondaryLight dark:text-brand-textSecondaryDark uppercase tracking-wider font-extrabold">
              Average AI Score
            </p>
            <h3 className="text-xl font-black text-brand-textPrimaryLight dark:text-brand-textPrimaryDark">
              {analytics.averageScore}%
            </h3>
          </div>
        </div>

        <div className="glass-panel p-5 rounded-3xl flex items-center space-x-4 theme-transition">
          <div className="p-3.5 rounded-2xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
            <Award className="h-5 w-5" />
          </div>
          <div>
            <p className="text-[10px] text-brand-textSecondaryLight dark:text-brand-textSecondaryDark uppercase tracking-wider font-extrabold">
              Resume ATS Score
            </p>
            <h3 className="text-xl font-black text-brand-textPrimaryLight dark:text-brand-textPrimaryDark">
              {analytics.latestResumeAtsScore ? `${analytics.latestResumeAtsScore}%` : 'Not Analyzed'}
            </h3>
          </div>
        </div>

        <div className="glass-panel p-5 rounded-3xl flex items-center space-x-4 theme-transition">
          <div className="p-3.5 rounded-2xl bg-amber-500/10 text-amber-600 dark:text-amber-400">
            <Code2 className="h-5 w-5" />
          </div>
          <div>
            <p className="text-[10px] text-brand-textSecondaryLight dark:text-brand-textSecondaryDark uppercase tracking-wider font-extrabold">
              Coding Pass Rate
            </p>
            <h3 className="text-xl font-black text-brand-textPrimaryLight dark:text-brand-textPrimaryDark">
              {analytics.codingTotalSubmissions > 0
                ? `${Math.round((analytics.codingAccepted / analytics.codingTotalSubmissions) * 100)}%`
                : '0 Accepted'}
            </h3>
          </div>
        </div>
      </div>

      {/* Quick Launchpad Action Cards */}
      <div className="space-y-4">
        <h3 className="text-lg font-black text-brand-textPrimaryLight dark:text-brand-textPrimaryDark flex items-center space-x-2">
          <span>Preparation Launchpad</span>
        </h3>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-7 gap-3">
          {quickTools.map((tool) => {
            const Icon = tool.icon;
            return (
              <button
                key={tool.id}
                onClick={tool.action}
                className="glass-panel p-4 rounded-3xl text-left flex flex-col justify-between hover:border-blue-500/40 hover:-translate-y-1 transition-all theme-transition group"
              >
                <div className={`w-10 h-10 rounded-2xl bg-gradient-to-r ${tool.color} text-white flex items-center justify-center mb-3 shadow-md shadow-blue-600/10`}>
                  <Icon className="h-5 w-5" />
                </div>
                <div>
                  <h4 className="text-xs font-black text-brand-textPrimaryLight dark:text-brand-textPrimaryDark group-hover:text-blue-600 transition-colors">
                    {tool.title}
                  </h4>
                  <p className="text-[9px] text-brand-textSecondaryLight dark:text-brand-textSecondaryDark mt-1 line-clamp-2">
                    {tool.desc}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Analytics Chart & Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
        
        {/* Score Trend Chart (2 Cols) */}
        <div className="lg:col-span-2 glass-panel p-6 rounded-3xl flex flex-col justify-between theme-transition">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-base font-black text-brand-textPrimaryLight dark:text-brand-textPrimaryDark">
                Performance Progression Trend
              </h3>
              <p className="text-[11px] text-brand-textSecondaryLight dark:text-brand-textSecondaryDark">
                Historical scores across completed interview rounds
              </p>
            </div>
            <span className="text-[10px] font-black uppercase tracking-wider px-2.5 py-1 rounded-xl bg-blue-500/10 text-blue-600 dark:text-indigo-400">
              Live Metrics
            </span>
          </div>

          <div className="w-full h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="overallGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#2563EB" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#2563EB" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="techGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#7C3AED" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#7C3AED" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" opacity={0.15} />
                <XAxis dataKey="name" tick={{ fontSize: 10 }} stroke="#94A3B8" />
                <YAxis domain={[0, 100]} tick={{ fontSize: 10 }} stroke="#94A3B8" />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: 'rgba(15, 23, 42, 0.9)', 
                    borderRadius: '16px', 
                    border: 'none', 
                    color: '#fff',
                    fontSize: '11px' 
                  }} 
                />
                <Legend wrapperStyle={{ fontSize: '10px', paddingTop: '10px' }} />
                <Area type="monotone" dataKey="overall" name="Overall Score" stroke="#2563EB" strokeWidth={2.5} fillOpacity={1} fill="url(#overallGrad)" />
                <Area type="monotone" dataKey="technical" name="Technical Score" stroke="#7C3AED" strokeWidth={2.5} fillOpacity={1} fill="url(#techGrad)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Skill Competency Breakdown (1 Col) */}
        <div className="glass-panel p-6 rounded-3xl flex flex-col justify-between theme-transition">
          <div>
            <h3 className="text-base font-black text-brand-textPrimaryLight dark:text-brand-textPrimaryDark mb-1">
              Skill Competency Profile
            </h3>
            <p className="text-[11px] text-brand-textSecondaryLight dark:text-brand-textSecondaryDark mb-6">
              AI dimensional evaluation averages
            </p>

            <div className="space-y-4">
              <div>
                <div className="flex justify-between text-xs font-bold mb-1">
                  <span className="text-brand-textPrimaryLight dark:text-brand-textPrimaryDark">Technical Depth</span>
                  <span className="text-blue-600 dark:text-indigo-400">{analytics.technicalAverage || 75}%</span>
                </div>
                <div className="w-full bg-slate-100 dark:bg-slate-800 rounded-full h-2">
                  <div className="bg-blue-600 h-2 rounded-full transition-all duration-500" style={{ width: `${analytics.technicalAverage || 75}%` }} />
                </div>
              </div>

              <div>
                <div className="flex justify-between text-xs font-bold mb-1">
                  <span className="text-brand-textPrimaryLight dark:text-brand-textPrimaryDark">Communication Clarity</span>
                  <span className="text-purple-600 dark:text-purple-400">{analytics.communicationAverage || 80}%</span>
                </div>
                <div className="w-full bg-slate-100 dark:bg-slate-800 rounded-full h-2">
                  <div className="bg-purple-600 h-2 rounded-full transition-all duration-500" style={{ width: `${analytics.communicationAverage || 80}%` }} />
                </div>
              </div>

              <div>
                <div className="flex justify-between text-xs font-bold mb-1">
                  <span className="text-brand-textPrimaryLight dark:text-brand-textPrimaryDark">Problem Solving & Architecture</span>
                  <span className="text-emerald-600 dark:text-emerald-400">{analytics.problemSolvingAverage || 70}%</span>
                </div>
                <div className="w-full bg-slate-100 dark:bg-slate-800 rounded-full h-2">
                  <div className="bg-emerald-600 h-2 rounded-full transition-all duration-500" style={{ width: `${analytics.problemSolvingAverage || 70}%` }} />
                </div>
              </div>
            </div>
          </div>

          <div className="pt-6 border-t border-brand-lightBorder dark:border-brand-darkBorder/40">
            <div className="flex items-center space-x-2 text-xs font-extrabold text-brand-textPrimaryLight dark:text-brand-textPrimaryDark">
              <CheckCircle2 className="h-4 w-4 text-emerald-500" />
              <span>Recommended Next Drill:</span>
            </div>
            <p className="text-[11px] text-brand-textSecondaryLight dark:text-brand-textSecondaryDark mt-1">
              Dynamic Programming & MongoDB Indexing optimization.
            </p>
          </div>
        </div>

      </div>

      {/* Main Grid: Categories on Left, Recent Activity on Right */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        
        {/* Categories (Left 2 cols) */}
        <div className="lg:col-span-2 space-y-6">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-black text-brand-textPrimaryLight dark:text-brand-textPrimaryDark flex items-center space-x-2">
              <span>Quick Mock Interview Tracks</span>
            </h3>
            <button 
              onClick={() => setShowCustomModal(true)}
              className="text-xs text-blue-600 dark:text-indigo-400 font-extrabold flex items-center space-x-1 hover:underline"
            >
              <PlusCircle className="h-3.5 w-3.5" />
              <span>Custom Role</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {categories.map((cat) => {
              const Icon = cat.icon;
              const isLaunching = (loadingInterview && startingTrack === cat.id) || localLaunchingId === cat.id;
              const isAnyLaunching = loadingInterview || localLaunchingId !== null;

              return (
                <div 
                  key={cat.id} 
                  onClick={() => !isAnyLaunching && handleStartCategory(cat)}
                  className={`glass-panel p-6 rounded-3xl flex flex-col justify-between h-56 theme-transition group cursor-pointer border border-brand-lightBorder dark:border-brand-darkBorder hover:border-blue-500/50 hover:shadow-xl hover:shadow-blue-500/10 hover:-translate-y-0.5 transition-all select-none ${
                    isLaunching ? 'ring-2 ring-blue-500 bg-blue-500/5' : ''
                  }`}
                >
                  <div>
                    <div className={`p-2.5 rounded-xl w-10 h-10 flex items-center justify-center mb-3 ${cat.color} group-hover:scale-105 transition-transform`}>
                      <Icon className="h-5 w-5" />
                    </div>
                    <h4 className="text-sm font-extrabold text-brand-textPrimaryLight dark:text-brand-textPrimaryDark group-hover:text-blue-500 dark:group-hover:text-indigo-400 transition-colors">
                      {cat.title}
                    </h4>
                    <p className="text-[11px] text-brand-textSecondaryLight dark:text-brand-textSecondaryDark leading-relaxed mt-2">
                      {cat.description}
                    </p>
                  </div>
                  <button
                    type="button"
                    disabled={isAnyLaunching}
                    onClick={(e) => {
                      e.stopPropagation();
                      handleStartCategory(cat);
                    }}
                    className={`mt-4 w-full py-2.5 px-4 rounded-xl text-xs font-black flex items-center justify-between transition-all shadow-md ${
                      isLaunching
                        ? 'bg-blue-600 text-white cursor-wait opacity-90'
                        : 'bg-blue-600 hover:bg-blue-500 active:bg-blue-700 text-white shadow-blue-600/25 group-hover:shadow-blue-600/40'
                    }`}
                  >
                    <span className="flex items-center space-x-2">
                      {isLaunching && <RefreshCw className="h-3.5 w-3.5 animate-spin" />}
                      <span>{isLaunching ? 'Launching Track...' : 'Launch Track'}</span>
                    </span>
                    <ArrowRight className={`h-3.5 w-3.5 transition-transform duration-200 ${
                      isLaunching ? 'opacity-0' : 'group-hover:translate-x-1'
                    }`} />
                  </button>
                </div>
              );
            })}

            {/* Custom Role Trigger Card */}
            <div 
              onClick={() => setShowCustomModal(true)}
              className="glass-panel p-6 rounded-3xl border-dashed border-2 border-brand-lightBorder dark:border-brand-darkBorder flex flex-col items-center justify-center text-center cursor-pointer hover:border-blue-600 hover:bg-blue-600/[0.02] h-56 theme-transition"
            >
              <PlusCircle className="h-8 w-8 text-slate-400 dark:text-slate-600 mb-2" />
              <h4 className="text-sm font-extrabold text-brand-textPrimaryLight dark:text-brand-textPrimaryDark">
                Custom Role Mock Interview
              </h4>
              <p className="text-[11px] text-brand-textSecondaryLight dark:text-brand-textSecondaryDark leading-relaxed mt-2 max-w-[200px]">
                Define any specific job profile or industry stack.
              </p>
            </div>
          </div>
        </div>

        {/* History (Right 1 col) */}
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-black text-brand-textPrimaryLight dark:text-brand-textPrimaryDark">
              Recent Activity
            </h3>
            <button
              onClick={fetchDashboardAnalytics}
              className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors"
            >
              <RefreshCw className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="glass-panel p-5 rounded-3xl space-y-3 theme-transition">
            {loading ? (
              [...Array(3)].map((_, i) => (
                <div key={i} className="h-12 w-full bg-slate-100 dark:bg-slate-900 rounded-xl animate-pulse" />
              ))
            ) : filteredHistory.length === 0 ? (
              <div className="text-center py-8">
                <Clock className="h-8 w-8 text-slate-400 dark:text-slate-600 mx-auto mb-2" />
                <p className="text-xs text-brand-textSecondaryLight dark:text-brand-textSecondaryDark font-bold">
                  No interview sessions yet
                </p>
                <p className="text-[10px] text-slate-400 mt-1">
                  Launch any track above to begin practicing.
                </p>
              </div>
            ) : (
              <div className="space-y-2.5 max-h-[360px] overflow-y-auto pr-1">
                {filteredHistory.map((item) => (
                  <div 
                    key={item.sessionId || item.id} 
                    onClick={() => item.status === 'COMPLETED' && onViewReport(item.sessionId || item.id)}
                    className={`flex items-center justify-between p-3 rounded-2xl border border-brand-lightBorder dark:border-brand-darkBorder/40 hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-all cursor-pointer ${
                      item.status === 'COMPLETED' ? '' : 'opacity-70'
                    }`}
                  >
                    <div>
                      <h5 className="text-xs font-black text-brand-textPrimaryLight dark:text-brand-textPrimaryDark truncate max-w-[140px]">
                        {item.role || item.jobTitle || 'Developer'}
                      </h5>
                      <span className="text-[9px] text-slate-400 uppercase tracking-widest font-extrabold">
                        {formatDate(item.date || item.createdAt)}
                      </span>
                    </div>

                    <div className="flex items-center space-x-2">
                      <span className={`text-[10px] font-black px-2 py-0.5 rounded-lg ${
                        (item.score || item.overallScore) >= 80 ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400' :
                        (item.score || item.overallScore) >= 60 ? 'bg-amber-500/10 text-amber-600 dark:text-amber-400' :
                        'bg-red-500/10 text-red-600 dark:text-red-400'
                      }`}>
                        {item.score || item.overallScore || 0}%
                      </span>
                      <ChevronRight className="h-3.5 w-3.5 text-slate-400" />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

      </div>

      {/* Custom Role Modal */}
      {showCustomModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-fadeIn">
          <div className="glass-panel p-8 rounded-3xl w-full max-w-md shadow-2xl relative">
            <h3 className="text-base font-black text-brand-textPrimaryLight dark:text-brand-textPrimaryDark mb-1">
              Custom Role Mock Interview
            </h3>
            <p className="text-xs text-brand-textSecondaryLight dark:text-brand-textSecondaryDark mb-6 leading-relaxed">
              Enter any engineering or management role title (e.g. Cloud Architect, DevOps Engineer, Golang Specialist) to let Gemini AI dynamically craft adaptive questions.
            </p>

            <form onSubmit={handleCustomRoleSubmit} className="space-y-4">
              <div>
                <label className="text-[10px] uppercase font-extrabold text-brand-textSecondaryLight dark:text-brand-textSecondaryDark tracking-wider block mb-1.5">
                  Job Role Title
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Python Machine Learning Engineer"
                  value={customRole}
                  onChange={(e) => setCustomRole(e.target.value)}
                  className="w-full bg-slate-100 dark:bg-slate-900 border border-brand-lightBorder dark:border-brand-darkBorder rounded-2xl py-3 px-4 text-xs font-bold focus:outline-none focus:border-blue-600 text-brand-textPrimaryLight dark:text-brand-textPrimaryDark"
                />
              </div>

              <div className="flex space-x-2 pt-2 justify-end">
                <button
                  type="button"
                  onClick={() => setShowCustomModal(false)}
                  className="bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 font-bold py-2.5 px-4 rounded-xl text-xs"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2.5 px-5 rounded-xl text-xs flex items-center space-x-1"
                >
                  <span>Start Interview</span>
                  <Play className="h-3 w-3 fill-white" />
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
