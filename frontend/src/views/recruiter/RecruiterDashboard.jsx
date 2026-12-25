import React, { useState, useEffect } from 'react';
import axios from 'axios';
import FeedbackReport from '../candidate/FeedbackReport';
import { 
  Search, Compass, ShieldAlert, Award, FileText, CheckCircle, 
  Eye, Calendar, RefreshCw, X, ChevronDown, Download, ShieldCheck, 
  Briefcase, Send, PlusCircle, CheckCircle2, Clock, UserCheck, 
  AlertCircle, Edit3, Trash2
} from 'lucide-react';

export default function RecruiterDashboard() {
  const [activeTab, setActiveTab] = useState('evaluations'); // 'evaluations', 'jobs', 'invitations'
  const [sessions, setSessions] = useState([]);
  const [jobs, setJobs] = useState([]);
  const [invitations, setInvitations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  // Search, filter, and sorting states for evaluations
  const [searchQuery, setSearchQuery] = useState('');
  const [jobFilter, setJobFilter] = useState('ALL');
  const [sortField, setSortField] = useState('overallScore');
  const [sortAsc, setSortAsc] = useState(false);

  // Report Modal states
  const [selectedSessionId, setSelectedSessionId] = useState(null);
  const [reportData, setReportData] = useState(null);
  const [loadingReport, setLoadingReport] = useState(false);

  // Job Modal State
  const [showJobModal, setShowJobModal] = useState(false);
  const [newJob, setNewJob] = useState({
    title: '',
    department: '',
    description: '',
    requiredSkills: '',
    experienceYears: 2
  });

  // Invite Modal State
  const [showInviteModal, setShowInviteModal] = useState(false);
  const [inviteForm, setInviteForm] = useState({
    candidateEmail: '',
    candidateName: '',
    jobId: '',
    jobTitle: '',
    interviewType: 'TECHNICAL',
    difficulty: 'MEDIUM',
    durationMinutes: 20
  });

  // Status Update Modal State
  const [selectedInvitation, setSelectedInvitation] = useState(null);
  const [newStatus, setNewStatus] = useState('SHORTLISTED');
  const [statusNotes, setStatusNotes] = useState('');
  const [submittingAction, setSubmittingAction] = useState(false);

  const fetchData = async () => {
    setLoading(true);
    setError('');
    try {
      const [sessionsRes, jobsRes, invRes] = await Promise.all([
        axios.get('http://localhost:8080/api/interviews/all').catch(() => ({ data: [] })),
        axios.get('http://localhost:8080/api/recruiter/jobs').catch(() => ({ data: [] })),
        axios.get('http://localhost:8080/api/recruiter/invitations').catch(() => ({ data: [] }))
      ]);
      setSessions(sessionsRes.data || []);
      setJobs(jobsRes.data || []);
      setInvitations(invRes.data || []);
    } catch (err) {
      console.error(err);
      setError('Failed to load recruiter administrative records.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const openReportModal = async (sessionId) => {
    setSelectedSessionId(sessionId);
    setLoadingReport(true);
    setReportData(null);
    try {
      const response = await axios.get(`http://localhost:8080/api/interviews/${sessionId}/report`);
      setReportData(response.data);
    } catch (err) {
      console.error("Modal report query failed:", err);
      alert("Could not load candidate evaluation card.");
    } finally {
      setLoadingReport(false);
    }
  };

  const closeReportModal = () => {
    setSelectedSessionId(null);
    setReportData(null);
  };

  const handleCreateJob = async (e) => {
    e.preventDefault();
    if (!newJob.title) return;
    setSubmittingAction(true);
    try {
      const skillsArray = newJob.requiredSkills.split(',').map(s => s.trim()).filter(Boolean);
      await axios.post('http://localhost:8080/api/recruiter/jobs', {
        ...newJob,
        requiredSkills: skillsArray
      });
      setShowJobModal(false);
      setNewJob({ title: '', department: '', description: '', requiredSkills: '', experienceYears: 2 });
      fetchData();
    } catch (err) {
      alert(err.response?.data?.error || 'Failed to create job posting');
    } finally {
      setSubmittingAction(false);
    }
  };

  const handleCloseJob = async (jobId) => {
    if (!window.confirm('Are you sure you want to close this job listing?')) return;
    try {
      await axios.post(`http://localhost:8080/api/recruiter/jobs/${jobId}/close`);
      fetchData();
    } catch (err) {
      alert('Failed to close job listing');
    }
  };

  const handleSendInvite = async (e) => {
    e.preventDefault();
    if (!inviteForm.candidateEmail) return;
    setSubmittingAction(true);
    try {
      await axios.post('http://localhost:8080/api/recruiter/invite', inviteForm);
      setShowInviteModal(false);
      setInviteForm({
        candidateEmail: '',
        candidateName: '',
        jobId: '',
        jobTitle: '',
        interviewType: 'TECHNICAL',
        difficulty: 'MEDIUM',
        durationMinutes: 20
      });
      fetchData();
    } catch (err) {
      alert(err.response?.data?.error || 'Failed to dispatch interview invitation');
    } finally {
      setSubmittingAction(false);
    }
  };

  const handleUpdateStatus = async (e) => {
    e.preventDefault();
    if (!selectedInvitation) return;
    setSubmittingAction(true);
    try {
      await axios.patch(`http://localhost:8080/api/recruiter/invitations/${selectedInvitation.id}/status`, {
        status: newStatus,
        notes: statusNotes
      });
      setSelectedInvitation(null);
      fetchData();
    } catch (err) {
      alert(err.response?.data?.error || 'Failed to update candidate status');
    } finally {
      setSubmittingAction(false);
    }
  };

  const handleExportCSV = async () => {
    try {
      const response = await axios.get('http://localhost:8080/api/analytics/export', { responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `recruiter_evaluation_report_${new Date().toISOString().slice(0, 10)}.csv`);
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (err) {
      console.error(err);
      alert('CSV Export failed');
    }
  };

  // Filtered Sessions
  const filteredSessions = sessions.filter(session => {
    const matchesSearch = 
      (session.candidateName || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
      (session.jobTitle || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
      (session.techStack || '').toLowerCase().includes(searchQuery.toLowerCase());
      
    const matchesJob = jobFilter === 'ALL' || session.jobTitle === jobFilter;
    return matchesSearch && matchesJob;
  });

  const sortedSessions = [...filteredSessions].sort((a, b) => {
    let valA = a[sortField];
    let valB = b[sortField];
    if (valA === null) valA = -1;
    if (valB === null) valB = -1;
    if (valA < valB) return sortAsc ? -1 : 1;
    if (valA > valB) return sortAsc ? 1 : -1;
    return 0;
  });

  const uniqueJobs = ['ALL', ...new Set(sessions.map(s => s.jobTitle).filter(Boolean))];
  const completedSessions = sessions.filter(s => s.status === 'COMPLETED');
  const totalEvaluated = completedSessions.length;
  const averageScore = totalEvaluated > 0
    ? Math.round(completedSessions.reduce((acc, curr) => acc + (curr.overallScore || 0), 0) / totalEvaluated)
    : 0;

  return (
    <div className="space-y-8 px-4 theme-transition animate-fadeIn">
      
      {/* Recruiter Header */}
      <div className="glass-panel p-8 rounded-3xl relative overflow-hidden flex flex-col md:flex-row items-start md:items-center justify-between theme-transition">
        <div className="absolute top-0 right-0 w-[30%] h-full bg-gradient-to-l from-blue-500/10 to-transparent pointer-events-none" />
        <div>
          <span className="text-[10px] font-extrabold uppercase tracking-wider text-blue-600 bg-blue-500/10 py-1 px-3 rounded-full mb-3 inline-block">
            Enterprise Talent Suite
          </span>
          <h2 className="text-3xl font-black tracking-tight text-brand-textPrimaryLight dark:text-brand-textPrimaryDark mb-1.5">
            Recruiter Command Cockpit
          </h2>
          <p className="text-brand-textSecondaryLight dark:text-brand-textSecondaryDark text-xs sm:text-sm max-w-xl leading-relaxed">
            Create job requisitions, issue interview invitations, inspect objective candidate evaluation transcripts, and update hiring pipeline workflows.
          </p>
        </div>

        <div className="flex items-center space-x-3 mt-4 md:mt-0">
          <button
            onClick={handleExportCSV}
            className="flex items-center space-x-1.5 bg-white dark:bg-slate-900 border border-brand-lightBorder dark:border-brand-darkBorder text-brand-textPrimaryLight dark:text-brand-textPrimaryDark py-2.5 px-4 rounded-2xl text-xs hover:bg-slate-50 dark:hover:bg-slate-800 transition-all font-bold shadow-sm"
          >
            <Download className="h-4 w-4" />
            <span>Export CSV</span>
          </button>

          <button
            onClick={fetchData}
            disabled={loading}
            className="flex items-center space-x-2 bg-blue-600 hover:bg-blue-700 text-white py-2.5 px-4 rounded-2xl text-xs font-bold transition-all disabled:opacity-50 shadow-md shadow-blue-600/10"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="glass-panel p-6 rounded-3xl flex flex-col justify-between theme-transition">
          <div className="flex items-center justify-between">
            <span className="text-xs uppercase font-extrabold tracking-wider text-brand-textSecondaryLight dark:text-brand-textSecondaryDark">
              Candidates Evaluated
            </span>
            <div className="bg-blue-500/10 text-blue-600 p-2.5 rounded-xl"><FileText className="h-5 w-5" /></div>
          </div>
          <div className="mt-4">
            <div className="text-3xl font-black text-brand-textPrimaryLight dark:text-brand-textPrimaryDark">{totalEvaluated}</div>
            <p className="text-[10px] text-brand-textSecondaryLight dark:text-brand-textSecondaryDark mt-1">Total interview sessions: {sessions.length}</p>
          </div>
        </div>

        <div className="glass-panel p-6 rounded-3xl flex flex-col justify-between theme-transition">
          <div className="flex items-center justify-between">
            <span className="text-xs uppercase font-extrabold tracking-wider text-brand-textSecondaryLight dark:text-brand-textSecondaryDark">
              Active Job Postings
            </span>
            <div className="bg-purple-500/10 text-purple-600 p-2.5 rounded-xl"><Briefcase className="h-5 w-5" /></div>
          </div>
          <div className="mt-4">
            <div className="text-3xl font-black text-brand-textPrimaryLight dark:text-brand-textPrimaryDark">{jobs.filter(j => j.status === 'ACTIVE').length}</div>
            <p className="text-[10px] text-brand-textSecondaryLight dark:text-brand-textSecondaryDark mt-1">Total posted: {jobs.length}</p>
          </div>
        </div>

        <div className="glass-panel p-6 rounded-3xl flex flex-col justify-between theme-transition">
          <div className="flex items-center justify-between">
            <span className="text-xs uppercase font-extrabold tracking-wider text-brand-textSecondaryLight dark:text-brand-textSecondaryDark">
              Invitations Sent
            </span>
            <div className="bg-emerald-500/10 text-emerald-600 p-2.5 rounded-xl"><Send className="h-5 w-5" /></div>
          </div>
          <div className="mt-4">
            <div className="text-3xl font-black text-brand-textPrimaryLight dark:text-brand-textPrimaryDark">{invitations.length}</div>
            <p className="text-[10px] text-emerald-500 font-bold mt-1">Completed: {invitations.filter(i => i.status === 'COMPLETED').length}</p>
          </div>
        </div>
      </div>

      {/* Tabs Selector */}
      <div className="flex items-center space-x-2 border-b border-brand-lightBorder dark:border-brand-darkBorder/60 pb-3">
        <button
          onClick={() => setActiveTab('evaluations')}
          className={`py-2 px-4 rounded-2xl text-xs font-black transition-all ${
            activeTab === 'evaluations'
              ? 'bg-blue-600 text-white shadow-md shadow-blue-600/10'
              : 'text-brand-textSecondaryLight dark:text-brand-textSecondaryDark hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          Candidate Evaluations ({sessions.length})
        </button>

        <button
          onClick={() => setActiveTab('jobs')}
          className={`py-2 px-4 rounded-2xl text-xs font-black transition-all ${
            activeTab === 'jobs'
              ? 'bg-blue-600 text-white shadow-md shadow-blue-600/10'
              : 'text-brand-textSecondaryLight dark:text-brand-textSecondaryDark hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          Job Postings ({jobs.length})
        </button>

        <button
          onClick={() => setActiveTab('invitations')}
          className={`py-2 px-4 rounded-2xl text-xs font-black transition-all ${
            activeTab === 'invitations'
              ? 'bg-blue-600 text-white shadow-md shadow-blue-600/10'
              : 'text-brand-textSecondaryLight dark:text-brand-textSecondaryDark hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          Candidate Invitations ({invitations.length})
        </button>
      </div>

      {/* Tab 1: Evaluations */}
      {activeTab === 'evaluations' && (
        <div className="space-y-6">
          {/* Search & Filters */}
          <div className="glass-panel p-4 rounded-3xl flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 theme-transition">
            <div className="relative flex-grow max-w-md">
              <Search className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
              <input
                type="text"
                placeholder="Search candidate name, tech stack, or job title..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-brand-lightBorder dark:border-brand-darkBorder text-xs text-brand-textPrimaryLight dark:text-brand-textPrimaryDark outline-none focus:border-blue-600"
              />
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <select
                value={jobFilter}
                onChange={(e) => setJobFilter(e.target.value)}
                className="bg-slate-50 dark:bg-slate-900 border border-brand-lightBorder dark:border-brand-darkBorder text-brand-textPrimaryLight dark:text-brand-textPrimaryDark py-2 px-3 rounded-2xl text-xs outline-none focus:border-blue-600"
              >
                {uniqueJobs.map((job) => (
                  <option key={job} value={job}>
                    Job: {job === 'ALL' ? 'All Roles' : job}
                  </option>
                ))}
              </select>

              <select
                value={`${sortField}-${sortAsc}`}
                onChange={(e) => {
                  const [field, asc] = e.target.value.split('-');
                  setSortField(field);
                  setSortAsc(asc === 'true');
                }}
                className="bg-slate-50 dark:bg-slate-900 border border-brand-lightBorder dark:border-brand-darkBorder text-brand-textPrimaryLight dark:text-brand-textPrimaryDark py-2 px-3 rounded-2xl text-xs outline-none focus:border-blue-600"
              >
                <option value="overallScore-false">Score: High to Low</option>
                <option value="overallScore-true">Score: Low to High</option>
                <option value="createdAt-false">Date: Newest First</option>
                <option value="createdAt-true">Date: Oldest First</option>
              </select>
            </div>
          </div>

          {/* Evaluations Table */}
          <div className="glass-panel rounded-3xl overflow-hidden border border-brand-lightBorder dark:border-brand-darkBorder/60 theme-transition">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-100/60 dark:bg-slate-900/60 text-slate-500 uppercase tracking-wider text-[10px] font-black border-b border-brand-lightBorder dark:border-brand-darkBorder">
                    <th className="py-3 px-4">Candidate</th>
                    <th className="py-3 px-4">Target Job</th>
                    <th className="py-3 px-4">Tech Stack</th>
                    <th className="py-3 px-4">AI Score</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4">Date</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-brand-lightBorder dark:divide-brand-darkBorder/40">
                  {sortedSessions.length === 0 ? (
                    <tr>
                      <td colSpan="7" className="py-8 text-center text-slate-400">
                        No candidate evaluation records match.
                      </td>
                    </tr>
                  ) : (
                    sortedSessions.map((session) => (
                      <tr key={session.sessionId || session.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors">
                        <td className="py-3 px-4 font-bold text-brand-textPrimaryLight dark:text-brand-textPrimaryDark">
                          {session.candidateName || 'Candidate'}
                        </td>
                        <td className="py-3 px-4 font-medium text-brand-textSecondaryLight dark:text-brand-textSecondaryDark">
                          {session.jobTitle}
                        </td>
                        <td className="py-3 px-4 text-slate-500 truncate max-w-[150px]">
                          {session.techStack}
                        </td>
                        <td className="py-3 px-4 font-black">
                          <span className={`px-2 py-0.5 rounded-lg text-[10px] ${
                            (session.overallScore || 0) >= 80 ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400' :
                            (session.overallScore || 0) >= 60 ? 'bg-amber-500/10 text-amber-600 dark:text-amber-400' :
                            'bg-red-500/10 text-red-600 dark:text-red-400'
                          }`}>
                            {session.overallScore != null ? `${session.overallScore}%` : 'In Progress'}
                          </span>
                        </td>
                        <td className="py-3 px-4">
                          <span className={`px-2 py-0.5 rounded-full text-[9px] font-black ${
                            session.status === 'COMPLETED' ? 'bg-emerald-500/10 text-emerald-600' : 'bg-blue-500/10 text-blue-600'
                          }`}>
                            {session.status}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-slate-400 text-[11px]">
                          {new Date(session.createdAt || Date.now()).toLocaleDateString()}
                        </td>
                        <td className="py-3 px-4 text-right">
                          <button
                            onClick={() => openReportModal(session.sessionId || session.id)}
                            className="bg-blue-600/10 hover:bg-blue-600 text-blue-600 hover:text-white px-3 py-1 rounded-xl font-bold transition-all inline-flex items-center space-x-1"
                          >
                            <Eye className="h-3.5 w-3.5" />
                            <span>Transcript</span>
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Tab 2: Job Postings */}
      {activeTab === 'jobs' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-black text-brand-textPrimaryLight dark:text-brand-textPrimaryDark">
              Active Job Requisitions
            </h3>
            <button
              onClick={() => setShowJobModal(true)}
              className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded-2xl text-xs flex items-center space-x-1.5 shadow-md shadow-blue-600/10"
            >
              <PlusCircle className="h-4 w-4" />
              <span>Create Job Requisition</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {jobs.length === 0 ? (
              <div className="col-span-full py-12 text-center glass-panel rounded-3xl">
                <Briefcase className="h-10 w-10 text-slate-400 mx-auto mb-3" />
                <h4 className="text-sm font-bold text-brand-textPrimaryLight dark:text-brand-textPrimaryDark">No job requisitions created</h4>
                <p className="text-xs text-brand-textSecondaryLight dark:text-brand-textSecondaryDark mt-1">Click "Create Job Requisition" to publish an opening.</p>
              </div>
            ) : (
              jobs.map((job) => (
                <div key={job.id} className="glass-panel p-5 rounded-3xl flex flex-col justify-between theme-transition">
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className={`px-2 py-0.5 rounded-full text-[9px] font-black ${
                        job.status === 'ACTIVE' ? 'bg-emerald-500/10 text-emerald-600' : 'bg-slate-500/10 text-slate-500'
                      }`}>
                        {job.status}
                      </span>
                      <span className="text-[10px] text-slate-400">{job.department || 'Engineering'}</span>
                    </div>
                    <h4 className="text-sm font-black text-brand-textPrimaryLight dark:text-brand-textPrimaryDark mb-1">
                      {job.title}
                    </h4>
                    <p className="text-xs text-brand-textSecondaryLight dark:text-brand-textSecondaryDark line-clamp-2 mb-3">
                      {job.description || 'No description provided.'}
                    </p>
                    <div className="flex flex-wrap gap-1 mb-3">
                      {(job.requiredSkills || []).map((sk, i) => (
                        <span key={i} className="px-2 py-0.5 rounded-lg bg-blue-500/5 text-blue-600 dark:text-indigo-400 text-[10px] font-bold">
                          {sk}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="pt-3 border-t border-brand-lightBorder dark:border-brand-darkBorder/40 flex items-center justify-between text-xs">
                    <span className="text-slate-400 text-[10px]">Exp: {job.experienceYears}y</span>
                    {job.status === 'ACTIVE' && (
                      <button
                        onClick={() => handleCloseJob(job.id)}
                        className="text-red-500 hover:text-red-700 font-bold text-[11px]"
                      >
                        Close Listing
                      </button>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* Tab 3: Candidate Invitations */}
      {activeTab === 'invitations' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-black text-brand-textPrimaryLight dark:text-brand-textPrimaryDark">
              Candidate Interview Invitations
            </h3>
            <button
              onClick={() => setShowInviteModal(true)}
              className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded-2xl text-xs flex items-center space-x-1.5 shadow-md shadow-blue-600/10"
            >
              <Send className="h-4 w-4" />
              <span>Invite Candidate</span>
            </button>
          </div>

          <div className="glass-panel rounded-3xl overflow-hidden border border-brand-lightBorder dark:border-brand-darkBorder/60 theme-transition">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-100/60 dark:bg-slate-900/60 text-slate-500 uppercase tracking-wider text-[10px] font-black border-b border-brand-lightBorder dark:border-brand-darkBorder">
                    <th className="py-3 px-4">Candidate Email</th>
                    <th className="py-3 px-4">Candidate Name</th>
                    <th className="py-3 px-4">Assigned Role</th>
                    <th className="py-3 px-4">Difficulty</th>
                    <th className="py-3 px-4">Workflow Status</th>
                    <th className="py-3 px-4">Notes</th>
                    <th className="py-3 px-4 text-right">Update Workflow</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-brand-lightBorder dark:divide-brand-darkBorder/40">
                  {invitations.length === 0 ? (
                    <tr>
                      <td colSpan="7" className="py-8 text-center text-slate-400">
                        No invitations sent yet. Click "Invite Candidate" to invite applicants.
                      </td>
                    </tr>
                  ) : (
                    invitations.map((inv) => (
                      <tr key={inv.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors">
                        <td className="py-3 px-4 font-bold text-brand-textPrimaryLight dark:text-brand-textPrimaryDark">
                          {inv.candidateEmail}
                        </td>
                        <td className="py-3 px-4 text-brand-textSecondaryLight dark:text-brand-textSecondaryDark">
                          {inv.candidateName || 'N/A'}
                        </td>
                        <td className="py-3 px-4 font-medium text-slate-700 dark:text-slate-300">
                          {inv.jobTitle}
                        </td>
                        <td className="py-3 px-4 text-[10px] uppercase font-bold text-slate-500">
                          {inv.difficulty}
                        </td>
                        <td className="py-3 px-4">
                          <span className={`px-2.5 py-0.5 rounded-full text-[9px] font-black ${
                            inv.status === 'SHORTLISTED' ? 'bg-emerald-500/10 text-emerald-600' :
                            inv.status === 'OFFERED' ? 'bg-purple-500/10 text-purple-600' :
                            inv.status === 'REJECTED' ? 'bg-red-500/10 text-red-600' :
                            'bg-amber-500/10 text-amber-600'
                          }`}>
                            {inv.status}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-slate-400 truncate max-w-[150px]">
                          {inv.notes || '—'}
                        </td>
                        <td className="py-3 px-4 text-right">
                          <button
                            onClick={() => {
                              setSelectedInvitation(inv);
                              setNewStatus(inv.status);
                              setStatusNotes(inv.notes || '');
                            }}
                            className="bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-200 px-3 py-1 rounded-xl font-bold transition-all inline-flex items-center space-x-1"
                          >
                            <Edit3 className="h-3 w-3" />
                            <span>Status</span>
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Create Job Requisition Modal */}
      {showJobModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-fadeIn">
          <div className="glass-panel p-8 rounded-3xl w-full max-w-lg shadow-2xl relative">
            <button
              onClick={() => setShowJobModal(false)}
              className="absolute top-5 right-5 text-slate-400 hover:text-slate-600"
            >
              <X className="h-5 w-5" />
            </button>
            <h3 className="text-base font-black text-brand-textPrimaryLight dark:text-brand-textPrimaryDark mb-1">
              Create Job Requisition
            </h3>
            <p className="text-xs text-brand-textSecondaryLight dark:text-brand-textSecondaryDark mb-6">
              Publish an open position with required skills and experience.
            </p>

            <form onSubmit={handleCreateJob} className="space-y-4">
              <div>
                <label className="text-[10px] uppercase font-bold text-slate-500 block mb-1">Job Title</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Senior Java Backend Engineer"
                  value={newJob.title}
                  onChange={(e) => setNewJob({ ...newJob, title: e.target.value })}
                  className="w-full bg-slate-100 dark:bg-slate-900 border border-brand-lightBorder dark:border-brand-darkBorder rounded-2xl p-2.5 text-xs text-brand-textPrimaryLight dark:text-brand-textPrimaryDark outline-none focus:border-blue-600"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[10px] uppercase font-bold text-slate-500 block mb-1">Department</label>
                  <input
                    type="text"
                    placeholder="e.g. Engineering"
                    value={newJob.department}
                    onChange={(e) => setNewJob({ ...newJob, department: e.target.value })}
                    className="w-full bg-slate-100 dark:bg-slate-900 border border-brand-lightBorder dark:border-brand-darkBorder rounded-2xl p-2.5 text-xs text-brand-textPrimaryLight dark:text-brand-textPrimaryDark outline-none focus:border-blue-600"
                  />
                </div>
                <div>
                  <label className="text-[10px] uppercase font-bold text-slate-500 block mb-1">Min Experience (Years)</label>
                  <input
                    type="number"
                    min="0"
                    max="20"
                    value={newJob.experienceYears}
                    onChange={(e) => setNewJob({ ...newJob, experienceYears: parseInt(e.target.value) || 0 })}
                    className="w-full bg-slate-100 dark:bg-slate-900 border border-brand-lightBorder dark:border-brand-darkBorder rounded-2xl p-2.5 text-xs text-brand-textPrimaryLight dark:text-brand-textPrimaryDark outline-none focus:border-blue-600"
                  />
                </div>
              </div>

              <div>
                <label className="text-[10px] uppercase font-bold text-slate-500 block mb-1">Required Skills (Comma-separated)</label>
                <input
                  type="text"
                  placeholder="Java, Spring Boot, MongoDB, Docker, REST"
                  value={newJob.requiredSkills}
                  onChange={(e) => setNewJob({ ...newJob, requiredSkills: e.target.value })}
                  className="w-full bg-slate-100 dark:bg-slate-900 border border-brand-lightBorder dark:border-brand-darkBorder rounded-2xl p-2.5 text-xs text-brand-textPrimaryLight dark:text-brand-textPrimaryDark outline-none focus:border-blue-600"
                />
              </div>

              <div>
                <label className="text-[10px] uppercase font-bold text-slate-500 block mb-1">Job Description</label>
                <textarea
                  rows="3"
                  placeholder="Describe key responsibilities and expectations..."
                  value={newJob.description}
                  onChange={(e) => setNewJob({ ...newJob, description: e.target.value })}
                  className="w-full bg-slate-100 dark:bg-slate-900 border border-brand-lightBorder dark:border-brand-darkBorder rounded-2xl p-2.5 text-xs text-brand-textPrimaryLight dark:text-brand-textPrimaryDark outline-none focus:border-blue-600"
                />
              </div>

              <div className="flex justify-end space-x-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowJobModal(false)}
                  className="bg-slate-100 dark:bg-slate-800 py-2 px-4 rounded-xl text-xs font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submittingAction}
                  className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-5 rounded-xl text-xs flex items-center space-x-1"
                >
                  <span>Publish Job</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Invite Candidate Modal */}
      {showInviteModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-fadeIn">
          <div className="glass-panel p-8 rounded-3xl w-full max-w-md shadow-2xl relative">
            <button
              onClick={() => setShowInviteModal(false)}
              className="absolute top-5 right-5 text-slate-400 hover:text-slate-600"
            >
              <X className="h-5 w-5" />
            </button>
            <h3 className="text-base font-black text-brand-textPrimaryLight dark:text-brand-textPrimaryDark mb-1">
              Invite Candidate to Interview
            </h3>
            <p className="text-xs text-brand-textSecondaryLight dark:text-brand-textSecondaryDark mb-6">
              Send an AI-powered interview link with customized difficulty.
            </p>

            <form onSubmit={handleSendInvite} className="space-y-4">
              <div>
                <label className="text-[10px] uppercase font-bold text-slate-500 block mb-1">Candidate Email</label>
                <input
                  type="email"
                  required
                  placeholder="candidate@example.com"
                  value={inviteForm.candidateEmail}
                  onChange={(e) => setInviteForm({ ...inviteForm, candidateEmail: e.target.value })}
                  className="w-full bg-slate-100 dark:bg-slate-900 border border-brand-lightBorder dark:border-brand-darkBorder rounded-2xl p-2.5 text-xs text-brand-textPrimaryLight dark:text-brand-textPrimaryDark outline-none focus:border-blue-600"
                />
              </div>

              <div>
                <label className="text-[10px] uppercase font-bold text-slate-500 block mb-1">Candidate Name</label>
                <input
                  type="text"
                  placeholder="e.g. Sarah Connor"
                  value={inviteForm.candidateName}
                  onChange={(e) => setInviteForm({ ...inviteForm, candidateName: e.target.value })}
                  className="w-full bg-slate-100 dark:bg-slate-900 border border-brand-lightBorder dark:border-brand-darkBorder rounded-2xl p-2.5 text-xs text-brand-textPrimaryLight dark:text-brand-textPrimaryDark outline-none focus:border-blue-600"
                />
              </div>

              <div>
                <label className="text-[10px] uppercase font-bold text-slate-500 block mb-1">Target Job Title</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Frontend React Engineer"
                  value={inviteForm.jobTitle}
                  onChange={(e) => setInviteForm({ ...inviteForm, jobTitle: e.target.value })}
                  className="w-full bg-slate-100 dark:bg-slate-900 border border-brand-lightBorder dark:border-brand-darkBorder rounded-2xl p-2.5 text-xs text-brand-textPrimaryLight dark:text-brand-textPrimaryDark outline-none focus:border-blue-600"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[10px] uppercase font-bold text-slate-500 block mb-1">Difficulty</label>
                  <select
                    value={inviteForm.difficulty}
                    onChange={(e) => setInviteForm({ ...inviteForm, difficulty: e.target.value })}
                    className="w-full bg-slate-100 dark:bg-slate-900 border border-brand-lightBorder dark:border-brand-darkBorder rounded-2xl p-2 text-xs text-brand-textPrimaryLight dark:text-brand-textPrimaryDark"
                  >
                    <option value="EASY">Easy</option>
                    <option value="MEDIUM">Medium</option>
                    <option value="HARD">Hard</option>
                    <option value="ADAPTIVE">Adaptive</option>
                  </select>
                </div>
                <div>
                  <label className="text-[10px] uppercase font-bold text-slate-500 block mb-1">Type</label>
                  <select
                    value={inviteForm.interviewType}
                    onChange={(e) => setInviteForm({ ...inviteForm, interviewType: e.target.value })}
                    className="w-full bg-slate-100 dark:bg-slate-900 border border-brand-lightBorder dark:border-brand-darkBorder rounded-2xl p-2 text-xs text-brand-textPrimaryLight dark:text-brand-textPrimaryDark"
                  >
                    <option value="TECHNICAL">Technical</option>
                    <option value="HR">HR & Behavioral</option>
                    <option value="MIXED">Mixed</option>
                  </select>
                </div>
              </div>

              <div className="flex justify-end space-x-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowInviteModal(false)}
                  className="bg-slate-100 dark:bg-slate-800 py-2 px-4 rounded-xl text-xs font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submittingAction}
                  className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-5 rounded-xl text-xs flex items-center space-x-1"
                >
                  <span>Dispatch Invite</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Candidate Status Update Modal */}
      {selectedInvitation && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-fadeIn">
          <div className="glass-panel p-8 rounded-3xl w-full max-w-md shadow-2xl relative">
            <button
              onClick={() => setSelectedInvitation(null)}
              className="absolute top-5 right-5 text-slate-400 hover:text-slate-600"
            >
              <X className="h-5 w-5" />
            </button>
            <h3 className="text-base font-black text-brand-textPrimaryLight dark:text-brand-textPrimaryDark mb-1">
              Update Candidate Workflow
            </h3>
            <p className="text-xs text-brand-textSecondaryLight dark:text-brand-textSecondaryDark mb-6">
              Update pipeline status for {selectedInvitation.candidateEmail}
            </p>

            <form onSubmit={handleUpdateStatus} className="space-y-4">
              <div>
                <label className="text-[10px] uppercase font-bold text-slate-500 block mb-1">Pipeline Status</label>
                <select
                  value={newStatus}
                  onChange={(e) => setNewStatus(e.target.value)}
                  className="w-full bg-slate-100 dark:bg-slate-900 border border-brand-lightBorder dark:border-brand-darkBorder rounded-2xl p-2.5 text-xs text-brand-textPrimaryLight dark:text-brand-textPrimaryDark"
                >
                  <option value="PENDING">PENDING</option>
                  <option value="REVIEWING">REVIEWING</option>
                  <option value="SHORTLISTED">SHORTLISTED</option>
                  <option value="OFFERED">OFFERED</option>
                  <option value="REJECTED">REJECTED</option>
                </select>
              </div>

              <div>
                <label className="text-[10px] uppercase font-bold text-slate-500 block mb-1">Recruiter Feedback Notes</label>
                <textarea
                  rows="3"
                  placeholder="Add notes on strong points or follow-up interview schedule..."
                  value={statusNotes}
                  onChange={(e) => setStatusNotes(e.target.value)}
                  className="w-full bg-slate-100 dark:bg-slate-900 border border-brand-lightBorder dark:border-brand-darkBorder rounded-2xl p-2.5 text-xs text-brand-textPrimaryLight dark:text-brand-textPrimaryDark outline-none focus:border-blue-600"
                />
              </div>

              <div className="flex justify-end space-x-2 pt-2">
                <button
                  type="button"
                  onClick={() => setSelectedInvitation(null)}
                  className="bg-slate-100 dark:bg-slate-800 py-2 px-4 rounded-xl text-xs font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submittingAction}
                  className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-2 px-5 rounded-xl text-xs"
                >
                  <span>Update Workflow</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Report Modal */}
      {selectedSessionId && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-fadeIn">
          <div className="bg-white dark:bg-slate-900 rounded-3xl w-full max-w-4xl max-h-[90vh] overflow-y-auto p-6 relative shadow-2xl border border-brand-lightBorder dark:border-brand-darkBorder">
            <button
              onClick={closeReportModal}
              className="absolute top-5 right-5 p-2 rounded-xl text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-all z-10"
            >
              <X className="h-5 w-5" />
            </button>
            {loadingReport ? (
              <div className="py-20 text-center">
                <RefreshCw className="h-8 w-8 text-blue-600 dark:text-indigo-400 animate-spin mx-auto mb-4" />
                <span className="text-xs text-brand-textSecondaryLight font-bold">Compiling Candidate Evaluation Report...</span>
              </div>
            ) : reportData ? (
              <FeedbackReport report={reportData} onReset={closeReportModal} isRecruiterView={true} />
            ) : (
              <div className="p-8 text-center text-red-500 font-bold">Could not load report transcript.</div>
            )}
          </div>
        </div>
      )}

    </div>
  );
}
