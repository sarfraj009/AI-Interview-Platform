import React from 'react';

export default function LoadingState() {
  return (
    <div className="space-y-6 animate-pulse">
      {/* Journey map skeleton */}
      <div className="h-44 rounded-3xl bg-[#0D1630] border border-[#8B5CF6]/15 p-6 flex items-center justify-between">
        {[1, 2, 3, 4, 5].map((i) => (
          <div key={i} className="flex flex-col items-center space-y-3">
            <div className="w-16 h-16 rounded-2xl bg-[#111D38]" />
            <div className="w-20 h-3 rounded bg-[#111D38]" />
          </div>
        ))}
      </div>

      {/* Filter bar skeleton */}
      <div className="h-20 rounded-2xl bg-[#0D1630] border border-[#8B5CF6]/15" />

      {/* Cards grid skeleton */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {[1, 2, 3, 4, 5, 6].map((i) => (
          <div
            key={i}
            className="h-56 rounded-2xl bg-[#111D38] border border-[#8B5CF6]/15 p-5 flex flex-col justify-between"
          >
            <div className="space-y-3">
              <div className="flex justify-between">
                <div className="w-10 h-10 rounded-xl bg-[#0D1630]" />
                <div className="w-16 h-5 rounded-full bg-[#0D1630]" />
              </div>
              <div className="w-3/4 h-5 rounded bg-[#0D1630]" />
              <div className="w-full h-10 rounded bg-[#0D1630]" />
            </div>
            <div className="w-full h-10 rounded-xl bg-[#0D1630]" />
          </div>
        ))}
      </div>
    </div>
  );
}
