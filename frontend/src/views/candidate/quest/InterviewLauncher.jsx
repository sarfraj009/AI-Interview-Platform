import React, { useState } from 'react';
import { 
  Sparkles, X, Play, Clock, HelpCircle, Award, 
  CheckCircle2, Shield, AlertCircle 
} from 'lucide-react';

export default function InterviewLauncher({
  target, // topic or challenge object
  isChallenge = false,
  isOpen = false,
  onClose,
  onConfirmLaunch,
  user
}) {
  const [experienceYears, setExperienceYears] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isOpen || !target) return null;

  const handleLaunch = async () => {
    setIsSubmitting(true);
    try {
      await onConfirmLaunch({
        target,
        isChallenge,
        experienceYears
      });
    } finally {
      setIsSubmitting(false);
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
      <div 
        className="w-full max-w-lg rounded-3xl bg-[#0D1630] border border-[#8B5CF6]/30 shadow-2xl shadow-black/60 p-6 relative overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Glow accent */}
        <div className="absolute top-0 right-0 w-40 h-40 bg-[#8B5CF6]/15 rounded-full blur-3xl pointer-events-none" />

        {/* Close Button */}
        <button
          onClick={onClose}
          disabled={isSubmitting}
          className="absolute top-5 right-5 p-2 rounded-xl text-[#A6B3D1] hover:text-[#F8FAFC] hover:bg-[#111D38] border border-transparent hover:border-[#8B5CF6]/20 transition-all"
          aria-label="Close modal"
        >
          <X className="h-5 w-5" />
        </button>

        {/* Header */}
        <div className="flex items-center space-x-3 mb-4">
          <div className="p-3 rounded-2xl bg-gradient-to-tr from-[#8B5CF6] to-[#38BDF8] text-white shadow-lg shadow-[#8B5CF6]/30">
            <Sparkles className="h-6 w-6" />
          </div>
          <div>
            <span className="text-[10px] font-black uppercase tracking-wider text-[#38BDF8]">
              {isChallenge ? 'Timed Assessment Challenge' : `Level ${target.level || 1} Module Practice`}
            </span>
            <h3 className="text-xl font-black text-[#F8FAFC] leading-snug">
              {target.title}
            </h3>
          </div>
        </div>

        {/* Description */}
        <p className="text-xs sm:text-sm text-[#A6B3D1] leading-relaxed mb-5">
          {target.description}
        </p>

        {/* Quest Parameters Summary */}
        <div className="grid grid-cols-3 gap-3 p-3.5 rounded-2xl bg-[#111D38] border border-[#8B5CF6]/20 mb-5 text-center">
          <div>
            <div className="text-[10px] uppercase font-bold text-[#A6B3D1] mb-1 flex items-center justify-center space-x-1">
              <HelpCircle className="h-3 w-3 text-[#38BDF8]" />
              <span>Questions</span>
            </div>
            <div className="text-sm font-black text-[#F8FAFC]">
              {target.questionsCount || target.questionCount || 10} Adaptive
            </div>
          </div>

          <div>
            <div className="text-[10px] uppercase font-bold text-[#A6B3D1] mb-1 flex items-center justify-center space-x-1">
              <Clock className="h-3 w-3 text-[#A78BFA]" />
              <span>Difficulty</span>
            </div>
            <div className="text-sm font-black text-[#FBBF24]">
              {target.difficulty}
            </div>
          </div>

          <div>
            <div className="text-[10px] uppercase font-bold text-[#A6B3D1] mb-1 flex items-center justify-center space-x-1">
              <Award className="h-3 w-3 text-[#34D399]" />
              <span>Reward</span>
            </div>
            <div className="text-sm font-black text-[#34D399]">
              +{target.points || target.xp || target.rewardPoints || 50} Pts
            </div>
          </div>
        </div>

        {/* Configuration: Experience Selector */}
        <div className="mb-6 space-y-2">
          <label className="block text-xs font-bold text-[#A6B3D1]">
            Interview Target Experience Level
          </label>
          <div className="grid grid-cols-3 gap-2">
            {[
              { label: 'Entry Level (0-1 yr)', value: 1 },
              { label: 'Mid-Level (2-4 yrs)', value: 3 },
              { label: 'Senior (5+ yrs)', value: 5 }
            ].map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => setExperienceYears(opt.value)}
                className={`py-2 px-2.5 rounded-xl text-xs font-semibold border transition-all text-center ${
                  experienceYears === opt.value
                    ? 'bg-[#8B5CF6]/20 border-[#38BDF8] text-[#F8FAFC] shadow-sm'
                    : 'bg-[#111D38]/60 border-[#8B5CF6]/15 text-[#A6B3D1] hover:text-[#F8FAFC]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {/* Verification Alert */}
        <div className="flex items-start space-x-2.5 p-3 rounded-xl bg-[#080D20] border border-[#8B5CF6]/15 mb-6 text-xs text-[#A6B3D1]">
          <Shield className="h-4 w-4 text-[#38BDF8] shrink-0 mt-0.5" />
          <span>
            Powered by real-time Gemini AI interview analysis. Responses will be evaluated for technical correctness, clarity, and structural depth.
          </span>
        </div>

        {/* Footer Actions */}
        <div className="flex items-center space-x-3">
          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            className="flex-1 py-3 px-4 rounded-xl text-xs font-bold bg-[#111D38] border border-[#8B5CF6]/20 text-[#A6B3D1] hover:text-[#F8FAFC] transition-colors"
          >
            Cancel
          </button>

          <button
            type="button"
            onClick={handleLaunch}
            disabled={isSubmitting}
            className="flex-1 py-3 px-4 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-[#8B5CF6] via-[#7C3AED] to-[#38BDF8] hover:from-[#A78BFA] hover:to-[#0284C7] transition-all shadow-lg shadow-[#8B5CF6]/30 flex items-center justify-center space-x-2"
          >
            {isSubmitting ? (
              <span>Initializing Session...</span>
            ) : (
              <>
                <Play className="h-4 w-4 fill-current" />
                <span>Launch Interview</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
