import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { 
  FileText, Upload, Sparkles, CheckCircle, AlertTriangle, ArrowRight, 
  RefreshCw, Download, Briefcase, Award, TrendingUp, X, Check, HelpCircle,
  Layers, Search, FileCheck, ArrowUpRight
} from 'lucide-react';

export default function ResumeAnalyzer({ onBack }) {
  const [file, setFile] = useState(null);
  const [targetJobTitle, setTargetJobTitle] = useState('Full Stack Developer');
  const [targetJobDescription, setTargetJobDescription] = useState('');
  const [analyzing, setAnalyzing] = useState(false);
  const [analysisResult, setAnalysisResult] = useState(null);
  const [error, setError] = useState('');
  const [analysesHistory, setAnalysesHistory] = useState([]);
  const [loadingHistory, setLoadingHistory] = useState(true);
  const [activeTab, setActiveTab] = useState('upload'); // 'upload', 'results', 'history'

  useEffect(() => {
    fetchHistory();
  }, []);

  const fetchHistory = async () => {
    setLoadingHistory(true);
    try {
      const res = await axios.get('http://localhost:8080/api/resumes');
      setAnalysesHistory(res.data);
      if (res.data.length > 0 && !analysisResult) {
        setAnalysisResult(res.data[0]);
      }
    } catch (err) {
      console.error("Failed to load resume history:", err);
    } finally {
      setLoadingHistory(false);
    }
  };

  const handleFileChange = (e) => {
    const selected = e.target.files[0];
    if (selected) {
      const name = selected.name.toLowerCase();
      if (!name.endsWith('.pdf') && !name.endsWith('.docx')) {
        setError('Please upload a PDF or DOCX file format.');
        setFile(null);
        return;
      }
      if (selected.size > 10 * 1024 * 1024) {
        setError('File exceeds 10MB limit.');
        setFile(null);
        return;
      }
      setError('');
      setFile(selected);
    }
  };

  const handleAnalyze = async (e) => {
    e.preventDefault();
    if (!file) {
      setError('Please select a resume file to upload.');
      return;
    }

    setAnalyzing(true);
    setError('');

    const formData = new FormData();
    formData.append('file', file);
    formData.append('targetJobTitle', targetJobTitle);
    formData.append('targetJobDescription', targetJobDescription);

    try {
      const res = await axios.post('http://localhost:8080/api/resumes/analyze', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      setAnalysisResult(res.data);
      setActiveTab('results');
      fetchHistory();
    } catch (err) {
      console.error("Analysis failed:", err);
      setError(err.response?.data?.error || 'Document parsing and analysis failed. Please verify file integrity.');
    } finally {
      setAnalyzing(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const getScoreColor = (score) => {
    if (score >= 80) return 'text-emerald-500 stroke-emerald-500';
    if (score >= 60) return 'text-blue-500 stroke-blue-500';
    if (score >= 40) return 'text-amber-500 stroke-amber-500';
    return 'text-red-500 stroke-red-500';
  };

  return (
    <div className="w-full space-y-8 animate-fade-in">
      {/* Top Header */}
      <div className="glass-panel p-6 rounded-3xl flex flex-col md:flex-row justify-between items-start md:items-center gap-4 theme-transition">
        <div>
          <div className="flex items-center space-x-2 mb-1">
            <span className="text-[10px] font-extrabold uppercase tracking-widest px-2.5 py-1 rounded-full bg-blue-500/10 text-blue-600 dark:text-indigo-400">
              AI Resume Auditor & ATS Optimizer
            </span>
          </div>
          <h2 className="text-2xl font-extrabold text-brand-textPrimaryLight dark:text-brand-textPrimaryDark">
            Resume ATS Analysis
          </h2>
          <p className="text-xs text-brand-textSecondaryLight dark:text-brand-textSecondaryDark mt-0.5">
            Extract skills, compare against target job descriptions, calculate ATS match, and discover customized interview questions.
          </p>
        </div>

        <div className="flex items-center space-x-3">
          <div className="flex p-1 rounded-2xl bg-slate-100 dark:bg-slate-900 border border-brand-lightBorder dark:border-brand-darkBorder text-xs font-bold">
            <button
              onClick={() => setActiveTab('upload')}
              className={`px-3 py-1.5 rounded-xl transition-all ${activeTab === 'upload' ? 'bg-white dark:bg-brand-darkCard text-blue-600 dark:text-indigo-400 shadow-sm' : 'text-slate-500 dark:text-slate-400'}`}
            >
              Upload & Scan
            </button>
            <button
              onClick={() => setActiveTab('results')}
              disabled={!analysisResult}
              className={`px-3 py-1.5 rounded-xl transition-all ${activeTab === 'results' ? 'bg-white dark:bg-brand-darkCard text-blue-600 dark:text-indigo-400 shadow-sm' : !analysisResult ? 'opacity-40 cursor-not-allowed text-slate-400' : 'text-slate-500 dark:text-slate-400'}`}
            >
              Report View
            </button>
            <button
              onClick={() => setActiveTab('history')}
              className={`px-3 py-1.5 rounded-xl transition-all ${activeTab === 'history' ? 'bg-white dark:bg-brand-darkCard text-blue-600 dark:text-indigo-400 shadow-sm' : 'text-slate-500 dark:text-slate-400'}`}
            >
              History ({analysesHistory.length})
            </button>
          </div>
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-2xl bg-red-500/10 border border-red-500/20 text-red-600 dark:text-red-400 text-xs flex items-center space-x-2">
          <AlertTriangle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Tab 1: Upload Form */}
      {activeTab === 'upload' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-6 glass-panel p-6 rounded-3xl space-y-6 theme-transition">
            <div>
              <h3 className="text-base font-bold text-brand-textPrimaryLight dark:text-brand-textPrimaryDark mb-1">
                Upload Resume Document
              </h3>
              <p className="text-xs text-brand-textSecondaryLight dark:text-brand-textSecondaryDark">
                Upload your resume in PDF or DOCX format. Real document text will be parsed by Apache PDFBox/POI.
              </p>
            </div>

            <div className="border-2 border-dashed border-slate-300 dark:border-slate-700 hover:border-blue-500 dark:hover:border-indigo-400 rounded-3xl p-8 text-center cursor-pointer relative transition-all bg-slate-50/50 dark:bg-slate-900/30">
              <input
                type="file"
                accept=".pdf,.docx"
                onChange={handleFileChange}
                className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
              />
              <div className="flex flex-col items-center space-y-3">
                <div className="p-4 rounded-2xl bg-blue-500/10 text-blue-600 dark:text-indigo-400">
                  <Upload className="h-6 w-6" />
                </div>
                <div>
                  <p className="font-bold text-xs text-brand-textPrimaryLight dark:text-brand-textPrimaryDark">
                    {file ? file.name : "Drag & Drop or Click to Upload"}
                  </p>
                  <p className="text-[11px] text-brand-textSecondaryLight dark:text-brand-textSecondaryDark mt-0.5">
                    {file ? `${(file.size / 1024).toFixed(1)} KB` : "Supports PDF and DOCX files up to 10MB"}
                  </p>
                </div>
                {file && (
                  <span className="inline-flex items-center space-x-1 text-[11px] text-emerald-600 font-bold bg-emerald-500/10 py-1 px-3 rounded-full">
                    <CheckCircle className="h-3 w-3" />
                    <span>File Loaded</span>
                  </span>
                )}
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-brand-textPrimaryLight dark:text-brand-textPrimaryDark mb-1">
                  Target Job Title
                </label>
                <input
                  type="text"
                  value={targetJobTitle}
                  onChange={(e) => setTargetJobTitle(e.target.value)}
                  placeholder="e.g. Senior Java Developer, React Engineer"
                  className="w-full text-xs py-2.5 px-3.5 rounded-2xl bg-white dark:bg-brand-darkBg border border-brand-lightBorder dark:border-brand-darkBorder text-brand-textPrimaryLight dark:text-brand-textPrimaryDark focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-brand-textPrimaryLight dark:text-brand-textPrimaryDark mb-1">
                  Target Job Description (Optional but recommended)
                </label>
                <textarea
                  rows={5}
                  value={targetJobDescription}
                  onChange={(e) => setTargetJobDescription(e.target.value)}
                  placeholder="Paste the job description or required skills here to compute matching and missing keywords..."
                  className="w-full text-xs p-3.5 rounded-2xl bg-white dark:bg-brand-darkBg border border-brand-lightBorder dark:border-brand-darkBorder text-brand-textPrimaryLight dark:text-brand-textPrimaryDark focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                />
              </div>

              <button
                onClick={handleAnalyze}
                disabled={analyzing || !file}
                className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-bold py-3 px-4 rounded-2xl text-xs flex items-center justify-center space-x-2 transition-all shadow-md shadow-blue-600/10 disabled:opacity-50"
              >
                {analyzing ? (
                  <>
                    <RefreshCw className="h-4 w-4 animate-spin" />
                    <span>Parsing Document & Auditing ATS...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="h-4 w-4" />
                    <span>Analyze Resume & Calculate ATS Match</span>
                  </>
                )}
              </button>
            </div>
          </div>

          <div className="lg:col-span-6 space-y-6">
            <div className="glass-panel p-6 rounded-3xl theme-transition space-y-4">
              <h4 className="font-extrabold text-sm text-brand-textPrimaryLight dark:text-brand-textPrimaryDark flex items-center space-x-2">
                <FileCheck className="h-4 w-4 text-blue-600 dark:text-indigo-400" />
                <span>How the ATS Scanner Works</span>
              </h4>
              <div className="space-y-3 text-xs text-brand-textSecondaryLight dark:text-brand-textSecondaryDark leading-relaxed">
                <div className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-900/50 border border-brand-lightBorder dark:border-brand-darkBorder">
                  <p className="font-bold text-brand-textPrimaryLight dark:text-brand-textPrimaryDark mb-0.5">1. Text Extraction & Sanitization</p>
                  <p>Native parsing extracts text streams, stripping out complex multi-column distortions while honoring privacy.</p>
                </div>
                <div className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-900/50 border border-brand-lightBorder dark:border-brand-darkBorder">
                  <p className="font-bold text-brand-textPrimaryLight dark:text-brand-textPrimaryDark mb-0.5">2. Keyword & Skill Overlap</p>
                  <p>Identifies matching core competencies and flags critical skills required by recruiters that were omitted.</p>
                </div>
                <div className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-900/50 border border-brand-lightBorder dark:border-brand-darkBorder">
                  <p className="font-bold text-brand-textPrimaryLight dark:text-brand-textPrimaryDark mb-0.5">3. Metric-Driven Bullet Point Suggestions</p>
                  <p>Re-writes passive bullets using active impact metrics (e.g. latency reduced %, throughput scaled).</p>
                </div>
              </div>
            </div>

            {analysisResult && (
              <div className="glass-panel p-6 rounded-3xl theme-transition">
                <div className="flex items-center justify-between mb-4">
                  <span className="text-xs font-bold text-brand-textPrimaryLight dark:text-brand-textPrimaryDark">
                    Latest Scan Result: {analysisResult.fileName}
                  </span>
                  <button
                    onClick={() => setActiveTab('results')}
                    className="text-xs font-bold text-blue-600 dark:text-indigo-400 flex items-center space-x-1 hover:underline"
                  >
                    <span>View Full Report</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
                <div className="flex items-center space-x-4">
                  <div className="text-3xl font-extrabold text-blue-600 dark:text-indigo-400">
                    {analysisResult.atsScore}%
                  </div>
                  <p className="text-xs text-brand-textSecondaryLight dark:text-brand-textSecondaryDark line-clamp-2">
                    {analysisResult.overallSummary}
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Tab 2: Detailed Results View */}
      {activeTab === 'results' && analysisResult && (
        <div className="space-y-6">
          {/* Top Summary Bar */}
          <div className="glass-panel p-6 rounded-3xl grid grid-cols-1 md:grid-cols-12 gap-6 items-center theme-transition">
            {/* ATS Score Dial */}
            <div className="md:col-span-4 flex flex-col items-center justify-center p-4 border-b md:border-b-0 md:border-r border-brand-lightBorder dark:border-brand-darkBorder">
              <div className="relative w-32 h-32 flex items-center justify-center">
                <svg className="w-full h-full transform -rotate-90">
                  <circle
                    cx="64"
                    cy="64"
                    r="48"
                    className="stroke-slate-100 dark:stroke-slate-800 fill-transparent"
                    strokeWidth="8"
                  />
                  <circle
                    cx="64"
                    cy="64"
                    r="48"
                    className={`fill-transparent transition-all duration-1000 ${getScoreColor(analysisResult.atsScore)}`}
                    strokeWidth="8"
                    strokeDasharray={2 * Math.PI * 48}
                    strokeDashoffset={2 * Math.PI * 48 - (analysisResult.atsScore / 100) * (2 * Math.PI * 48)}
                    strokeLinecap="round"
                  />
                </svg>
                <div className="absolute flex flex-col items-center justify-center text-center">
                  <span className="text-2xl font-black text-brand-textPrimaryLight dark:text-brand-textPrimaryDark">
                    {analysisResult.atsScore}%
                  </span>
                  <span className="text-[9px] uppercase tracking-wider font-extrabold text-brand-textSecondaryLight dark:text-brand-textSecondaryDark">
                    ATS Match
                  </span>
                </div>
              </div>
              <p className="text-[11px] text-center text-brand-textSecondaryLight dark:text-brand-textSecondaryDark mt-2">
                Document: <strong className="text-brand-textPrimaryLight dark:text-brand-textPrimaryDark">{analysisResult.fileName}</strong>
              </p>
            </div>

            {/* Breakdown Bars & Summary */}
            <div className="md:col-span-8 space-y-4">
              <div>
                <h4 className="font-extrabold text-sm text-brand-textPrimaryLight dark:text-brand-textPrimaryDark">
                  Analysis for {analysisResult.targetJobTitle}
                </h4>
                <p className="text-xs text-brand-textSecondaryLight dark:text-brand-textSecondaryDark mt-1 leading-relaxed">
                  {analysisResult.overallSummary}
                </p>
              </div>

              {/* Sub-scores */}
              {analysisResult.atsBreakdown && (
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-900/50 border border-brand-lightBorder dark:border-brand-darkBorder text-center">
                    <span className="text-[10px] text-brand-textSecondaryLight dark:text-brand-textSecondaryDark uppercase font-extrabold">Keyword Match</span>
                    <p className="text-sm font-extrabold text-blue-600 dark:text-indigo-400 mt-0.5">{analysisResult.atsBreakdown.keywordScore || 80}%</p>
                  </div>
                  <div className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-900/50 border border-brand-lightBorder dark:border-brand-darkBorder text-center">
                    <span className="text-[10px] text-brand-textSecondaryLight dark:text-brand-textSecondaryDark uppercase font-extrabold">Format & Layout</span>
                    <p className="text-sm font-extrabold text-emerald-600 dark:text-emerald-400 mt-0.5">{analysisResult.atsBreakdown.formatScore || 85}%</p>
                  </div>
                  <div className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-900/50 border border-brand-lightBorder dark:border-brand-darkBorder text-center">
                    <span className="text-[10px] text-brand-textSecondaryLight dark:text-brand-textSecondaryDark uppercase font-extrabold">Experience Match</span>
                    <p className="text-sm font-extrabold text-purple-600 dark:text-purple-400 mt-0.5">{analysisResult.atsBreakdown.experienceScore || 75}%</p>
                  </div>
                  <div className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-900/50 border border-brand-lightBorder dark:border-brand-darkBorder text-center">
                    <span className="text-[10px] text-brand-textSecondaryLight dark:text-brand-textSecondaryDark uppercase font-extrabold">Skill Coverage</span>
                    <p className="text-sm font-extrabold text-amber-600 dark:text-amber-400 mt-0.5">{analysisResult.atsBreakdown.skillsScore || 80}%</p>
                  </div>
                </div>
              )}

              <div className="flex justify-end space-x-2 pt-2">
                <button
                  onClick={handlePrint}
                  className="px-3.5 py-1.5 rounded-xl border border-brand-lightBorder dark:border-brand-darkBorder text-xs font-bold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-all flex items-center space-x-1.5"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>Print Report</span>
                </button>
              </div>
            </div>
          </div>

          {/* Skill Matching Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Matching Skills */}
            <div className="glass-panel p-6 rounded-3xl theme-transition space-y-3">
              <h4 className="font-extrabold text-sm text-brand-textPrimaryLight dark:text-brand-textPrimaryDark flex items-center space-x-2">
                <span className="p-1.5 rounded-xl bg-emerald-500/10 text-emerald-600">
                  <Check className="h-4 w-4" />
                </span>
                <span>Matching Skills Verified ({analysisResult.matchingSkills?.length || 0})</span>
              </h4>
              <p className="text-xs text-brand-textSecondaryLight dark:text-brand-textSecondaryDark">
                These skills were present in your resume and align with the target job requirements.
              </p>
              <div className="flex flex-wrap gap-2 pt-2">
                {analysisResult.matchingSkills?.map((skill, idx) => (
                  <span
                    key={idx}
                    className="text-xs font-bold py-1 px-3 rounded-xl bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-500/20"
                  >
                    ✓ {skill}
                  </span>
                ))}
                {(!analysisResult.matchingSkills || analysisResult.matchingSkills.length === 0) && (
                  <span className="text-xs text-slate-400 italic">No exact matching skills found.</span>
                )}
              </div>
            </div>

            {/* Missing Skills */}
            <div className="glass-panel p-6 rounded-3xl theme-transition space-y-3">
              <h4 className="font-extrabold text-sm text-brand-textPrimaryLight dark:text-brand-textPrimaryDark flex items-center space-x-2">
                <span className="p-1.5 rounded-xl bg-amber-500/10 text-amber-600">
                  <AlertTriangle className="h-4 w-4" />
                </span>
                <span>Potentially Missing Keywords ({analysisResult.missingSkills?.length || 0})</span>
              </h4>
              <p className="text-xs text-brand-textSecondaryLight dark:text-brand-textSecondaryDark">
                Target job description requires these keywords. Consider incorporating them if you have relevant experience.
              </p>
              <div className="flex flex-wrap gap-2 pt-2">
                {analysisResult.missingSkills?.map((skill, idx) => (
                  <span
                    key={idx}
                    className="text-xs font-bold py-1 px-3 rounded-xl bg-amber-500/10 text-amber-700 dark:text-amber-400 border border-amber-500/20"
                  >
                    + {skill}
                  </span>
                ))}
                {(!analysisResult.missingSkills || analysisResult.missingSkills.length === 0) && (
                  <span className="text-xs text-emerald-600 font-bold">Great job! All critical stack keywords matched.</span>
                )}
              </div>
            </div>
          </div>

          {/* Bullet Point Improvements */}
          {analysisResult.bulletPointImprovements && analysisResult.bulletPointImprovements.length > 0 && (
            <div className="glass-panel p-6 rounded-3xl theme-transition space-y-4">
              <h4 className="font-extrabold text-sm text-brand-textPrimaryLight dark:text-brand-textPrimaryDark flex items-center space-x-2">
                <Sparkles className="h-4 w-4 text-blue-600 dark:text-indigo-400" />
                <span>Recommended Resume Bullet Point Enhancements</span>
              </h4>
              <div className="space-y-3">
                {analysisResult.bulletPointImprovements.map((item, idx) => (
                  <div key={idx} className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900/50 border border-brand-lightBorder dark:border-brand-darkBorder space-y-2 text-xs">
                    <div className="flex items-start space-x-2 text-slate-500 dark:text-slate-400">
                      <span className="font-bold text-red-500 shrink-0">Original:</span>
                      <span className="italic line-through decoration-slate-400">{item.original}</span>
                    </div>
                    <div className="flex items-start space-x-2 text-brand-textPrimaryLight dark:text-brand-textPrimaryDark">
                      <span className="font-bold text-emerald-600 shrink-0">AI Rewritten:</span>
                      <span className="font-semibold text-emerald-700 dark:text-emerald-400">{item.improved}</span>
                    </div>
                    {item.reason && (
                      <p className="text-[11px] text-brand-textSecondaryLight dark:text-brand-textSecondaryDark pt-1">
                        <strong>Why:</strong> {item.reason}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Recommended Interview Questions */}
          {analysisResult.recommendedInterviewQuestions && analysisResult.recommendedInterviewQuestions.length > 0 && (
            <div className="glass-panel p-6 rounded-3xl theme-transition space-y-4">
              <h4 className="font-extrabold text-sm text-brand-textPrimaryLight dark:text-brand-textPrimaryDark flex items-center space-x-2">
                <HelpCircle className="h-4 w-4 text-purple-600 dark:text-purple-400" />
                <span>Interview Questions Likely to Be Asked From This Resume</span>
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {analysisResult.recommendedInterviewQuestions.map((q, idx) => (
                  <div key={idx} className="p-3.5 rounded-2xl bg-purple-500/5 border border-purple-500/10 text-xs text-brand-textPrimaryLight dark:text-brand-textPrimaryDark">
                    <span className="font-extrabold text-purple-600 mr-1.5">Q{idx + 1}.</span>
                    <span>{q}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Disclaimer */}
          <div className="p-4 rounded-2xl bg-slate-100 dark:bg-slate-900/60 text-[11px] text-brand-textSecondaryLight dark:text-brand-textSecondaryDark border border-brand-lightBorder dark:border-brand-darkBorder">
            <strong>ATS Scoring Notice:</strong> This compatibility score is an automated estimate based on standard industry parsing rules and keyword overlap. Different applicant tracking systems apply varied proprietary filters; scores should serve as preparation guidelines rather than definitive employability guarantees.
          </div>
        </div>
      )}

      {/* Tab 3: History View */}
      {activeTab === 'history' && (
        <div className="glass-panel p-6 rounded-3xl theme-transition space-y-4">
          <h3 className="text-base font-bold text-brand-textPrimaryLight dark:text-brand-textPrimaryDark">
            Resume Analysis History
          </h3>
          {loadingHistory ? (
            <div className="py-12 text-center text-xs text-slate-400">Loading saved analyses...</div>
          ) : analysesHistory.length === 0 ? (
            <div className="py-12 text-center text-xs text-slate-400">No resumes analyzed yet. Upload a document to start.</div>
          ) : (
            <div className="space-y-3">
              {analysesHistory.map((item) => (
                <div
                  key={item.id}
                  onClick={() => {
                    setAnalysisResult(item);
                    setActiveTab('results');
                  }}
                  className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900/40 border border-brand-lightBorder dark:border-brand-darkBorder hover:border-blue-500 cursor-pointer flex items-center justify-between transition-all"
                >
                  <div className="flex items-center space-x-3">
                    <div className="p-2.5 rounded-xl bg-blue-500/10 text-blue-600 dark:text-indigo-400">
                      <FileText className="h-5 w-5" />
                    </div>
                    <div>
                      <h4 className="font-bold text-xs text-brand-textPrimaryLight dark:text-brand-textPrimaryDark">
                        {item.fileName} ({item.targetJobTitle})
                      </h4>
                      <p className="text-[11px] text-brand-textSecondaryLight dark:text-brand-textSecondaryDark">
                        Scanned on {new Date(item.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-4">
                    <span className="text-sm font-extrabold text-blue-600 dark:text-indigo-400">
                      {item.atsScore}% ATS
                    </span>
                    <ArrowRight className="h-4 w-4 text-slate-400" />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
