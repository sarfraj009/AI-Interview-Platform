import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Bot, Sparkles, RefreshCw, Lightbulb, ArrowRight, Compass } from 'lucide-react';

export default function MentorPanel({ progress, onTakeAction }) {
  const [mentorData, setMentorData] = useState(null);
  const [loading, setLoading] = useState(false);

  const fetchMentorAdvice = async () => {
    setLoading(true);
    try {
      const res = await axios.get('http://localhost:8080/api/quest/mentor');
      setMentorData(res.data);
    } catch (err) {
      // Fallback rule-based deterministic advice if network fails
      setMentorData({
        message: 'Review your foundational concepts and attempt medium challenges to build depth.',
        suggestedTopic: 'Arrays and Strings',
        tip: 'Focus on explaining your thought process clearly before coding the optimal solution.'
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMentorAdvice();
  }, [progress?.completedTopics?.length, progress?.currentLevel]);

  return (
    <div className="relative rounded-2xl p-5 bg-gradient-to-r from-[#0D1630] via-[#111D38] to-[#0D1630] border border-[#8B5CF6]/30 shadow-xl shadow-black/20 overflow-hidden">
      {/* Background glow accent */}
      <div className="absolute -right-6 -bottom-6 w-32 h-32 bg-[#38BDF8]/10 rounded-full blur-2xl pointer-events-none" />

      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        {/* Left: AI Mentor Avatar & Text */}
        <div className="flex items-start space-x-3.5">
          <div className="relative p-2.5 rounded-2xl bg-gradient-to-tr from-[#8B5CF6] to-[#38BDF8] text-white shadow-md shadow-[#8B5CF6]/30 shrink-0">
            <Bot className="h-5 w-5" />
            <span className="absolute -top-1 -right-1 flex h-2.5 w-2.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#34D399] opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-[#34D399]"></span>
            </span>
          </div>

          <div>
            <div className="flex items-center space-x-2 mb-1">
              <h4 className="text-xs font-black uppercase tracking-wider text-[#A78BFA] flex items-center space-x-1.5">
                <Sparkles className="h-3.5 w-3.5 text-[#FBBF24]" />
                <span>AI Strategy Mentor</span>
              </h4>
              <span className="text-[10px] px-2 py-0.2 rounded-full bg-[#38BDF8]/15 text-[#38BDF8] font-bold border border-[#38BDF8]/20">
                Contextual
              </span>
            </div>

            <p className="text-xs sm:text-sm font-semibold text-[#F8FAFC] leading-relaxed max-w-2xl">
              {mentorData?.message || 'Analyzing your interview preparation profile...'}
            </p>

            {mentorData?.tip && (
              <div className="mt-2 flex items-center space-x-1.5 text-xs text-[#A6B3D1]">
                <Lightbulb className="h-3.5 w-3.5 text-[#FBBF24] shrink-0" />
                <span className="italic">“{mentorData.tip}”</span>
              </div>
            )}
          </div>
        </div>

        {/* Right: Actions */}
        <div className="flex items-center space-x-2 shrink-0 self-end sm:self-center">
          <button
            onClick={fetchMentorAdvice}
            disabled={loading}
            className="p-2 rounded-xl bg-[#111D38] border border-[#8B5CF6]/20 text-[#A6B3D1] hover:text-[#F8FAFC] hover:border-[#8B5CF6]/40 transition-colors"
            title="Refresh advice"
            aria-label="Refresh AI mentor advice"
          >
            <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin text-[#38BDF8]' : ''}`} />
          </button>

          {mentorData?.suggestedTopic && (
            <button
              onClick={() => onTakeAction?.(mentorData.suggestedTopic)}
              className="py-2 px-3.5 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-[#8B5CF6] to-[#7C3AED] hover:from-[#A78BFA] hover:to-[#8B5CF6] transition-all shadow-md shadow-[#8B5CF6]/20 flex items-center space-x-1.5"
            >
              <span>Explore {mentorData.suggestedTopic}</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
