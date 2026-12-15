import React, { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  Check,
  CheckCircle2,
  Clock,
  FileSpreadsheet,
  Flag,
  Lightbulb,
  Play,
  Plus,
  RotateCcw,
  Trophy,
  Utensils,
  X,
  XCircle,
} from 'lucide-react';
import { POTATO_DISHES } from '../data/potatoDishes';
import {
  DishClue,
  LeaderboardEntry,
  PlayerInfo,
  TypedWordItem,
} from '../types/game';
import { evaluateSubmission, generateRandomClue } from '../utils/potatoEngine';
import { maskStudentId } from '../utils/validation';
import { CulinaryAssistantCard } from './CulinaryAssistantCard';
import { TopTenLeaderboardCard } from './TopTenLeaderboardCard';

interface GameplayScreenProps {
  player: PlayerInfo;
  leaderboard: LeaderboardEntry[];
  onRoundComplete: (score: number, correctCount: number) => void;
  onBackHome: () => void;
  onOpenInstructorExport: () => void;
}

interface FeedbackState {
  status: 'valid' | 'duplicate' | 'invalid';
  message: string;
}

export const GameplayScreen: React.FC<GameplayScreenProps> = ({
  player,
  leaderboard,
  onRoundComplete,
  onBackHome,
  onOpenInstructorExport,
}) => {
  const [timeLeft, setTimeLeft] = useState(60);
  const [score, setScore] = useState(0);
  const [inputValue, setInputValue] = useState('');
  const [wordWall, setWordWall] = useState<TypedWordItem[]>([]);
  const [matchedDishIds, setMatchedDishIds] = useState<string[]>([]);
  const [activeClue, setActiveClue] = useState<DishClue | null>(null);
  const [isFinished, setIsFinished] = useState(false);
  const [feedback, setFeedback] = useState<FeedbackState | null>(null);
  const [aiQuestion, setAiQuestion] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const savedRoundRef = useRef(false);

  // Auto-focus dish input when round starts or restarts
  useEffect(() => {
    if (!isFinished) {
      inputRef.current?.focus();
    }
  }, [isFinished]);

  // 60-second countdown timer
  useEffect(() => {
    if (isFinished) return;
    const timer = window.setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(timer);
          setIsFinished(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [isFinished]);

  // Persist round score once on completion
  useEffect(() => {
    if (isFinished && !savedRoundRef.current) {
      savedRoundRef.current = true;
      onRoundComplete(score, matchedDishIds.length);
    }
  }, [isFinished, score, matchedDishIds.length, onRoundComplete]);

  const handleSubmitWord = (e: React.FormEvent) => {
    e.preventDefault();
    if (isFinished) return;

    const raw = inputValue.trim();
    if (!raw) {
      inputRef.current?.focus();
      return;
    }

    const match = evaluateSubmission(raw, wordWall);

    if (match.status === 'duplicate') {
      setWordWall((prev) => [
        {
          id: `${Date.now()}-${Math.random()}`,
          text: raw,
          status: 'duplicate',
          points: 0,
          dishId: match.dish?.id,
          canonicalName: match.dish?.answer,
          explanation: match.dish
            ? `Duplicate of ${match.dish.answer} — already credited earlier this round.`
            : 'Duplicate entry — already typed earlier this round.',
        },
        ...prev,
      ]);
      setFeedback({
        status: 'duplicate',
        message: match.reason,
      });
      setInputValue('');
      inputRef.current?.focus();
      return;
    }

    if (match.status === 'valid' && match.dish) {
      const dish = match.dish;
      setScore((prev) => prev + match.points);
      setMatchedDishIds((prev) => [...prev, dish.id]);
      setTimeLeft((prev) => Math.min(60, prev + 3));
      setWordWall((prev) => [
        {
          id: `${Date.now()}-${Math.random()}`,
          text: dish.answer,
          status: 'valid',
          points: match.points,
          dishId: dish.id,
          canonicalName: dish.answer,
          phonetic: dish.phonetic,
          explanation: dish.explanation,
        },
        ...prev,
      ]);
      setFeedback({
        status: 'valid',
        message: `Nice! +${match.points} pts & +3s bonus for ${dish.answer} (${dish.phonetic}).`,
      });
      if (activeClue?.dishId === dish.id) {
        setActiveClue(null);
      }
      setInputValue('');
      inputRef.current?.focus();
      return;
    }

    setWordWall((prev) => [
      {
        id: `${Date.now()}-${Math.random()}`,
        text: raw,
        status: 'invalid',
        points: 0,
        explanation: 'Not recognized in the 30-dish potato culinary list.',
      },
      ...prev,
    ]);
    setFeedback({
      status: 'invalid',
      message: match.reason,
    });
    setInputValue('');
    inputRef.current?.focus();
  };

  const handleShowClue = () => {
    const clue = generateRandomClue(wordWall);
    if (!clue) {
      setFeedback({
        status: 'valid',
        message: `Incredible! You named all ${POTATO_DISHES.length} dishes in the database!`,
      });
      setActiveClue(null);
      return;
    }
    setActiveClue(clue);
    inputRef.current?.focus();
  };

  const handlePlayAgain = () => {
    savedRoundRef.current = false;
    setTimeLeft(60);
    setScore(0);
    setInputValue('');
    setWordWall([]);
    setMatchedDishIds([]);
    setActiveClue(null);
    setFeedback(null);
    setAiQuestion(null);
    setIsFinished(false);
  };

  const timerPercent = Math.max(0, Math.min(100, (timeLeft / 60) * 100));
  const timerBarColor =
    timeLeft <= 10
      ? 'bg-rose-600 animate-pulse'
      : timeLeft <= 25
        ? 'bg-amber-500'
        : 'bg-emerald-500';
  const timerTextColor =
    timeLeft <= 10
      ? 'text-rose-600'
      : timeLeft <= 25
        ? 'text-amber-700'
        : 'text-emerald-700';

  return (
    <div className="min-h-screen w-full bg-[#FFFBF0] text-stone-900">
      <div className="mx-auto w-full max-w-4xl px-4 py-4 sm:px-6 sm:py-8">
        {/* Top Navigation & Player Info */}
        <header className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={onBackHome}
            className="min-h-[44px] inline-flex items-center gap-2 rounded-xl border border-amber-200 bg-white px-3.5 py-2 text-sm font-semibold text-stone-800 shadow-xs hover:bg-amber-50 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Back to Home</span>
          </button>

          <div className="text-right">
            <p className="text-sm font-bold text-stone-900">
              {player.firstName} {player.lastName}
            </p>
            <p className="font-mono tabular-nums text-xs text-stone-500">
              ID: {maskStudentId(player.studentId)}
            </p>
          </div>
        </header>

        {!isFinished ? (
          <>
            {/* Countdown Header & Live Score Pill */}
            <section
              aria-label="Game status and timer"
              className="mb-4 rounded-3xl border border-amber-200 bg-white p-4 sm:p-5 shadow-sm"
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <div
                    className={`flex h-10 w-10 items-center justify-center rounded-2xl ${
                      timeLeft <= 10
                        ? 'bg-rose-100 text-rose-600'
                        : timeLeft <= 25
                          ? 'bg-amber-100 text-amber-700'
                          : 'bg-emerald-100 text-emerald-700'
                    }`}
                  >
                    <Clock className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-stone-500">
                      Time Remaining
                    </p>
                    <p
                      className={`font-mono tabular-nums text-2xl font-extrabold leading-tight ${timerTextColor}`}
                    >
                      {timeLeft}s
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2.5">
                  <div className="inline-flex items-center gap-1.5 rounded-full border border-sky-200 bg-sky-50 px-3.5 py-1.5 text-sm font-bold text-sky-900">
                    <Utensils
                      className="h-4 w-4 text-sky-600 shrink-0"
                      aria-hidden="true"
                    />
                    <span className="font-mono tabular-nums">
                      {matchedDishIds.length}
                    </span>
                    <span className="text-xs font-semibold text-sky-700">
                      {matchedDishIds.length === 1 ? 'dish' : 'dishes'}
                    </span>
                  </div>

                  <div className="inline-flex items-center gap-1.5 rounded-full bg-emerald-600 px-4 py-1.5 text-sm font-extrabold text-white shadow-xs">
                    <span className="font-mono tabular-nums text-base">
                      {score}
                    </span>
                    <span className="text-xs font-semibold text-emerald-100">
                      pts
                    </span>
                  </div>
                </div>
              </div>

              <div
                className="mt-3.5 h-3 w-full overflow-hidden rounded-full bg-stone-100 border border-stone-200/70"
                role="progressbar"
                aria-valuenow={timeLeft}
                aria-valuemin={0}
                aria-valuemax={60}
                aria-label="Round countdown timer"
              >
                <div
                  className={`h-full rounded-full transition-all duration-500 ease-out ${timerBarColor}`}
                  style={{ width: `${timerPercent}%` }}
                />
              </div>
            </section>

            <div className="space-y-4">
              {/* Dish Input & Action Controls */}
              <section className="rounded-3xl border border-amber-200 bg-white p-4 sm:p-6 shadow-md shadow-amber-900/5">
                <form
                  onSubmit={handleSubmitWord}
                  className="flex flex-col sm:flex-row gap-3"
                >
                  <label htmlFor="dishInput" className="sr-only">
                    Enter an English potato dish name
                  </label>
                  <input
                    ref={inputRef}
                    id="dishInput"
                    type="text"
                    autoFocus
                    value={inputValue}
                    onChange={(e) => setInputValue(e.target.value)}
                    placeholder="Type a potato dish (e.g., French Fries, Gnocchi)..."
                    autoComplete="off"
                    autoCapitalize="words"
                    className="min-h-[52px] flex-1 rounded-2xl border border-amber-200 bg-amber-50/40 px-4 py-3 text-base text-stone-900 placeholder:text-stone-400 focus:border-amber-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-200"
                  />
                  <button
                    type="submit"
                    className="min-h-[52px] inline-flex items-center justify-center gap-2 rounded-2xl bg-amber-400 px-6 py-3 font-display text-base font-extrabold text-stone-950 shadow-sm border-b-4 border-amber-600 hover:bg-amber-300 active:translate-y-0.5 active:border-b-2 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Plus className="h-5 w-5 shrink-0" aria-hidden="true" />
                    <span>Add Dish</span>
                  </button>
                </form>

                {/* Secondary Action Row */}
                <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={handleShowClue}
                    className="min-h-[44px] inline-flex items-center gap-2 rounded-full border border-sky-200 bg-sky-50 px-4 py-2 text-sm font-bold text-sky-900 hover:bg-sky-100 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 whitespace-nowrap cursor-pointer"
                  >
                    <Lightbulb
                      className="h-4 w-4 text-sky-600 shrink-0"
                      aria-hidden="true"
                    />
                    <span>Need a Clue?</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setIsFinished(true)}
                    className="min-h-[44px] inline-flex items-center gap-1.5 rounded-xl border border-stone-200 bg-stone-50 px-4 py-2 text-sm font-semibold text-stone-700 hover:bg-stone-100 hover:text-stone-900 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stone-400 whitespace-nowrap cursor-pointer"
                  >
                    <Flag
                      className="h-4 w-4 text-stone-500 shrink-0"
                      aria-hidden="true"
                    />
                    <span>Finish Round</span>
                  </button>
                </div>

                {/* Instant Color-Coded Feedback Banner */}
                {feedback && (
                  <div
                    role="status"
                    aria-live="polite"
                    className={`mt-4 flex items-start gap-2.5 rounded-2xl border px-4 py-3 text-sm font-semibold ${
                      feedback.status === 'valid'
                        ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
                        : feedback.status === 'duplicate'
                          ? 'border-amber-300 bg-amber-50 text-amber-900'
                          : 'border-rose-200 bg-rose-50 text-rose-900'
                    }`}
                  >
                    {feedback.status === 'valid' && (
                      <CheckCircle2
                        className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600"
                        aria-hidden="true"
                      />
                    )}
                    {feedback.status === 'duplicate' && (
                      <AlertTriangle
                        className="mt-0.5 h-4 w-4 shrink-0 text-amber-600"
                        aria-hidden="true"
                      />
                    )}
                    {feedback.status === 'invalid' && (
                      <XCircle
                        className="mt-0.5 h-4 w-4 shrink-0 text-rose-600"
                        aria-hidden="true"
                      />
                    )}
                    <span>{feedback.message}</span>
                  </div>
                )}

                {/* Sky-Blue Clue Banner */}
                {activeClue && (
                  <div className="mt-4 rounded-2xl border border-sky-200 bg-sky-50 p-4 text-sky-950">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold text-sky-800">
                      <span>
                        Category: {activeClue.category} · {activeClue.difficulty}
                      </span>
                      <span className="font-mono tabular-nums">
                        {activeClue.points} pts
                      </span>
                    </div>
                    <p className="mt-1.5 font-mono text-lg font-extrabold tracking-wider text-sky-950">
                      {activeClue.maskedWord}
                    </p>
                    <p className="mt-1 text-sm text-sky-900">
                      {activeClue.explanation}
                    </p>
                  </div>
                )}
              </section>

              {/* Live On-Screen Submitted Word Wall */}
              <section className="rounded-3xl border border-amber-200 bg-white p-4 sm:p-6">
                <div className="mb-3 flex items-center justify-between gap-2">
                  <h2 className="font-display text-base font-bold text-stone-900">
                    Your Submitted Words
                  </h2>
                  <span className="font-mono tabular-nums text-xs font-semibold text-stone-500">
                    {wordWall.length} {wordWall.length === 1 ? 'entry' : 'entries'}
                  </span>
                </div>

                <div className="max-h-60 overflow-y-auto pr-1">
                  {wordWall.length === 0 ? (
                    <p className="py-4 text-sm text-stone-500">
                      Every dish you type appears here immediately. Start naming potato dishes above!
                    </p>
                  ) : (
                    <div className="flex flex-wrap gap-2">
                      {wordWall.map((item) => {
                        if (item.status === 'valid') {
                          return (
                            <span
                              key={item.id}
                              title={
                                item.phonetic && item.explanation
                                  ? `${item.phonetic} — ${item.explanation}`
                                  : undefined
                              }
                              className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-sm font-semibold text-emerald-900"
                            >
                              <Check
                                className="h-3.5 w-3.5 text-emerald-600 shrink-0"
                                aria-hidden="true"
                              />
                              <span>{item.text}</span>
                              <span className="font-mono tabular-nums text-xs font-bold text-emerald-700">
                                +{item.points}
                              </span>
                            </span>
                          );
                        }

                        if (item.status === 'duplicate') {
                          return (
                            <span
                              key={item.id}
                              className="inline-flex items-center gap-1.5 rounded-xl border border-amber-300 bg-amber-50 px-3 py-1.5 text-sm font-semibold text-amber-900"
                            >
                              <span>{item.text}</span>
                              <span className="rounded-md bg-amber-200/70 px-1.5 py-0.5 font-mono text-[11px] font-bold text-amber-900">
                                DUP
                              </span>
                            </span>
                          );
                        }

                        return (
                          <span
                            key={item.id}
                            className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3 py-1.5 text-sm font-medium text-rose-800"
                          >
                            <X
                              className="h-3.5 w-3.5 text-rose-600 shrink-0"
                              aria-hidden="true"
                            />
                            <span className="line-through">{item.text}</span>
                          </span>
                        );
                      })}
                    </div>
                  )}
                </div>
              </section>
            </div>
          </>
        ) : (
          /* Module 4: Round Summary, Full Word Review & Live Top 10 Leaderboard */
          <div className="space-y-6">
            {/* Golden Summary Card */}
            <section className="overflow-hidden rounded-3xl border-2 border-amber-300 bg-gradient-to-br from-amber-100 via-yellow-50 to-amber-50 p-6 sm:p-8 shadow-lg shadow-amber-900/10">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div className="flex items-center gap-3.5">
                  <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-amber-400 text-stone-950 shadow-sm">
                    <Trophy className="h-7 w-7" aria-hidden="true" />
                  </div>
                  <div>
                    <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-stone-900">
                      {timeLeft === 0 ? "Time's Up — Round Complete!" : 'Round Complete!'}
                    </h1>
                    <p className="mt-0.5 text-sm text-stone-700">
                      {player.firstName} {player.lastName}{' '}
                      <span aria-hidden="true">·</span>{' '}
                      <span className="font-mono tabular-nums font-semibold">
                        ID: {maskStudentId(player.studentId)}
                      </span>
                    </p>
                  </div>
                </div>
              </div>

              <div className="mt-6 grid grid-cols-2 gap-3 rounded-2xl border border-amber-300/80 bg-white/90 p-4 sm:p-5">
                <div className="text-center">
                  <p className="text-xs font-semibold text-stone-500">
                    Final Round Score
                  </p>
                  <p className="mt-1 font-mono tabular-nums text-3xl sm:text-4xl font-extrabold text-emerald-700">
                    {score}{' '}
                    <span className="text-base font-bold text-stone-500">
                      pts
                    </span>
                  </p>
                </div>
                <div className="border-l border-amber-200 text-center">
                  <p className="text-xs font-semibold text-stone-500">
                    Unique Valid Dishes
                  </p>
                  <p className="mt-1 font-mono tabular-nums text-3xl sm:text-4xl font-extrabold text-amber-600">
                    {matchedDishIds.length}
                  </p>
                </div>
              </div>

              {/* Two Primary Buttons: Play Again & Export Excel */}
              <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={handlePlayAgain}
                  className="min-h-[52px] inline-flex items-center justify-center gap-2 rounded-2xl bg-amber-400 px-6 py-3 font-display text-base font-extrabold text-stone-950 shadow-sm border-b-4 border-amber-600 hover:bg-amber-300 active:translate-y-0.5 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 cursor-pointer"
                >
                  <RotateCcw className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>Play Again</span>
                </button>

                <button
                  type="button"
                  onClick={onOpenInstructorExport}
                  className="min-h-[52px] inline-flex items-center justify-center gap-2 rounded-2xl bg-emerald-600 px-6 py-3 font-display text-base font-extrabold text-white shadow-sm border-b-4 border-emerald-800 hover:bg-emerald-500 active:translate-y-0.5 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 cursor-pointer"
                >
                  <FileSpreadsheet
                    className="h-4 w-4 shrink-0"
                    aria-hidden="true"
                  />
                  <span>Export Excel</span>
                </button>
              </div>

              <div className="mt-3 text-center">
                <button
                  type="button"
                  onClick={onBackHome}
                  className="min-h-[44px] inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-stone-600 hover:text-stone-900 underline decoration-stone-300 underline-offset-4 cursor-pointer"
                >
                  <Play className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>Switch Student / Back to Registration</span>
                </button>
              </div>
            </section>

            {/* Full Word Review List */}
            <section className="rounded-3xl border border-amber-200 bg-white p-5 sm:p-6 shadow-sm">
              <div className="mb-3 flex items-center justify-between gap-2">
                <div>
                  <h2 className="font-display text-lg font-bold text-stone-900">
                    Full Word Review
                  </h2>
                  <p className="text-xs text-stone-500">
                    Every word typed this round with culinary explanations and points earned
                  </p>
                </div>
                <span className="font-mono tabular-nums text-xs font-semibold text-stone-500">
                  {wordWall.length} {wordWall.length === 1 ? 'entry' : 'entries'}
                </span>
              </div>

              {wordWall.length === 0 ? (
                <p className="py-6 text-center text-sm text-stone-500">
                  No words were submitted during this round. Hit Play Again to give it another try!
                </p>
              ) : (
                <div className="max-h-72 overflow-y-auto divide-y divide-amber-100 pr-1">
                  {wordWall.map((item) => (
                    <div
                      key={item.id}
                      className="flex items-start justify-between gap-3 py-3"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          {item.status === 'valid' && (
                            <CheckCircle2
                              className="h-4 w-4 text-emerald-600 shrink-0"
                              aria-hidden="true"
                            />
                          )}
                          {item.status === 'duplicate' && (
                            <AlertTriangle
                              className="h-4 w-4 text-amber-600 shrink-0"
                              aria-hidden="true"
                            />
                          )}
                          {item.status === 'invalid' && (
                            <XCircle
                              className="h-4 w-4 text-rose-600 shrink-0"
                              aria-hidden="true"
                            />
                          )}

                          <span
                            className={`text-sm font-bold ${
                              item.status === 'invalid'
                                ? 'text-rose-800 line-through'
                                : 'text-stone-900'
                            }`}
                          >
                            {item.text}
                          </span>

                          {item.phonetic && (
                            <span className="text-xs text-stone-500">
                              ({item.phonetic})
                            </span>
                          )}

                          {item.status === 'duplicate' && (
                            <span className="rounded-md bg-amber-100 px-1.5 py-0.5 font-mono text-[11px] font-bold text-amber-900">
                              DUP
                            </span>
                          )}
                        </div>

                        {item.explanation && (
                          <p className="mt-1 pl-6 text-xs sm:text-sm text-stone-600 leading-relaxed">
                            {item.explanation}
                          </p>
                        )}
                      </div>

                      <div className="shrink-0 flex flex-col items-end gap-1.5 text-right">
                        <span
                          className={`font-mono tabular-nums text-sm font-extrabold ${
                            item.status === 'valid'
                              ? 'text-emerald-700'
                              : item.status === 'duplicate'
                                ? 'text-amber-700'
                                : 'text-rose-600'
                          }`}
                        >
                          {item.status === 'valid'
                            ? `+${item.points}`
                            : '0'}{' '}
                          pts
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            setAiQuestion(
                              `Briefly explain the potato dish or term "${item.text}" in plain English.`
                            )
                          }
                          className="text-xs font-semibold text-sky-700 hover:text-sky-900 underline decoration-sky-300 underline-offset-2 cursor-pointer"
                        >
                          Explain
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>

            {/* Culinary Vocabulary Assistant (Server-Side AI Proxy) */}
            <CulinaryAssistantCard suggestedQuestion={aiQuestion} />

            {/* Real-Time Top 10 Leaderboard (PDPA Masked) */}
            <TopTenLeaderboardCard
              entries={leaderboard}
              currentStudentId={player.studentId}
            />
          </div>
        )}
      </div>
    </div>
  );
};
