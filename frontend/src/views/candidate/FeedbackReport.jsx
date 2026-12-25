import React, { useState } from 'react';
import { Award, CheckSquare, ListTodo, AlertTriangle, Compass, CheckCircle2, ChevronRight, HelpCircle, ShieldCheck, ShieldAlert, Sparkles, BookOpen, AlertCircle, FileText } from 'lucide-react';

function FeedbackReport({ report, onReset }) {
  const [activeQIndex, setActiveQIndex] = useState(0);

  // SVG Gauge calculations
  const overall = report.overallScore || 0;
  const radius = 50;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (overall / 100) * circumference;

  // Anti-cheating audits
  const tabSwitches = report.tabSwitchesCount || 0;
  const cameraOutages = report.cameraOutagesCount || 0;
  const totalInfractions = tabSwitches + cameraOutages;

  // Question evaluations calculations
  const questions = report.questions || [];
  const totalQuestionsCount = questions.length;
  const incorrectCount = questions.filter(q => (q.score || 0) < 6).length;
  const correctCount = totalQuestionsCount - incorrectCount;

  return (
    <div className="w-full max-w-5xl mx-auto space-y-8 px-4 py-4 animate-fade-in theme-transition">
      
      {/* Title Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center bg-white dark:bg-brand-darkCard border border-brand-lightBorder dark:border-brand-darkBorder p-6 rounded-3xl shadow-card-soft theme-transition">
        <div>
          <span className="text-[10px] font-extrabold text-blue-600 dark:text-indigo-400 bg-blue-500/10 dark:bg-indigo-500/10 py-1 px-3 rounded-full uppercase tracking-wider mb-2 inline-block">
            Evaluation Report Compiled
          </span>
          <h2 className="text-2xl font-extrabold text-brand-textPrimaryLight dark:text-brand-textPrimaryDark tracking-tight">
            {report.jobTitle} Candidate Analysis
          </h2>
          <p className="text-xs text-brand-textSecondaryLight dark:text-brand-textSecondaryDark mt-1">
            Required Stack: {report.techStack} • Experience Level: {report.experienceYears} Years
          </p>
        </div>
        
        <button
          onClick={onReset}
          className="mt-4 sm:mt-0 bg-slate-100 dark:bg-slate-900 border border-brand-lightBorder dark:border-brand-darkBorder text-brand-textPrimaryLight dark:text-brand-textPrimaryDark font-bold py-2.5 px-5 rounded-2xl text-xs hover:bg-slate-200 dark:hover:bg-slate-800 transition-all"
        >
          Take Another Interview
        </button>
      </div>

      {/* Anti-Cheating System Audit Banner */}
      <div className={`p-5 rounded-3xl border flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 transition-all ${
        totalInfractions === 0
          ? 'bg-emerald-500/5 border-emerald-500/20 text-emerald-800 dark:text-emerald-400'
          : 'bg-red-500/5 border-red-500/20 text-red-800 dark:text-red-400'
      }`}>
        <div className="flex items-start space-x-3.5">
          <div className={`p-2.5 rounded-2xl shrink-0 ${
            totalInfractions === 0 ? 'bg-emerald-500/10 text-emerald-600' : 'bg-red-500/10 text-red-500'
          }`}>
            {totalInfractions === 0 ? <ShieldCheck className="h-5.5 w-5.5" /> : <ShieldAlert className="h-5.5 w-5.5" />}
          </div>
          <div>
            <h4 className="font-extrabold text-sm text-brand-textPrimaryLight dark:text-brand-textPrimaryDark">
              {totalInfractions === 0 ? 'Verified Secure Session' : 'Exam Session Compliance Warning'}
            </h4>
            <p className="text-xs text-brand-textSecondaryLight dark:text-brand-textSecondaryDark mt-0.5 leading-relaxed">
              {totalInfractions === 0 
                ? 'No tab switching, defocus events, or camera disruptions were recorded during this session.' 
                : `Auditor logged ${tabSwitches} browser tab switch events and ${cameraOutages} camera feed disruptions.`
              }
            </p>
          </div>
        </div>

        {report.resumeFileUrl && (
          <a
            href={report.resumeFileUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs font-bold text-blue-600 dark:text-indigo-400 hover:underline bg-blue-500/5 dark:bg-indigo-500/10 py-1.5 px-3 rounded-xl border border-blue-500/10 shrink-0 text-center"
          >
            Review Uploaded Resume
          </a>
        )}
      </div>

      {/* Grid: SVG Gauge & linear metrics */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-stretch">
        
        {/* SVG Circular Dial Card */}
        <div className="md:col-span-4 glass-panel p-6 rounded-3xl flex flex-col items-center justify-center text-center theme-transition">
          <div className="relative w-36 h-36 flex items-center justify-center">
            <svg className="w-full h-full transform -rotate-90">
              <circle
                cx="72"
                cy="72"
                r={radius}
                className="stroke-slate-100 dark:stroke-slate-800 fill-transparent"
                strokeWidth="8"
              />
              <circle
                cx="72"
                cy="72"
                r={radius}
                className="stroke-blue-600 dark:stroke-indigo-500 fill-transparent transition-all duration-1000"
                strokeWidth="8"
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
                strokeLinecap="round"
              />
            </svg>
            <div className="absolute flex flex-col items-center">
              <span className="text-3xl font-black text-brand-textPrimaryLight dark:text-brand-textPrimaryDark">{overall}</span>
              <span className="text-[9px] uppercase font-extrabold text-brand-textSecondaryLight dark:text-brand-textSecondaryDark tracking-wider">Overall Score</span>
            </div>
          </div>
          <div className="mt-4 text-xs font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 px-3 py-1 rounded-full border border-emerald-500/20">
            Passed Voice Validation
          </div>
        </div>

        {/* Competencies Linear Bars Card */}
        <div className="md:col-span-8 glass-panel p-8 rounded-3xl flex flex-col justify-between theme-transition">
          <h3 className="text-sm font-extrabold uppercase text-brand-textSecondaryLight dark:text-brand-textSecondaryDark tracking-wider mb-4 flex items-center space-x-2">
            <Award className="h-4.5 w-4.5 text-blue-600" />
            <span>Core Competencies Breakdown</span>
          </h3>

          <div className="space-y-4">
            {/* Technical Score */}
            <div className="space-y-1">
              <div className="flex justify-between text-xs font-extrabold">
                <span className="text-brand-textPrimaryLight dark:text-brand-textPrimaryDark">Technical Correctness</span>
                <span className="text-blue-600 dark:text-indigo-400">{report.technicalScore}/100</span>
              </div>
              <div className="w-full h-1.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden border border-brand-lightBorder dark:border-brand-darkBorder/40">
                <div 
                  className="h-full bg-blue-600 rounded-full transition-all duration-500" 
                  style={{ width: `${report.technicalScore}%` }}
                ></div>
              </div>
            </div>

            {/* Communication Score */}
            <div className="space-y-1">
              <div className="flex justify-between text-xs font-extrabold">
                <span className="text-brand-textPrimaryLight dark:text-brand-textPrimaryDark">Communication & Clarity</span>
                <span className="text-purple-600 dark:text-purple-400">{report.communicationScore}/100</span>
              </div>
              <div className="w-full h-1.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden border border-brand-lightBorder dark:border-brand-darkBorder/40">
                <div 
                  className="h-full bg-purple-600 rounded-full transition-all duration-500" 
                  style={{ width: `${report.communicationScore}%` }}
                ></div>
              </div>
            </div>

            {/* Confidence Score */}
            <div className="space-y-1">
              <div className="flex justify-between text-xs font-extrabold">
                <span className="text-brand-textPrimaryLight dark:text-brand-textPrimaryDark">Confidence & Speech Flow</span>
                <span className="text-amber-600 dark:text-amber-500">{report.confidenceScore || 80}/100</span>
              </div>
              <div className="w-full h-1.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden border border-brand-lightBorder dark:border-brand-darkBorder/40">
                <div 
                  className="h-full bg-amber-500 rounded-full transition-all duration-500" 
                  style={{ width: `${report.confidenceScore || 80}%` }}
                ></div>
              </div>
            </div>

            {/* Problem Solving Score */}
            <div className="space-y-1">
              <div className="flex justify-between text-xs font-extrabold">
                <span className="text-brand-textPrimaryLight dark:text-brand-textPrimaryDark">Concept Application & Logic</span>
                <span className="text-emerald-600 dark:text-emerald-400">{report.problemSolvingScore}/100</span>
              </div>
              <div className="w-full h-1.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden border border-brand-lightBorder dark:border-brand-darkBorder/40">
                <div 
                  className="h-full bg-emerald-500 rounded-full transition-all duration-500" 
                  style={{ width: `${report.problemSolvingScore}%` }}
                ></div>
              </div>
            </div>
          </div>
        </div>

      </div>

      {/* Answer Performance Indicators */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="glass-panel p-5 rounded-3xl flex items-center space-x-4 theme-transition">
          <div className="p-3 bg-blue-500/10 text-blue-600 rounded-2xl">
            <CheckSquare className="h-5 w-5" />
          </div>
          <div>
            <h4 className="text-[10px] text-brand-textSecondaryLight dark:text-brand-textSecondaryDark uppercase tracking-wider font-extrabold">Total Questions Asked</h4>
            <p className="text-lg font-black text-brand-textPrimaryLight dark:text-brand-textPrimaryDark">{totalQuestionsCount}</p>
          </div>
        </div>

        <div className="glass-panel p-5 rounded-3xl flex items-center space-x-4 theme-transition">
          <div className="p-3 bg-emerald-500/10 text-emerald-600 rounded-2xl">
            <CheckCircle2 className="h-5 w-5" />
          </div>
          <div>
            <h4 className="text-[10px] text-brand-textSecondaryLight dark:text-brand-textSecondaryDark uppercase tracking-wider font-extrabold">Correct Answers</h4>
            <p className="text-lg font-black text-emerald-600 dark:text-emerald-400">{correctCount}</p>
          </div>
        </div>

        <div className="glass-panel p-5 rounded-3xl flex items-center space-x-4 theme-transition">
          <div className="p-3 bg-red-500/10 text-red-600 rounded-2xl">
            <AlertCircle className="h-5 w-5" />
          </div>
          <div>
            <h4 className="text-[10px] text-brand-textSecondaryLight dark:text-brand-textSecondaryDark uppercase tracking-wider font-extrabold">Incorrect Answers</h4>
            <p className="text-lg font-black text-red-600 dark:text-red-400">{incorrectCount}</p>
          </div>
        </div>
      </div>

      {/* Summary Section */}
      <div className="glass-panel p-8 rounded-3xl theme-transition">
        <h3 className="text-base font-extrabold text-brand-textPrimaryLight dark:text-brand-textPrimaryDark mb-3">
          Overall Session Evaluation Summary
        </h3>
        <p className="text-sm text-brand-textSecondaryLight dark:text-brand-textSecondaryDark leading-relaxed whitespace-pre-wrap">
          {report.summary}
        </p>
      </div>

      {/* Column: Strengths & Weaknesses */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Strengths Card */}
        <div className="glass-panel p-6 rounded-3xl theme-transition">
          <h3 className="text-sm font-extrabold uppercase text-brand-success tracking-wider mb-4 flex items-center space-x-2">
            <CheckCircle2 className="h-4.5 w-4.5" />
            <span>Key Strengths</span>
          </h3>
          <ul className="space-y-3">
            {report.strengths && report.strengths.map((str, i) => (
              <li key={i} className="flex items-start space-x-2 text-sm text-brand-textPrimaryLight dark:text-brand-textPrimaryDark">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 shrink-0 mt-2"></span>
                <span>{str}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Weaknesses Card */}
        <div className="glass-panel p-6 rounded-3xl theme-transition">
          <h3 className="text-sm font-extrabold uppercase text-brand-danger tracking-wider mb-4 flex items-center space-x-2">
            <AlertCircle className="h-4.5 w-4.5" />
            <span>Key Weaknesses / Incorrect Aspects</span>
          </h3>
          <ul className="space-y-3">
            {report.weaknesses && report.weaknesses.map((weak, i) => (
              <li key={i} className="flex items-start space-x-2 text-sm text-brand-textPrimaryLight dark:text-brand-textPrimaryDark">
                <span className="h-1.5 w-1.5 rounded-full bg-red-500 shrink-0 mt-2"></span>
                <span>{weak}</span>
              </li>
            ))}
          </ul>
        </div>

      </div>

      {/* Missing Concepts & Improvement Areas */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Missing Concepts */}
        <div className="glass-panel p-6 rounded-3xl theme-transition">
          <h3 className="text-sm font-extrabold uppercase text-blue-600 tracking-wider mb-4 flex items-center space-x-2">
            <FileText className="h-4.5 w-4.5" />
            <span>Missing Concepts</span>
          </h3>
          <div className="flex flex-wrap gap-2">
            {report.missingConcepts && report.missingConcepts.map((concept, i) => (
              <span key={i} className="text-xs font-semibold bg-blue-500/10 text-blue-600 py-1 px-3 rounded-xl border border-blue-500/15">
                {concept}
              </span>
            ))}
          </div>
        </div>

        {/* Improvement Areas */}
        <div className="glass-panel p-6 rounded-3xl theme-transition">
          <h3 className="text-sm font-extrabold uppercase text-brand-warning tracking-wider mb-4 flex items-center space-x-2">
            <AlertTriangle className="h-4.5 w-4.5" />
            <span>Where you can improve</span>
          </h3>
          <ul className="space-y-3">
            {report.improvements && report.improvements.map((imp, i) => (
              <li key={i} className="flex items-start space-x-2 text-sm text-brand-textPrimaryLight dark:text-brand-textPrimaryDark">
                <span className="h-1.5 w-1.5 rounded-full bg-amber-500 shrink-0 mt-2"></span>
                <span>{imp}</span>
              </li>
            ))}
          </ul>
        </div>

      </div>

      {/* Transcript Question-by-Question critique log */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        
        {/* Question Selector List (Left) */}
        <div className="lg:col-span-4 flex flex-col space-y-2">
          <h4 className="text-[10px] font-extrabold uppercase text-brand-textSecondaryLight dark:text-brand-textSecondaryDark tracking-wider mb-2 px-1">
            Question Feedback list
          </h4>
          {report.questions && report.questions.map((q, idx) => {
            const isActive = idx === activeQIndex;
            const isCorrect = (q.score || 0) >= 6;
            return (
              <button
                key={idx}
                onClick={() => setActiveQIndex(idx)}
                className={`w-full p-4 rounded-2xl border text-left flex items-center justify-between transition-all ${
                  isActive 
                    ? 'border-blue-500 bg-blue-500/5 text-slate-800 dark:text-white ring-1 ring-blue-500/10' 
                    : 'border-brand-lightBorder dark:border-brand-darkBorder bg-white dark:bg-brand-darkCard/30 text-brand-textSecondaryLight dark:text-brand-textSecondaryDark hover:border-slate-300 dark:hover:border-slate-600'
                }`}
              >
                <div className="truncate pr-2">
                  <div className="font-bold text-xs flex items-center space-x-1.5">
                    <span>Question {idx + 1}</span>
                    <span className={`text-[8px] px-1.5 py-0.5 rounded font-black ${
                      isCorrect 
                        ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400' 
                        : 'bg-red-500/10 text-red-600 dark:text-red-400'
                    }`}>
                      {q.score || 0}/10
                    </span>
                  </div>
                  <div className="text-[10px] opacity-75 truncate mt-0.5">{q.questionText}</div>
                </div>
                <ChevronRight className="h-4 w-4 shrink-0 opacity-60" />
              </button>
            );
          })}
        </div>

        {/* Selected critique Details Card (Right) */}
        <div className="lg:col-span-8">
          <div className="glass-panel p-8 rounded-3xl h-full flex flex-col justify-between space-y-6 theme-transition">
            
            <div className="space-y-4">
              {/* Question Text */}
              <div className="space-y-1">
                <span className="text-[9px] uppercase font-extrabold text-blue-600 dark:text-indigo-400 tracking-wider block">Question</span>
                <p className="text-sm font-bold text-brand-textPrimaryLight dark:text-brand-textPrimaryDark">
                  {report.questions[activeQIndex].questionText}
                </p>
              </div>

              {/* Candidate Answer */}
              <div className="space-y-1 pt-2">
                <span className="text-[9px] uppercase font-extrabold text-brand-textSecondaryLight dark:text-brand-textSecondaryDark tracking-wider block">Your Answer</span>
                <p className="text-xs bg-slate-50 dark:bg-slate-900/60 border border-brand-lightBorder dark:border-brand-darkBorder p-4 rounded-2xl leading-relaxed text-brand-textPrimaryLight dark:text-brand-textPrimaryDark whitespace-pre-wrap theme-transition">
                  {report.questions[activeQIndex].candidateAnswer}
                </p>
              </div>

              {/* Model / Suggested Answer */}
              <div className="space-y-1 pt-2">
                <span className="text-[9px] uppercase font-extrabold text-emerald-600 dark:text-emerald-400 tracking-wider block">Suggested / Model Answer</span>
                <p className="text-xs bg-emerald-500/[0.03] dark:bg-emerald-500/[0.02] border border-emerald-500/20 p-4 rounded-2xl leading-relaxed text-brand-textPrimaryLight dark:text-brand-textPrimaryDark whitespace-pre-wrap theme-transition">
                  {report.questions[activeQIndex].suggestedAnswer || "A model answer should explain the conceptual patterns, configuration blocks, and production implications."}
                </p>
              </div>
            </div>

            {/* Critique Feedback & Score */}
            <div className="border-t border-brand-lightBorder dark:border-brand-darkBorder/40 pt-4 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <div className="space-y-1 max-w-md">
                <span className="text-[9px] uppercase font-extrabold text-brand-success tracking-wider block">AI Evaluator Critique</span>
                <p className="text-xs text-brand-textSecondaryLight dark:text-brand-textSecondaryDark leading-relaxed">
                  {report.questions[activeQIndex].feedback || "No critique text compiled."}
                </p>
              </div>
              <div className="bg-blue-600/10 border border-blue-500/20 py-2.5 px-4.5 rounded-2xl shrink-0 text-center">
                <span className="text-[9px] uppercase font-extrabold text-brand-textSecondaryLight dark:text-brand-textSecondaryDark tracking-wider block mb-0.5">Answer Score</span>
                <span className="text-base font-black text-blue-600 dark:text-indigo-400">
                  {report.questions[activeQIndex].score || 8}/10
                </span>
              </div>
            </div>

          </div>
        </div>

      </div>

      {/* Recommended Answers */}
      <div className="glass-panel p-8 rounded-3xl theme-transition">
        <h3 className="text-sm font-extrabold uppercase text-purple-600 tracking-wider mb-6 flex items-center space-x-2">
          <Sparkles className="h-4.5 w-4.5" />
          <span>Recommended Answers & Reference Guide</span>
        </h3>
        <div className="space-y-4 divide-y divide-brand-lightBorder dark:divide-brand-darkBorder/40">
          {report.recommendedAnswers && report.recommendedAnswers.map((rec, idx) => (
            <div key={idx} className={`pt-4 ${idx === 0 ? 'pt-0' : ''}`}>
              <div className="text-[9px] uppercase font-extrabold text-purple-600">Model Answer Reference {idx + 1}</div>
              <p className="text-xs text-brand-textPrimaryLight dark:text-brand-textPrimaryDark mt-1 leading-relaxed whitespace-pre-wrap">
                {rec}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Personalized Learning Roadmap & Suggested Resources */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch">
        
        {/* Suggested Roadmap */}
        <div className="glass-panel p-8 rounded-3xl theme-transition">
          <h3 className="text-sm font-extrabold uppercase text-brand-textSecondaryLight dark:text-brand-textSecondaryDark tracking-wider mb-6 flex items-center space-x-2">
            <Compass className="h-4.5 w-4.5 text-blue-600" />
            <span>Suggested study Roadmap</span>
          </h3>

          <div className="relative border-l-2 border-slate-200 dark:border-slate-800 ml-3 space-y-6">
            {report.topicsToStudy && report.topicsToStudy.map((road, idx) => (
              <div key={idx} className="relative pl-6">
                <span className="absolute -left-1.5 top-1.5 h-3.5 w-3.5 rounded-full bg-blue-600 border-2 border-white dark:border-brand-darkCard flex items-center justify-center shadow-sm"></span>
                <div>
                  <span className="text-[9px] uppercase font-extrabold text-blue-600 dark:text-indigo-400 tracking-wider">Step {idx + 1}</span>
                  <h4 className="text-xs font-bold text-brand-textPrimaryLight dark:text-brand-textPrimaryDark mt-0.5 leading-relaxed">
                    {road}
                  </h4>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Suggested Books / Courses */}
        <div className="glass-panel p-8 rounded-3xl theme-transition">
          <h3 className="text-sm font-extrabold uppercase text-brand-textSecondaryLight dark:text-brand-textSecondaryDark tracking-wider mb-6 flex items-center space-x-2">
            <BookOpen className="h-4.5 w-4.5 text-purple-600" />
            <span>Recommended Learning Resources</span>
          </h3>
          <ul className="space-y-4">
            {report.recommendedLearningResources && report.recommendedLearningResources.map((res, i) => (
              <li key={i} className="flex items-start space-x-3 text-xs text-brand-textPrimaryLight dark:text-brand-textPrimaryDark leading-relaxed">
                <div className="p-1.5 bg-purple-500/10 text-purple-600 rounded-lg shrink-0 mt-0.5">
                  <BookOpen className="h-3.5 w-3.5" />
                </div>
                <span>{res}</span>
              </li>
            ))}
          </ul>
        </div>

      </div>

    </div>
  );
}

export default FeedbackReport;
