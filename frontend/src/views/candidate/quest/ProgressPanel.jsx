import React from 'react';
import { 
  Trophy, Flame, Award, CheckCircle2, ArrowRight, Star, 
  Target, Sparkles, Compass, ShieldAlert 
} from 'lucide-react';

export default function ProgressPanel({
  progress = {},
  totalLevels = 5,
  totalTopicsCount = 18,
  onContinueLearning
}) {
  const {
    currentLevel = 1,
    unlockedLevels = [1],
    completedTopics = [],
    completedChallenges = [],
    totalPoints = 0,
    streak = 0,
    questionsSolved = 0,
    achievements = []
  } = progress;

  // Calculate percentage based on completed topics
  const topicsCompletedCount = completedTopics.length;
  const overallPercentage = Math.min(
    100,
    Math.round((topicsCompletedCount / Math.max(1, totalTopicsCount)) * 100)
  );

  const completedLevelsCount = Math.max(0, unlockedLevels.length - 1);

  // Requirements for next level
  const getNextLevelRequirement = () => {
    if (unlockedLevels.length >= totalLevels) {
      return 'All Journey Levels Unlocked! You are at Master Level.';
    }
    const nextLevel = unlockedLevels.length + 1;
    return `Solve all Level ${unlockedLevels.length} topics to unlock Level ${nextLevel}`;
  };

  return (
    <aside className="w-full lg:w-80 shrink-0 space-y-5">
      {/* Overall Progress Gauge Card */}
      <div className="bg-[#0D1630] rounded-2xl p-5 border border-[#8B5CF6]/20 shadow-xl shadow-black/20 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-32 h-32 bg-[#8B5CF6]/10 rounded-full blur-2xl pointer-events-none" />

        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-black uppercase tracking-wider text-[#F8FAFC] flex items-center space-x-2">
            <Trophy className="h-4 w-4 text-[#FBBF24]" />
            <span>Journey Progress</span>
          </h3>
          <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-[#8B5CF6]/20 text-[#A78BFA] border border-[#8B5CF6]/30">
            Lvl {currentLevel} Adventurer
          </span>
        </div>

        {/* Circular Progress Gauge */}
        <div className="flex items-center space-x-4 my-2">
          <div className="relative w-20 h-20 shrink-0 flex items-center justify-center">
            <svg className="w-20 h-20 transform -rotate-90" viewBox="0 0 36 36">
              {/* Background circle */}
              <path
                className="text-[#111D38]"
                strokeWidth="3.5"
                stroke="currentColor"
                fill="none"
                d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
              />
              {/* Foreground stroke */}
              <path
                className="text-[#38BDF8] transition-all duration-1000 ease-out"
                strokeDasharray={`${overallPercentage}, 100`}
                strokeLinecap="round"
                strokeWidth="3.5"
                stroke="currentColor"
                fill="none"
                d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-lg font-black text-[#F8FAFC]">
                {overallPercentage}%
              </span>
              <span className="text-[9px] uppercase tracking-wider text-[#A6B3D1]">
                Mastery
              </span>
            </div>
          </div>

          <div className="space-y-1.5 flex-1">
            <div className="flex justify-between text-xs">
              <span className="text-[#A6B3D1]">Topics Solved</span>
              <span className="font-bold text-[#F8FAFC]">
                {topicsCompletedCount} / {totalTopicsCount}
              </span>
            </div>
            <div className="flex justify-between text-xs">
              <span className="text-[#A6B3D1]">Levels Conquered</span>
              <span className="font-bold text-[#34D399]">
                {completedLevelsCount} / {totalLevels}
              </span>
            </div>
            <div className="flex justify-between text-xs">
              <span className="text-[#A6B3D1]">Challenges Won</span>
              <span className="font-bold text-[#38BDF8]">
                {completedChallenges.length}
              </span>
            </div>
          </div>
        </div>

        {/* Next Level Gate */}
        <div className="mt-4 pt-3.5 border-t border-[#8B5CF6]/15">
          <div className="flex items-start space-x-2 text-[11px] text-[#A6B3D1] leading-relaxed">
            <Target className="h-3.5 w-3.5 text-[#38BDF8] shrink-0 mt-0.5" />
            <span>{getNextLevelRequirement()}</span>
          </div>
        </div>
      </div>

      {/* Stats Counter Matrix */}
      <div className="grid grid-cols-3 gap-2.5">
        {/* Streak */}
        <div className="bg-[#0D1630] rounded-xl p-3 border border-[#8B5CF6]/20 text-center">
          <div className="flex items-center justify-center space-x-1 text-amber-500 mb-1">
            <Flame className="h-4 w-4 fill-current" />
          </div>
          <div className="text-base font-black text-[#F8FAFC]">{streak}</div>
          <div className="text-[10px] text-[#A6B3D1] font-semibold uppercase">Day Streak</div>
        </div>

        {/* Questions Solved */}
        <div className="bg-[#0D1630] rounded-xl p-3 border border-[#8B5CF6]/20 text-center">
          <div className="flex items-center justify-center space-x-1 text-[#38BDF8] mb-1">
            <CheckCircle2 className="h-4 w-4" />
          </div>
          <div className="text-base font-black text-[#F8FAFC]">{questionsSolved}</div>
          <div className="text-[10px] text-[#A6B3D1] font-semibold uppercase">Solved</div>
        </div>

        {/* Points */}
        <div className="bg-[#0D1630] rounded-xl p-3 border border-[#8B5CF6]/20 text-center">
          <div className="flex items-center justify-center space-x-1 text-[#FBBF24] mb-1">
            <Sparkles className="h-4 w-4" />
          </div>
          <div className="text-base font-black text-[#FBBF24]">{totalPoints}</div>
          <div className="text-[10px] text-[#A6B3D1] font-semibold uppercase">Points</div>
        </div>
      </div>

      {/* Achievements Card */}
      <div className="bg-[#0D1630] rounded-2xl p-5 border border-[#8B5CF6]/20 shadow-xl shadow-black/20">
        <div className="flex items-center justify-between mb-3.5">
          <h4 className="text-xs font-black uppercase tracking-wider text-[#F8FAFC] flex items-center space-x-2">
            <Award className="h-4 w-4 text-[#A78BFA]" />
            <span>Badges & Achievements</span>
          </h4>
          <span className="text-[10px] text-[#A6B3D1] font-bold">
            {achievements.length} Unlocked
          </span>
        </div>

        {achievements.length > 0 ? (
          <div className="space-y-2">
            {achievements.map((ach, idx) => (
              <div
                key={idx}
                className="flex items-center space-x-3 p-2.5 rounded-xl bg-[#111D38]/80 border border-[#8B5CF6]/15 hover:border-[#8B5CF6]/35 transition-colors"
              >
                <div className="p-2 rounded-lg bg-gradient-to-tr from-[#8B5CF6]/30 to-[#38BDF8]/20 text-[#FBBF24] border border-[#FBBF24]/20">
                  <Star className="h-4 w-4 fill-current" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="text-xs font-bold text-[#F8FAFC] truncate">
                    {ach.replace(/_/g, ' ')}
                  </div>
                  <div className="text-[10px] text-[#34D399] font-medium">
                    Verified by AI Session
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="py-4 text-center border border-dashed border-[#8B5CF6]/20 rounded-xl px-3 bg-[#111D38]/40">
            <Star className="h-6 w-6 text-[#A6B3D1]/40 mx-auto mb-1.5" />
            <p className="text-xs font-semibold text-[#A6B3D1]">No achievements unlocked yet</p>
            <p className="text-[10px] text-[#A6B3D1]/70 mt-0.5">
              Complete your first topic or challenge to earn your first badge!
            </p>
          </div>
        )}
      </div>

      {/* Continue Learning Action Card */}
      <div className="bg-gradient-to-br from-[#8B5CF6]/20 via-[#111D38] to-[#0D1630] rounded-2xl p-5 border border-[#8B5CF6]/40 shadow-xl shadow-[#8B5CF6]/10 text-center">
        <h4 className="text-sm font-bold text-white mb-1 flex items-center justify-center space-x-1.5">
          <Compass className="h-4 w-4 text-[#38BDF8]" />
          <span>Keep Your Streak Alive</span>
        </h4>
        <p className="text-xs text-[#A6B3D1] mb-4">
          Next interview evaluation ready. Step up your preparation now!
        </p>
        <button
          onClick={onContinueLearning}
          className="w-full py-2.5 px-4 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-[#8B5CF6] to-[#38BDF8] hover:from-[#A78BFA] hover:to-[#0284C7] transition-all duration-300 shadow-md shadow-[#8B5CF6]/25 flex items-center justify-center space-x-2"
        >
          <span>Continue Learning</span>
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>
    </aside>
  );
}
