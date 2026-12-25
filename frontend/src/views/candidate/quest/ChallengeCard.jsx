import React from 'react';
import { Swords, Clock, HelpCircle, Award, ArrowRight, Zap, CheckCircle2 } from 'lucide-react';

export default function ChallengeCard({
  challenge,
  isCompleted = false,
  onStart
}) {
  const getBadgeStyle = (diff) => {
    switch (diff) {
      case 'Hard':
        return {
          border: 'border-rose-500/30 hover:border-rose-500/60',
          badge: 'bg-rose-500/15 text-rose-400 border-rose-500/30',
          gradient: 'from-rose-500/10 to-transparent',
          iconColor: 'text-rose-400',
          button: 'bg-gradient-to-r from-rose-600 to-pink-600 hover:from-rose-500 hover:to-pink-500'
        };
      case 'Medium':
        return {
          border: 'border-amber-500/30 hover:border-amber-500/60',
          badge: 'bg-amber-500/15 text-[#FBBF24] border-amber-500/30',
          gradient: 'from-amber-500/10 to-transparent',
          iconColor: 'text-[#FBBF24]',
          button: 'bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-500 hover:to-orange-500'
        };
      case 'Mixed':
        return {
          border: 'border-[#38BDF8]/30 hover:border-[#38BDF8]/60',
          badge: 'bg-[#38BDF8]/15 text-[#38BDF8] border-[#38BDF8]/30',
          gradient: 'from-[#38BDF8]/10 to-transparent',
          iconColor: 'text-[#38BDF8]',
          button: 'bg-gradient-to-r from-[#0284C7] to-[#38BDF8] hover:from-[#38BDF8] hover:to-[#0284C7]'
        };
      case 'Easy':
      default:
        return {
          border: 'border-[#34D399]/30 hover:border-[#34D399]/60',
          badge: 'bg-[#34D399]/15 text-[#34D399] border-[#34D399]/30',
          gradient: 'from-[#34D399]/10 to-transparent',
          iconColor: 'text-[#34D399]',
          button: 'bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500'
        };
    }
  };

  const style = getBadgeStyle(challenge.difficulty);

  return (
    <div
      className={`relative rounded-2xl p-5 border bg-[#111D38] ${style.border} transition-all duration-300 hover:shadow-xl hover:-translate-y-1 flex flex-col justify-between overflow-hidden group`}
    >
      {/* Background Accent Glow */}
      <div
        className={`absolute top-0 right-0 w-36 h-36 bg-gradient-to-br ${style.gradient} rounded-full blur-2xl -mr-10 -mt-10 pointer-events-none`}
      />

      <div>
        {/* Top Header */}
        <div className="flex items-center justify-between mb-3.5">
          <div className="flex items-center space-x-2.5">
            <div className={`p-2 rounded-xl bg-[#080D20] border border-[#8B5CF6]/20 ${style.iconColor}`}>
              <Swords className="h-4 w-4" />
            </div>
            <span
              className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider border ${style.badge}`}
            >
              {challenge.difficulty}
            </span>
          </div>

          {isCompleted && (
            <span className="flex items-center space-x-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#34D399]/15 text-[#34D399] border border-[#34D399]/30">
              <CheckCircle2 className="h-3 w-3" />
              <span>Conquered</span>
            </span>
          )}
        </div>

        {/* Title & Description */}
        <h4 className="text-base font-bold text-[#F8FAFC] group-hover:text-white transition-colors mb-1.5">
          {challenge.title}
        </h4>
        <p className="text-xs text-[#A6B3D1] leading-relaxed line-clamp-2 mb-4">
          {challenge.description}
        </p>
      </div>

      {/* Meta Stats & Button */}
      <div>
        <div className="grid grid-cols-3 gap-2 py-3 px-3 rounded-xl bg-[#080D20]/70 border border-[#8B5CF6]/15 mb-4 text-center">
          <div>
            <div className="flex items-center justify-center space-x-1 text-[11px] text-[#A6B3D1] mb-0.5">
              <Clock className="h-3 w-3 text-[#38BDF8]" />
              <span>Time</span>
            </div>
            <span className="text-xs font-bold text-[#F8FAFC]">{challenge.duration}</span>
          </div>

          <div>
            <div className="flex items-center justify-center space-x-1 text-[11px] text-[#A6B3D1] mb-0.5">
              <HelpCircle className="h-3 w-3 text-[#A78BFA]" />
              <span>Qs</span>
            </div>
            <span className="text-xs font-bold text-[#F8FAFC]">{challenge.questionsCount || challenge.questionCount || 5}</span>
          </div>

          <div>
            <div className="flex items-center justify-center space-x-1 text-[11px] text-[#A6B3D1] mb-0.5">
              <Award className="h-3 w-3 text-[#FBBF24]" />
              <span>Bounty</span>
            </div>
            <span className="text-xs font-bold text-[#FBBF24]">+{challenge.points || challenge.rewardPoints || 100}</span>
          </div>
        </div>

        <button
          onClick={() => onStart(challenge)}
          className={`w-full py-2.5 px-4 rounded-xl text-xs font-bold text-white flex items-center justify-center space-x-2 transition-all duration-200 shadow-md ${
            isCompleted
              ? 'bg-[#111D38] border border-[#34D399]/40 text-[#34D399] hover:bg-[#34D399]/10'
              : `${style.button} shadow-black/20`
          }`}
        >
          {isCompleted ? (
            <>
              <span>Retake Challenge</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </>
          ) : (
            <>
              <Zap className="h-3.5 w-3.5 fill-current" />
              <span>Start Challenge</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
}
