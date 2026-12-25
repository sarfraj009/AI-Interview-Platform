import React from 'react';
import { Search, X, Filter } from 'lucide-react';
import { CATEGORIES } from './questData';

export default function TopicFilter({
  selectedCategory,
  onSelectCategory,
  searchQuery,
  onSearchChange,
  totalMatching = 0
}) {
  return (
    <div className="bg-[#0D1630]/90 backdrop-blur-md rounded-2xl p-4 sm:p-5 border border-[#8B5CF6]/20 shadow-lg shadow-black/20">
      <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-4">
        
        {/* Search Input */}
        <div className="relative flex-1 max-w-md">
          <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[#A6B3D1]">
            <Search className="h-4 w-4" />
          </div>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search topics, questions, or algorithms..."
            className="w-full pl-10 pr-9 py-2.5 rounded-xl bg-[#111D38] border border-[#8B5CF6]/25 text-[#F8FAFC] placeholder-[#A6B3D1]/60 text-xs sm:text-sm focus:outline-none focus:border-[#38BDF8] focus:ring-1 focus:ring-[#38BDF8] transition-all"
            aria-label="Search topics and questions"
          />
          {searchQuery && (
            <button
              onClick={() => onSearchChange('')}
              className="absolute inset-y-0 right-0 pr-3 flex items-center text-[#A6B3D1] hover:text-[#F8FAFC]"
              aria-label="Clear search query"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        {/* Results Counter */}
        <div className="flex items-center space-x-2 text-xs text-[#A6B3D1] font-medium self-end lg:self-center">
          <Filter className="h-3.5 w-3.5 text-[#A78BFA]" />
          <span>
            Showing <strong className="text-[#38BDF8]">{totalMatching}</strong> topics
          </span>
        </div>
      </div>

      {/* Category Pills Bar */}
      <div className="mt-4 pt-3.5 border-t border-[#8B5CF6]/15 flex items-center space-x-2 overflow-x-auto pb-1 scrollbar-thin scrollbar-thumb-[#8B5CF6]/20">
        {CATEGORIES.map((cat) => {
          const isActive = selectedCategory === cat.id;
          return (
            <button
              key={cat.id}
              onClick={() => onSelectCategory(cat.id)}
              className={`whitespace-nowrap px-3.5 py-1.5 rounded-xl text-xs font-semibold tracking-wide transition-all duration-200 border flex items-center space-x-1.5 focus:outline-none focus:ring-2 focus:ring-[#38BDF8] ${
                isActive
                  ? 'bg-gradient-to-r from-[#8B5CF6] to-[#7C3AED] text-white border-transparent shadow-md shadow-[#8B5CF6]/30'
                  : 'bg-[#111D38]/80 text-[#A6B3D1] border-[#8B5CF6]/20 hover:text-[#F8FAFC] hover:border-[#8B5CF6]/40 hover:bg-[#111D38]'
              }`}
            >
              <span>{cat.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
