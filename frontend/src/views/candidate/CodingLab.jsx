import React, { useState, useEffect } from 'react';
import axios from 'axios';
import Editor from '@monaco-editor/react';
import { 
  Terminal, Play, CheckCircle, XCircle, Clock, Cpu, 
  RotateCcw, Sparkles, AlertCircle, ChevronDown, Check, 
  Code2, Filter, Search, Award, HelpCircle, Layers 
} from 'lucide-react';

export default function CodingLab({ darkMode }) {
  const [problems, setProblems] = useState([]);
  const [selectedProblem, setSelectedProblem] = useState(null);
  const [language, setLanguage] = useState('javascript');
  const [code, setCode] = useState('');
  const [running, setRunning] = useState(false);
  const [submissionResult, setSubmissionResult] = useState(null);
  const [activeResultTab, setActiveResultTab] = useState('testcases'); // 'testcases', 'output', 'feedback'
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('ALL');
  const [selectedDifficulty, setSelectedDifficulty] = useState('ALL');
  const [loadingProblems, setLoadingProblems] = useState(true);
  const [showProblemDrawer, setShowProblemDrawer] = useState(false);

  useEffect(() => {
    fetchProblems();
  }, [selectedCategory, selectedDifficulty]);

  const fetchProblems = async () => {
    setLoadingProblems(true);
    try {
      const res = await axios.get('http://localhost:8080/api/coding/problems', {
        params: {
          category: selectedCategory,
          difficulty: selectedDifficulty,
          search: search
        }
      });
      setProblems(res.data);
      if (res.data.length > 0 && !selectedProblem) {
        selectProblem(res.data[0]);
      }
    } catch (err) {
      console.error("Failed to load problems:", err);
    } finally {
      setLoadingProblems(false);
    }
  };

  const selectProblem = (prob) => {
    setSelectedProblem(prob);
    setSubmissionResult(null);
    const starter = prob.starterCode?.[language] || 
      (language === 'javascript' ? '// Write your solution here\nfunction solution() {\n  \n}' : '# Write your solution here\ndef solution():\n    pass');
    setCode(starter);
  };

  const handleLanguageChange = (newLang) => {
    setLanguage(newLang);
    if (selectedProblem) {
      const starter = selectedProblem.starterCode?.[newLang] || 
        (newLang === 'javascript' ? '// Write your solution here\nfunction solution() {\n  \n}' : '# Write your solution here\ndef solution():\n    pass');
      setCode(starter);
    }
  };

  const handleResetCode = () => {
    if (selectedProblem) {
      const starter = selectedProblem.starterCode?.[language] || '// Write your solution here';
      setCode(starter);
      setSubmissionResult(null);
    }
  };

  const handleSubmitCode = async () => {
    if (!selectedProblem || running) return;
    setRunning(true);
    setSubmissionResult(null);
    try {
      const res = await axios.post('http://localhost:8080/api/coding/submissions', {
        problemId: selectedProblem.id,
        language: language,
        code: code
      });
      setSubmissionResult(res.data);
      setActiveResultTab('testcases');
    } catch (err) {
      console.error("Submission failed:", err);
      alert(err.response?.data?.error || 'Execution sandbox error.');
    } finally {
      setRunning(false);
    }
  };

  const categories = ["ALL", "Arrays", "Strings", "Dynamic Programming", "Linked Lists", "Trees", "Graphs", "Sorting", "Searching"];
  const difficulties = ["ALL", "Easy", "Medium", "Hard"];

  const getDifficultyColor = (diff) => {
    if (diff === 'Easy') return 'text-emerald-500 bg-emerald-500/10 border-emerald-500/20';
    if (diff === 'Medium') return 'text-amber-500 bg-amber-500/10 border-amber-500/20';
    return 'text-red-500 bg-red-500/10 border-red-500/20';
  };

  return (
    <div className="w-full space-y-6 animate-fade-in">
      
      {/* Top Header & Problem Selector Bar */}
      <div className="glass-panel p-5 rounded-3xl flex flex-col md:flex-row justify-between items-start md:items-center gap-4 theme-transition">
        <div className="flex items-center space-x-3">
          <div className="p-3 rounded-2xl bg-blue-500/10 text-blue-600 dark:text-indigo-400">
            <Terminal className="h-6 w-6" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h2 className="text-xl font-black text-brand-textPrimaryLight dark:text-brand-textPrimaryDark">
                Coding Assessment Lab
              </h2>
              {selectedProblem && (
                <span className={`text-[10px] font-extrabold uppercase px-2.5 py-0.5 rounded-full border ${getDifficultyColor(selectedProblem.difficulty)}`}>
                  {selectedProblem.difficulty}
                </span>
              )}
            </div>
            <p className="text-xs text-brand-textSecondaryLight dark:text-brand-textSecondaryDark mt-0.5">
              Solve algorithmic problems with real sandbox execution, isolated test cases, and instant feedback.
            </p>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center space-x-3 w-full md:w-auto justify-between md:justify-end">
          <button
            onClick={() => setShowProblemDrawer(!showProblemDrawer)}
            className="px-4 py-2 rounded-2xl bg-slate-100 dark:bg-slate-900 border border-brand-lightBorder dark:border-brand-darkBorder text-xs font-bold text-brand-textPrimaryLight dark:text-brand-textPrimaryDark flex items-center space-x-2 hover:bg-slate-200 dark:hover:bg-slate-800 transition-all"
          >
            <Layers className="h-4 w-4 text-blue-600 dark:text-indigo-400" />
            <span>Select Problem ({problems.length})</span>
          </button>

          {/* Language Selector */}
          <div className="flex items-center space-x-1.5 p-1 rounded-2xl bg-slate-100 dark:bg-slate-900 border border-brand-lightBorder dark:border-brand-darkBorder text-xs font-bold">
            <button
              onClick={() => handleLanguageChange('javascript')}
              className={`px-3 py-1.5 rounded-xl transition-all ${language === 'javascript' ? 'bg-white dark:bg-brand-darkCard text-blue-600 dark:text-indigo-400 shadow-sm' : 'text-slate-500 dark:text-slate-400'}`}
            >
              JavaScript
            </button>
            <button
              onClick={() => handleLanguageChange('python')}
              className={`px-3 py-1.5 rounded-xl transition-all ${language === 'python' ? 'bg-white dark:bg-brand-darkCard text-blue-600 dark:text-indigo-400 shadow-sm' : 'text-slate-500 dark:text-slate-400'}`}
            >
              Python
            </button>
          </div>
        </div>
      </div>

      {/* Problem Drawer / Picker Modal */}
      {showProblemDrawer && (
        <div className="glass-panel p-6 rounded-3xl border border-blue-500/20 shadow-xl space-y-4 animate-fade-in">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
            <h3 className="font-extrabold text-sm text-brand-textPrimaryLight dark:text-brand-textPrimaryDark">
              Algorithm Problem Library
            </h3>
            
            {/* Filters */}
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="py-1 px-2.5 rounded-xl bg-white dark:bg-brand-darkBg border border-brand-lightBorder dark:border-brand-darkBorder text-xs font-semibold"
              >
                {categories.map((c) => (
                  <option key={c} value={c}>{c === 'ALL' ? 'All Categories' : c}</option>
                ))}
              </select>

              <select
                value={selectedDifficulty}
                onChange={(e) => setSelectedDifficulty(e.target.value)}
                className="py-1 px-2.5 rounded-xl bg-white dark:bg-brand-darkBg border border-brand-lightBorder dark:border-brand-darkBorder text-xs font-semibold"
              >
                {difficulties.map((d) => (
                  <option key={d} value={d}>{d === 'ALL' ? 'All Difficulties' : d}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 max-h-60 overflow-y-auto pr-1">
            {problems.map((p) => (
              <div
                key={p.id}
                onClick={() => {
                  selectProblem(p);
                  setShowProblemDrawer(false);
                }}
                className={`p-3.5 rounded-2xl border text-xs cursor-pointer transition-all ${selectedProblem?.id === p.id ? 'bg-blue-500/10 border-blue-500/30' : 'bg-slate-50 dark:bg-slate-900/40 border-brand-lightBorder dark:border-brand-darkBorder hover:border-slate-400'}`}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="font-bold text-brand-textPrimaryLight dark:text-brand-textPrimaryDark">{p.title}</span>
                  <span className={`text-[9px] font-black uppercase px-2 py-0.5 rounded-full border ${getDifficultyColor(p.difficulty)}`}>
                    {p.difficulty}
                  </span>
                </div>
                <p className="text-[11px] text-brand-textSecondaryLight dark:text-brand-textSecondaryDark">
                  {p.category}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Main Split Interface */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* Left Column: Problem Description */}
        <div className="lg:col-span-5 glass-panel p-6 rounded-3xl theme-transition space-y-6 h-full flex flex-col justify-between">
          {selectedProblem ? (
            <div className="space-y-5">
              <div>
                <div className="flex items-center space-x-2 mb-1">
                  <span className="text-[10px] font-extrabold text-blue-600 dark:text-indigo-400 uppercase tracking-wider">
                    {selectedProblem.category}
                  </span>
                </div>
                <h3 className="text-xl font-extrabold text-brand-textPrimaryLight dark:text-brand-textPrimaryDark">
                  {selectedProblem.title}
                </h3>
              </div>

              {/* Description */}
              <div className="text-xs text-brand-textPrimaryLight dark:text-brand-textPrimaryDark leading-relaxed space-y-3">
                <p>{selectedProblem.description}</p>
              </div>

              {/* Constraints */}
              {selectedProblem.constraints && selectedProblem.constraints.length > 0 && (
                <div className="space-y-2 pt-2">
                  <h4 className="font-extrabold text-xs text-brand-textPrimaryLight dark:text-brand-textPrimaryDark">
                    Constraints:
                  </h4>
                  <ul className="list-disc list-inside space-y-1 text-[11px] text-brand-textSecondaryLight dark:text-brand-textSecondaryDark">
                    {selectedProblem.constraints.map((c, i) => (
                      <li key={i}><code className="font-mono bg-slate-100 dark:bg-slate-900 px-1 py-0.5 rounded">{c}</code></li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Sample Input / Output */}
              <div className="space-y-3 pt-2">
                <div>
                  <span className="text-[10px] uppercase font-extrabold text-brand-textSecondaryLight dark:text-brand-textSecondaryDark">Sample Input</span>
                  <pre className="p-3 rounded-2xl bg-slate-100 dark:bg-slate-900 border border-brand-lightBorder dark:border-brand-darkBorder text-[11px] font-mono mt-1 overflow-x-auto text-brand-textPrimaryLight dark:text-brand-textPrimaryDark">
                    {selectedProblem.sampleInput}
                  </pre>
                </div>

                <div>
                  <span className="text-[10px] uppercase font-extrabold text-brand-textSecondaryLight dark:text-brand-textSecondaryDark">Sample Output</span>
                  <pre className="p-3 rounded-2xl bg-slate-100 dark:bg-slate-900 border border-brand-lightBorder dark:border-brand-darkBorder text-[11px] font-mono mt-1 overflow-x-auto text-emerald-600 dark:text-emerald-400">
                    {selectedProblem.sampleOutput}
                  </pre>
                </div>

                {selectedProblem.explanation && (
                  <div className="p-3 rounded-2xl bg-blue-500/5 border border-blue-500/10 text-[11px] text-brand-textSecondaryLight dark:text-brand-textSecondaryDark">
                    <strong>Explanation:</strong> {selectedProblem.explanation}
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="py-20 text-center text-xs text-slate-400">Loading problem...</div>
          )}

          <div className="pt-4 border-t border-brand-lightBorder dark:border-brand-darkBorder/60 flex items-center justify-between text-[11px] text-brand-textSecondaryLight dark:text-brand-textSecondaryDark">
            <span>Runtime: V8 Engine Sandbox (Node / Python)</span>
            <span>Timeout limit: 3000ms</span>
          </div>
        </div>

        {/* Right Column: Monaco Code Editor + Results */}
        <div className="lg:col-span-7 space-y-4">
          
          {/* Editor Header */}
          <div className="glass-panel p-3.5 rounded-3xl flex items-center justify-between theme-transition">
            <div className="flex items-center space-x-2 text-xs font-bold text-brand-textPrimaryLight dark:text-brand-textPrimaryDark pl-2">
              <Code2 className="h-4 w-4 text-blue-600 dark:text-indigo-400" />
              <span>solution.{language === 'javascript' ? 'js' : 'py'}</span>
            </div>

            <div className="flex items-center space-x-2">
              <button
                onClick={handleResetCode}
                className="p-2 rounded-xl text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 transition-all text-xs flex items-center space-x-1"
                title="Reset starter code"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Reset</span>
              </button>

              <button
                onClick={handleSubmitCode}
                disabled={running}
                className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-2 px-4 rounded-xl text-xs flex items-center space-x-1.5 transition-all shadow-md shadow-emerald-600/10 disabled:opacity-50"
              >
                {running ? (
                  <>
                    <Clock className="h-3.5 w-3.5 animate-spin" />
                    <span>Running in Sandbox...</span>
                  </>
                ) : (
                  <>
                    <Play className="h-3.5 w-3.5 fill-current" />
                    <span>Run & Submit</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Monaco Editor Container */}
          <div className="rounded-3xl overflow-hidden border border-brand-lightBorder dark:border-brand-darkBorder shadow-card-soft">
            <Editor
              height="400px"
              language={language}
              value={code}
              theme={darkMode ? 'vs-dark' : 'light'}
              onChange={(value) => setCode(value || '')}
              options={{
                minimap: { enabled: false },
                fontSize: 13,
                fontFamily: "'Fira Code', 'Courier New', monospace",
                lineNumbers: 'on',
                scrollBeyondLastLine: false,
                automaticLayout: true,
                padding: { top: 12, bottom: 12 },
                tabSize: 2
              }}
            />
          </div>

          {/* Execution Results Panel */}
          {submissionResult && (
            <div className="glass-panel p-5 rounded-3xl space-y-4 animate-fade-in theme-transition">
              {/* Status Header */}
              <div className="flex items-center justify-between border-b border-brand-lightBorder dark:border-brand-darkBorder/60 pb-3">
                <div className="flex items-center space-x-2.5">
                  {submissionResult.status === 'ACCEPTED' ? (
                    <div className="flex items-center space-x-2 text-emerald-600 dark:text-emerald-400 font-extrabold text-sm">
                      <CheckCircle className="h-5 w-5" />
                      <span>Accepted</span>
                    </div>
                  ) : (
                    <div className="flex items-center space-x-2 text-red-500 font-extrabold text-sm">
                      <XCircle className="h-5 w-5" />
                      <span>{submissionResult.status.replace('_', ' ')}</span>
                    </div>
                  )}
                  <span className="text-xs text-brand-textSecondaryLight dark:text-brand-textSecondaryDark font-medium">
                    ({submissionResult.passedTests}/{submissionResult.totalTests} test cases passed)
                  </span>
                </div>

                <div className="flex items-center space-x-4 text-xs text-brand-textSecondaryLight dark:text-brand-textSecondaryDark">
                  <div className="flex items-center space-x-1">
                    <Clock className="h-3.5 w-3.5 text-blue-600" />
                    <span>{submissionResult.executionTimeMs} ms</span>
                  </div>
                  <div className="flex items-center space-x-1">
                    <Cpu className="h-3.5 w-3.5 text-purple-600" />
                    <span>{(submissionResult.memoryKb / 1024).toFixed(1)} MB</span>
                  </div>
                </div>
              </div>

              {/* Test Cases Results */}
              <div className="space-y-2">
                {submissionResult.testCaseResults?.map((tr) => (
                  <div
                    key={tr.testNumber}
                    className={`p-3 rounded-2xl border text-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 ${tr.passed ? 'bg-emerald-500/5 border-emerald-500/20 text-emerald-800 dark:text-emerald-400' : 'bg-red-500/5 border-red-500/20 text-red-800 dark:text-red-400'}`}
                  >
                    <div className="flex items-center space-x-2">
                      {tr.passed ? <CheckCircle className="h-4 w-4 text-emerald-600" /> : <XCircle className="h-4 w-4 text-red-500" />}
                      <span className="font-bold">Test Case #{tr.testNumber} {tr.isHidden && "(Hidden)"}</span>
                    </div>

                    <div className="font-mono text-[11px] space-x-2">
                      {!tr.isHidden && (
                        <span>Expected: <strong>{tr.expectedOutput}</strong> | Got: <strong>{tr.actualOutput}</strong></span>
                      )}
                      {tr.errorMessage && (
                        <span className="text-red-500">Error: {tr.errorMessage}</span>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              {/* AI Feedback */}
              {submissionResult.aiFeedback && (
                <div className="p-3.5 rounded-2xl bg-blue-500/5 border border-blue-500/10 text-xs text-brand-textPrimaryLight dark:text-brand-textPrimaryDark flex items-start space-x-2">
                  <Sparkles className="h-4 w-4 text-blue-600 dark:text-indigo-400 shrink-0 mt-0.5" />
                  <p>{submissionResult.aiFeedback}</p>
                </div>
              )}
            </div>
          )}

        </div>

      </div>

    </div>
  );
}
