import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { 
  HelpCircle, Search, Bookmark, BookmarkCheck, ChevronDown, 
  ChevronUp, Sparkles, Shuffle, Filter, CheckCircle2, BookOpen, 
  Tag, X, ArrowRight, Lightbulb 
} from 'lucide-react';

export default function QuestionBankView({ user }) {
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState('ALL');
  const [selectedDifficulty, setSelectedDifficulty] = useState('ALL');
  const [search, setSearch] = useState('');
  const [bookmarkedOnly, setBookmarkedOnly] = useState(false);
  const [expandedId, setExpandedId] = useState(null);
  const [randomModalQuestion, setRandomModalQuestion] = useState(null);
  const [showAnswerInModal, setShowAnswerInModal] = useState(false);

  const categories = [
    "ALL", "HR", "JavaScript", "React", "Node.js", "Express.js", 
    "MongoDB", "Java", "Python", "SQL", "Data Structures and Algorithms", 
    "Operating Systems", "DBMS", "Computer Networks", "OOP", "System Design"
  ];

  const difficulties = ["ALL", "Easy", "Medium", "Hard"];

  useEffect(() => {
    fetchQuestions();
  }, [selectedCategory, selectedDifficulty, bookmarkedOnly]);

  const fetchQuestions = async () => {
    setLoading(true);
    try {
      const res = await axios.get('http://localhost:8080/api/questions', {
        params: {
          category: selectedCategory,
          difficulty: selectedDifficulty,
          search: search,
          bookmarkedOnly: bookmarkedOnly
        }
      });
      setQuestions(res.data);
    } catch (err) {
      console.error("Failed to load question bank:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchQuestions();
  };

  const handleToggleBookmark = async (id, e) => {
    e.stopPropagation();
    try {
      const res = await axios.post(`http://localhost:8080/api/questions/${id}/bookmark`);
      setQuestions(prev => prev.map(q => q.id === id ? res.data : q));
    } catch (err) {
      console.error("Bookmark error:", err);
    }
  };

  const handleRandomPractice = async () => {
    try {
      const res = await axios.get('http://localhost:8080/api/questions/random', {
        params: {
          category: selectedCategory,
          difficulty: selectedDifficulty
        }
      });
      if (res.data) {
        setRandomModalQuestion(res.data);
        setShowAnswerInModal(false);
      } else {
        alert("No questions found in this category.");
      }
    } catch (err) {
      console.error("Random question error:", err);
    }
  };

  const getDifficultyColor = (diff) => {
    if (diff === 'Easy') return 'text-emerald-500 bg-emerald-500/10 border-emerald-500/20';
    if (diff === 'Medium') return 'text-amber-500 bg-amber-500/10 border-amber-500/20';
    return 'text-red-500 bg-red-500/10 border-red-500/20';
  };

  return (
    <div className="w-full space-y-8 animate-fade-in">
      
      {/* Top Banner */}
      <div className="glass-panel p-6 rounded-3xl flex flex-col md:flex-row justify-between items-start md:items-center gap-4 theme-transition">
        <div>
          <div className="flex items-center space-x-2 mb-1">
            <span className="text-[10px] font-extrabold uppercase tracking-widest px-2.5 py-1 rounded-full bg-blue-500/10 text-blue-600 dark:text-indigo-400">
              Verified Technical & HR Question Bank
            </span>
          </div>
          <h2 className="text-2xl font-extrabold text-brand-textPrimaryLight dark:text-brand-textPrimaryDark">
            Interview Question Bank
          </h2>
          <p className="text-xs text-brand-textSecondaryLight dark:text-brand-textSecondaryDark mt-0.5">
            Curated questions across 15+ engineering disciplines, comprehensive model answers, key concept notes, and practice drills.
          </p>
        </div>

        <button
          onClick={handleRandomPractice}
          className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-bold py-2.5 px-4 rounded-2xl text-xs flex items-center space-x-2 transition-all shadow-md shadow-blue-600/10 shrink-0"
        >
          <Shuffle className="h-4 w-4" />
          <span>Random Flashcard Drill</span>
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="glass-panel p-5 rounded-3xl space-y-4 theme-transition">
        <div className="flex flex-col sm:flex-row gap-3 items-center justify-between">
          <form onSubmit={handleSearchSubmit} className="relative w-full sm:w-80">
            <Search className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search concepts, questions, or tags..."
              className="w-full pl-10 pr-4 py-2 rounded-2xl bg-slate-50 dark:bg-brand-darkBg border border-brand-lightBorder dark:border-brand-darkBorder text-xs text-brand-textPrimaryLight dark:text-brand-textPrimaryDark focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </form>

          <div className="flex flex-wrap items-center gap-2 text-xs w-full sm:w-auto justify-end">
            <select
              value={selectedDifficulty}
              onChange={(e) => setSelectedDifficulty(e.target.value)}
              className="py-2 px-3 rounded-2xl bg-slate-50 dark:bg-brand-darkBg border border-brand-lightBorder dark:border-brand-darkBorder text-xs font-semibold"
            >
              {difficulties.map(d => (
                <option key={d} value={d}>{d === 'ALL' ? 'All Difficulties' : d}</option>
              ))}
            </select>

            <button
              onClick={() => setBookmarkedOnly(!bookmarkedOnly)}
              className={`py-2 px-3 rounded-2xl border text-xs font-bold flex items-center space-x-1.5 transition-all ${bookmarkedOnly ? 'bg-amber-500/10 border-amber-500/30 text-amber-600 dark:text-amber-400' : 'bg-slate-50 dark:bg-brand-darkBg border-brand-lightBorder dark:border-brand-darkBorder text-slate-500'}`}
            >
              <Bookmark className={`h-3.5 w-3.5 ${bookmarkedOnly ? 'fill-current' : ''}`} />
              <span>Bookmarked</span>
            </button>
          </div>
        </div>

        {/* Category Scrollable Chips */}
        <div className="flex items-center space-x-2 overflow-x-auto pb-1 pt-1 no-scrollbar">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${selectedCategory === cat ? 'bg-blue-600 text-white shadow-sm' : 'bg-slate-100 dark:bg-slate-900 border border-brand-lightBorder dark:border-brand-darkBorder text-slate-500 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-800'}`}
            >
              {cat === 'ALL' ? 'All Domains' : cat}
            </button>
          ))}
        </div>
      </div>

      {/* Questions Listing */}
      {loading ? (
        <div className="py-20 text-center text-xs text-slate-400">Loading questions from bank...</div>
      ) : questions.length === 0 ? (
        <div className="glass-panel p-12 rounded-3xl text-center space-y-3 theme-transition">
          <BookOpen className="h-8 w-8 text-slate-400 mx-auto" />
          <h4 className="font-bold text-sm text-brand-textPrimaryLight dark:text-brand-textPrimaryDark">
            No matching questions found
          </h4>
          <p className="text-xs text-slate-400">
            Try adjusting your search criteria or switching categories.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {questions.map((q) => {
            const isExpanded = expandedId === q.id;
            const isBookmarked = q.bookmarkedBy?.includes(user?.id);

            return (
              <div
                key={q.id}
                className="glass-panel p-5 rounded-3xl border border-brand-lightBorder dark:border-brand-darkBorder hover:border-slate-400 dark:hover:border-slate-600 transition-all theme-transition"
              >
                <div
                  onClick={() => setExpandedId(isExpanded ? null : q.id)}
                  className="flex items-start justify-between cursor-pointer gap-4"
                >
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-[10px] font-extrabold uppercase px-2.5 py-0.5 rounded-full bg-blue-500/10 text-blue-600 dark:text-indigo-400">
                        {q.category}
                      </span>
                      <span className={`text-[10px] font-extrabold uppercase px-2.5 py-0.5 rounded-full border ${getDifficultyColor(q.difficulty)}`}>
                        {q.difficulty}
                      </span>
                    </div>

                    <h4 className="text-sm font-extrabold text-brand-textPrimaryLight dark:text-brand-textPrimaryDark leading-snug">
                      {q.question}
                    </h4>
                  </div>

                  <div className="flex items-center space-x-2 shrink-0">
                    <button
                      onClick={(e) => handleToggleBookmark(q.id, e)}
                      className={`p-2 rounded-xl transition-all ${isBookmarked ? 'bg-amber-500/10 text-amber-500' : 'text-slate-400 hover:text-slate-600'}`}
                      title={isBookmarked ? "Bookmarked" : "Bookmark question"}
                    >
                      <Bookmark className={`h-4 w-4 ${isBookmarked ? 'fill-current' : ''}`} />
                    </button>

                    <div className="p-2 rounded-xl text-slate-400">
                      {isExpanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                    </div>
                  </div>
                </div>

                {/* Collapsible Answer & Key Points */}
                {isExpanded && (
                  <div className="mt-4 pt-4 border-t border-brand-lightBorder dark:border-brand-darkBorder/60 space-y-4 animate-fade-in text-xs">
                    <div>
                      <h5 className="font-extrabold text-brand-textPrimaryLight dark:text-brand-textPrimaryDark flex items-center space-x-1.5 mb-1.5">
                        <Lightbulb className="h-4 w-4 text-amber-500" />
                        <span>Suggested Model Answer:</span>
                      </h5>
                      <p className="text-brand-textSecondaryLight dark:text-brand-textSecondaryDark leading-relaxed p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-900/50 border border-brand-lightBorder dark:border-brand-darkBorder">
                        {q.suggestedAnswer}
                      </p>
                    </div>

                    {q.keyPoints && q.keyPoints.length > 0 && (
                      <div className="space-y-1.5">
                        <h5 className="font-bold text-brand-textPrimaryLight dark:text-brand-textPrimaryDark">
                          Key Concepts & Points to Hit:
                        </h5>
                        <ul className="list-disc list-inside space-y-1 text-brand-textSecondaryLight dark:text-brand-textSecondaryDark">
                          {q.keyPoints.map((point, idx) => (
                            <li key={idx}>{point}</li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {q.tags && q.tags.length > 0 && (
                      <div className="flex flex-wrap items-center gap-1.5 pt-1">
                        {q.tags.map((t, idx) => (
                          <span key={idx} className="text-[10px] text-slate-500 bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded-md flex items-center space-x-1">
                            <Tag className="h-2.5 w-2.5" />
                            <span>{t}</span>
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Random Question Practice Modal */}
      {randomModalQuestion && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="glass-panel max-w-lg w-full p-6 rounded-3xl space-y-5 shadow-2xl theme-transition animate-fade-in">
            <div className="flex items-center justify-between">
              <span className={`text-[10px] font-extrabold uppercase px-2.5 py-0.5 rounded-full border ${getDifficultyColor(randomModalQuestion.difficulty)}`}>
                {randomModalQuestion.category} • {randomModalQuestion.difficulty}
              </span>
              <button
                onClick={() => setRandomModalQuestion(null)}
                className="p-1.5 rounded-full text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div>
              <h4 className="text-base font-extrabold text-brand-textPrimaryLight dark:text-brand-textPrimaryDark">
                {randomModalQuestion.question}
              </h4>
              <p className="text-[11px] text-brand-textSecondaryLight dark:text-brand-textSecondaryDark mt-1">
                Take a moment to formulate your answer aloud or outline key concepts in your head.
              </p>
            </div>

            {showAnswerInModal ? (
              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900/50 border border-brand-lightBorder dark:border-brand-darkBorder text-xs text-brand-textPrimaryLight dark:text-brand-textPrimaryDark leading-relaxed space-y-2 animate-fade-in">
                <strong>Model Answer Outline:</strong>
                <p>{randomModalQuestion.suggestedAnswer}</p>
              </div>
            ) : (
              <button
                onClick={() => setShowAnswerInModal(true)}
                className="w-full py-3 rounded-2xl border border-dashed border-blue-500/40 text-blue-600 dark:text-indigo-400 font-bold text-xs hover:bg-blue-500/5 transition-all"
              >
                Reveal Model Answer & Key Points
              </button>
            )}

            <div className="flex items-center space-x-3 pt-2">
              <button
                onClick={() => setRandomModalQuestion(null)}
                className="w-1/2 py-2.5 rounded-2xl border border-brand-lightBorder dark:border-brand-darkBorder text-slate-500 font-bold text-xs hover:bg-slate-100 dark:hover:bg-slate-800 transition-all"
              >
                Close
              </button>
              <button
                onClick={handleRandomPractice}
                className="w-1/2 bg-blue-600 hover:bg-blue-700 text-white font-bold py-2.5 rounded-2xl text-xs flex items-center justify-center space-x-1.5 transition-all shadow-md shadow-blue-600/10"
              >
                <Shuffle className="h-3.5 w-3.5" />
                <span>Next Question</span>
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
