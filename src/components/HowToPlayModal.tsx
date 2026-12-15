import React, { useEffect } from 'react';
import { X, Clock, Sparkles, Ban, Award, Trophy } from 'lucide-react';

interface HowToPlayModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const HowToPlayModal: React.FC<HowToPlayModalProps> = ({ isOpen, onClose }) => {
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-stone-950/55 backdrop-blur-xs p-0 sm:p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="how-to-play-title"
    >
      <div
        className="w-full sm:max-w-lg rounded-t-3xl sm:rounded-3xl border border-amber-200 bg-[#FFFBF0] shadow-2xl max-h-[90vh] flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-amber-200/80 bg-white px-5 py-4 sm:px-6">
          <div>
            <h2
              id="how-to-play-title"
              className="font-display text-xl font-bold text-stone-900"
            >
              How to Play & Scoring
            </h2>
            <p className="text-xs text-stone-500">
              Potato Culinary Vocabulary Challenge
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close How to Play modal"
            className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-xl text-stone-500 hover:bg-amber-100/70 hover:text-stone-900 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 cursor-pointer"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="overflow-y-auto px-5 py-5 sm:px-6 space-y-5">
          {/* Rule 1: 60-Second Timer */}
          <div className="flex items-start gap-3.5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-sky-100 text-sky-700">
              <Clock className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-stone-900">
                60-Second Countdown Timer
              </h3>
              <p className="mt-1 text-sm text-stone-600 leading-relaxed">
                Each round starts at <span className="font-semibold text-stone-800">60 seconds</span>. Every valid unique dish adds{' '}
                <span className="font-semibold text-emerald-700">+3 seconds</span> back to the clock (up to a 60s cap).
              </p>
            </div>
          </div>

          <hr className="border-amber-200/60" />

          {/* Rule 2: Unique Naming */}
          <div className="flex items-start gap-3.5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-amber-800">
              <Sparkles className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-stone-900">
                Unique Potato Dish Naming
              </h3>
              <p className="mt-1 text-sm text-stone-600 leading-relaxed">
                Type as many English names of potato-based dishes as possible before time runs out. Need inspiration? Use the in-game clue button for a dish hint.
              </p>
            </div>
          </div>

          <hr className="border-amber-200/60" />

          {/* Rule 3: No-Duplicate Rule */}
          <div className="flex items-start gap-3.5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-red-100 text-red-700">
              <Ban className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-stone-900">
                Strict No-Duplicate Rule
              </h3>
              <p className="mt-1 text-sm text-stone-600 leading-relaxed">
                Repeating the same dish—or an alias like{' '}
                <span className="font-medium text-stone-800">&ldquo;Fries&rdquo;</span> after{' '}
                <span className="font-medium text-stone-800">&ldquo;French Fries&rdquo;</span>—is blocked and awards{' '}
                <span className="font-semibold text-stone-800">0 points</span>.
              </p>
            </div>
          </div>

          <hr className="border-amber-200/60" />

          {/* Rule 4: Scoring Tiers */}
          <div className="flex items-start gap-3.5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
              <Award className="h-5 w-5" aria-hidden="true" />
            </div>
            <div className="flex-1">
              <h3 className="text-sm font-bold text-stone-900">
                100 / 120 / 150 Point Scoring Tiers
              </h3>
              <div className="mt-2.5 divide-y divide-amber-200/60 rounded-2xl border border-amber-200/80 bg-white">
                <div className="flex items-center justify-between px-3.5 py-2.5 text-sm">
                  <div>
                    <span className="font-semibold text-stone-900">Easy Dish</span>
                    <p className="text-xs text-stone-500">French Fries, Mashed Potatoes, Hash Browns</p>
                  </div>
                  <span className="font-mono tabular-nums font-bold text-emerald-700 whitespace-nowrap ml-3">
                    100 pts
                  </span>
                </div>
                <div className="flex items-center justify-between px-3.5 py-2.5 text-sm">
                  <div>
                    <span className="font-semibold text-stone-900">Medium Dish</span>
                    <p className="text-xs text-stone-500">Croquette, Shepherd&apos;s Pie, Gnocchi, Poutine</p>
                  </div>
                  <span className="font-mono tabular-nums font-bold text-sky-700 whitespace-nowrap ml-3">
                    120 pts
                  </span>
                </div>
                <div className="flex items-center justify-between px-3.5 py-2.5 text-sm">
                  <div>
                    <span className="font-semibold text-stone-900">Challenge Dish</span>
                    <p className="text-xs text-stone-500">Aloo Gobi, Patatas Bravas, Rosti, Vichyssoise</p>
                  </div>
                  <span className="font-mono tabular-nums font-bold text-amber-700 whitespace-nowrap ml-3">
                    150 pts
                  </span>
                </div>
              </div>
            </div>
          </div>

          <hr className="border-amber-200/60" />

          {/* Rule 5: Best Score Leaderboard */}
          <div className="flex items-start gap-3.5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-amber-800">
              <Trophy className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-stone-900">
                Personal Best Score Leaderboard
              </h3>
              <p className="mt-1 text-sm text-stone-600 leading-relaxed">
                Your Student ID keeps track of your highest score across all rounds. Playing again updates your Personal Best without creating duplicate rows on the Top 10 Board.
              </p>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="border-t border-amber-200/80 bg-white px-5 py-4 sm:px-6">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[48px] w-full rounded-xl bg-amber-400 px-5 py-2.5 font-display text-base font-bold text-stone-950 shadow-sm hover:bg-amber-300 active:scale-[0.99] transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 cursor-pointer"
          >
            Got It, Let&apos;s Play
          </button>
        </div>
      </div>
    </div>
  );
};
