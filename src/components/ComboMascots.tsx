import React from 'react';

export interface MascotCelebration {
  id: string;
  combo: number;
  multiplier: number;
  phrase: string;
}

interface ComboMascotsProps {
  celebration: MascotCelebration | null;
}

const TitoCuboSvg: React.FC = () => (
  <svg viewBox="0 0 110 124" className="w-full h-full drop-shadow-[0_10px_18px_rgba(0,0,0,0.55)]">
    <path d="M36 96v14M74 96v14" stroke="#1e293b" strokeWidth="6" strokeLinecap="round" />
    <ellipse cx="32" cy="113" rx="10" ry="5.5" fill="#ef4444" stroke="#1e293b" strokeWidth="2.5" />
    <ellipse cx="78" cy="113" rx="10" ry="5.5" fill="#ef4444" stroke="#1e293b" strokeWidth="2.5" />

    <path d="M22 64C10 54 8 42 15 36" stroke="#1e293b" strokeWidth="6" strokeLinecap="round" fill="none" />
    <circle cx="15" cy="35" r="6" fill="#fef08a" stroke="#1e293b" strokeWidth="2.5" />
    <path d="M88 64c12-10 14-22 7-28" stroke="#1e293b" strokeWidth="6" strokeLinecap="round" fill="none" />
    <circle cx="95" cy="35" r="6" fill="#fef08a" stroke="#1e293b" strokeWidth="2.5" />

    <path
      d="M34 26l6-16 15 10 15-10 6 16z"
      fill="#facc15"
      stroke="#1e293b"
      strokeWidth="3"
      strokeLinejoin="round"
    />
    <circle cx="55" cy="18" r="2.6" fill="#ef4444" />

    <rect x="20" y="26" width="70" height="70" rx="14" fill="#f97316" stroke="#1e293b" strokeWidth="3.5" />
    <path d="M24 36c0-5 4-7 10-7h42c5 0 9 2 9 7v6H24v-6z" fill="#fb923c" />
    <rect x="28" y="31" width="54" height="5.5" rx="2.7" fill="rgba(255,255,255,0.45)" />

    <ellipse cx="42" cy="54" rx="7.5" ry="9" fill="#ffffff" stroke="#1e293b" strokeWidth="2.5" />
    <ellipse cx="68" cy="54" rx="7.5" ry="9" fill="#ffffff" stroke="#1e293b" strokeWidth="2.5" />
    <circle cx="43.5" cy="55" r="4" fill="#0f172a" />
    <circle cx="69.5" cy="55" r="4" fill="#0f172a" />
    <circle cx="45" cy="53" r="1.6" fill="#ffffff" />
    <circle cx="71" cy="53" r="1.6" fill="#ffffff" />

    <ellipse cx="31" cy="64" rx="4.5" ry="2.6" fill="#fda4af" opacity="0.85" />
    <ellipse cx="79" cy="64" rx="4.5" ry="2.6" fill="#fda4af" opacity="0.85" />
    <path d="M40 67c4 11 26 11 30 0z" fill="#7f1d1d" stroke="#1e293b" strokeWidth="2.5" strokeLinejoin="round" />
    <path d="M46 73c5-2.5 13-2.5 18 0" stroke="#fb7185" strokeWidth="3.5" strokeLinecap="round" fill="none" />
  </svg>
);

const BetoGafasSvg: React.FC = () => (
  <svg viewBox="0 0 110 124" className="w-full h-full drop-shadow-[0_10px_18px_rgba(0,0,0,0.55)]">
    <path d="M38 96l-4 14M72 96l4 14" stroke="#1e293b" strokeWidth="6" strokeLinecap="round" />
    <ellipse cx="32" cy="113" rx="10" ry="5.5" fill="#38bdf8" stroke="#1e293b" strokeWidth="2.5" />
    <ellipse cx="78" cy="113" rx="10" ry="5.5" fill="#38bdf8" stroke="#1e293b" strokeWidth="2.5" />

    <path d="M22 65c-11-4-15-16-9-24" stroke="#1e293b" strokeWidth="6" strokeLinecap="round" fill="none" />
    <circle cx="13" cy="40" r="6" fill="#a7f3d0" stroke="#1e293b" strokeWidth="2.5" />
    <path d="M88 64c11-6 15-18 10-26" stroke="#1e293b" strokeWidth="6" strokeLinecap="round" fill="none" />
    <rect x="92" y="24" width="11" height="15" rx="4" fill="#facc15" stroke="#1e293b" strokeWidth="2.4" />

    <rect x="20" y="26" width="70" height="70" rx="14" fill="#10b981" stroke="#1e293b" strokeWidth="3.5" />
    <rect x="28" y="31" width="54" height="6" rx="3" fill="rgba(255,255,255,0.42)" />

    <rect x="28" y="45" width="24" height="15" rx="4" fill="#0f172a" stroke="#facc15" strokeWidth="2.5" />
    <rect x="58" y="45" width="24" height="15" rx="4" fill="#0f172a" stroke="#facc15" strokeWidth="2.5" />
    <path d="M52 51h6" stroke="#facc15" strokeWidth="3" />
    <path d="M32 49l6 6M62 49l6 6" stroke="rgba(255,255,255,0.65)" strokeWidth="2" strokeLinecap="round" />

    <path d="M40 69c6 8 24 8 30-1" stroke="#1e293b" strokeWidth="3.5" strokeLinecap="round" fill="none" />
    <path d="M45 71c5 5 15 5 20 0" fill="#ffffff" />
  </svg>
);

