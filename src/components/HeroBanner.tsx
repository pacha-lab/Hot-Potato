import React, { useState } from 'react';
import { FarmerPotatoIllustration } from './FarmerPotatoIllustration';

export const HeroBanner: React.FC = () => {
  const [imageFailed, setImageFailed] = useState(false);

  return (
    <div className="relative w-full overflow-hidden rounded-3xl border border-amber-200/80 bg-gradient-to-b from-sky-200 via-amber-50 to-emerald-100 shadow-lg shadow-amber-900/10 aspect-[16/10] sm:aspect-[16/9]">
      {!imageFailed ? (
        <img
          src={`${import.meta.env.BASE_URL}download.jpg`}
          alt="A young farmer boy in a straw hat, plaid shirt, and blue overalls standing behind a giant potato in a sunny field"
          referrerPolicy="no-referrer"
          onError={() => setImageFailed(true)}
          className="h-full w-full object-cover object-center"
        />
      ) : (
        <FarmerPotatoIllustration className="h-full w-full object-cover" />
      )}

      {/* Measured bottom scrim for WCAG AA+ headline legibility */}
      <div
        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-stone-950/85 via-stone-950/25 to-transparent"
        aria-hidden="true"
      />

      {/* Overlaid Title & Subtitle */}
      <div className="absolute inset-x-0 bottom-0 p-5 sm:p-6">
        <h1 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-amber-300 drop-shadow-[0_2px_8px_rgba(0,0,0,0.65)] text-balance leading-none">
          HOT POTATO
        </h1>
        <p className="mt-1.5 text-sm sm:text-base font-semibold text-amber-50 drop-shadow-[0_1px_4px_rgba(0,0,0,0.7)]">
          Potato Culinary Vocabulary Challenge
        </p>
      </div>
    </div>
  );
};
