import React, { useEffect, useState } from 'react';
import { AlertCircle, ChefHat, Loader2, Send } from 'lucide-react';
import { askCulinaryAssistantWithFallback } from '../utils/culinaryAi';

interface CulinaryAssistantCardProps {
  suggestedQuestion?: string | null;
}

export const CulinaryAssistantCard: React.FC<CulinaryAssistantCardProps> = ({
  suggestedQuestion,
}) => {
  const [question, setQuestion] = useState('');
  const [answer, setAnswer] = useState<string | null>(null);
  const [isFallbackReply, setIsFallbackReply] = useState(false);
  const [lastAsked, setLastAsked] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submitPrompt = async (promptText: string) => {
    const trimmed = promptText.trim();
    if (!trimmed || isLoading) return;

    setIsLoading(true);
    setError(null);
    setLastAsked(trimmed);

    try {
      const result = await askCulinaryAssistantWithFallback(trimmed);
      setAnswer(result.reply);
      setIsFallbackReply(result.isFallback);
    } catch (err) {
      setAnswer(null);
      setIsFallbackReply(false);
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to reach the culinary assistant right now.'
      );
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (suggestedQuestion && suggestedQuestion.trim()) {
      setQuestion(suggestedQuestion);
      void submitPrompt(suggestedQuestion);
    }
    // Only trigger when suggestedQuestion changes
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [suggestedQuestion]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void submitPrompt(question);
  };

  return (
    <section className="rounded-3xl border border-sky-200 bg-white p-5 sm:p-6 shadow-sm">
      <div className="mb-3 flex items-center gap-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-sky-100 text-sky-700">
          <ChefHat className="h-5 w-5" aria-hidden="true" />
        </div>
        <div>
          <h2 className="font-display text-lg font-bold text-stone-900">
            Culinary Vocabulary Assistant
          </h2>
          <p className="text-xs text-stone-500">
            Ask about any potato dish, cooking method, or culinary term in plain English
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-2.5">
        <label htmlFor="culinaryQuestion" className="sr-only">
          Ask a culinary question
        </label>
        <input
          id="culinaryQuestion"
          type="text"
          maxLength={500}
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          placeholder="e.g., What is the difference between Gnocchi and Croquette?"
          className="min-h-[48px] flex-1 rounded-xl border border-sky-200 bg-sky-50/40 px-4 py-2.5 text-sm text-stone-900 placeholder:text-stone-400 focus:border-sky-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-sky-200"
        />
        <button
          type="submit"
          disabled={isLoading || !question.trim()}
          className="min-h-[48px] inline-flex items-center justify-center gap-2 rounded-xl bg-sky-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-sky-500 disabled:opacity-50 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 whitespace-nowrap shrink-0 cursor-pointer"
        >
          {isLoading ? (
            <Loader2 className="h-4 w-4 animate-spin shrink-0" aria-hidden="true" />
          ) : (
            <Send className="h-4 w-4 shrink-0" aria-hidden="true" />
          )}
          <span>{isLoading ? 'Asking...' : 'Ask'}</span>
        </button>
      </form>

      {error && (
        <div
          role="alert"
          className="mt-3 flex items-start gap-2 rounded-2xl border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs sm:text-sm font-medium text-amber-900"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}

      {answer && (
        <div className="mt-3 rounded-2xl border border-sky-200 bg-sky-50/70 p-4">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
            {lastAsked && (
              <p className="text-xs font-semibold text-sky-800">{lastAsked}</p>
            )}
            {isFallbackReply && (
              <span className="text-[11px] font-semibold text-amber-800">
                Offline Culinary Guide (Live AI unreachable)
              </span>
            )}
          </div>
          <p className="text-sm text-stone-800 leading-relaxed whitespace-pre-line">
            {answer}
          </p>
        </div>
      )}
    </section>
  );
};