const LiliChispaSvg: React.FC = () => (
  <svg viewBox="0 0 110 124" className="w-full h-full drop-shadow-[0_10px_18px_rgba(0,0,0,0.55)]">
    <path d="M39 96l-3 14M71 96l3 14" stroke="#1e293b" strokeWidth="6" strokeLinecap="round" />
    <ellipse cx="34" cy="113" rx="9.5" ry="5.5" fill="#ec4899" stroke="#1e293b" strokeWidth="2.5" />
    <ellipse cx="76" cy="113" rx="9.5" ry="5.5" fill="#ec4899" stroke="#1e293b" strokeWidth="2.5" />

    <path d="M22 60C11 50 9 36 16 28" stroke="#1e293b" strokeWidth="6" strokeLinecap="round" fill="none" />
    <polygon
      points="16,13 19,20 26,21 21,26 22,33 16,29 10,33 11,26 6,21 13,20"
      fill="#fde047"
      stroke="#1e293b"
      strokeWidth="2"
    />
    <path d="M88 60c11-10 13-24 6-32" stroke="#1e293b" strokeWidth="6" strokeLinecap="round" fill="none" />
    <circle cx="94" cy="28" r="6" fill="#fbcfe8" stroke="#1e293b" strokeWidth="2.5" />

    <rect x="20" y="26" width="70" height="70" rx="14" fill="#06b6d4" stroke="#1e293b" strokeWidth="3.5" />
    <rect x="28" y="31" width="54" height="6" rx="3" fill="rgba(255,255,255,0.45)" />

    <path d="M36 55c2-6 10-6 12 0" stroke="#0f172a" strokeWidth="3.8" strokeLinecap="round" fill="none" />
    <path d="M62 55c2-6 10-6 12 0" stroke="#0f172a" strokeWidth="3.8" strokeLinecap="round" fill="none" />
    <ellipse cx="33" cy="62" rx="4.5" ry="2.6" fill="#f472b6" />
    <ellipse cx="77" cy="62" rx="4.5" ry="2.6" fill="#f472b6" />
    <ellipse cx="55" cy="68" rx="8" ry="6.5" fill="#9f1239" stroke="#1e293b" strokeWidth="2.4" />
  </svg>
);

export const ComboMascots: React.FC<ComboMascotsProps> = ({ celebration }) => {
  if (!celebration) return null;

  const cycle = Math.floor(celebration.combo / 3);
  const showThird = cycle >= 2;

  return (
    <div
      key={celebration.id}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-50 flex items-center justify-center px-3"
    >
      <div className="relative flex flex-col items-center animate-mascot-center">
        {/* Radial burst glow behind mascots */}
        <div className="absolute -inset-8 rounded-full bg-gradient-to-r from-amber-400/35 via-rose-400/30 to-cyan-400/35 blur-2xl" />

        {/* Bonus top mascot on Combo 6, 9, 12... */}
        {showThird && (
          <div className="relative z-10 -mb-4 w-16 h-18 sm:w-20 sm:h-22 animate-mascot-bounce">
            <LiliChispaSvg />
          </div>
        )}

        {/* Center Mascots flanking the Big Combo Multiplier */}
        <div className="relative z-10 flex items-center justify-center gap-1 sm:gap-2">
          <div className="w-20 h-22 sm:w-24 sm:h-28 animate-mascot-bounce">
            {cycle % 2 === 1 ? <TitoCuboSvg /> : <LiliChispaSvg />}
          </div>

          <div className="flex flex-col items-center text-center px-1">
            <span
              style={{
                backgroundImage: 'linear-gradient(180deg, #fffbe6 0%, #ffd426 52%, #f97316 100%)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                filter: 'drop-shadow(0 4px 0 #7c2d12) drop-shadow(0 8px 16px rgba(0,0,0,0.65))',
              }}
              className="font-display font-black italic text-5xl sm:text-6xl leading-none tracking-tight tabular-nums"
            >
              ×{celebration.multiplier}
            </span>
            <span
              style={{
                textShadow: '0 2px 0 #0f172a, 0 4px 10px rgba(0,0,0,0.65)',
              }}
              className="mt-0.5 font-display font-black text-sm sm:text-base tracking-wider uppercase text-white"
            >
              COMBO ×{celebration.combo}
            </span>
            <span
              style={{
                textShadow: '0 2px 6px rgba(0,0,0,0.8)',
              }}
              className="font-display font-extrabold text-[11px] sm:text-xs uppercase tracking-widest text-amber-200"
            >
              {celebration.phrase}
            </span>
          </div>

          <div className="w-20 h-22 sm:w-24 sm:h-28 animate-mascot-bounce" style={{ animationDelay: '90ms' }}>
            <BetoGafasSvg />
          </div>
        </div>
      </div>
    </div>
  );
};
