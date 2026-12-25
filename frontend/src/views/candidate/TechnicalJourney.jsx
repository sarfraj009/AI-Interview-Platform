import React, { useState, useEffect, useMemo } from 'react';
import axios from 'axios';
import { 
  ChevronRight, Sparkles, Flame, Trophy, Swords, 
  HelpCircle, RefreshCw, AlertTriangle, ShieldCheck, 
  Search, BookOpen, Layers
} from 'lucide-react';

import { 
  LEVELS, 
  TOPICS, 
  CHALLENGES, 
  INITIAL_QUEST_STATE 
} from './quest/questData';

import JourneyMap from './quest/JourneyMap';
import TopicFilter from './quest/TopicFilter';
import TopicCard from './quest/TopicCard';
import ChallengeCard from './quest/ChallengeCard';
import ProgressPanel from './quest/ProgressPanel';
import MentorPanel from './quest/MentorPanel';
import InterviewLauncher from './quest/InterviewLauncher';
import EmptyState from './quest/EmptyState';
import LoadingState from './quest/LoadingState';

export default function TechnicalJourney({
  user,
  onStartInterview,
  onNavigateHome
}) {
  // Quest state from backend
  const [progress, setProgress] = useState(INITIAL_QUEST_STATE);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  // Selected level & filters
  const [selectedLevelId, setSelectedLevelId] = useState(1);
  const [selectedCategory, setSelectedCategory] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');

  // Interview Launch Modal state
  const [launcherTarget, setLauncherTarget] = useState(null);
  const [isChallengeLaunch, setIsChallengeLaunch] = useState(false);
  const [isLauncherOpen, setIsLauncherOpen] = useState(false);

  // Fetch verified progress from backend
  const fetchProgress = async (isSilent = false) => {
    if (!isSilent) setLoading(true);
    else setRefreshing(true);
    setError('');
    try {
      const res = await axios.get('http://localhost:8080/api/quest/progress');
      if (res.data) {
        setProgress(res.data);
        // Automatically focus on user's highest unlocked level if none manually chosen
        if (res.data.currentLevel) {
          setSelectedLevelId(res.data.currentLevel);
        }
      }
    } catch (err) {
      console.warn("Could not fetch quest progress from backend:", err);
      // Fallback: keep local initial state with level 1 unlocked
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchProgress();
  }, []);

  // Filtered topics based on selected level, category, and search query
  const filteredTopics = useMemo(() => {
    return TOPICS.filter((topic) => {
      // If a specific level is selected, show topics for that level, OR if category filter is active allow all matching categories
      const matchesLevel = selectedCategory === 'ALL' ? topic.level === selectedLevelId : true;
      const matchesCategory = selectedCategory === 'ALL' || topic.category === selectedCategory;
      
      const query = searchQuery.trim().toLowerCase();
      const matchesSearch = query === '' || 
        topic.title.toLowerCase().includes(query) ||
        topic.description.toLowerCase().includes(query) ||
        topic.category.toLowerCase().includes(query);

      return matchesLevel && matchesCategory && matchesSearch;
    });
  }, [selectedLevelId, selectedCategory, searchQuery]);

  // Launch handlers
  const handleOpenTopicLauncher = (topic) => {
    setLauncherTarget(topic);
    setIsChallengeLaunch(false);
    setIsLauncherOpen(true);
  };

  const handleOpenChallengeLauncher = (challenge) => {
    setLauncherTarget(challenge);
    setIsChallengeLaunch(true);
    setIsLauncherOpen(true);
  };

  const handleConfirmLaunch = async ({ target, isChallenge, experienceYears }) => {
    try {
      // Call existing interview workflow with mapped parameters
      if (onStartInterview) {
        const jobTitle = isChallenge 
          ? `Technical Challenge: ${target.title}` 
          : `${target.title} Software Engineer`;
        
        const techStack = target.category || target.title;
        const difficulty = target.difficulty || 'Medium';

        await onStartInterview({
          jobTitle,
          techStack,
          experienceYears,
          difficulty,
          category: target.category || 'TECHNICAL'
        });
      }
    } catch (err) {
      console.error("Failed to launch interview session:", err);
      setError("Failed to initialize AI Interview session. Please try again.");
    }
  };

  const handleContinueLearning = () => {
    // Find first uncompleted topic in the current unlocked level
    const unlockedTopic = TOPICS.find(
      (t) => progress.unlockedLevels.includes(t.level) && !progress.completedTopics.includes(t.id)
    ) || TOPICS[0];

    handleOpenTopicLauncher(unlockedTopic);
  };

  return (
    <div className="min-h-screen bg-transparent text-[#F8FAFC] -mt-8 -mx-4 sm:-mx-6 px-4 sm:px-6 py-8 theme-transition">
      <div className="max-w-7xl mx-auto space-y-8">
        
        {/* ========================================================= */}
        {/* SECTION A: Header and Page Introduction */}
        {/* ========================================================= */}
        <header className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-6 border-b border-[#8B5CF6]/20">
          <div>
            {/* Breadcrumb */}
            <nav className="flex items-center space-x-2 text-xs font-semibold text-[#A6B3D1] mb-2">
              <button 
                onClick={onNavigateHome}
                className="hover:text-[#38BDF8] transition-colors"
              >
                Home
              </button>
              <ChevronRight className="h-3.5 w-3.5 text-[#8B5CF6]/60" />
              <span className="text-[#38BDF8] font-bold">Technical</span>
              <ChevronRight className="h-3.5 w-3.5 text-[#8B5CF6]/60" />
              <span className="text-[#F8FAFC]">AI Interview Quest</span>
            </nav>

            {/* Title & Subtitle */}
            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-black tracking-tight text-[#F8FAFC] flex items-center space-x-3">
              <span>Technical Interview Journey</span>
              <span className="hidden sm:inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-gradient-to-r from-[#8B5CF6] to-[#38BDF8] text-white shadow-md shadow-[#8B5CF6]/30">
                Quest Mode
              </span>
            </h1>
            <p className="text-xs sm:text-sm text-[#A6B3D1] mt-1 font-medium">
              Learn. Practice. Solve. Earn Points. Get Interview Ready.
            </p>
          </div>

          {/* Quick Metrics Badges & Refresh */}
          <div className="flex items-center space-x-3 self-start md:self-center">
            {/* Streak Badge */}
            <div className="flex items-center space-x-2 px-3.5 py-2 rounded-2xl bg-[#0D1630] border border-[#8B5CF6]/30 shadow-md">
              <Flame className="h-4 w-4 text-amber-400 fill-current" />
              <div className="text-left">
                <div className="text-[10px] uppercase font-bold text-[#A6B3D1] leading-none">
                  Streak
                </div>
                <div className="text-sm font-black text-[#F8FAFC] leading-tight">
                  {progress.streak} Days
                </div>
              </div>
            </div>

            {/* Points Badge */}
            <div className="flex items-center space-x-2 px-3.5 py-2 rounded-2xl bg-[#0D1630] border border-[#8B5CF6]/30 shadow-md">
              <Trophy className="h-4 w-4 text-[#FBBF24]" />
              <div className="text-left">
                <div className="text-[10px] uppercase font-bold text-[#A6B3D1] leading-none">
                  Points
                </div>
                <div className="text-sm font-black text-[#FBBF24] leading-tight">
                  {progress.totalPoints}
                </div>
              </div>
            </div>

            {/* Sync Button */}
            <button
              onClick={() => fetchProgress(true)}
              disabled={refreshing}
              className="p-2.5 rounded-2xl bg-[#0D1630] border border-[#8B5CF6]/20 text-[#A6B3D1] hover:text-[#38BDF8] hover:border-[#38BDF8]/40 transition-all"
              title="Sync Quest Progress"
              aria-label="Refresh journey data"
            >
              <RefreshCw className={`h-4 w-4 ${refreshing ? 'animate-spin text-[#38BDF8]' : ''}`} />
            </button>
          </div>
        </header>

        {/* Global Error Banner */}
        {error && (
          <div className="p-4 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs sm:text-sm flex items-start space-x-3">
            <AlertTriangle className="h-5 w-5 shrink-0 mt-0.5" />
            <div className="flex-1">
              <p className="font-bold">Journey Sync Notice</p>
              <p className="text-xs text-rose-200/80">{error}</p>
            </div>
          </div>
        )}

        {/* ========================================================= */}
        {/* SECTION G: AI Mentor Guidance Bar */}
        {/* ========================================================= */}
        <section aria-label="AI Mentor Guidance">
          <MentorPanel 
            progress={progress}
            onTakeAction={(suggestedTopic) => {
              setSearchQuery(suggestedTopic);
            }}
          />
        </section>

        {/* ========================================================= */}
        {/* SECTION B: Interactive Journey Map */}
        {/* ========================================================= */}
        <section aria-label="Journey Map Progression Path">
          <JourneyMap
            levels={LEVELS}
            unlockedLevels={progress.unlockedLevels}
            completedTopics={progress.completedTopics}
            selectedLevelId={selectedLevelId}
            onSelectLevel={(levelId) => setSelectedLevelId(levelId)}
          />
        </section>

        {/* Main Content Layout: Central Quest Modules + Right Sidebar Progress */}
        <div className="flex flex-col lg:flex-row items-start gap-8">
          
          {/* Main Modules Column */}
          <div className="flex-1 w-full space-y-8">
            
            {/* ========================================================= */}
            {/* SECTION C: Topic Filter Bar */}
            {/* ========================================================= */}
            <section aria-label="Topic Filter & Search">
              <TopicFilter
                selectedCategory={selectedCategory}
                onSelectCategory={(catId) => setSelectedCategory(catId)}
                searchQuery={searchQuery}
                onSearchChange={(q) => setSearchQuery(q)}
                totalMatching={filteredTopics.length}
              />
            </section>

            {/* ========================================================= */}
            {/* SECTION D: Level and Topic Cards */}
            {/* ========================================================= */}
            <section aria-label="Interview Quest Topics">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="text-lg font-black text-[#F8FAFC] flex items-center space-x-2">
                    <BookOpen className="h-5 w-5 text-[#38BDF8]" />
                    <span>
                      {selectedCategory === 'ALL'
                        ? `Level ${selectedLevelId} Topics: ${LEVELS.find((l) => l.id === selectedLevelId)?.title}`
                        : `${selectedCategory.replace('_', ' ')} Topics`}
                    </span>
                  </h3>
                  <p className="text-xs text-[#A6B3D1] mt-0.5">
                    Select a topic to launch an adaptive AI interview session and test your comprehension.
                  </p>
                </div>
              </div>

              {loading ? (
                <LoadingState />
              ) : filteredTopics.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
                  {filteredTopics.map((topic) => {
                    const isLocked = !progress.unlockedLevels.includes(topic.level);
                    const isCompleted = progress.completedTopics.includes(topic.id);

                    return (
                      <TopicCard
                        key={topic.id}
                        topic={topic}
                        isLocked={isLocked}
                        isCompleted={isCompleted}
                        onLaunch={handleOpenTopicLauncher}
                      />
                    );
                  })}
                </div>
              ) : (
                <EmptyState
                  title="No Matching Topics Found"
                  message={`We couldn't find any topics matching "${searchQuery}" in this view.`}
                  onReset={() => {
                    setSearchQuery('');
                    setSelectedCategory('ALL');
                  }}
                />
              )}
            </section>

            {/* ========================================================= */}
            {/* SECTION E: Recommended Challenges */}
            {/* ========================================================= */}
            <section aria-label="Recommended Challenges" className="pt-4 border-t border-[#8B5CF6]/20">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="text-lg font-black text-[#F8FAFC] flex items-center space-x-2">
                    <Swords className="h-5 w-5 text-[#FBBF24]" />
                    <span>Recommended Timed Challenges</span>
                  </h3>
                  <p className="text-xs text-[#A6B3D1] mt-0.5">
                    High-stakes mixed assessments with verified bounty rewards and difficulty scaling.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {CHALLENGES.map((challenge) => {
                  const isCompleted = progress.completedChallenges.includes(challenge.id);
                  return (
                    <ChallengeCard
                      key={challenge.id}
                      challenge={challenge}
                      isCompleted={isCompleted}
                      onStart={handleOpenChallengeLauncher}
                    />
                  );
                })}
              </div>
            </section>
          </div>

          {/* ========================================================= */}
          {/* SECTION F: Progress and Achievement Panel (Sidebar) */}
          {/* ========================================================= */}
          <ProgressPanel
            progress={progress}
            totalLevels={LEVELS.length}
            totalTopicsCount={TOPICS.length}
            onContinueLearning={handleContinueLearning}
          />
        </div>

        {/* Modal: Interview Launcher Preview & Launch Confirmation */}
        <InterviewLauncher
          isOpen={isLauncherOpen}
          target={launcherTarget}
          isChallenge={isChallengeLaunch}
          onClose={() => setIsLauncherOpen(false)}
          onConfirmLaunch={handleConfirmLaunch}
          user={user}
        />
      </div>
    </div>
  );
}
