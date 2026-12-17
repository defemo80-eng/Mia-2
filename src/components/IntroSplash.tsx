import React, { useEffect, useState } from 'react';

interface IntroSplashProps {
  onComplete: () => void;
}

const GAME_LOGO_SRC = '/assets/aistudio/file_00000000bd5882129604508c69fc797b_402d91ad.png';

const COSMIC_STARS = [
  { x: 11, y: 14, s: 2, o: 0.7 },
  { x: 24, y: 8, s: 2.5, o: 0.85 },
  { x: 38, y: 19, s: 1.5, o: 0.5 },
  { x: 64, y: 11, s: 2, o: 0.75 },
  { x: 82, y: 17, s: 2.5, o: 0.9 },
  { x: 91, y: 29, s: 1.5, o: 0.55 },
  { x: 14, y: 34, s: 1.8, o: 0.65 },
  { x: 76, y: 38, s: 2, o: 0.6 },
  { x: 8, y: 62, s: 2, o: 0.55 },
  { x: 89, y: 66, s: 2.2, o: 0.7 },
  { x: 21, y: 82, s: 1.8, o: 0.5 },
  { x: 73, y: 86, s: 2, o: 0.65 },
];

export const IntroSplash: React.FC<IntroSplashProps> = ({ onComplete }) => {
  const [phase, setPhase] = useState<'game' | 'studio' | 'fadeout'>('game');

  useEffect(() => {
    const tStudio = window.setTimeout(() => {
      setPhase('studio');
    }, 2300);

    const tFadeOut = window.setTimeout(() => {
      setPhase('fadeout');
    }, 6350);

    const tDone = window.setTimeout(() => {
      onComplete();
    }, 7000);

    return () => {
      window.clearTimeout(tStudio);
      window.clearTimeout(tFadeOut);
      window.clearTimeout(tDone);
    };
  }, [onComplete]);

  const isGamePhase = phase === 'game';
  const isStudioPhase = phase === 'studio';
  const isFadingOut = phase === 'fadeout';

  return (
    <div
      style={{
        backgroundColor: isGamePhase ? '#0a38a3' : '#030512',
        opacity: isFadingOut ? 0 : 1,
        transition: 'opacity 650ms ease-out, background-color 550ms ease-in-out',
      }}
      className="fixed inset-0 z-[100] flex items-center justify-center overflow-hidden select-none touch-none"
    >
      {/* Royal Blue Screen Surface for Phase 1 (Game Icon) */}
      <div
        aria-hidden="true"
        style={{
          background:
            'radial-gradient(circle at 50% 46%, #1b5ee0 0%, #0a369c 55%, #051e61 100%)',
          opacity: isGamePhase ? 1 : 0,
          transition: 'opacity 500ms ease-in-out',
        }}
        className="pointer-events-none absolute inset-0"
      />

      {/* Full-Screen Borderless Cosmic Surface for Phase 2 (Deiverux Studio Drawn Directly on Screen) */}
      <div
        aria-hidden="true"
        style={{
          background:
            'radial-gradient(ellipse at 50% 42%, #131c4f 0%, #070b24 58%, #02030b 100%)',
          opacity: isGamePhase ? 0 : 1,
          transition: 'opacity 550ms ease-in-out',
        }}
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        {/* Subtle Nebula Glows Directly on Screen */}
        <div
          style={{
            background:
              'radial-gradient(circle at 20% 24%, rgba(147, 51, 234, 0.24) 0%, transparent 48%), radial-gradient(circle at 82% 28%, rgba(37, 99, 235, 0.22) 0%, transparent 48%)',
          }}
          className="absolute inset-0"
        />

        {/* Twinkling Full-Screen Starfield */}
        {COSMIC_STARS.map((st, idx) => (
          <span
            key={idx}
            style={{
              left: `${st.x}%`,
              top: `${st.y}%`,
              width: `${st.s}px`,
              height: `${st.s}px`,
              opacity: st.o,
              boxShadow: '0 0 6px rgba(196, 181, 253, 0.9)',
            }}
            className="absolute rounded-full bg-white"
          />
        ))}

        {/* Luminous Horizon Curve Across Lower Screen */}
        <div
          style={{
            background:
              'radial-gradient(ellipse at 50% 0%, rgba(56, 189, 248, 0.24) 0%, rgba(15, 23, 42, 0.85) 38%, #02030b 75%)',
            boxShadow: '0 -2px 26px rgba(59, 130, 246, 0.55)',
          }}
          className="absolute -bottom-[42vh] left-1/2 -translate-x-1/2 w-[170vw] h-[62vh] rounded-[100%] border-t border-cyan-300/45"
        />
      </div>

      {/* Phase 1 (0s - 2.3s): Official Bloocks Dash Icon */}
      <div
        style={{
          opacity: isGamePhase ? 1 : 0,
          transform: isGamePhase ? 'scale(1)' : 'scale(1.08)',
          transition: 'opacity 480ms ease-in-out, transform 550ms ease-out',
        }}
        className="relative z-10 flex items-center justify-center p-6"
      >
        <img
          src={GAME_LOGO_SRC}
          alt="Bloocks Dash"
          decoding="sync"
          className="w-36 h-36 sm:w-44 sm:h-44 rounded-[30px] object-cover shadow-[0_20px_55px_rgba(0,0,0,0.48)] border-2 border-white/20"
        />
      </div>

      {/* Phase 2 (2.3s - 7.0s): DEIVERUX STUDIO Vector Brand Drawn Directly on Screen (Zero Borders) */}
      <div
        style={{
          opacity: isStudioPhase || isFadingOut ? 1 : 0,
          transform: isStudioPhase || isFadingOut ? 'scale(1)' : 'scale(0.95)',
          transition: 'opacity 550ms ease-in-out, transform 1200ms cubic-bezier(0.16, 1, 0.3, 1)',
        }}
        className="absolute inset-0 z-20 flex flex-col items-center justify-center px-4 text-center"
      >
        {/* Pure Vector Metallic D + Play Triangle + Orbital Ring (No Box/Card) */}
        <svg
          viewBox="0 0 280 185"
          className="w-[235px] sm:w-[290px] h-auto overflow-visible drop-shadow-[0_0_28px_rgba(168,85,247,0.45)]"
        >
          <defs>
            <linearGradient id="dxSilver" x1="0" y1="0" x2="0.9" y2="1">
              <stop offset="0%" stopColor="#ffffff" />
              <stop offset="28%" stopColor="#cbd5e1" />
              <stop offset="56%" stopColor="#64748b" />
              <stop offset="82%" stopColor="#e2e8f0" />
              <stop offset="100%" stopColor="#94a3b8" />
            </linearGradient>
            <linearGradient id="dxViolet" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#e879f9" />
              <stop offset="50%" stopColor="#9333ea" />
              <stop offset="100%" stopColor="#3b82f6" />
            </linearGradient>
            <linearGradient id="dxPlay" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#f0abfc" />
              <stop offset="55%" stopColor="#a855f7" />
              <stop offset="100%" stopColor="#6b21a8" />
            </linearGradient>
          </defs>

          {/* Back Orbital Ring Arc */}
          <path
            d="M 38 122 C 30 82 102 36 184 30 C 238 26 264 46 250 74"
            fill="none"
            stroke="url(#dxViolet)"
            strokeWidth="9"
            strokeLinecap="round"
            opacity="0.88"
          />

          {/* Metallic 3D D Outer Frame */}
          <path
            d="M 88 30 H 152 C 194 30 218 54 218 92 C 218 130 194 154 152 154 H 74 L 84 128 H 148 C 174 128 188 114 188 92 C 188 70 174 56 148 56 H 78 Z"
            fill="url(#dxSilver)"
            stroke="#38bdf8"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          <path
            d="M 86 58 H 112 L 96 126 H 70 Z"
            fill="url(#dxSilver)"
            stroke="#38bdf8"
            strokeWidth="1.4"
            strokeLinejoin="round"
          />

          {/* Glowing Purple Play Triangle Inside D */}
          <polygon
            points="126,69 126,115 168,92"
            fill="url(#dxPlay)"
            stroke="#f5d0fe"
            strokeWidth="2.4"
            strokeLinejoin="round"
          />

          {/* Front Orbital Ring Swoosh */}
          <path
            d="M 250 74 C 234 108 158 148 76 154 C 34 157 22 140 38 122"
            fill="none"
            stroke="url(#dxViolet)"
            strokeWidth="11"
            strokeLinecap="round"
          />
          <path
            d="M 248 74 C 232 108 156 146 76 152 C 38 155 28 141 40 124"
            fill="none"
            stroke="#f5d0fe"
            strokeWidth="2"
            strokeLinecap="round"
            opacity="0.85"
          />

          {/* Star Glint on Top-Left of D */}
          <path
            d="M 88 14 L 91 27 L 104 30 L 91 33 L 88 46 L 85 33 L 72 30 L 85 27 Z"
            fill="#ffffff"
          />
        </svg>

        {/* Brand Wordmark Drawn Directly on Screen */}
        <div className="mt-1 flex items-baseline justify-center tracking-tight">
          <span
            style={{
              backgroundImage: 'linear-gradient(180deg, #ffffff 0%, #cbd5e1 48%, #64748b 100%)',
              WebkitBackgroundClip: 'text',
              color: 'transparent',
              filter: 'drop-shadow(0 3px 10px rgba(56, 189, 248, 0.45))',
            }}
            className="font-display italic font-black text-4xl sm:text-5xl tracking-wide"
          >
            DEIVERU
          </span>
          <span
            style={{
              backgroundImage: 'linear-gradient(180deg, #f0abfc 0%, #a855f7 52%, #6d28d9 100%)',
              WebkitBackgroundClip: 'text',
              color: 'transparent',
              filter: 'drop-shadow(0 0 16px rgba(192, 132, 252, 0.85))',
            }}
            className="font-display italic font-black text-5xl sm:text-6xl -ml-0.5"
          >
            X
          </span>
        </div>

        <div
          style={{
            backgroundImage: 'linear-gradient(180deg, #f8fafc 0%, #94a3b8 100%)',
            WebkitBackgroundClip: 'text',
            color: 'transparent',
            filter: 'drop-shadow(0 2px 8px rgba(168, 85, 247, 0.35))',
          }}
          className="font-display italic font-extrabold text-xl sm:text-2xl tracking-[0.42em] mt-0.5 pl-[0.42em]"
        >
          STUDIO
        </div>

        {/* Subtitle & Creator Credit */}
        <div className="mt-4 flex items-center justify-center gap-3 w-full max-w-[320px]">
          <span className="h-[2px] flex-1 bg-gradient-to-r from-transparent via-purple-400 to-fuchsia-300" />
          <p className="text-[11px] sm:text-xs font-extrabold tracking-[0.26em] text-slate-100 whitespace-nowrap drop-shadow">
            PLAY <span className="text-purple-400">•</span> CREATE <span className="text-purple-400">•</span> DREAM
          </p>
          <span className="h-[2px] flex-1 bg-gradient-to-l from-transparent via-purple-400 to-fuchsia-300" />
        </div>

        <p className="mt-2 text-[10px] sm:text-[11px] font-bold tracking-[0.34em] text-indigo-200/90 uppercase">
          DEIVER FERNANDEZ
        </p>
      </div>
    </div>
  );
};
