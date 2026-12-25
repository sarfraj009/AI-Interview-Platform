import React from 'react';

function ProgressBar({ current, total }) {
  const percentage = (current / total) * 100;

  return (
    <div className="w-full">
      <div className="flex justify-between items-center mb-2">
        <span className="text-xs font-bold uppercase tracking-wider text-brand-textMuted">
          Progress
        </span>
        <span className="text-xs font-extrabold text-indigo-400">
          Question {current} of {total}
        </span>
      </div>
      
      {/* Track bar */}
      <div className="w-full h-2.5 bg-brand-dark/80 rounded-full overflow-hidden border border-brand-border/40">
        <div 
          className="h-full bg-gradient-to-r from-indigo-500 via-indigo-600 to-purple-600 rounded-full transition-all duration-500 ease-out"
          style={{ width: `${percentage}%` }}
        ></div>
      </div>

      {/* Steps indicators */}
      <div className="flex justify-between mt-3 px-1">
        {Array.from({ length: total }, (_, i) => {
          const stepNumber = i + 1;
          const isActive = stepNumber === current;
          const isCompleted = stepNumber < current;

          return (
            <div 
              key={stepNumber}
              className={`h-2.5 w-2.5 rounded-full transition-all duration-300 ${
                isActive ? 'bg-indigo-500 ring-4 ring-indigo-500/20 scale-125' : 
                isCompleted ? 'bg-indigo-400' : 'bg-slate-800'
              }`}
            ></div>
          );
        })}
      </div>
    </div>
  );
}

export default ProgressBar;
