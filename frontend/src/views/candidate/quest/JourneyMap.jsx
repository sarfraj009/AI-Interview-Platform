import React from 'react';
import LevelNode from './LevelNode';
import { Sparkles, MapPin, Compass, Shield, Lock, ArrowRight, Award } from 'lucide-react';

function JourneyMap({ levels, unlockedLevels, completedTopics, selectedLevel, onSelectLevel }) {
  // Determine the progression state for each level
  const getLevelState = (lvl) => {
    const isUnlocked = unlockedLevels.includes(lvl.id);
    if (!isUnlocked) return 'locked';

    // Count completed topics in this level
    const completedCount = completedTopics.filter(t => t.startsWith(`lvl${lvl.id}_`)).length;
    if (completedCount >= 3 || (lvl.id === 1 && completedCount >= 2)) {
      return 'completed';
    }
    if (completedCount > 0 || lvl.id === selectedLevel) {
      return 'in_progress';
    }
    return 'available';
  };

  const selectedLevelObj = levels.find(l => l.id === selectedLevel) || levels[0];
  const selectedState = getLevelState(selectedLevelObj);

  return (
    <div className="quest-panel rounded-3xl p-5 sm:p-7 relative overflow-hidden border border-quest-border transition-all">
      
      {/* Decorative ambient background glows */}
      <div className="absolute top-0 left-1/4 w-64 h-64 bg-quest-primary/10 rounded-full blur-3xl pointer-events-none"></div>
      <div className="absolute bottom-0 right-1/4 w-64 h-64 bg-quest-cyan/10 rounded-full blur-3xl pointer-events-none"></div>

      {/* Journey Map Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-6 relative z-10">
        <div>
          <div className="flex items-center space-x-2">
            <span className="p-1.5 rounded-xl bg-quest-primary/20 text-quest-brightViolet border border-quest-primary/30">
              <Compass className="h-4 w-4 animate-spin-slow" />
            </span>
            <h3 className="text-sm sm:text-base font-black text-quest-textPrimary tracking-tight">
              Interactive Journey Progression Map
            </h3>
          </div>
          <p className="text-xs text-quest-textSecondary mt-0.5 font-medium">
            Select a tier to inspect topics, complete coding quests, and unlock advanced interview gauntlets.
          </p>
        </div>

        {/* Selected Tier Chip */}
        <div className="inline-flex items-center space-x-2 bg-slate-900/80 border border-quest-border py-1.5 px-3.5 rounded-2xl text-xs font-bold">
          <span className="text-quest-textSecondary">Selected:</span>
          <span className="text-quest-brightViolet font-black">{selectedLevelObj.title}</span>
          <span className={`px-2 py-0.5 rounded-full text-[9px] uppercase font-black ${
            selectedState === 'completed' 
              ? 'bg-emerald-500/20 text-emerald-400' 
              : selectedState === 'locked' 
              ? 'bg-slate-800 text-slate-400' 
              : 'bg-quest-primary/20 text-quest-brightViolet'
          }`}>
            {selectedState.replace('_', ' ')}
          </span>
        </div>
      </div>

      {/* Journey Map Path Nodes (Responsive winding connectors) */}
      <div className="relative py-4 px-2 sm:px-6 my-2">
        
        {/* Desktop SVG Connector Line */}
        <div className="hidden md:block absolute top-12 left-14 right-14 h-1 pointer-events-none z-0">
          <svg className="w-full h-8 overflow-visible" preserveAspectRatio="none">
            <line
              x1="0"
              y1="4"
              x2="100%"
              y2="4"
              stroke="rgba(139, 92, 246, 0.25)"
              strokeWidth="3"
            />
            {/* Animated Flowing Path */}
            <line
              x1="0"
              y1="4"
              x2={`${Math.min(100, Math.max(15, (unlockedLevels.length / 5) * 100))}%`}
              y2="4"
              stroke="url(#questGlowGradient)"
              strokeWidth="4"
              className="animate-quest-flow"
            />
            <defs>
              <linearGradient id="questGlowGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#38BDF8" />
                <stop offset="50%" stopColor="#8B5CF6" />
                <stop offset="100%" stopColor="#34D399" />
              </linearGradient>
            </defs>
          </svg>
        </div>

        {/* Nodes Grid (Horizontal on Desktop, scrollable on Mobile) */}
        <div className="flex items-center justify-between overflow-x-auto pb-4 md:pb-0 gap-6 sm:gap-4 relative z-10 custom-scrollbar">
          {levels.map((lvl) => {
            const state = getLevelState(lvl);
            const isSelected = lvl.id === selectedLevel;
            return (
              <div key={lvl.id} className="shrink-0 flex-1 flex justify-center min-w-[90px] sm:min-w-[120px]">
                <LevelNode
                  level={lvl}
                  state={state}
                  isSelected={isSelected}
                  onSelect={onSelectLevel}
                />
              </div>
            );
          })}
        </div>

      </div>

      {/* Selected Level Description & Prerequisite Banner */}
      <div className="mt-4 pt-4 border-t border-quest-border/50 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 text-xs">
        <div className="flex items-center space-x-2 text-quest-textSecondary font-medium">
          <span className="text-quest-cyan font-bold">About Level 0{selectedLevelObj.id}:</span>
          <span className="line-clamp-1">{selectedLevelObj.description}</span>
        </div>

        <div className="flex items-center space-x-2 shrink-0">
          <span className="text-[11px] text-quest-textSecondary">Prerequisite:</span>
          <span className="text-[11px] font-bold text-quest-brightViolet bg-quest-primary/10 px-2.5 py-1 rounded-xl border border-quest-primary/20">
            {selectedLevelObj.prerequisite}
          </span>
        </div>
      </div>

    </div>
  );
}

export default JourneyMap;
