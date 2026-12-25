import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { 
  Compass, CheckCircle2, Circle, Calendar, Clock, 
  BookOpen, ExternalLink, RefreshCw, Plus, Award, 
  Sparkles, Check, AlertCircle, ChevronDown, ChevronUp, Layers 
} from 'lucide-react';

export default function LearningRoadmapView() {
  const [roadmap, setRoadmap] = useState(null);
  const [loading, setLoading] = useState(true);
  const [updatingTaskId, setUpdatingTaskId] = useState(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [targetRole, setTargetRole] = useState('Full Stack Developer');
  const [targetDate, setTargetDate] = useState('In 4 weeks');
  const [hoursPerWeek, setHoursPerWeek] = useState(15);
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState('');
  const [expandedWeek, setExpandedWeek] = useState(1);

  useEffect(() => {
    fetchLatestRoadmap();
  }, []);

  const fetchLatestRoadmap = async () => {
    setLoading(true);
    try {
      const res = await axios.get('http://localhost:8080/api/roadmaps/latest');
      if (res.data) {
        setRoadmap(res.data);
      }
    } catch (err) {
      console.error("Failed to load roadmap:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleToggleTask = async (taskId) => {
    if (!roadmap || updatingTaskId) return;
    setUpdatingTaskId(taskId);
    try {
      const res = await axios.patch(`http://localhost:8080/api/roadmaps/${roadmap.id}/tasks/${taskId}`);
      setRoadmap(res.data);
    } catch (err) {
      console.error("Failed to toggle task:", err);
      alert("Could not update task status.");
    } finally {
      setUpdatingTaskId(null);
    }
  };

  const handleCreateRoadmap = async (e) => {
    e.preventDefault();
    setGenerating(true);
    setError('');
    try {
      const res = await axios.post('http://localhost:8080/api/roadmaps', {
        targetRole,
        targetDate,
        availableHoursPerWeek: hoursPerWeek
      });
      setRoadmap(res.data);
      setShowCreateModal(false);
    } catch (err) {
      console.error("Roadmap generation failed:", err);
      setError("Failed to generate preparation plan. Please try again.");
    } finally {
      setGenerating(false);
    }
  };

  const getCategoryColor = (cat) => {
    switch (cat) {
      case 'Core Technical': return 'bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20';
      case 'Coding Practice': return 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20';
      case 'System Design': return 'bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-500/20';
      case 'HR / Behavioral': return 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20';
      default: return 'bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border-indigo-500/20';
    }
  };

  // Group tasks by week
  const tasksByWeek = {};
  if (roadmap?.tasks) {
    roadmap.tasks.forEach((t) => {
      const w = t.weekNumber || 1;
      if (!tasksByWeek[w]) tasksByWeek[w] = [];
      tasksByWeek[w].push(t);
    });
  }

  return (
    <div className="w-full space-y-8 animate-fade-in">
      
      {/* Top Banner */}
      <div className="glass-panel p-6 rounded-3xl flex flex-col md:flex-row justify-between items-start md:items-center gap-4 theme-transition">
        <div>
          <div className="flex items-center space-x-2 mb-1">
            <span className="text-[10px] font-extrabold uppercase tracking-widest px-2.5 py-1 rounded-full bg-purple-500/10 text-purple-600 dark:text-purple-400">
              Personalized Learning Roadmap
            </span>
          </div>
          <h2 className="text-2xl font-extrabold text-brand-textPrimaryLight dark:text-brand-textPrimaryDark">
            {roadmap ? `${roadmap.targetJobRole} Preparation Plan` : "Personalized Learning Journey"}
          </h2>
          <p className="text-xs text-brand-textSecondaryLight dark:text-brand-textSecondaryDark mt-0.5">
            Structured week-by-week technical curriculum customized for your interview schedule and weak topics.
          </p>
        </div>

        <button
          onClick={() => setShowCreateModal(true)}
          className="bg-purple-600 hover:bg-purple-700 text-white font-bold py-2.5 px-4 rounded-2xl text-xs flex items-center space-x-1.5 transition-all shadow-md shadow-purple-600/10 shrink-0"
        >
          <Sparkles className="h-4 w-4" />
          <span>{roadmap ? "Regenerate Plan" : "Generate Custom Roadmap"}</span>
        </button>
      </div>

      {loading ? (
        <div className="py-20 text-center text-xs text-slate-400">Loading your learning roadmap...</div>
      ) : !roadmap ? (
        <div className="glass-panel p-12 rounded-3xl text-center space-y-4 theme-transition">
          <div className="p-4 rounded-3xl bg-purple-500/10 text-purple-600 dark:text-purple-400 inline-block">
            <Compass className="h-8 w-8" />
          </div>
          <h3 className="text-lg font-bold text-brand-textPrimaryLight dark:text-brand-textPrimaryDark">
            No Roadmap Generated Yet
          </h3>
          <p className="text-xs text-brand-textSecondaryLight dark:text-brand-textSecondaryDark max-w-md mx-auto">
            Generate an AI-driven preparation roadmap tailored to your target job role, available study hours, and interview date.
          </p>
          <button
            onClick={() => setShowCreateModal(true)}
            className="bg-purple-600 hover:bg-purple-700 text-white font-bold py-3 px-6 rounded-2xl text-xs inline-flex items-center space-x-2 transition-all shadow-md"
          >
            <Sparkles className="h-4 w-4" />
            <span>Create My First Roadmap</span>
          </button>
        </div>
      ) : (
        <div className="space-y-6">
          
          {/* Progress Overview Card */}
          <div className="glass-panel p-6 rounded-3xl grid grid-cols-1 md:grid-cols-12 gap-6 items-center theme-transition">
            <div className="md:col-span-8 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-brand-textPrimaryLight dark:text-brand-textPrimaryDark">
                  Curriculum Progress: {roadmap.completedTasks} of {roadmap.totalTasks} Tasks Completed
                </span>
                <span className="text-sm font-extrabold text-purple-600 dark:text-purple-400">
                  {roadmap.progressPercent}%
                </span>
              </div>
              <div className="w-full bg-slate-200 dark:bg-slate-700 h-3 rounded-full overflow-hidden">
                <div 
                  className="bg-gradient-to-r from-purple-600 to-indigo-600 h-full rounded-full transition-all duration-500"
                  style={{ width: `${roadmap.progressPercent}%` }}
                />
              </div>
              <div className="flex flex-wrap items-center gap-4 text-xs text-brand-textSecondaryLight dark:text-brand-textSecondaryDark pt-1">
                <span className="flex items-center space-x-1">
                  <Calendar className="h-3.5 w-3.5" />
                  <span>Target Date: {roadmap.targetInterviewDate}</span>
                </span>
                <span className="flex items-center space-x-1">
                  <Clock className="h-3.5 w-3.5" />
                  <span>{roadmap.availableHoursPerWeek} Hours / Week</span>
                </span>
              </div>
            </div>

            <div className="md:col-span-4 p-4 rounded-2xl bg-purple-500/5 border border-purple-500/10 text-center">
              <span className="text-[10px] uppercase font-black text-purple-600 tracking-wider">Target Role</span>
              <p className="text-base font-extrabold text-brand-textPrimaryLight dark:text-brand-textPrimaryDark mt-0.5">
                {roadmap.targetJobRole}
              </p>
            </div>
          </div>

          {/* Week by Week Accordion Cards */}
          <div className="space-y-4">
            {[1, 2, 3, 4].map((weekNum) => {
              const weekTasks = tasksByWeek[weekNum] || [];
              const isExpanded = expandedWeek === weekNum;
              const completedInWeek = weekTasks.filter(t => t.completed).length;

              return (
                <div key={weekNum} className="glass-panel rounded-3xl overflow-hidden theme-transition">
                  <div
                    onClick={() => setExpandedWeek(isExpanded ? null : weekNum)}
                    className="p-5 flex items-center justify-between cursor-pointer hover:bg-slate-50/50 dark:hover:bg-slate-800/40 transition-all"
                  >
                    <div className="flex items-center space-x-3">
                      <div className="w-8 h-8 rounded-xl bg-purple-500/10 text-purple-600 dark:text-purple-400 font-extrabold flex items-center justify-center text-xs">
                        W{weekNum}
                      </div>
                      <div>
                        <h4 className="font-bold text-sm text-brand-textPrimaryLight dark:text-brand-textPrimaryDark">
                          Week {weekNum}: {weekNum === 1 ? "Foundations & Core Algorithms" : weekNum === 2 ? "System Components & Data Structures" : weekNum === 3 ? "Scalability & Distributed Systems" : "Full-Stack Mock Review & Behavioral Polish"}
                        </h4>
                        <p className="text-[11px] text-brand-textSecondaryLight dark:text-brand-textSecondaryDark">
                          {completedInWeek} of {weekTasks.length} milestones finished
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center space-x-3">
                      <span className="text-xs font-bold text-purple-600 dark:text-purple-400">
                        {weekTasks.length > 0 ? Math.round((completedInWeek / weekTasks.length) * 100) : 0}%
                      </span>
                      {isExpanded ? <ChevronUp className="h-4 w-4 text-slate-400" /> : <ChevronDown className="h-4 w-4 text-slate-400" />}
                    </div>
                  </div>

                  {isExpanded && (
                    <div className="p-5 pt-0 space-y-3 border-t border-brand-lightBorder dark:border-brand-darkBorder/60">
                      {weekTasks.map((task) => (
                        <div
                          key={task.id}
                          className={`p-4 rounded-2xl border transition-all text-xs flex flex-col sm:flex-row items-start justify-between gap-3 ${task.completed ? 'bg-emerald-500/5 border-emerald-500/20' : 'bg-slate-50 dark:bg-slate-900/40 border-brand-lightBorder dark:border-brand-darkBorder'}`}
                        >
                          <div className="flex items-start space-x-3">
                            <button
                              onClick={() => handleToggleTask(task.id)}
                              disabled={updatingTaskId === task.id}
                              className="mt-0.5 shrink-0 transition-transform active:scale-90"
                            >
                              {task.completed ? (
                                <CheckCircle2 className="h-5 w-5 text-emerald-600 fill-emerald-100 dark:fill-emerald-950" />
                              ) : (
                                <Circle className="h-5 w-5 text-slate-400 hover:text-purple-600" />
                              )}
                            </button>

                            <div className="space-y-1.5">
                              <div className="flex flex-wrap items-center gap-2">
                                <span className={`text-[9px] font-black uppercase px-2 py-0.5 rounded-full border ${getCategoryColor(task.category)}`}>
                                  {task.category}
                                </span>
                                <span className="text-[10px] text-brand-textSecondaryLight dark:text-brand-textSecondaryDark font-semibold">
                                  Day {task.dayNumber}
                                </span>
                              </div>

                              <h5 className={`font-bold text-xs ${task.completed ? 'line-through text-slate-400' : 'text-brand-textPrimaryLight dark:text-brand-textPrimaryDark'}`}>
                                {task.title}
                              </h5>
                              <p className="text-[11px] text-brand-textSecondaryLight dark:text-brand-textSecondaryDark leading-relaxed">
                                {task.description}
                              </p>

                              {task.practiceQuestion && (
                                <div className="p-2.5 rounded-xl bg-purple-500/5 text-purple-700 dark:text-purple-300 text-[11px] mt-2">
                                  <strong>Self-Test Question:</strong> {task.practiceQuestion}
                                </div>
                              )}
                            </div>
                          </div>

                          {task.resourceUrl && (
                            <a
                              href={task.resourceUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="shrink-0 p-2 rounded-xl bg-white dark:bg-brand-darkBg border border-brand-lightBorder dark:border-brand-darkBorder text-slate-500 hover:text-purple-600 dark:hover:text-purple-400 flex items-center space-x-1 transition-all"
                              title={task.resourceTitle}
                            >
                              <BookOpen className="h-3.5 w-3.5" />
                              <span className="text-[10px] font-bold">{task.resourceTitle || "Resource"}</span>
                              <ExternalLink className="h-3 w-3" />
                            </a>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

        </div>
      )}

      {/* Create / Customize Roadmap Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="glass-panel max-w-md w-full p-6 rounded-3xl space-y-5 shadow-2xl theme-transition animate-fade-in">
            <div>
              <h3 className="text-base font-extrabold text-brand-textPrimaryLight dark:text-brand-textPrimaryDark mb-1">
                Customize Learning Roadmap
              </h3>
              <p className="text-xs text-brand-textSecondaryLight dark:text-brand-textSecondaryDark">
                Set your target engineering job role and study schedule to generate a fresh curriculum.
              </p>
            </div>

            {error && (
              <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-500 text-xs">
                {error}
              </div>
            )}

            <form onSubmit={handleCreateRoadmap} className="space-y-4 text-xs">
              <div>
                <label className="block font-bold text-brand-textPrimaryLight dark:text-brand-textPrimaryDark mb-1">
                  Target Job Role
                </label>
                <input
                  type="text"
                  value={targetRole}
                  onChange={(e) => setTargetRole(e.target.value)}
                  placeholder="e.g. MERN Stack Developer, Java Engineer, Data Analyst"
                  className="w-full py-2.5 px-3.5 rounded-2xl bg-white dark:bg-brand-darkBg border border-brand-lightBorder dark:border-brand-darkBorder text-xs text-brand-textPrimaryLight dark:text-brand-textPrimaryDark focus:outline-none focus:ring-2 focus:ring-purple-500"
                  required
                />
              </div>

              <div>
                <label className="block font-bold text-brand-textPrimaryLight dark:text-brand-textPrimaryDark mb-1">
                  Target Interview Date
                </label>
                <input
                  type="text"
                  value={targetDate}
                  onChange={(e) => setTargetDate(e.target.value)}
                  placeholder="e.g. In 2 weeks, In 1 month, 2026-11-15"
                  className="w-full py-2.5 px-3.5 rounded-2xl bg-white dark:bg-brand-darkBg border border-brand-lightBorder dark:border-brand-darkBorder text-xs text-brand-textPrimaryLight dark:text-brand-textPrimaryDark focus:outline-none focus:ring-2 focus:ring-purple-500"
                />
              </div>

              <div>
                <label className="block font-bold text-brand-textPrimaryLight dark:text-brand-textPrimaryDark mb-1">
                  Available Study Hours Per Week
                </label>
                <input
                  type="number"
                  min="5"
                  max="60"
                  value={hoursPerWeek}
                  onChange={(e) => setHoursPerWeek(Number(e.target.value))}
                  className="w-full py-2.5 px-3.5 rounded-2xl bg-white dark:bg-brand-darkBg border border-brand-lightBorder dark:border-brand-darkBorder text-xs text-brand-textPrimaryLight dark:text-brand-textPrimaryDark focus:outline-none focus:ring-2 focus:ring-purple-500"
                />
              </div>

              <div className="flex items-center space-x-3 pt-3">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="w-1/2 py-2.5 rounded-2xl border border-brand-lightBorder dark:border-brand-darkBorder text-slate-500 font-bold hover:bg-slate-100 dark:hover:bg-slate-800 transition-all"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={generating}
                  className="w-1/2 bg-purple-600 hover:bg-purple-700 text-white font-bold py-2.5 rounded-2xl flex items-center justify-center space-x-1.5 transition-all shadow-md disabled:opacity-50"
                >
                  {generating ? <RefreshCw className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
                  <span>Generate</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
