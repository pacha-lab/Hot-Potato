import React, { useState } from 'react';
import {
  AlertCircle,
  BookOpen,
  FileSpreadsheet,
  Play,
  Trophy,
  User,
  Hash,
} from 'lucide-react';
import { PlayerInfo, PlayerValidationErrors } from '../types/game';
import { validatePlayerForm } from '../utils/validation';
import { HeroBanner } from './HeroBanner';

interface WelcomeScreenProps {
  initialPlayer: PlayerInfo;
  onStartGame: (player: PlayerInfo) => void;
  onOpenHowToPlay: () => void;
  onOpenLeaderboard: () => void;
  onOpenInstructorExport: () => void;
}

export const WelcomeScreen: React.FC<WelcomeScreenProps> = ({
  initialPlayer,
  onStartGame,
  onOpenHowToPlay,
  onOpenLeaderboard,
  onOpenInstructorExport,
}) => {
  const [firstName, setFirstName] = useState(initialPlayer.firstName);
  const [lastName, setLastName] = useState(initialPlayer.lastName);
  const [studentId, setStudentId] = useState(initialPlayer.studentId);
  const [errors, setErrors] = useState<PlayerValidationErrors>({});
  const [hasSubmitted, setHasSubmitted] = useState(false);

  const revalidateIfSubmitted = (next: PlayerInfo) => {
    if (!hasSubmitted) return;
    const result = validatePlayerForm(next);
    setErrors(result.errors);
  };

  const handleFirstNameChange = (value: string) => {
    setFirstName(value);
    revalidateIfSubmitted({ firstName: value, lastName, studentId });
  };

  const handleLastNameChange = (value: string) => {
    setLastName(value);
    revalidateIfSubmitted({ firstName, lastName: value, studentId });
  };

  const handleStudentIdChange = (value: string) => {
    setStudentId(value);
    revalidateIfSubmitted({ firstName, lastName, studentId: value });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setHasSubmitted(true);
    const result = validatePlayerForm({ firstName, lastName, studentId });

    if (!result.isValid) {
      setErrors(result.errors);
      return;
    }

    setErrors({});
    onStartGame(result.sanitized);
  };

  const errorCount = Object.keys(errors).length;

  return (
    <div className="min-h-screen w-full bg-[#FFFBF0] text-stone-900 flex flex-col justify-between">
      <main className="mx-auto w-full max-w-5xl px-4 py-5 sm:px-6 lg:py-10 flex-1 flex flex-col justify-center">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:gap-8 lg:items-start">
          {/* Left Column: Hero Banner + Quick Action Pill Buttons */}
          <section className="lg:col-span-6 flex flex-col gap-4">
            <HeroBanner />

            {/* Two side-by-side pill buttons below the hero */}
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={onOpenHowToPlay}
                className="min-h-[48px] inline-flex items-center justify-center gap-2 rounded-full border border-sky-200 bg-sky-50 px-4 py-2.5 text-sm font-bold text-sky-900 shadow-sm transition-all duration-150 hover:bg-sky-100 hover:border-sky-300 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 focus-visible:ring-offset-2 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <BookOpen className="h-4 w-4 text-sky-600 shrink-0" aria-hidden="true" />
                <span>How to Play</span>
              </button>

              <button
                type="button"
                onClick={onOpenLeaderboard}
                className="min-h-[48px] inline-flex items-center justify-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-sm font-bold text-emerald-900 shadow-sm transition-all duration-150 hover:bg-emerald-100 hover:border-emerald-300 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:ring-offset-2 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Trophy className="h-4 w-4 text-emerald-600 shrink-0" aria-hidden="true" />
                <span>Top 10 Board</span>
              </button>
            </div>

            {/* Clean unboxed key rules summary on larger screens */}
            <div className="hidden lg:flex items-center justify-between px-2 pt-1 text-xs font-medium text-stone-600">
              <span>60-Second Rapid Naming</span>
              <span aria-hidden="true">·</span>
              <span>100 / 120 / 150 Pt Tiers</span>
              <span aria-hidden="true">·</span>
              <span>Best Score Saved by ID</span>
            </div>
          </section>

          {/* Right Column: Player Registration Form & Primary CTA */}
          <section className="lg:col-span-6">
            <div className="rounded-3xl border border-amber-200/90 bg-white p-5 sm:p-7 shadow-lg shadow-amber-900/5">
              <div className="mb-5">
                <h2 className="font-display text-xl sm:text-2xl font-bold text-stone-900">
                  Player Registration
                </h2>
                <p className="mt-1 text-sm text-stone-600">
                  Enter your name in English and Student ID to join the round.
                </p>
              </div>

              {hasSubmitted && errorCount > 0 && (
                <div
                  role="alert"
                  className="mb-5 flex items-start gap-2.5 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-800"
                >
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" aria-hidden="true" />
                  <span>
                    Please fix the {errorCount === 1 ? 'highlighted field' : `${errorCount} highlighted fields`} below before starting.
                  </span>
                </div>
              )}

              <form onSubmit={handleSubmit} noValidate className="space-y-4">
                {/* First Name */}
                <div>
                  <label
                    htmlFor="firstName"
                    className="block text-sm font-semibold text-stone-800 mb-1.5"
                  >
                    First Name <span className="font-normal text-stone-500">(English)</span>
                  </label>
                  <div className="relative">
                    <User
                      className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-stone-400"
                      aria-hidden="true"
                    />
                    <input
                      id="firstName"
                      name="firstName"
                      type="text"
                      autoComplete="given-name"
                      placeholder="e.g., Somchai"
                      value={firstName}
                      onChange={(e) => handleFirstNameChange(e.target.value)}
                      aria-invalid={Boolean(errors.firstName)}
                      aria-describedby={errors.firstName ? 'firstName-error' : undefined}
                      className={`min-h-[48px] w-full rounded-xl border bg-amber-50/40 pl-10 pr-4 py-2.5 text-base text-stone-900 placeholder:text-stone-400 transition-colors focus:outline-none focus:ring-2 ${
                        errors.firstName
                          ? 'border-red-400 bg-red-50/40 focus:border-red-500 focus:ring-red-200'
                          : 'border-amber-200 hover:border-amber-300 focus:border-amber-500 focus:bg-white focus:ring-amber-200'
                      }`}
                    />
                  </div>
                  {errors.firstName && (
                    <p
                      id="firstName-error"
                      role="alert"
                      className="mt-1.5 flex items-center gap-1.5 text-xs font-semibold text-red-700"
                    >
                      <AlertCircle className="h-3.5 w-3.5 shrink-0 text-red-600" aria-hidden="true" />
                      <span>{errors.firstName}</span>
                    </p>
                  )}
                </div>

                {/* Last Name */}
                <div>
                  <label
                    htmlFor="lastName"
                    className="block text-sm font-semibold text-stone-800 mb-1.5"
                  >
                    Last Name <span className="font-normal text-stone-500">(English)</span>
                  </label>
                  <div className="relative">
                    <User
                      className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-stone-400"
                      aria-hidden="true"
                    />
                    <input
                      id="lastName"
                      name="lastName"
                      type="text"
                      autoComplete="family-name"
                      placeholder="e.g., Jaidee"
                      value={lastName}
                      onChange={(e) => handleLastNameChange(e.target.value)}
                      aria-invalid={Boolean(errors.lastName)}
                      aria-describedby={errors.lastName ? 'lastName-error' : undefined}
                      className={`min-h-[48px] w-full rounded-xl border bg-amber-50/40 pl-10 pr-4 py-2.5 text-base text-stone-900 placeholder:text-stone-400 transition-colors focus:outline-none focus:ring-2 ${
                        errors.lastName
                          ? 'border-red-400 bg-red-50/40 focus:border-red-500 focus:ring-red-200'
                          : 'border-amber-200 hover:border-amber-300 focus:border-amber-500 focus:bg-white focus:ring-amber-200'
                      }`}
                    />
                  </div>
                  {errors.lastName && (
                    <p
                      id="lastName-error"
                      role="alert"
                      className="mt-1.5 flex items-center gap-1.5 text-xs font-semibold text-red-700"
                    >
                      <AlertCircle className="h-3.5 w-3.5 shrink-0 text-red-600" aria-hidden="true" />
                      <span>{errors.lastName}</span>
                    </p>
                  )}
                </div>

                {/* Student ID */}
                <div>
                  <label
                    htmlFor="studentId"
                    className="block text-sm font-semibold text-stone-800 mb-1.5"
                  >
                    Student ID <span className="font-normal text-stone-500">(6–15 digits)</span>
                  </label>
                  <div className="relative">
                    <Hash
                      className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-stone-400"
                      aria-hidden="true"
                    />
                    <input
                      id="studentId"
                      name="studentId"
                      type="text"
                      inputMode="numeric"
                      pattern="[0-9]*"
                      maxLength={15}
                      placeholder="e.g., 6612345678"
                      value={studentId}
                      onChange={(e) => handleStudentIdChange(e.target.value)}
                      aria-invalid={Boolean(errors.studentId)}
                      aria-describedby={errors.studentId ? 'studentId-error' : 'studentId-help'}
                      className={`min-h-[48px] w-full rounded-xl border bg-amber-50/40 pl-10 pr-4 py-2.5 font-mono tabular-nums text-base text-stone-900 placeholder:font-sans placeholder:text-stone-400 transition-colors focus:outline-none focus:ring-2 ${
                        errors.studentId
                          ? 'border-red-400 bg-red-50/40 focus:border-red-500 focus:ring-red-200'
                          : 'border-amber-200 hover:border-amber-300 focus:border-amber-500 focus:bg-white focus:ring-amber-200'
                      }`}
                    />
                  </div>
                  {errors.studentId ? (
                    <p
                      id="studentId-error"
                      role="alert"
                      className="mt-1.5 flex items-center gap-1.5 text-xs font-semibold text-red-700"
                    >
                      <AlertCircle className="h-3.5 w-3.5 shrink-0 text-red-600" aria-hidden="true" />
                      <span>{errors.studentId}</span>
                    </p>
                  ) : (
                    <p id="studentId-help" className="mt-1.5 text-xs text-stone-500">
                      Numbers only. Masked on public boards for privacy.
                    </p>
                  )}
                </div>

                {/* Primary CTA */}
                <div className="pt-2">
                  <button
                    type="submit"
                    className="min-h-[56px] w-full inline-flex items-center justify-center gap-2.5 rounded-2xl bg-amber-400 px-6 py-3.5 font-display text-lg font-extrabold tracking-wide text-stone-950 shadow-md shadow-amber-500/25 border-b-4 border-amber-600 transition-all duration-150 hover:bg-amber-300 active:translate-y-0.5 active:border-b-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 focus-visible:ring-offset-2 whitespace-nowrap cursor-pointer"
                  >
                    <Play className="h-5 w-5 fill-stone-950 shrink-0" aria-hidden="true" />
                    <span>PLAY GAME</span>
                  </button>
                </div>
              </form>
            </div>
          </section>
        </div>
      </main>

      {/* Subtle Footer with Instructor Excel Trigger */}
      <footer className="mx-auto w-full max-w-5xl px-4 pb-6 pt-2 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-stone-500">
        <span>Hot Potato Culinary Vocabulary Game</span>
        <button
          type="button"
          onClick={onOpenInstructorExport}
          className="min-h-[44px] inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-stone-600 font-medium hover:text-stone-900 hover:bg-amber-100/70 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 whitespace-nowrap cursor-pointer"
        >
          <FileSpreadsheet className="h-3.5 w-3.5 text-emerald-700 shrink-0" aria-hidden="true" />
          <span className="underline decoration-stone-300 underline-offset-4">Instructor Excel</span>
        </button>
      </footer>
    </div>
  );
};
