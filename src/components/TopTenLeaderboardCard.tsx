import React from 'react';
import { Medal, Play, Trophy } from 'lucide-react';
import { LeaderboardEntry } from '../types/game';
import { maskStudentId } from '../utils/validation';

interface TopTenLeaderboardCardProps {
  entries: LeaderboardEntry[];
  currentStudentId?: string;
  emptyActionLabel?: string;
  onEmptyAction?: () => void;
  title?: string;
  subtitle?: string;
}

export const TopTenLeaderboardCard: React.FC<TopTenLeaderboardCardProps> = ({
  entries,
  currentStudentId,
  emptyActionLabel,
  onEmptyAction,
  title = 'Top 10 Leaderboard',
  subtitle = 'Live Personal Best scores with PDPA-masked Student IDs',
}) => {
  const topTen = entries.slice(0, 10);

  return (
    <div className="overflow-hidden rounded-3xl border border-amber-200 bg-white shadow-lg shadow-amber-900/5">
      <div className="border-b border-amber-200/80 bg-gradient-to-r from-amber-100/80 via-yellow-50 to-emerald-50 px-5 py-4 sm:px-6">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-amber-400 text-stone-950 shadow-xs">
            <Trophy className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <h2 className="font-display text-xl font-extrabold text-stone-900">
              {title}
            </h2>
            <p className="text-xs sm:text-sm text-stone-600">{subtitle}</p>
          </div>
        </div>
      </div>

      {topTen.length === 0 ? (
        <div className="px-6 py-12 text-center">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-100 text-amber-700">
            <Medal className="h-6 w-6" aria-hidden="true" />
          </div>
          <h3 className="font-display text-lg font-bold text-stone-900">
            No Scores Recorded Yet
          </h3>
          <p className="mx-auto mt-1.5 max-w-sm text-sm text-stone-600">
            Complete a 60-second round to claim the #1 spot on the Top 10 Leaderboard.
          </p>
          {emptyActionLabel && onEmptyAction && (
            <button
              type="button"
              onClick={onEmptyAction}
              className="mt-5 min-h-[48px] inline-flex items-center gap-2 rounded-2xl bg-amber-400 px-6 py-3 font-display text-base font-bold text-stone-950 shadow-sm hover:bg-amber-300 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 cursor-pointer"
            >
              <Play className="h-4 w-4 fill-stone-950" aria-hidden="true" />
              <span>{emptyActionLabel}</span>
            </button>
          )}
        </div>
      ) : (
        <div className="divide-y divide-amber-100">
          {topTen.map((entry, index) => {
            const rank = index + 1;
            const isCurrentPlayer =
              Boolean(currentStudentId) && entry.studentId === currentStudentId;
            const rankBg =
              rank === 1
                ? 'bg-amber-400 text-stone-950'
                : rank === 2
                  ? 'bg-stone-300 text-stone-900'
                  : rank === 3
                    ? 'bg-amber-700 text-amber-50'
                    : 'bg-amber-50 text-stone-700 border border-amber-200';

            return (
              <div
                key={entry.studentId}
                className={`flex items-center justify-between gap-4 px-5 py-3.5 sm:px-6 transition-colors ${
                  isCurrentPlayer
                    ? 'bg-amber-100/75 ring-1 ring-inset ring-amber-300'
                    : 'hover:bg-amber-50/40'
                }`}
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <span
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl font-mono tabular-nums text-sm font-bold ${rankBg}`}
                  >
                    {rank}
                  </span>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="truncate text-sm sm:text-base font-bold text-stone-900">
                        {entry.firstName} {entry.lastName}
                      </p>
                      {isCurrentPlayer && (
                        <span className="rounded-md bg-amber-400 px-1.5 py-0.5 text-[11px] font-extrabold text-stone-950 shrink-0">
                          YOU
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-2 text-xs text-stone-600">
                      <span className="font-mono tabular-nums">
                        {maskStudentId(entry.studentId)}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>
                        {entry.correctCount}{' '}
                        {entry.correctCount === 1 ? 'dish' : 'dishes'}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>
                        {entry.attempts}{' '}
                        {entry.attempts === 1 ? 'attempt' : 'attempts'}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="text-right shrink-0">
                  <span className="font-mono tabular-nums text-lg font-extrabold text-emerald-700">
                    {entry.bestScore}
                  </span>
                  <span className="ml-1 text-xs font-semibold text-stone-500">
                    pts
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
