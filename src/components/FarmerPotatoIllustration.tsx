import React from 'react';

export const FarmerPotatoIllustration: React.FC<{ className?: string }> = ({
  className = 'w-full h-full',
}) => {
  return (
    <svg
      viewBox="0 0 800 480"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      role="img"
      aria-label="Illustration of a cheerful young farmer boy in a straw hat, plaid shirt, and blue overalls standing behind a giant potato in a sunny meadow"
    >
      <defs>
        <linearGradient id="skyGrad" x1="400" y1="0" x2="400" y2="330" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#38BDF8" />
          <stop offset="65%" stopColor="#BAE6FD" />
          <stop offset="100%" stopColor="#FEF3C7" />
        </linearGradient>
        <radialGradient id="sunGlow" cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="translate(675 88) scale(110)">
          <stop offset="0%" stopColor="#FDE047" />
          <stop offset="55%" stopColor="#FACC15" stopOpacity="0.45" />
          <stop offset="100%" stopColor="#FACC15" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="meadowBack" x1="400" y1="265" x2="400" y2="480" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#4ADE80" />
          <stop offset="100%" stopColor="#16A34A" />
        </linearGradient>
        <linearGradient id="meadowFront" x1="400" y1="315" x2="400" y2="480" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#22C55E" />
          <stop offset="100%" stopColor="#15803D" />
        </linearGradient>
        <linearGradient id="potatoGrad" x1="360" y1="220" x2="440" y2="430" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FBBF24" />
          <stop offset="48%" stopColor="#D97706" />
          <stop offset="100%" stopColor="#92400E" />
        </linearGradient>
        <linearGradient id="strawHatGrad" x1="400" y1="54" x2="400" y2="148" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FDE68A" />
          <stop offset="100%" stopColor="#F59E0B" />
        </linearGradient>
        <pattern id="plaidShirt" width="18" height="18" patternUnits="userSpaceOnUse">
          <rect width="18" height="18" fill="#EF4444" />
          <rect x="0" y="6" width="18" height="4" fill="#FDE047" fillOpacity="0.6" />
          <rect x="6" y="0" width="4" height="18" fill="#FDE047" fillOpacity="0.6" />
          <rect x="0" y="13" width="18" height="2" fill="#991B1B" fillOpacity="0.45" />
          <rect x="13" y="0" width="2" height="18" fill="#991B1B" fillOpacity="0.45" />
        </pattern>
      </defs>

      {/* Sky */}
      <rect width="800" height="480" fill="url(#skyGrad)" />

      {/* Warm Sun */}
      <circle cx="675" cy="88" r="110" fill="url(#sunGlow)" />
      <circle cx="675" cy="88" r="44" fill="#FDE047" stroke="#F59E0B" strokeWidth="3" />

      {/* Fluffy Clouds */}
      <g fill="#FFFFFF" fillOpacity="0.92">
        <ellipse cx="145" cy="95" rx="48" ry="24" />
        <ellipse cx="182" cy="88" rx="36" ry="28" />
        <ellipse cx="115" cy="102" rx="30" ry="18" />

        <ellipse cx="520" cy="118" rx="42" ry="20" />
        <ellipse cx="552" cy="112" rx="30" ry="22" />
        <ellipse cx="495" cy="122" rx="26" ry="16" />
      </g>

      {/* Distant Rolling Hills */}
      <path
        d="M0 300 Q 190 235 410 282 T 800 262 L 800 480 L 0 480 Z"
        fill="url(#meadowBack)"
      />

      {/* Foreground Sunny Meadow */}
      <path
        d="M0 345 Q 240 295 490 335 T 800 318 L 800 480 L 0 480 Z"
        fill="url(#meadowFront)"
      />

      {/* Subtle Field Furrows & Wildflowers */}
      <g opacity="0.35" stroke="#DCFCE7" strokeWidth="3" strokeLinecap="round">
        <path d="M40 410 Q 130 392 215 414" />
        <path d="M585 405 Q 680 385 765 408" />
      </g>
      <g>
        <circle cx="110" cy="378" r="5" fill="#FEF08A" />
        <circle cx="142" cy="395" r="4" fill="#FFFFFF" />
        <circle cx="662" cy="368" r="5" fill="#FEF08A" />
        <circle cx="702" cy="386" r="4" fill="#FFFFFF" />
      </g>

      {/* Farmer Boy Standing Behind Giant Potato */}
      <g id="farmer-boy">
        {/* Neck */}
        <rect x="383" y="182" width="34" height="24" rx="10" fill="#FDBA74" />

        {/* Torso - Plaid Shirt */}
        <path
          d="M320 220 C320 198 345 190 400 190 C455 190 480 198 480 220 L492 308 L308 308 Z"
          fill="url(#plaidShirt)"
          stroke="#7C2D12"
          strokeWidth="3"
        />

        {/* Sleeves */}
        <path
          d="M324 205 L278 260 L306 278 L342 232 Z"
          fill="url(#plaidShirt)"
          stroke="#7C2D12"
          strokeWidth="3"
          strokeLinejoin="round"
        />
        <path
          d="M476 205 L522 260 L494 278 L458 232 Z"
          fill="url(#plaidShirt)"
          stroke="#7C2D12"
          strokeWidth="3"
          strokeLinejoin="round"
        />

        {/* Blue Denim Overalls */}
        <path
          d="M338 228 L462 228 L470 310 L330 310 Z"
          fill="#2563EB"
          stroke="#1E3A8A"
          strokeWidth="3"
          strokeLinejoin="round"
        />
        {/* Overall Straps */}
        <rect x="342" y="193" width="22" height="44" rx="4" fill="#2563EB" stroke="#1E3A8A" strokeWidth="3" />
        <rect x="436" y="193" width="22" height="44" rx="4" fill="#2563EB" stroke="#1E3A8A" strokeWidth="3" />
        {/* Brass Buttons */}
        <circle cx="353" cy="233" r="5" fill="#FACC15" stroke="#92400E" strokeWidth="1.5" />
        <circle cx="447" cy="233" r="5" fill="#FACC15" stroke="#92400E" strokeWidth="1.5" />
        {/* Center Chest Pocket */}
        <path
          d="M376 246 H424 V274 C424 282 414 288 400 288 C386 288 376 282 376 274 Z"
          fill="#1D4ED8"
          stroke="#1E3A8A"
          strokeWidth="2.5"
        />

        {/* Head */}
        <circle cx="400" cy="144" r="48" fill="#FED7AA" stroke="#9A3412" strokeWidth="3" />
        {/* Ears */}
        <circle cx="350" cy="148" r="10" fill="#FDBA74" stroke="#9A3412" strokeWidth="2.5" />
        <circle cx="450" cy="148" r="10" fill="#FDBA74" stroke="#9A3412" strokeWidth="2.5" />

        {/* Hair Tufts */}
        <path
          d="M356 128 C362 110 385 104 400 106 C420 104 440 112 444 128 C430 120 416 123 402 121 C386 124 372 120 356 128 Z"
          fill="#78350F"
        />

        {/* Eyes & Cheerful Smile */}
        <circle cx="383" cy="144" r="5" fill="#292524" />
        <circle cx="417" cy="144" r="5" fill="#292524" />
        <circle cx="381.5" cy="142.5" r="1.6" fill="#FFFFFF" />
        <circle cx="415.5" cy="142.5" r="1.6" fill="#FFFFFF" />
        {/* Rosy Cheeks */}
        <ellipse cx="370" cy="156" rx="8" ry="4.5" fill="#FB7185" fillOpacity="0.45" />
        <ellipse cx="430" cy="156" rx="8" ry="4.5" fill="#FB7185" fillOpacity="0.45" />
        {/* Smile */}
        <path
          d="M384 162 Q400 177 416 162"
          stroke="#7C2D12"
          strokeWidth="3.5"
          strokeLinecap="round"
          fill="none"
        />

        {/* Straw Hat */}
        {/* Crown */}
        <path
          d="M352 114 C354 74 372 60 400 60 C428 60 446 74 448 114 Z"
          fill="url(#strawHatGrad)"
          stroke="#92400E"
          strokeWidth="3"
        />
        {/* Red Hat Ribbon */}
        <path d="M353 104 Q400 114 447 104 L448 115 Q400 125 352 115 Z" fill="#DC2626" />
        {/* Wide Straw Brim */}
        <ellipse
          cx="400"
          cy="118"
          rx="78"
          ry="16"
          fill="#FDE68A"
          stroke="#92400E"
          strokeWidth="3"
        />
        {/* Straw texture lines */}
        <path d="M368 78 Q400 72 432 78" stroke="#D97706" strokeWidth="2" strokeLinecap="round" opacity="0.6" />
        <path d="M362 90 Q400 84 438 90" stroke="#D97706" strokeWidth="2" strokeLinecap="round" opacity="0.6" />
      </g>

      {/* Giant Potato Mascot in Front */}
      <g id="giant-potato">
        {/* Ground Shadow */}
        <ellipse cx="400" cy="434" rx="142" ry="20" fill="#14532D" fillOpacity="0.32" />

        {/* Potato Body */}
        <path
          d="M276 355 C262 300 302 246 374 238 C446 230 516 266 526 328 C536 392 486 436 402 436 C318 436 290 404 276 355 Z"
          fill="url(#potatoGrad)"
          stroke="#78350F"
          strokeWidth="4"
        />

        {/* Warm Highlight on Top Left */}
        <ellipse
          cx="350"
          cy="280"
          rx="42"
          ry="16"
          transform="rotate(-14 350 280)"
          fill="#FEF3C7"
          fillOpacity="0.45"
        />

        {/* Potato Spots / Dimples */}
        <circle cx="312" cy="316" r="5" fill="#92400E" fillOpacity="0.35" />
        <circle cx="486" cy="310" r="6" fill="#92400E" fillOpacity="0.35" />
        <circle cx="468" cy="396" r="4.5" fill="#78350F" fillOpacity="0.35" />
        <circle cx="328" cy="392" r="4" fill="#78350F" fillOpacity="0.35" />

        {/* Little Leafy Sprout on Top */}
        <path d="M402 238 C402 222 414 212 426 212 C424 224 414 234 402 238 Z" fill="#22C55E" stroke="#14532D" strokeWidth="2" />
        <path d="M402 238 C396 222 384 216 374 218 C380 228 390 236 402 238 Z" fill="#4ADE80" stroke="#14532D" strokeWidth="2" />

        {/* Cute Expressive Potato Face */}
        <circle cx="372" cy="332" r="6.5" fill="#292524" />
        <circle cx="428" cy="332" r="6.5" fill="#292524" />
        <circle cx="370" cy="329.5" r="2.2" fill="#FFFFFF" />
        <circle cx="426" cy="329.5" r="2.2" fill="#FFFFFF" />
        <ellipse cx="354" cy="346" rx="10" ry="5.5" fill="#F43F5E" fillOpacity="0.35" />
        <ellipse cx="446" cy="346" rx="10" ry="5.5" fill="#F43F5E" fillOpacity="0.35" />
        <path
          d="M385 348 Q400 364 415 348"
          stroke="#451A03"
          strokeWidth="4"
          strokeLinecap="round"
          fill="none"
        />
      </g>

      {/* Farmer Hands Resting on Top of the Giant Potato */}
      <g id="farmer-hands">
        <ellipse cx="312" cy="272" rx="18" ry="13" transform="rotate(-18 312 272)" fill="#FED7AA" stroke="#9A3412" strokeWidth="3" />
        <ellipse cx="488" cy="272" rx="18" ry="13" transform="rotate(18 488 272)" fill="#FED7AA" stroke="#9A3412" strokeWidth="3" />
      </g>
    </svg>
  );
};
