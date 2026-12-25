import React from 'react';
import { Lock, CheckCircle2, Play, Sparkles, Shield, ChevronRight } from 'lucide-react';

function LevelNode({ level, state, isSelected, onSelect }) {
  // state: 'locked' | 'available' | 'in_progress' | 'completed'

  const isLocked = state === 'locked';
  const isCompleted = state === 'completed';
  const isInProgress = state === 'in_progress';
  const isAvailable = state === 'available';

  const handleClick = () => {
    if (!isLocked) {
      onSelect(level.id);
    }
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={isLocked}
      aria-label={`Select ${level.title} - ${state}`}
      className={`relative group flex flex-col items-center text-center focus:outline-none transition-all duration-300 ${
        isLocked ? 'cursor-not-allowed opacity-60' : 'cursor-pointer'
      }`}
    >
      {/* Node Circle */}
      <div className={`relative w-16 h-16 sm:w-20 sm:h-20 rounded-3xl flex items-center justify-center transition-all duration-300 ${
        isSelected
          ? 'scale-110 quest-glow-active border-2 border-quest-brightViolet ring-4 ring-quest-primary/30'
          : isCompleted
          ? 'quest-glow-completed border-2 border-quest-success bg-gradient-to-br from-slate-900 to-emerald-950/80 text-quest-success'
          : isInProgress
          ? 'border-2 border-quest-primary bg-gradient-to-br from-slate-900 to-violet-950/80 text-quest-brightViolet'
          : isAvailable
          ? 'border border-quest-border hover:border-quest-brightViolet bg-quest-card text-quest-textPrimary hover:scale-105'
          : 'border border-slate-800 bg-slate-900/60 text-slate-500'
      }`}>
        
        {/* Active Ping Effect */}
        {isSelected && (
          <span className="absolute -top-1 -right-1 flex h-3.5 w-3.5">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-quest-cyan opacity-75"></span>
            <span className="relative inline-flex rounded-full h-3.5 w-3.5 bg-quest-cyan"></span>
          </span>
        )}

        {/* Level Icon / State Icon */}
        <div className="flex flex-col items-center justify-center">
          {isCompleted ? (
            <CheckCircle2 className="h-7 w-7 text-quest-success animate-fadeIn" />
          ) : isLocked ? (
            <Lock className="h-6 w-6 text-slate-500" />
          ) : isInProgress ? (
            <Play className="h-6 w-6 text-quest-brightViolet fill-current animate-pulse" />
          ) : (
            <span className="font-mono font-black text-lg sm:text-xl text-quest-textPrimary">
              0{level.id}
            </span>
          )}
          <span className="text-[8px] font-black uppercase tracking-wider mt-0.5 opacity-80">
            {isCompleted ? 'Done' : isLocked ? 'Locked' : `Lvl ${level.id}`}
          </span>
        </div>
      </div>

      {/* Label and Badge below node */}
      <div className="mt-2.5 max-w-[120px] sm:max-w-[140px]">
        <div className="flex items-center justify-center space-x-1">
          <span className={`text-xs font-black tracking-tight line-clamp-1 transition-colors ${
            isSelected 
              ? 'text-quest-brightViolet' 
              : isCompleted 
              ? 'text-quest-success' 
              : isLocked 
              ? 'text-slate-500' 
              : 'text-quest-textPrimary group-hover:text-quest-brightViolet'
          }`}>
            {level.shortTitle}
          </span>
        </div>

        <span className={`inline-block text-[9px] font-bold px-2 py-0.5 rounded-full mt-1 border ${
          isCompleted
            ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
            : isSelected
            ? 'bg-violet-500/20 text-quest-brightViolet border-violet-500/40'
            : isLocked
            ? 'bg-slate-800/60 text-slate-500 border-slate-700/40'
            : 'bg-slate-800 text-slate-400 border-slate-700'
        }`}>
          {level.badge}
        </span>
      </div>
    </button>
  );
}

export default LevelNode;
