import React from 'react';
import { ArrowLeft } from 'lucide-react';
import { LeaderboardEntry } from '../types/game';
import { TopTenLeaderboardCard } from './TopTenLeaderboardCard';

interface LeaderboardViewProps {
  entries: LeaderboardEntry[];
  currentStudentId?: string;
  onBack: () => void;
}

export const LeaderboardView: React.FC<LeaderboardViewProps> = ({
  entries,
  currentStudentId,
  onBack,
}) => {
  return (
    <div className="min-h-screen w-full bg-[#FFFBF0] text-stone-900">
      <div className="mx-auto w-full max-w-3xl px-4 py-6 sm:px-6 sm:py-10">
        <div className="mb-6 flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={onBack}
            className="min-h-[44px] inline-flex items-center gap-2 rounded-xl border border-amber-200 bg-white px-4 py-2 text-sm font-semibold text-stone-800 shadow-xs transition-colors hover:bg-amber-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Back to Home</span>
          </button>

          <span className="text-xs font-semibold text-stone-500">
            Student IDs masked for privacy
          </span>
        </div>

        <TopTenLeaderboardCard
          entries={entries}
          currentStudentId={currentStudentId}
          title="Top 10 Board"
          subtitle="Ranked by Personal Best Score per Student ID"
          emptyActionLabel="Register & Play"
          onEmptyAction={onBack}
        />
      </div>
    </div>
  );
};
