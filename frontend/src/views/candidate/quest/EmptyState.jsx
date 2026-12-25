import React from 'react';
import { SearchX, RotateCcw } from 'lucide-react';

export default function EmptyState({
  title = "No topics found",
  message = "Try adjusting your search query or selecting a different category filter.",
  onReset
}) {
  return (
    <div className="rounded-2xl p-8 sm:p-12 text-center bg-[#111D38]/50 border border-dashed border-[#8B5CF6]/20 my-6">
      <div className="p-4 rounded-2xl bg-[#0D1630] border border-[#8B5CF6]/20 text-[#A6B3D1] inline-flex items-center justify-center mb-4">
        <SearchX className="h-8 w-8 text-[#A78BFA]" />
      </div>
      <h3 className="text-base sm:text-lg font-bold text-[#F8FAFC] mb-1">
        {title}
      </h3>
      <p className="text-xs sm:text-sm text-[#A6B3D1] max-w-md mx-auto mb-5 leading-relaxed">
        {message}
      </p>
      {onReset && (
        <button
          onClick={onReset}
          className="inline-flex items-center space-x-2 py-2 px-4 rounded-xl text-xs font-bold text-[#F8FAFC] bg-[#0D1630] border border-[#8B5CF6]/30 hover:border-[#38BDF8] hover:text-[#38BDF8] transition-colors"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          <span>Reset Filters</span>
        </button>
      )}
    </div>
  );
}
