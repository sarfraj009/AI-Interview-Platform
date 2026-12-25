import React from 'react';
import { 
  Code, Cpu, Layers, GitBranch, Database, Network, Braces, 
  Terminal, Hash, Workflow, Boxes, FileCode, Binary, Server, 
  CheckCircle2, Lock, Play, ArrowRight, ShieldCheck, Sparkles 
} from 'lucide-react';

const ICON_MAP = {
  Code,
  Cpu,
  Layers,
  GitBranch,
  Database,
  Network,
  Braces,
  Terminal,
  Hash,
  Workflow,
  Boxes,
  FileCode,
  Binary,
  Server,
  ShieldCheck,
  Sparkles
};

export default function TopicCard({
  topic,
  isLocked = false,
  isCompleted = false,
  onLaunch
}) {
  const IconComponent = ICON_MAP[topic.icon] || Code;

  // Determine difficulty badge colors
  const getDifficultyBadge = (diff) => {
    switch (diff) {
      case 'Hard':
        return 'bg-rose-500/15 text-rose-400 border-rose-500/30';
      case 'Medium':
        return 'bg-amber-500/15 text-[#FBBF24] border-amber-500/30';
      case 'Easy':
      default:
        return 'bg-emerald-500/15 text-[#34D399] border-emerald-500/30';
    }
  };

  return (
    <div
      className={`group relative rounded-2xl p-5 border transition-all duration-300 flex flex-col justify-between overflow-hidden ${
        isLocked
          ? 'bg-[#0A051B]/80 border-slate-800/80 opacity-60 backdrop-blur-sm'
          : isCompleted
          ? 'bg-gradient-to-br from-[#0c1a2e] via-[#0d2229] to-[#0c1a26] border-[#34D399]/40 hover:border-[#34D399]/70 hover:shadow-2xl hover:shadow-[#34D399]/15 hover:-translate-y-1'
          : 'bg-gradient-to-br from-[#130A2E]/85 via-[#1C0E42]/90 to-[#251357]/85 border-purple-500/30 hover:border-[#38BDF8]/60 hover:shadow-2xl hover:shadow-purple-500/25 hover:-translate-y-1 backdrop-blur-md'
      }`}
    >
      {/* Top Border Cyber Light Accent */}
      <div
        className={`absolute inset-x-0 top-0 h-[1.5px] pointer-events-none transition-opacity duration-300 ${
          isLocked
            ? 'bg-slate-800/50'
            : isCompleted
            ? 'bg-gradient-to-r from-transparent via-[#34D399]/50 to-transparent'
            : 'bg-gradient-to-r from-transparent via-[#8B5CF6]/60 to-transparent group-hover:via-[#38BDF8]/80'
        }`}
      />

      {/* Ambient Glow Orbs */}
      {!isLocked && (
        <>
          {/* Top-Right Glow */}
          <div
            className={`absolute -top-10 -right-10 w-36 h-36 rounded-full blur-2xl pointer-events-none transition-all duration-500 group-hover:scale-125 ${
              isCompleted
                ? 'bg-gradient-to-br from-[#34D399]/20 to-[#38BDF8]/10 group-hover:from-[#34D399]/30'
                : 'bg-gradient-to-br from-[#8B5CF6]/25 to-[#38BDF8]/15 group-hover:from-[#8B5CF6]/40 group-hover:to-[#38BDF8]/25'
            }`}
          />

          {/* Bottom-Left Secondary Ambient Glow */}
          <div
            className={`absolute -bottom-10 -left-10 w-28 h-28 rounded-full blur-2xl pointer-events-none transition-opacity duration-500 ${
              isCompleted
                ? 'bg-[#34D399]/10 opacity-60 group-hover:opacity-100'
                : 'bg-[#8B5CF6]/15 opacity-40 group-hover:opacity-80'
            }`}
          />
        </>
      )}

      {/* Top row: Icon, Difficulty, and Completed status */}
      <div className="relative z-10">
        <div className="flex items-start justify-between gap-3 mb-3.5">
          <div
            className={`p-3 rounded-xl border flex items-center justify-center transition-transform group-hover:scale-105 ${
              isLocked
                ? 'bg-slate-900 border-slate-800 text-slate-500'
                : isCompleted
                ? 'bg-[#34D399]/10 border-[#34D399]/30 text-[#34D399]'
                : 'bg-[#8B5CF6]/15 border-[#8B5CF6]/30 text-[#A78BFA] group-hover:text-[#38BDF8] group-hover:border-[#38BDF8]/40'
            }`}
          >
            {isLocked ? (
              <Lock className="h-5 w-5" />
            ) : (
              <IconComponent className="h-5 w-5" />
            )}
          </div>

          <div className="flex items-center space-x-2">
            <span
              className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider border ${getDifficultyBadge(
                topic.difficulty
              )}`}
            >
              {topic.difficulty}
            </span>

            {isCompleted && (
              <span className="flex items-center space-x-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#34D399]/15 text-[#34D399] border border-[#34D399]/30">
                <CheckCircle2 className="h-3 w-3" />
                <span>Solved</span>
              </span>
            )}
          </div>
        </div>

        {/* Title & Description */}
        <h4 className="text-base font-bold text-[#F8FAFC] group-hover:text-white transition-colors mb-1.5 flex items-center justify-between">
          <span>{topic.title}</span>
          <span className="text-[11px] font-normal text-[#A6B3D1]">
            Lvl {topic.level}
          </span>
        </h4>
        <p className="text-xs text-[#A6B3D1] leading-relaxed line-clamp-2 mb-4">
          {topic.description}
        </p>
      </div>

      {/* Bottom Section: Meta info & Action Button */}
      <div className="pt-3 border-t border-[#8B5CF6]/15 relative z-10">
        <div className="flex items-center justify-between text-xs text-[#A6B3D1] mb-3">
          <div className="flex items-center space-x-1.5">
            <span className="text-[#38BDF8] font-bold">{topic.questionsCount || topic.questionCount || 10}</span>
            <span>questions</span>
          </div>
          <div className="flex items-center space-x-1 text-[#FBBF24]">
            <Sparkles className="h-3.5 w-3.5" />
            <span className="font-semibold">+{topic.points || topic.xp || 50} pts</span>
          </div>
        </div>

        {/* Action Button */}
        {isLocked ? (
          <button
            disabled
            className="w-full py-2.5 px-4 rounded-xl bg-slate-900 border border-slate-800 text-slate-500 text-xs font-bold flex items-center justify-center space-x-2 cursor-not-allowed"
          >
            <Lock className="h-3.5 w-3.5" />
            <span>Complete Level {topic.level - 1} First</span>
          </button>
        ) : (
          <button
            onClick={() => onLaunch(topic)}
            className={`w-full py-2.5 px-4 rounded-xl text-xs font-bold flex items-center justify-center space-x-2 transition-all duration-200 shadow-md ${
              isCompleted
                ? 'bg-[#0D1630] border border-[#34D399]/40 text-[#34D399] hover:bg-[#34D399]/15'
                : 'bg-gradient-to-r from-[#8B5CF6] to-[#7C3AED] hover:from-[#A78BFA] hover:to-[#8B5CF6] text-white shadow-[#8B5CF6]/25 hover:shadow-lg hover:shadow-[#8B5CF6]/40'
            }`}
          >
            {isCompleted ? (
              <>
                <span>Practice Again</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </>
            ) : (
              <>
                <Play className="h-3.5 w-3.5 fill-current" />
                <span>Start Practice</span>
              </>
            )}
          </button>
        )}
      </div>
    </div>
  );
}
