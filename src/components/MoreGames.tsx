import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ChevronLeft,
  RotateCcw,
  Undo2,
  Lightbulb,
  Shuffle,
  User,
  Bot,
  Crown,
  Plus,
  Sparkles,
} from 'lucide-react';
import { soundEngine, SpanishPhraseKey } from '../utils/sound';

type MiniGameId = 'HUB' | 'TICTACTOE' | 'WATERSORT' | 'BLOCKSLIDE' | 'ONELINE' | 'ONET';

interface MoreGamesProps {
  onBack: () => void;
}

const MINIGAME_ACTIVE_KEY = 'bloocks_dash_minigame_active_v1';
const MINIGAME_TTT_KEY = 'bloocks_dash_minigame_ttt_v1';
const MINIGAME_WATERSORT_KEY = 'bloocks_dash_minigame_ws_v1';
const MINIGAME_BLOCKSLIDE_KEY = 'bloocks_dash_minigame_bs_v1';
const MINIGAME_ONELINE_KEY = 'bloocks_dash_minigame_ol_v1';
const MINIGAME_ONET_KEY = 'bloocks_dash_minigame_onet_v1';

function readLocalJson<T>(key: string): T | null {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return null;
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

function writeLocalJson<T>(key: string, value: T) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore quota errors
  }
}

function pickMiniPhrase(options: SpanishPhraseKey[]): SpanishPhraseKey {
  return options[Math.floor(Math.random() * options.length)];
}

// ============================================================================
// SHARED CELEBRATORY CALLOUT BANNER ("¡Maravillosa jugada!", "¡Perfecto!", etc.)
// ============================================================================
interface MiniCallout {
  id: string;
  text: string;
  subtext?: string;
  accent?: 'gold' | 'cyan' | 'emerald';
}

const MiniCelebrationBanner: React.FC<{ callout: MiniCallout | null }> = ({ callout }) => {
  if (!callout) return null;

  const gradientClass =
    callout.accent === 'cyan'
      ? 'from-cyan-200 via-sky-300 to-indigo-300'
      : callout.accent === 'emerald'
      ? 'from-emerald-200 via-lime-300 to-amber-300'
      : 'from-amber-200 via-yellow-300 to-orange-300';

  return (
    <div
      key={callout.id}
      className="pointer-events-none fixed left-1/2 top-[28%] z-50 flex flex-col items-center text-center animate-celebration-banner"
    >
      <div className="relative flex items-center justify-center">
        <div
          style={{
            background:
              'radial-gradient(circle, rgba(250,204,21,0.52) 0%, rgba(56,189,248,0.22) 55%, transparent 74%)',
          }}
          className="absolute -inset-8 rounded-full blur-md"
        />
        <Sparkles className="w-7 h-7 text-amber-300 fill-amber-300 -mr-1 -mt-5 animate-pulse drop-shadow-[0_0_8px_rgba(251,191,36,0.9)]" />
        <span
          style={{
            WebkitTextStroke: '3px #0f172a',
            paintOrder: 'stroke fill',
          }}
          className={`relative font-display font-black italic text-3xl sm:text-4xl tracking-tight bg-gradient-to-b ${gradientClass} bg-clip-text text-transparent drop-shadow-[0_5px_12px_rgba(0,0,0,0.65)] px-2 whitespace-nowrap`}
        >
          {callout.text}
        </span>
        <Sparkles className="w-6 h-6 text-cyan-200 fill-cyan-200 -ml-1 -mb-4 animate-pulse drop-shadow-[0_0_8px_rgba(56,189,248,0.9)]" />
      </div>
      {callout.subtext && (
        <span
          style={{
            WebkitTextStroke: '1.5px #0f172a',
            paintOrder: 'stroke fill',
          }}
          className="mt-1 font-display font-extrabold text-sm sm:text-base text-white drop-shadow"
        >
          {callout.subtext}
        </span>
      )}
    </div>
  );
};

function useMiniCelebration() {
  const [callout, setCallout] = useState<MiniCallout | null>(null);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
    };
  }, []);

  const trigger = useCallback(
    (
      text: string,
      phrases: SpanishPhraseKey[],
      subtext?: string,
      accent: MiniCallout['accent'] = 'gold',
      forceVoice = true
    ) => {
      setCallout({
        id: `mc-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        text,
        subtext,
        accent,
      });
      soundEngine.playSpanishPhrase(pickMiniPhrase(phrases), 80, 'unbelievable', forceVoice);
      if (timerRef.current) window.clearTimeout(timerRef.current);
      timerRef.current = window.setTimeout(() => {
        setCallout(null);
      }, 1900);
    },
    []
  );

  return { callout, trigger };
}

// ============================================================================
// 1. TIC TAC TOE (Animated Marks, Winning Strike Line & "¡Maravillosa jugada!")
// ============================================================================
const WIN_LINES = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6],
];

interface SavedTicTacToeState {
  board: ('X' | 'O' | null)[];
  turn: 'X' | 'O';
  playerScore: number;
  botScore: number;
  roundResult: ('X' | 'O' | 'DRAW' | null)[];
  winInfo: { winner: 'X' | 'O' | 'DRAW'; line: number[] } | null;
}

function checkWinner(board: ('X' | 'O' | null)[]) {
  for (const [a, b, c] of WIN_LINES) {
    if (board[a] && board[a] === board[b] && board[a] === board[c]) {
      return { winner: board[a], line: [a, b, c] };
    }
  }
  if (board.every(Boolean)) return { winner: 'DRAW' as const, line: [] };
  return null;
}

function getWinLineCoords(line: number[]): { x1: number; y1: number; x2: number; y2: number } | null {
  if (line.length < 3) return null;
  const start = line[0];
  const end = line[2];
  const centerPct = (idx: number) => ({
    x: ((idx % 3) + 0.5) * (100 / 3),
    y: (Math.floor(idx / 3) + 0.5) * (100 / 3),
  });
  const p1 = centerPct(start);
  const p2 = centerPct(end);
  return { x1: p1.x, y1: p1.y, x2: p2.x, y2: p2.y };
}

const TicTacToeGame: React.FC<{ onBack: () => void }> = ({ onBack }) => {
  const saved = useMemo(() => readLocalJson<SavedTicTacToeState>(MINIGAME_TTT_KEY), []);
  const [board, setBoard] = useState<('X' | 'O' | null)[]>(
    () => (Array.isArray(saved?.board) && saved.board.length === 9 ? saved.board : Array(9).fill(null))
  );
  const [turn, setTurn] = useState<'X' | 'O'>(() => (saved?.turn === 'O' ? 'O' : 'X'));
  const [playerScore, setPlayerScore] = useState(() => saved?.playerScore || 0);
  const [botScore, setBotScore] = useState(() => saved?.botScore || 0);
  const [roundResult, setRoundResult] = useState<('X' | 'O' | 'DRAW' | null)[]>(
    () => (Array.isArray(saved?.roundResult) ? saved.roundResult : [])
  );
  const [winInfo, setWinInfo] = useState<{ winner: 'X' | 'O' | 'DRAW'; line: number[] } | null>(
    () => saved?.winInfo || null
  );
  const { callout, trigger } = useMiniCelebration();

  useEffect(() => {
    writeLocalJson<SavedTicTacToeState>(MINIGAME_TTT_KEY, {
      board,
      turn,
      playerScore,
      botScore,
      roundResult,
      winInfo,
    });
  }, [board, turn, playerScore, botScore, roundResult, winInfo]);

  const resetBoard = (resetScores = false) => {
    soundEngine.playClick();
    setBoard(Array(9).fill(null));
    setTurn('X');
    setWinInfo(null);
    if (resetScores) {
      setPlayerScore(0);
      setBotScore(0);
      setRoundResult([]);
    }
  };

  useEffect(() => {
    if (turn !== 'O' || winInfo) return;
    const timer = window.setTimeout(() => {
      const next = [...board];
      const empty = next.map((v, i) => (v === null ? i : -1)).filter((i) => i !== -1);
      if (empty.length === 0) return;

      let move = -1;
      for (const idx of empty) {
        const test = [...next];
        test[idx] = 'O';
        if (checkWinner(test)?.winner === 'O') {
          move = idx;
          break;
        }
      }
      if (move === -1) {
        for (const idx of empty) {
          const test = [...next];
          test[idx] = 'X';
          if (checkWinner(test)?.winner === 'X') {
            move = idx;
            break;
          }
        }
      }
      if (move === -1 && next[4] === null) move = 4;
      if (move === -1) move = empty[Math.floor(Math.random() * empty.length)];

      next[move] = 'O';
      soundEngine.playPlace();
      setBoard(next);
      const res = checkWinner(next);
      if (res) {
        setWinInfo(res);
        setRoundResult((prev) => [...prev.slice(-2), res.winner]);
        if (res.winner === 'O') {
          setBotScore((s) => s + 1);
          soundEngine.playGameOver();
        }
      } else {
        setTurn('X');
      }
    }, 420);

    return () => window.clearTimeout(timer);
  }, [turn, board, winInfo]);

  const handleCellClick = (idx: number) => {
    if (turn !== 'X' || board[idx] || winInfo) return;
    const next = [...board];
    next[idx] = 'X';
    soundEngine.playPlace();
    setBoard(next);
    const res = checkWinner(next);
    if (res) {
      setWinInfo(res);
      setRoundResult((prev) => [...prev.slice(-2), res.winner]);
      if (res.winner === 'X') {
        setPlayerScore((s) => s + 1);
        soundEngine.playWin();
        trigger(
          '¡Maravillosa jugada!',
          ['maravillosa_jugada_hombre', 'maravillosa_jugada_mujer'],
          '¡Victoria en Triqui!',
          'gold'
        );
      }
    } else {
      setTurn('O');
    }
  };

  const strikeCoords = winInfo ? getWinLineCoords(winInfo.line) : null;

  return (
    <div className="relative min-h-screen w-full bg-[#74afd6] text-white flex flex-col justify-between select-none overflow-hidden">
      <MiniCelebrationBanner callout={callout} />

      <header className="w-full max-w-[440px] mx-auto px-4 pt-4 flex items-center justify-between">
        <button
          type="button"
          onClick={() => {
            soundEngine.playClick();
            onBack();
          }}
          aria-label="Volver"
          className="p-2 rounded-xl hover:bg-black/10 cursor-pointer"
        >
          <ChevronLeft className="w-8 h-8 text-white stroke-[3]" />
        </button>

        <div className="flex items-center rounded-xl overflow-hidden shadow-md border-2 border-white/25">
          <div className="bg-[#d64545] px-4 py-1.5 flex items-center gap-2 font-display font-black text-xl">
            <User className="w-5 h-5" />
            <span className="font-mono-num">{playerScore}</span>
          </div>
          <div className="bg-white px-2.5 py-1.5 font-display font-black text-sm text-[#319be0]">
            VS
          </div>
          <div className="bg-[#5690c7] px-4 py-1.5 flex items-center gap-2 font-display font-black text-xl">
            <span className="font-mono-num">{botScore}</span>
            <Bot className="w-5 h-5" />
          </div>
        </div>

        <button
          type="button"
          onClick={() => resetBoard(true)}
          aria-label="Reiniciar marcador"
          className="p-2 rounded-xl hover:bg-black/10 cursor-pointer"
        >
          <RotateCcw className="w-7 h-7 text-white stroke-[2.6]" />
        </button>
      </header>

      <main className="w-full max-w-[380px] mx-auto px-4 flex-1 flex flex-col items-center justify-center">
        <div className="w-full flex items-center justify-between mb-6 px-2">
          <div className="flex items-center gap-2">
            <div
              className={[
                'w-12 h-12 rounded-xl flex items-center justify-center border-b-4 transition-transform',
                turn === 'X' && !winInfo
                  ? 'bg-[#d64545] border-[#962525] scale-110 shadow-lg'
                  : 'bg-[#d64545]/60 border-[#962525]/60',
              ].join(' ')}
            >
              <User className="w-6 h-6 text-white" />
            </div>
            {turn === 'X' && !winInfo && (
              <span className="text-white text-xl font-black animate-pulse">◀</span>
            )}
          </div>

          <div className="flex items-center gap-1 bg-[#1e2a4a] px-2.5 py-1.5 rounded-lg">
            {[0, 1, 2].map((i) => {
              const r = roundResult[i];
              return (
                <span
                  key={i}
                  className={[
                    'w-5 h-5 rounded flex items-center justify-center font-black text-xs',
                    r === 'X'
                      ? 'bg-[#d64545] text-white'
                      : r === 'O'
                      ? 'bg-[#319be0] text-white'
                      : 'bg-[#2a3860] text-slate-400',
                  ].join(' ')}
                >
                  {r === 'DRAW' ? '-' : r || '×'}
                </span>
              );
            })}
          </div>

          <div className="flex items-center gap-2">
            {turn === 'O' && !winInfo && (
              <span className="text-white text-xl font-black animate-pulse">▶</span>
            )}
            <div
              className={[
                'w-12 h-12 rounded-xl flex items-center justify-center border-b-4 transition-transform',
                turn === 'O' && !winInfo
                  ? 'bg-[#1c2f59] border-[#0e1a36] scale-110 shadow-lg'
                  : 'bg-[#1c2f59]/65 border-[#0e1a36]/65',
              ].join(' ')}
            >
              <Bot className="w-6 h-6 text-slate-300" />
            </div>
          </div>
        </div>

        {/* 3x3 Dark Navy Board with Animated Marks & Winning Strike Overlay */}
        <div className="relative w-full aspect-square bg-[#2e437a] p-3 rounded-2xl shadow-xl grid grid-cols-3 grid-rows-3 gap-2.5">
          {board.map((cell, idx) => {
            const isWinCell = winInfo?.line.includes(idx);
            return (
              <button
                key={idx}
                type="button"
                onClick={() => handleCellClick(idx)}
                className={[
                  'rounded-xl flex items-center justify-center transition-all cursor-pointer',
                  isWinCell
                    ? 'bg-[#39559e] ring-2 ring-amber-300 shadow-[0_0_18px_rgba(251,191,36,0.45)]'
                    : 'bg-[#1e2647] hover:bg-[#253059]',
                ].join(' ')}
              >
                {cell === 'O' && (
                  <div className="w-[58%] h-[58%] rounded-full border-[11px] border-[#32a2ec] shadow-[0_4px_0_#196ca6] animate-ttt-mark" />
                )}
                {cell === 'X' && (
                  <svg
                    viewBox="0 0 40 40"
                    className="w-[56%] h-[56%] drop-shadow-[0_4px_0_#8f2222] animate-ttt-mark"
                  >
                    <path
                      d="M9 9L31 31M31 9L9 31"
                      stroke="#ef4444"
                      strokeWidth="8"
                      strokeLinecap="round"
                    />
                  </svg>
                )}
              </button>
            );
          })}

          {strikeCoords && (
            <svg
              viewBox="0 0 100 100"
              className="pointer-events-none absolute inset-3 w-[calc(100%-1.5rem)] h-[calc(100%-1.5rem)] z-20 overflow-visible"
            >
              <line
                x1={strikeCoords.x1}
                y1={strikeCoords.y1}
                x2={strikeCoords.x2}
                y2={strikeCoords.y2}
                stroke={winInfo?.winner === 'X' ? '#fde047' : '#38bdf8'}
                strokeWidth="4.5"
                strokeLinecap="round"
                className="animate-ttt-strike drop-shadow-[0_0_10px_rgba(253,224,71,0.9)]"
              />
            </svg>
          )}
        </div>

        {winInfo && (
          <div className="mt-5 flex flex-col items-center gap-3 animate-block-pop">
            <div className="font-display font-black text-2xl text-white drop-shadow">
              {winInfo.winner === 'X'
                ? '¡Ganaste la ronda!'
                : winInfo.winner === 'O'
                ? 'Ganó el Bot'
                : '¡Empate!'}
            </div>
            <button
              type="button"
              onClick={() => resetBoard(false)}
              className="px-7 py-2.5 rounded-xl bg-gradient-to-b from-[#49de67] to-[#24a841] border-b-4 border-[#15752a] font-display font-black text-lg text-white cursor-pointer whitespace-nowrap"
            >
              Siguiente Ronda
            </button>
          </div>
        )}
      </main>

      <footer className="w-full bg-[#5a8eb2]/70 py-3 text-center text-sm font-bold text-slate-900/50">
        ✦ Tic Tac Toe ✦
      </footer>
    </div>
  );
};

// ============================================================================
// 2. WATER SORT (3D Animated Liquids, Bubbles, Pour Arcs, Splash & Cork Drop)
// ============================================================================
const TUBE_COLORS: Record<string, { main: string; top: string; shade: string; glow: string }> = {
  Y: { main: '#fde047', top: '#fef9c3', shade: '#ca8a04', glow: 'rgba(253,224,71,0.75)' },
  G: { main: '#4ade80', top: '#bbf7d0', shade: '#15803d', glow: 'rgba(74,222,128,0.75)' },
  B: { main: '#3b82f6', top: '#93c5fd', shade: '#1d4ed8', glow: 'rgba(59,130,246,0.75)' },
  R: { main: '#ef4444', top: '#fca5a5', shade: '#b91c1c', glow: 'rgba(239,68,68,0.75)' },
  P: { main: '#c084fc', top: '#e9d5ff', shade: '#7e22ce', glow: 'rgba(192,132,252,0.75)' },
  O: { main: '#fb923c', top: '#fed7aa', shade: '#c2410c', glow: 'rgba(251,146,60,0.75)' },
};

const WATER_LEVELS: string[][][] = [
  [
    ['B', 'R', 'B', 'R'],
    ['R', 'B', 'R', 'B'],
    [],
  ],
  [
    ['Y', 'G', 'B', 'Y'],
    ['G', 'B', 'Y', 'G'],
    ['B', 'Y', 'G', 'B'],
    [],
    [],
  ],
  [
    ['Y', 'R', 'G', 'B'],
    ['G', 'B', 'Y', 'R'],
    ['B', 'Y', 'R', 'G'],
    ['R', 'G', 'B', 'Y'],
    [],
    [],
  ],
  [
    ['P', 'O', 'B', 'R'],
    ['R', 'P', 'O', 'B'],
    ['B', 'R', 'P', 'O'],
    ['O', 'B', 'R', 'P'],
    [],
    [],
  ],
  [
    ['Y', 'P', 'G', 'R'],
    ['B', 'Y', 'R', 'P'],
    ['G', 'B', 'P', 'Y'],
    ['R', 'G', 'Y', 'B'],
    ['P', 'R', 'B', 'G'],
    [],
    [],
  ],
  [
    ['O', 'B', 'P', 'G'],
    ['G', 'O', 'R', 'B'],
    ['P', 'G', 'B', 'O'],
    ['R', 'P', 'O', 'B'],
    ['G', 'R', 'P', 'R'],
    [],
    [],
  ],
  [
    ['Y', 'R', 'P', 'B'],
    ['G', 'O', 'B', 'Y'],
    ['P', 'G', 'Y', 'O'],
    ['B', 'P', 'O', 'R'],
    ['R', 'Y', 'G', 'P'],
    ['O', 'B', 'R', 'G'],
    [],
    [],
  ],
  [
    ['B', 'P', 'O', 'G'],
    ['R', 'Y', 'G', 'B'],
    ['O', 'R', 'B', 'P'],
    ['G', 'O', 'P', 'Y'],
    ['Y', 'G', 'R', 'O'],
    ['P', 'B', 'Y', 'R'],
    [],
    [],
  ],
];

interface SavedWaterSortState {
  levelIdx: number;
  tubes: string[][];
  history: string[][][];
  extraAdded: boolean;
}

interface PourAnimationState {
  from: number;
  to: number;
  colorKey: string;
  startX: number;
  startY: number;
  endX: number;
  endY: number;
  tiltDir: -1 | 1;
}

const GlassTubeSvg: React.FC<{
  layers: string[];
  solved: boolean;
  selected: boolean;
  pouring?: boolean;
  uid: string;
  className?: string;
}> = ({
  layers,
  solved,
  selected,
  pouring = false,
  uid,
  className = 'w-16 h-44 sm:w-[68px] sm:h-48',
}) => {
  const slotH = 38;
  const bottomY = 206;

  return (
    <svg
      viewBox="0 0 84 224"
      className={`${className} overflow-visible drop-shadow-[0_12px_18px_rgba(0,0,0,0.48)]`}
    >
      <defs>
        <clipPath id={`tube-clip-${uid}`}>
          <path d="M18 28 L66 28 L66 182 A24 24 0 0 1 18 182 Z" />
        </clipPath>
        <linearGradient id={`glass-sheen-${uid}`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="rgba(255,255,255,0.48)" />
          <stop offset="20%" stopColor="rgba(255,255,255,0.12)" />
          <stop offset="78%" stopColor="rgba(255,255,255,0.02)" />
          <stop offset="100%" stopColor="rgba(255,255,255,0.34)" />
        </linearGradient>
      </defs>

      {/* Springy cork stopper & sparkles on solved tubes */}
      {solved && (
        <g className="animate-cork-drop">
          <path d="M23 11 h38 l-3 22 h-32 z" fill="#d99b52" stroke="#85521d" strokeWidth="1.5" />
          <ellipse cx="42" cy="11" rx="19" ry="4.5" fill="#eec07c" stroke="#85521d" strokeWidth="1.2" />
          <path d="M26 25 h32" stroke="#996528" strokeWidth="1.4" opacity="0.65" />
          <circle cx="13" cy="14" r="2.2" fill="#fde047" className="animate-pulse" />
          <circle cx="71" cy="10" r="2.6" fill="#fde047" className="animate-pulse" />
        </g>
      )}

      {/* Subtle frosted glass backdrop */}
      <path
        d="M18 28 L66 28 L66 182 A24 24 0 0 1 18 182 Z"
        fill="rgba(255,255,255,0.08)"
      />

      {/* Clipped animated stacked liquids */}
      <g clipPath={`url(#tube-clip-${uid})`}>
        {layers.map((colorKey, idx) => {
          const c = TUBE_COLORS[colorKey] || TUBE_COLORS.B;
          const yTop = bottomY - (idx + 1) * slotH;
          const isTopLayer = idx === layers.length - 1;
          return (
            <g key={`${idx}-${colorKey}`}>
              <rect x="16" y={yTop} width="52" height={slotH + 3} fill={c.main} />
              {/* Cylindrical liquid side shading */}
              <rect x="52" y={yTop} width="16" height={slotH + 3} fill={c.shade} opacity="0.38" />
              <rect x="18" y={yTop} width="8" height={slotH + 3} fill="#ffffff" opacity="0.18" />

              {/* Rising micro-bubbles inside active liquid */}
              <circle
                cx={27 + ((idx * 13) % 24)}
                cy={yTop + 26}
                r="2.1"
                fill="rgba(255,255,255,0.55)"
                style={{ animationDelay: `${idx * 0.35}s` }}
                className="animate-bubble-rise"
              />
              <circle
                cx={46 - ((idx * 9) % 18)}
                cy={yTop + 31}
                r="1.5"
                fill="rgba(255,255,255,0.45)"
                style={{ animationDelay: `${0.7 + idx * 0.28}s` }}
                className="animate-bubble-rise"
              />

              {/* Animated curved meniscus wave on the top surface */}
              {isTopLayer && (
                <g>
                  <path
                    d={`M 10 ${yTop + 1} Q 24 ${yTop - 4} 38 ${yTop + 1} T 66 ${yTop + 1} T 94 ${yTop + 1} L 94 ${yTop + 10} L 10 ${yTop + 10} Z`}
                    fill={c.top}
                    opacity="0.88"
                    className="animate-water-wave"
                  />
                  <ellipse cx="42" cy={yTop} rx="23" ry="4.4" fill={c.top} opacity="0.72" />
                </g>
              )}
            </g>
          );
        })}

        {/* Vertical glass specular highlight & reflection */}
        <rect x="18" y="26" width="48" height="184" fill={`url(#glass-sheen-${uid})`} />
        <rect x="23" y="34" width="5" height="156" rx="2.5" fill="rgba(255,255,255,0.38)" />
      </g>

      {/* Glass outer wall */}
      <path
        d="M18 28 L18 182 A24 24 0 0 0 66 182 L66 28"
        fill="none"
        stroke={selected || pouring ? '#fde047' : solved ? '#86efac' : 'rgba(226, 232, 240, 0.88)'}
        strokeWidth={selected || pouring ? '3.5' : '2.8'}
        strokeLinejoin="round"
      />
      {/* Flared glass rim */}
      <rect
        x="13"
        y="22"
        width="58"
        height="8"
        rx="4"
        fill="rgba(255,255,255,0.24)"
        stroke={selected || pouring ? '#fde047' : solved ? '#86efac' : 'rgba(241, 245, 249, 0.94)'}
        strokeWidth="2.4"
      />
    </svg>
  );
};

const WaterSortGame: React.FC<{ onBack: () => void }> = ({ onBack }) => {
  const saved = useMemo(() => readLocalJson<SavedWaterSortState>(MINIGAME_WATERSORT_KEY), []);
  const [levelIdx, setLevelIdx] = useState(() =>
    typeof saved?.levelIdx === 'number' ? saved.levelIdx % WATER_LEVELS.length : 0
  );
  const [tubes, setTubes] = useState<string[][]>(() =>
    Array.isArray(saved?.tubes) && saved.tubes.length >= 3
      ? saved.tubes.map((t) => [...t])
      : WATER_LEVELS[0].map((t) => [...t])
  );
  const [history, setHistory] = useState<string[][][]>(() =>
    Array.isArray(saved?.history) ? saved.history : []
  );
  const [selectedTube, setSelectedTube] = useState<number | null>(null);
  const [pouringTargetIdx, setPouringTargetIdx] = useState<number | null>(null);
  const [pourAnim, setPourAnim] = useState<PourAnimationState | null>(null);
  const [extraAdded, setExtraAdded] = useState(() => Boolean(saved?.extraAdded));

  const playAreaRef = useRef<HTMLDivElement | null>(null);
  const tubeRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const pourTimerRef = useRef<number | null>(null);
  const { callout, trigger } = useMiniCelebration();

  useEffect(() => {
    writeLocalJson<SavedWaterSortState>(MINIGAME_WATERSORT_KEY, {
      levelIdx,
      tubes,
      history,
      extraAdded,
    });
  }, [levelIdx, tubes, history, extraAdded]);

  useEffect(() => {
    return () => {
      if (pourTimerRef.current) window.clearTimeout(pourTimerRef.current);
    };
  }, []);

  const loadLevel = (idx: number) => {
    if (pourTimerRef.current) {
      window.clearTimeout(pourTimerRef.current);
      pourTimerRef.current = null;
    }
    const safeIdx = idx % WATER_LEVELS.length;
    setLevelIdx(safeIdx);
    setTubes(WATER_LEVELS[safeIdx].map((t) => [...t]));
    setHistory([]);
    setSelectedTube(null);
    setPouringTargetIdx(null);
    setPourAnim(null);
    setExtraAdded(false);
  };

  const isTubeSolved = (t: string[]) => t.length === 4 && t.every((c) => c === t[0]);
  const isLevelWon = tubes.every((t) => t.length === 0 || isTubeSolved(t));

  const handleTubeClick = (idx: number) => {
    if (isLevelWon || pourAnim) return;
    if (selectedTube === null) {
      if (tubes[idx].length === 0 || isTubeSolved(tubes[idx])) return;
      soundEngine.playPickup();
      setSelectedTube(idx);
      return;
    }

    if (selectedTube === idx) {
      soundEngine.playClick();
      setSelectedTube(null);
      return;
    }

    const fromIdx = selectedTube;
    const from = tubes[fromIdx];
    const to = tubes[idx];
    const topColor = from[from.length - 1];

    if (to.length < 4 && (to.length === 0 || to[to.length - 1] === topColor)) {
      const next = tubes.map((t) => [...t]);
      let moved = 0;
      while (
        next[fromIdx].length > 0 &&
        next[fromIdx][next[fromIdx].length - 1] === topColor &&
        next[idx].length < 4
      ) {
        next[idx].push(next[fromIdx].pop()!);
        moved++;
      }

      if (moved > 0) {
        const areaRect = playAreaRef.current?.getBoundingClientRect();
        const fromRect = tubeRefs.current[fromIdx]?.getBoundingClientRect();
        const toRect = tubeRefs.current[idx]?.getBoundingClientRect();

        setSelectedTube(null);

        const commitPour = () => {
          const prevSolvedCount = tubes.filter((t) => isTubeSolved(t)).length;
          const nextSolvedCount = next.filter((t) => isTubeSolved(t)).length;
          const allWon = next.every((t) => t.length === 0 || isTubeSolved(t));

          setHistory((prev) => [...prev, tubes.map((t) => [...t])]);
          setTubes(next);
          setPourAnim(null);
          setPouringTargetIdx(idx);
          window.setTimeout(() => setPouringTargetIdx(null), 320);

          if (allWon) {
            soundEngine.playWin();
            trigger(
              '¡Maravillosa jugada!',
              ['maravillosa_jugada_hombre', 'maravillosa_jugada_mujer'],
              `Nivel ${levelIdx + 1} completado`,
              'emerald'
            );
          } else if (nextSolvedCount > prevSolvedCount) {
            soundEngine.playClear(2, 2);
            trigger(
              '¡Perfecto!',
              ['perfecto_hombre', 'perfecto_mujer', 'excelente_hombre', 'excelente_mujer'],
              'Tubo sellado',
              'cyan',
              false
            );
          } else {
            soundEngine.playPlace();
          }
        };

        if (areaRect && fromRect && toRect) {
          const startX = fromRect.left + fromRect.width / 2 - areaRect.left;
          const startY = fromRect.top + 12 - areaRect.top;
          const endX = toRect.left + toRect.width / 2 - areaRect.left;
          const endY = toRect.top + 26 - areaRect.top;
          const tiltDir: -1 | 1 = endX >= startX ? 1 : -1;

          setPourAnim({
            from: fromIdx,
            to: idx,
            colorKey: topColor,
            startX: startX + tiltDir * 14,
            startY: startY - 6,
            endX,
            endY,
            tiltDir,
          });
          soundEngine.playHoverSnap(true);
          pourTimerRef.current = window.setTimeout(commitPour, 340);
        } else {
          commitPour();
        }
        return;
      }
    }

    soundEngine.playInvalid();
    setSelectedTube(null);
  };

  const handleUndo = () => {
    if (history.length === 0 || pourAnim) return;
    soundEngine.playClick();
    setTubes(history[history.length - 1]);
    setHistory((prev) => prev.slice(0, -1));
    setSelectedTube(null);
  };

  const handleHint = () => {
    if (pourAnim) return;
    for (let i = 0; i < tubes.length; i++) {
      if (tubes[i].length === 0 || isTubeSolved(tubes[i])) continue;
      const c = tubes[i][tubes[i].length - 1];
      for (let j = 0; j < tubes.length; j++) {
        if (i === j) continue;
        if (tubes[j].length < 4 && (tubes[j].length === 0 || tubes[j][tubes[j].length - 1] === c)) {
          soundEngine.playHoverSnap(true);
          setSelectedTube(i);
          return;
        }
      }
    }
  };

  const pourColor = pourAnim ? TUBE_COLORS[pourAnim.colorKey] || TUBE_COLORS.B : null;

  return (
    <div className="relative min-h-screen w-full bg-[#1a1545] text-white flex flex-col justify-between select-none overflow-hidden">
      <MiniCelebrationBanner callout={callout} />

      <header className="w-full max-w-[440px] mx-auto px-4 pt-4 flex items-center justify-between">
        <button
          type="button"
          onClick={() => {
            soundEngine.playClick();
            onBack();
          }}
          aria-label="Volver"
          className="p-2 rounded-xl hover:bg-white/10 cursor-pointer"
        >
          <ChevronLeft className="w-8 h-8 text-[#7c6ef6] stroke-[3]" />
        </button>

        <div className="px-6 py-2 rounded-xl bg-[#27205f] font-display font-black text-xl">
          Nivel {levelIdx + 1} / {WATER_LEVELS.length}
        </div>

        <button
          type="button"
          onClick={() => {
            soundEngine.playClick();
            loadLevel(levelIdx);
          }}
          aria-label="Reiniciar nivel"
          className="p-2 rounded-xl hover:bg-white/10 cursor-pointer"
        >
          <RotateCcw className="w-7 h-7 text-[#7c6ef6] stroke-[2.6]" />
        </button>
      </header>

      <main className="flex-1 w-full max-w-[430px] mx-auto px-3 flex flex-col items-center justify-center">
        <div ref={playAreaRef} className="relative w-full py-4">
          <div className="flex flex-wrap items-end justify-center gap-4 sm:gap-5">
            {tubes.map((tube, idx) => {
              const solved = isTubeSolved(tube);
              const selected = selectedTube === idx;
              const isPourFrom = pourAnim?.from === idx;
              const isPourTo = pourAnim?.to === idx || pouringTargetIdx === idx;
              const tiltClass = isPourFrom
                ? pourAnim.tiltDir === 1
                  ? '-translate-y-7 rotate-[28deg] scale-105 z-30'
                  : '-translate-y-7 -rotate-[28deg] scale-105 z-30'
                : selected
                ? '-translate-y-5 -rotate-[8deg] scale-105 z-20'
                : isPourTo
                ? 'scale-105'
                : 'hover:-translate-y-1';

              return (
                <button
                  key={idx}
                  ref={(el) => {
                    tubeRefs.current[idx] = el;
                  }}
                  type="button"
                  onClick={() => handleTubeClick(idx)}
                  className={`relative transition-transform duration-200 cursor-pointer ${tiltClass}`}
                >
                  <GlassTubeSvg
                    uid={`ws-${idx}`}
                    layers={tube}
                    solved={solved}
                    selected={selected || isPourFrom}
                    pouring={isPourTo}
                  />
                </button>
              );
            })}
          </div>

          {/* Animated Glowing Liquid Pour Stream + Splash Droplets */}
          {pourAnim && pourColor && (
            <svg className="pointer-events-none absolute inset-0 w-full h-full overflow-visible z-40">
              <path
                d={`M ${pourAnim.startX} ${pourAnim.startY} Q ${(pourAnim.startX + pourAnim.endX) / 2} ${Math.min(pourAnim.startY, pourAnim.endY) - 42} ${pourAnim.endX} ${pourAnim.endY}`}
                fill="none"
                stroke={pourColor.main}
                strokeWidth="7"
                strokeLinecap="round"
                style={{ filter: `drop-shadow(0 0 10px ${pourColor.glow})` }}
                className="animate-pour-stream"
              />
              <circle
                cx={pourAnim.endX}
                cy={pourAnim.endY}
                r="5"
                fill={pourColor.top}
                className="animate-ping"
              />
            </svg>
          )}
        </div>

        {isLevelWon && (
          <div className="mt-5 flex flex-col items-center gap-3 animate-block-pop">
            <div className="font-display font-black text-2xl text-emerald-300">
              ¡Tubos Completados!
            </div>
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                loadLevel(levelIdx + 1);
              }}
              className="px-7 py-3 rounded-xl bg-gradient-to-b from-[#49de67] to-[#24a841] border-b-4 border-[#15752a] font-display font-black text-lg cursor-pointer whitespace-nowrap"
            >
              Siguiente Nivel
            </button>
          </div>
        )}
      </main>

      <footer className="w-full max-w-[360px] mx-auto px-4 pb-6 flex items-center justify-center gap-4">
        <button
          type="button"
          onClick={handleUndo}
          disabled={history.length === 0 || Boolean(pourAnim)}
          aria-label="Deshacer"
          className="w-16 h-14 rounded-2xl bg-[#7c6ef6] border-b-4 border-[#5446c9] disabled:opacity-40 flex items-center justify-center cursor-pointer"
        >
          <Undo2 className="w-7 h-7 text-white" />
        </button>

        <button
          type="button"
          onClick={handleHint}
          aria-label="Pista"
          className="w-16 h-14 rounded-2xl bg-[#7c6ef6] border-b-4 border-[#5446c9] flex items-center justify-center cursor-pointer"
        >
          <Lightbulb className="w-7 h-7 text-white" />
        </button>

        {!extraAdded && (
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              setTubes((prev) => [...prev, []]);
              setExtraAdded(true);
            }}
            aria-label="Tubo extra"
            className="w-16 h-14 rounded-2xl bg-[#f59e0b] border-b-4 border-[#b45309] flex items-center justify-center gap-0.5 font-black cursor-pointer"
          >
            <Plus className="w-6 h-6 text-white" />
          </button>
        )}
      </footer>
    </div>
  );
};

// ============================================================================
// 3. BLOCK SLIDE (Glossy 3D Slide, Row Clear Neon Sweep & Celebratory Voice)
// ============================================================================
interface SlideBlock {
  id: string;
  row: number;
  col: number;
  len: number;
  color: string;
}

interface SavedBlockSlideState {
  blocks: SlideBlock[];
  score: number;
}

const SLIDE_COLORS = ['#3b82f6', '#22c55e', '#facc15', '#fb923c', '#ef4444', '#a855f7', '#06b6d4'];
const SLIDE_COLS = 8;
const SLIDE_ROWS = 9;

function makeInitialSlideBlocks(): SlideBlock[] {
  const blocks: SlideBlock[] = [];
  for (let r = SLIDE_ROWS - 3; r < SLIDE_ROWS; r++) {
    let c = 0;
    while (c < SLIDE_COLS) {
      if (Math.random() < 0.28) {
        c += 1;
        continue;
      }
      const maxLen = Math.min(3, SLIDE_COLS - c);
      const len = 1 + Math.floor(Math.random() * maxLen);
      if (
        c + len === SLIDE_COLS &&
        blocks.filter((b) => b.row === r).reduce((s, b) => s + b.len, 0) + len === SLIDE_COLS
      ) {
        break;
      }
      blocks.push({
        id: `${r}-${c}-${Math.random().toString(36).slice(2, 6)}`,
        row: r,
        col: c,
        len,
        color: SLIDE_COLORS[Math.floor(Math.random() * SLIDE_COLORS.length)],
      });
      c += len + (Math.random() < 0.35 ? 1 : 0);
    }
  }
  return blocks;
}

function applyGravityAndClear(blocks: SlideBlock[]): {
  blocks: SlideBlock[];
  clearedRows: number;
  clearedRowIndices: number[];
} {
  let current = blocks.map((b) => ({ ...b }));
  let clearedRows = 0;
  const clearedRowIndices: number[] = [];
  let changed = true;

  while (changed) {
    changed = false;
    let moved = true;
    while (moved) {
      moved = false;
      current.sort((a, b) => b.row - a.row);
      for (const b of current) {
        if (b.row >= SLIDE_ROWS - 1) continue;
        const targetRow = b.row + 1;
        const occupied = current.some(
          (other) =>
            other.id !== b.id &&
            other.row === targetRow &&
            !(other.col + other.len <= b.col || b.col + b.len <= other.col)
        );
        if (!occupied) {
          b.row = targetRow;
          moved = true;
          changed = true;
        }
      }
    }

    for (let r = 0; r < SLIDE_ROWS; r++) {
      const rowTotal = current.filter((b) => b.row === r).reduce((s, b) => s + b.len, 0);
      if (rowTotal === SLIDE_COLS) {
        current = current.filter((b) => b.row !== r);
        clearedRows++;
        clearedRowIndices.push(r);
        changed = true;
      }
    }
  }

  return { blocks: current, clearedRows, clearedRowIndices };
}

const BlockSlideGame: React.FC<{ onBack: () => void }> = ({ onBack }) => {
  const saved = useMemo(() => readLocalJson<SavedBlockSlideState>(MINIGAME_BLOCKSLIDE_KEY), []);
  const [blocks, setBlocks] = useState<SlideBlock[]>(() =>
    Array.isArray(saved?.blocks) && saved.blocks.length > 0 ? saved.blocks : makeInitialSlideBlocks()
  );
  const [score, setScore] = useState(() => saved?.score || 0);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [flashRows, setFlashRows] = useState<number[]>([]);
  const { callout, trigger } = useMiniCelebration();

  useEffect(() => {
    writeLocalJson<SavedBlockSlideState>(MINIGAME_BLOCKSLIDE_KEY, { blocks, score });
  }, [blocks, score]);

  const selectedBlock = blocks.find((b) => b.id === selectedId) || null;

  const triggerRowFlash = (rows: number[]) => {
    if (rows.length === 0) return;
    setFlashRows(rows);
    window.setTimeout(() => setFlashRows([]), 420);
  };

  const shiftBlock = (dir: -1 | 1) => {
    if (!selectedBlock) return;
    const newCol = selectedBlock.col + dir;
    if (newCol < 0 || newCol + selectedBlock.len > SLIDE_COLS) {
      soundEngine.playInvalid();
      return;
    }
    const collision = blocks.some(
      (b) =>
        b.id !== selectedBlock.id &&
        b.row === selectedBlock.row &&
        !(b.col + b.len <= newCol || newCol + selectedBlock.len <= b.col)
    );
    if (collision) {
      soundEngine.playInvalid();
      return;
    }

    const updated = blocks.map((b) =>
      b.id === selectedBlock.id ? { ...b, col: newCol } : b
    );
    const { blocks: settled, clearedRows, clearedRowIndices } = applyGravityAndClear(updated);

    if (clearedRows > 0) {
      soundEngine.playClear(clearedRows, 2);
      setScore((s) => s + clearedRows * 100);
      triggerRowFlash(clearedRowIndices);
      trigger(
        '¡Maravillosa jugada!',
        ['maravillosa_jugada_hombre', 'maravillosa_jugada_mujer', 'excelente_hombre', 'excelente_mujer'],
        `+${clearedRows * 100} pts`,
        'gold'
      );
    } else {
      soundEngine.playPlace();
    }

    setBlocks(settled.map((b) => ({ ...b })));
    setSelectedId(null);
  };

  const addBottomRow = () => {
    const canRise = blocks.every((b) => b.row > 0);
    if (!canRise) {
      soundEngine.playGameOver();
      return;
    }
    const risen = blocks.map((b) => ({ ...b, row: b.row - 1 }));
    let c = 0;
    const fresh: SlideBlock[] = [];
    while (c < SLIDE_COLS) {
      if (Math.random() < 0.32) {
        c += 1;
        continue;
      }
      const len = Math.min(3, SLIDE_COLS - c, 1 + Math.floor(Math.random() * 2));
      if (fresh.reduce((s, b) => s + b.len, 0) + len < SLIDE_COLS) {
        fresh.push({
          id: `new-${Date.now()}-${c}`,
          row: SLIDE_ROWS - 1,
          col: c,
          len,
          color: SLIDE_COLORS[Math.floor(Math.random() * SLIDE_COLORS.length)],
        });
      }
      c += len + 1;
    }
    const { blocks: settled, clearedRows, clearedRowIndices } = applyGravityAndClear([
      ...risen,
      ...fresh,
    ]);
    soundEngine.playClick();
    if (clearedRows > 0) {
      setScore((s) => s + clearedRows * 100);
      triggerRowFlash(clearedRowIndices);
      trigger(
        '¡Maravillosa jugada!',
        ['maravillosa_jugada_hombre', 'maravillosa_jugada_mujer'],
        `+${clearedRows * 100} pts`,
        'gold'
      );
    }
    setBlocks(settled);
  };

  return (
    <div className="relative min-h-screen w-full bg-[#394ea3] text-white flex flex-col justify-between select-none overflow-hidden">
      <MiniCelebrationBanner callout={callout} />

      <header className="w-full max-w-[440px] mx-auto px-4 pt-4 flex items-center justify-between">
        <button
          type="button"
          onClick={() => {
            soundEngine.playClick();
            onBack();
          }}
          aria-label="Volver"
          className="p-2 rounded-xl hover:bg-white/10 cursor-pointer"
        >
          <ChevronLeft className="w-8 h-8 text-sky-200 stroke-[3]" />
        </button>

        <div className="font-display font-black text-3xl font-mono-num">{score}</div>

        <button
          type="button"
          onClick={() => {
            soundEngine.playClick();
            setBlocks(makeInitialSlideBlocks());
            setScore(0);
            setSelectedId(null);
          }}
          aria-label="Reiniciar"
          className="p-2 rounded-xl hover:bg-white/10 cursor-pointer"
        >
          <RotateCcw className="w-7 h-7 text-sky-200 stroke-[2.6]" />
        </button>
      </header>

      <main className="w-full max-w-[360px] mx-auto px-4 flex-1 flex flex-col items-center justify-center">
        <div
          style={{ aspectRatio: `${SLIDE_COLS} / ${SLIDE_ROWS}` }}
          className="relative w-full bg-[#1a254b] rounded-xl p-1.5 border-2 border-[#5b77cf] shadow-xl overflow-hidden"
        >
          {flashRows.map((rowIdx) => (
            <div
              key={`fl-${rowIdx}`}
              style={{
                top: `${(rowIdx / SLIDE_ROWS) * 100}%`,
                height: `${(1 / SLIDE_ROWS) * 100}%`,
              }}
              className="pointer-events-none absolute left-0 right-0 z-20 bg-gradient-to-r from-amber-300/80 via-white to-cyan-300/80 animate-line-flash"
            />
          ))}

          {blocks.map((b) => (
            <button
              key={b.id}
              type="button"
              onClick={() => {
                soundEngine.playPickup();
                setSelectedId(b.id === selectedId ? null : b.id);
              }}
              style={{
                left: `${(b.col / SLIDE_COLS) * 100}%`,
                top: `${(b.row / SLIDE_ROWS) * 100}%`,
                width: `${(b.len / SLIDE_COLS) * 100}%`,
                height: `${(1 / SLIDE_ROWS) * 100}%`,
                padding: '2px',
              }}
              className="absolute transition-all duration-200 cursor-pointer"
            >
              <div
                style={{ backgroundColor: b.color }}
                className={[
                  'relative w-full h-full rounded-[6px] border-t-2 border-white/55 border-b-[3px] border-black/40 shadow-md overflow-hidden flex items-center justify-center',
                  selectedId === b.id ? 'ring-2 ring-white scale-[1.04] brightness-110' : '',
                ].join(' ')}
              >
                <div className="pointer-events-none absolute inset-x-1 top-0.5 h-1.5 rounded-full bg-white/35" />
              </div>
            </button>
          ))}
        </div>

        <div className="w-full mt-4 flex items-center justify-center gap-3">
          <button
            type="button"
            disabled={!selectedBlock}
            onClick={() => shiftBlock(-1)}
            className="flex-1 py-3 rounded-xl bg-[#5a75ba] border-b-4 border-[#2f4378] disabled:opacity-40 font-display font-black cursor-pointer whitespace-nowrap"
          >
            ◀ Izquierda
          </button>
          <button
            type="button"
            onClick={addBottomRow}
            className="px-4 py-3 rounded-xl bg-amber-500 border-b-4 border-amber-700 font-display font-black cursor-pointer whitespace-nowrap"
          >
            + Fila
          </button>
          <button
            type="button"
            disabled={!selectedBlock}
            onClick={() => shiftBlock(1)}
            className="flex-1 py-3 rounded-xl bg-[#5a75ba] border-b-4 border-[#2f4378] disabled:opacity-40 font-display font-black cursor-pointer whitespace-nowrap"
          >
            Derecha ▶
          </button>
        </div>
      </main>

      <footer className="py-3 text-center text-xs font-bold text-blue-200/70">
        Toca un bloque y deslízalo para completar filas
      </footer>
    </div>
  );
};

// ============================================================================
// 4. ONE LINE (Glowing Continuous Path Line, Crown Pulse & Victory Callout)
// ============================================================================
interface OneLineStage {
  rows: number;
  cols: number;
  start: [number, number];
  grid: number[][];
}

interface SavedOneLineState {
  stageIdx: number;
  path: [number, number][];
}

const ONE_LINE_STAGES: OneLineStage[] = [
  {
    rows: 4,
    cols: 3,
    start: [3, 0],
    grid: [
      [1, 1, 1],
      [1, 1, 1],
      [1, 0, 1],
      [1, 1, 1],
    ],
  },
  {
    rows: 4,
    cols: 4,
    start: [3, 0],
    grid: [
      [1, 1, 1, 1],
      [1, 0, 0, 1],
      [1, 1, 1, 1],
      [1, 1, 1, 1],
    ],
  },
  {
    rows: 5,
    cols: 4,
    start: [4, 1],
    grid: [
      [0, 1, 1, 0],
      [1, 1, 1, 1],
      [1, 1, 1, 1],
      [1, 0, 1, 1],
      [1, 1, 1, 0],
    ],
  },
  {
    rows: 4,
    cols: 4,
    start: [0, 0],
    grid: [
      [1, 1, 1, 1],
      [1, 1, 1, 1],
      [1, 1, 0, 1],
      [1, 1, 1, 1],
    ],
  },
];

const OneLineGame: React.FC<{ onBack: () => void }> = ({ onBack }) => {
  const saved = useMemo(() => readLocalJson<SavedOneLineState>(MINIGAME_ONELINE_KEY), []);
  const [stageIdx, setStageIdx] = useState(() =>
    typeof saved?.stageIdx === 'number' ? saved.stageIdx % ONE_LINE_STAGES.length : 0
  );
  const stage = ONE_LINE_STAGES[stageIdx % ONE_LINE_STAGES.length];
  const [path, setPath] = useState<[number, number][]>(() =>
    Array.isArray(saved?.path) && saved.path.length > 0 ? saved.path : [stage.start]
  );
  const { callout, trigger } = useMiniCelebration();

  useEffect(() => {
    writeLocalJson<SavedOneLineState>(MINIGAME_ONELINE_KEY, { stageIdx, path });
  }, [stageIdx, path]);

  const totalTiles = useMemo(
    () => stage.grid.reduce((s, r) => s + r.reduce((a, b) => a + b, 0), 0),
    [stage]
  );

  const won = path.length === totalTiles;

  const resetStage = (nextIdx = stageIdx) => {
    const target = ONE_LINE_STAGES[nextIdx % ONE_LINE_STAGES.length];
    setStageIdx(nextIdx % ONE_LINE_STAGES.length);
    setPath([target.start]);
  };

  const handleTileClick = (r: number, c: number) => {
    if (stage.grid[r][c] === 0 || won) return;
    const existingIdx = path.findIndex(([pr, pc]) => pr === r && pc === c);
    if (existingIdx !== -1) {
      if (existingIdx < path.length - 1) {
        soundEngine.playClick();
        setPath(path.slice(0, existingIdx + 1));
      }
      return;
    }

    const [lr, lc] = path[path.length - 1];
    if (Math.abs(lr - r) + Math.abs(lc - c) === 1) {
      const nextPath: [number, number][] = [...path, [r, c]];
      setPath(nextPath);
      if (nextPath.length === totalTiles) {
        soundEngine.playWin();
        trigger(
          '¡Maravillosa jugada!',
          ['maravillosa_jugada_hombre', 'maravillosa_jugada_mujer'],
          '¡Camino perfecto!',
          'gold'
        );
      } else {
        soundEngine.playHoverSnap();
      }
    } else {
      soundEngine.playInvalid();
    }
  };

  const pathPoints = path
    .map(([r, c]) => {
      const x = ((c + 0.5) / stage.cols) * 100;
      const y = ((r + 0.5) / stage.rows) * 100;
      return `${x},${y}`;
    })
    .join(' ');

  return (
    <div className="relative min-h-screen w-full bg-[#242428] text-white flex flex-col justify-between select-none overflow-hidden">
      <MiniCelebrationBanner callout={callout} />

      <header className="w-full max-w-[440px] mx-auto px-4 pt-4 flex items-center justify-between">
        <button
          type="button"
          onClick={() => {
            soundEngine.playClick();
            onBack();
          }}
          aria-label="Volver"
          className="p-2 rounded-xl hover:bg-white/10 cursor-pointer"
        >
          <ChevronLeft className="w-8 h-8 text-rose-400 stroke-[3]" />
        </button>

        <div className="px-5 py-1.5 rounded-xl bg-white/10 font-display font-black text-xl">
          One Line · {stageIdx + 1}/{ONE_LINE_STAGES.length}
        </div>

        <button
          type="button"
          onClick={() => {
            soundEngine.playClick();
            resetStage(stageIdx);
          }}
          aria-label="Reiniciar"
          className="p-2 rounded-xl hover:bg-white/10 cursor-pointer"
        >
          <RotateCcw className="w-7 h-7 text-rose-400 stroke-[2.6]" />
        </button>
      </header>

      <main className="w-full max-w-[340px] mx-auto px-4 flex-1 flex flex-col items-center justify-center">
        <div className="relative w-full">
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: `repeat(${stage.cols}, minmax(0, 1fr))`,
              gap: '8px',
            }}
            className="w-full"
          >
            {stage.grid.map((row, r) =>
              row.map((val, c) => {
                if (val === 0) return <div key={`${r}-${c}`} className="aspect-square" />;
                const order = path.findIndex(([pr, pc]) => pr === r && pc === c);
                const isHead = order === path.length - 1;
                const isStart = r === stage.start[0] && c === stage.start[1];
                const inPath = order !== -1;

                return (
                  <button
                    key={`${r}-${c}`}
                    type="button"
                    onClick={() => handleTileClick(r, c)}
                    className={[
                      'relative aspect-square rounded-xl border-b-4 flex items-center justify-center transition-all duration-150 cursor-pointer',
                      isHead
                        ? 'bg-amber-400 border-amber-600 scale-105 shadow-[0_0_20px_rgba(251,191,36,0.75)] z-10'
                        : inPath
                        ? 'bg-[#ff7a7a] border-[#d13b3b] scale-[0.98]'
                        : 'bg-[#ef4444] border-[#991b1b] hover:brightness-110',
                    ].join(' ')}
                  >
                    {isHead && <Crown className="w-7 h-7 text-slate-900 fill-slate-900 animate-bounce" />}
                    {isStart && !isHead && <div className="w-5 h-5 rounded-full bg-white/85 shadow" />}
                  </button>
                );
              })
            )}
          </div>

          {path.length > 1 && (
            <svg
              viewBox="0 0 100 100"
              preserveAspectRatio="none"
              className="pointer-events-none absolute inset-0 w-full h-full z-20"
            >
              <polyline
                points={pathPoints}
                fill="none"
                stroke="#fde047"
                strokeWidth="2.8"
                strokeLinecap="round"
                strokeLinejoin="round"
                opacity="0.88"
              />
            </svg>
          )}
        </div>

        {won && (
          <div className="mt-6 flex flex-col items-center gap-3 animate-block-pop">
            <div className="font-display font-black text-2xl text-amber-300">
              ¡Camino Completo!
            </div>
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                resetStage(stageIdx + 1);
              }}
              className="px-7 py-2.5 rounded-xl bg-gradient-to-b from-[#49de67] to-[#24a841] border-b-4 border-[#15752a] font-display font-black text-lg cursor-pointer whitespace-nowrap"
            >
              Siguiente Nivel
            </button>
          </div>
        )}
      </main>

      <footer className="py-4 text-center text-xs font-bold text-slate-400">
        Une todos los bloques en una sola línea continua ({path.length}/{totalTiles})
      </footer>
    </div>
  );
};

// ============================================================================
// 5. ONET TILE MATCH (Crisp Tiles, Combo Lasers & Celebratory Voices)
// ============================================================================
type OnetKind =
  | 'strawberry'
  | 'kiwi'
  | 'blueberry'
  | 'melon'
  | 'fox'
  | 'koala'
  | 'sheep'
  | 'penguin'
  | 'toucan'
  | 'croc';

interface SavedOnetState {
  level: number;
  tiles: (OnetKind | null)[];
  comboCount: number;
}

const ONET_KINDS: OnetKind[] = [
  'strawberry',
  'kiwi',
  'blueberry',
  'melon',
  'fox',
  'koala',
  'sheep',
  'penguin',
  'toucan',
  'croc',
];

const ONET_COLS = 5;
const ONET_ROWS = 8;

const OnetArtSvg: React.FC<{ kind: OnetKind; className?: string }> = ({
  kind,
  className = 'w-[76%] h-[76%]',
}) => {
  switch (kind) {
    case 'strawberry':
      return (
        <svg viewBox="0 0 36 36" className={className}>
          <path d="M10 13c0-3 16-3 16 0 0 9-5 18-8 18s-8-9-8-18z" fill="#ef4444" stroke="#991b1b" strokeWidth="1.2" />
          <path d="M11 11l4-4 3 3 3-3 4 4-7 2z" fill="#22c55e" stroke="#15803d" strokeWidth="1" />
          <circle cx="15" cy="17" r="1" fill="#fef08a" />
          <circle cx="21" cy="17" r="1" fill="#fef08a" />
          <circle cx="18" cy="21" r="1" fill="#fef08a" />
          <circle cx="15" cy="24" r="0.9" fill="#fef08a" />
          <circle cx="21" cy="24" r="0.9" fill="#fef08a" />
        </svg>
      );
    case 'kiwi':
      return (
        <svg viewBox="0 0 36 36" className={className}>
          <ellipse cx="18" cy="19" rx="12" ry="10" transform="rotate(-18 18 19)" fill="#78350f" />
          <ellipse cx="18" cy="18" rx="11" ry="9" transform="rotate(-18 18 18)" fill="#84cc16" stroke="#4d7c0f" strokeWidth="1.2" />
          <ellipse cx="18" cy="18" rx="4.2" ry="3.4" transform="rotate(-18 18 18)" fill="#ecfccb" />
          <circle cx="13" cy="17" r="0.9" fill="#1e293b" />
          <circle cx="23" cy="19" r="0.9" fill="#1e293b" />
          <circle cx="17" cy="13" r="0.9" fill="#1e293b" />
          <circle cx="19" cy="23" r="0.9" fill="#1e293b" />
        </svg>
      );
    case 'blueberry':
      return (
        <svg viewBox="0 0 36 36" className={className}>
          <path d="M18 12l8-6-2 9z" fill="#4ade80" stroke="#15803d" strokeWidth="1" />
          <circle cx="14" cy="21" r="8" fill="#4f46e5" stroke="#312e81" strokeWidth="1.2" />
          <circle cx="23" cy="20" r="7" fill="#6366f1" stroke="#312e81" strokeWidth="1.2" />
          <circle cx="11.5" cy="18.5" r="2" fill="#a5b4fc" opacity="0.6" />
          <path d="M12 13l2-1.8 2 1.8" stroke="#312e81" strokeWidth="1.2" fill="none" />
        </svg>
      );
    case 'melon':
      return (
        <svg viewBox="0 0 36 36" className={className}>
          <path d="M6 21c3 7 15 10 23 3L18 12z" fill="#22c55e" stroke="#15803d" strokeWidth="1.2" />
          <path d="M8 20c3 5 12 8 19 2L18 12z" fill="#fb923c" />
          <path d="M10 19c2 3 9 5 15 1L18 13z" fill="#fed7aa" opacity="0.6" />
        </svg>
      );
    case 'fox':
      return (
        <svg viewBox="0 0 36 36" className={className}>
          <polygon points="7,7 14,12 9,18" fill="#ef4444" />
          <polygon points="29,7 22,12 27,18" fill="#ef4444" />
          <ellipse cx="18" cy="20" rx="11" ry="9.5" fill="#ef4444" />
          <path d="M7 20c2 5 6 8 11 9.5 5-1.5 9-4.5 11-9.5-3 1-6 0-11 2-5-2-8-1-11-2z" fill="#fff" />
          <circle cx="13.5" cy="18" r="1.8" fill="#0f172a" />
          <circle cx="22.5" cy="18" r="1.8" fill="#0f172a" />
          <circle cx="18" cy="25" r="2.2" fill="#0f172a" />
        </svg>
      );
    case 'koala':
      return (
        <svg viewBox="0 0 36 36" className={className}>
          <circle cx="8" cy="16" r="5" fill="#94a3b8" />
          <circle cx="8" cy="16" r="2.8" fill="#fbcfe8" />
          <circle cx="28" cy="16" r="5" fill="#94a3b8" />
          <circle cx="28" cy="16" r="2.8" fill="#fbcfe8" />
          <circle cx="18" cy="19" r="10" fill="#94a3b8" />
          <ellipse cx="18" cy="20.5" rx="2.6" ry="4" fill="#334155" />
          <circle cx="12.8" cy="18" r="1.6" fill="#0f172a" />
          <circle cx="23.2" cy="18" r="1.6" fill="#0f172a" />
        </svg>
      );
    case 'sheep':
      return (
        <svg viewBox="0 0 36 36" className={className}>
          <circle cx="18" cy="16" r="11" fill="#84cc16" />
          <circle cx="11" cy="13" r="5" fill="#a3e635" />
          <circle cx="25" cy="13" r="5" fill="#a3e635" />
          <ellipse cx="18" cy="21" rx="7.5" ry="6.5" fill="#fecdd3" />
          <circle cx="15" cy="20" r="1.5" fill="#0f172a" />
          <circle cx="21" cy="20" r="1.5" fill="#0f172a" />
          <path d="M16 23.5c1.5 1 2.5 1 4 0" stroke="#9f1239" strokeWidth="1.2" fill="none" strokeLinecap="round" />
        </svg>
      );
    case 'penguin':
      return (
        <svg viewBox="0 0 36 36" className={className}>
          <circle cx="18" cy="18" r="11" fill="#334155" />
          <path d="M10 19a8 8 0 0 0 16 0c0-3-2-6-4-6-2 0-3 2-4 2s-2-2-4-2c-2 0-4 3-4 6z" fill="#ffffff" />
          <circle cx="14" cy="17" r="1.7" fill="#0f172a" />
          <circle cx="22" cy="17" r="1.7" fill="#0f172a" />
          <polygon points="15,20 21,20 18,24" fill="#f59e0b" />
        </svg>
      );
    case 'toucan':
      return (
        <svg viewBox="0 0 36 36" className={className}>
          <circle cx="21" cy="18" r="9.5" fill="#22c55e" />
          <circle cx="22" cy="18" r="7" fill="#ffffff" />
          <path d="M6 21c0-6 6-9 12-7v8l-12-1z" fill="#fb923c" stroke="#1e293b" strokeWidth="1" />
          <path d="M6 21c1-2 2-4 4-5v5z" fill="#1e293b" />
          <circle cx="21" cy="16.5" r="1.8" fill="#0f172a" />
        </svg>
      );
    case 'croc':
    default:
      return (
        <svg viewBox="0 0 36 36" className={className}>
          <ellipse cx="18" cy="20" rx="11" ry="8" fill="#22c55e" stroke="#15803d" strokeWidth="1.2" />
          <circle cx="14" cy="12.5" r="3" fill="#4ade80" />
          <circle cx="22" cy="12.5" r="3" fill="#4ade80" />
          <circle cx="14" cy="12.5" r="1.4" fill="#0f172a" />
          <circle cx="22" cy="12.5" r="1.4" fill="#0f172a" />
          <path d="M10 22h16" stroke="#fef08a" strokeWidth="2.2" strokeDasharray="2.5 2" />
        </svg>
      );
  }
};

function buildOnetBoard(): (OnetKind | null)[] {
  const pool: OnetKind[] = [];
  for (let i = 0; i < (ONET_COLS * ONET_ROWS) / 2; i++) {
    const kind = ONET_KINDS[i % ONET_KINDS.length];
    pool.push(kind, kind);
  }
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool;
}

function findOnetPath(
  tiles: (OnetKind | null)[],
  idxA: number,
  idxB: number
): [number, number][] | null {
  if (idxA === idxB || !tiles[idxA] || tiles[idxA] !== tiles[idxB]) return null;

  const pCols = ONET_COLS + 2;
  const pRows = ONET_ROWS + 2;
  const sr = Math.floor(idxA / ONET_COLS) + 1;
  const sc = (idxA % ONET_COLS) + 1;
  const tr = Math.floor(idxB / ONET_COLS) + 1;
  const tc = (idxB % ONET_COLS) + 1;

  const isPassable = (r: number, c: number) => {
    if (r < 0 || r >= pRows || c < 0 || c >= pCols) return false;
    if (r === sr && c === sc) return true;
    if (r === tr && c === tc) return true;
    if (r === 0 || r === pRows - 1 || c === 0 || c === pCols - 1) return true;
    return tiles[(r - 1) * ONET_COLS + (c - 1)] === null;
  };

  const dirs: [number, number][] = [
    [-1, 0],
    [1, 0],
    [0, -1],
    [0, 1],
  ];

  interface Node {
    r: number;
    c: number;
    dir: number;
    turns: number;
    path: [number, number][];
  }

  const visited = Array.from({ length: pRows }, () =>
    Array.from({ length: pCols }, () => [9, 9, 9, 9])
  );
  const queue: Node[] = [];

  for (let d = 0; d < 4; d++) {
    visited[sr][sc][d] = 0;
    queue.push({ r: sr, c: sc, dir: d, turns: 0, path: [[sr, sc]] });
  }

  while (queue.length > 0) {
    const cur = queue.shift()!;
    for (let nd = 0; nd < 4; nd++) {
      const nTurns = cur.turns + (nd === cur.dir ? 0 : 1);
      if (nTurns > 2) continue;
      const nr = cur.r + dirs[nd][0];
      const nc = cur.c + dirs[nd][1];
      if (!isPassable(nr, nc)) continue;
      if (visited[nr][nc][nd] <= nTurns) continue;
      visited[nr][nc][nd] = nTurns;

      const nextPath: [number, number][] = [...cur.path, [nr, nc]];
      if (nr === tr && nc === tc) {
        return nextPath;
      }
      queue.push({ r: nr, c: nc, dir: nd, turns: nTurns, path: nextPath });
    }
  }

  return null;
}

const OnetGame: React.FC<{ onBack: () => void }> = ({ onBack }) => {
  const saved = useMemo(() => readLocalJson<SavedOnetState>(MINIGAME_ONET_KEY), []);
  const [tiles, setTiles] = useState<(OnetKind | null)[]>(() =>
    Array.isArray(saved?.tiles) && saved.tiles.length === ONET_COLS * ONET_ROWS
      ? saved.tiles
      : buildOnetBoard()
  );
  const [selected, setSelected] = useState<number | null>(null);
  const [hintPair, setHintPair] = useState<[number, number] | null>(null);
  const [matchPath, setMatchPath] = useState<[number, number][] | null>(null);
  const [level, setLevel] = useState(() => saved?.level || 1);
  const [comboCount, setComboCount] = useState(() => saved?.comboCount || 0);
  const { callout, trigger } = useMiniCelebration();

  useEffect(() => {
    writeLocalJson<SavedOnetState>(MINIGAME_ONET_KEY, { level, tiles, comboCount });
  }, [level, tiles, comboCount]);

  const totalTiles = ONET_COLS * ONET_ROWS;
  const remaining = tiles.filter(Boolean).length;
  const progressPct = Math.round(((totalTiles - remaining) / totalTiles) * 100);

  const handleTileTap = (idx: number) => {
    if (!tiles[idx] || matchPath) return;
    setHintPair(null);
    if (selected === null) {
      soundEngine.playPickup();
      setSelected(idx);
      return;
    }
    if (selected === idx) {
      setSelected(null);
      return;
    }

    const path = findOnetPath(tiles, selected, idx);
    if (path) {
      const firstIdx = selected;
      const nextCombo = comboCount + 1;
      setMatchPath(path);
      setComboCount(nextCombo);
      soundEngine.playClear(1, Math.min(5, nextCombo));
      window.setTimeout(() => {
        const next = [...tiles];
        next[firstIdx] = null;
        next[idx] = null;
        setTiles(next);
        setSelected(null);
        setMatchPath(null);
        if (next.every((t) => t === null)) {
          soundEngine.playWin();
          trigger(
            '¡Maravillosa jugada!',
            ['maravillosa_jugada_hombre', 'maravillosa_jugada_mujer'],
            `Nivel ${level} completado`,
            'gold'
          );
        } else if (nextCombo >= 3 && nextCombo % 3 === 0) {
          trigger(
            '¡Perfecto!',
            ['perfecto_hombre', 'perfecto_mujer', 'excelente_hombre', 'excelente_mujer'],
            `Racha x${nextCombo}`,
            'cyan',
            false
          );
        }
      }, 240);
    } else {
      soundEngine.playInvalid();
      setComboCount(0);
      setSelected(idx);
    }
  };

  const handleShuffle = () => {
    soundEngine.playSkinShift();
    const present = tiles.filter(Boolean) as OnetKind[];
    for (let i = present.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [present[i], present[j]] = [present[j], present[i]];
    }
    let pIdx = 0;
    setTiles(tiles.map((t) => (t ? present[pIdx++] : null)));
    setSelected(null);
    setHintPair(null);
  };

  const handleHint = () => {
    for (let i = 0; i < tiles.length; i++) {
      if (!tiles[i]) continue;
      for (let j = i + 1; j < tiles.length; j++) {
        if (tiles[i] === tiles[j] && findOnetPath(tiles, i, j)) {
          soundEngine.playHoverSnap(true);
          setHintPair([i, j]);
          return;
        }
      }
    }
    handleShuffle();
  };

  const svgPoints = matchPath
    ? matchPath
        .map(([r, c]) => {
          const x = ((c - 0.5) / ONET_COLS) * 100;
          const y = ((r - 0.5) / ONET_ROWS) * 100;
          return `${x},${y}`;
        })
        .join(' ')
    : '';
  const cornerNode =
    matchPath && matchPath.length >= 3
      ? matchPath[Math.floor(matchPath.length / 2)]
      : null;

  return (
    <div className="relative min-h-screen w-full bg-[#43323d] text-white flex flex-col justify-between select-none overflow-hidden">
      <MiniCelebrationBanner callout={callout} />

      <header className="w-full max-w-[440px] mx-auto px-4 pt-4 flex items-center justify-between">
        <button
          type="button"
          onClick={() => {
            soundEngine.playClick();
            onBack();
          }}
          aria-label="Volver"
          className="p-2 rounded-xl hover:bg-white/10 cursor-pointer"
        >
          <ChevronLeft className="w-8 h-8 text-white stroke-[3]" />
        </button>

        <div className="px-5 py-1.5 rounded-2xl bg-[#34262f] border border-white/10 flex flex-col items-center min-w-[164px]">
          <span className="font-display font-black text-sm tracking-wide">
            NIVEL {level}
          </span>
          <div className="w-full h-2 rounded-full bg-[#241920] mt-1 overflow-hidden">
            <div
              style={{ width: `${progressPct}%` }}
              className="h-full rounded-full bg-gradient-to-r from-amber-300 to-rose-400 transition-all duration-300"
            />
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            soundEngine.playClick();
            setTiles(buildOnetBoard());
            setSelected(null);
            setHintPair(null);
            setComboCount(0);
          }}
          aria-label="Reiniciar"
          className="p-2 rounded-xl hover:bg-white/10 cursor-pointer"
        >
          <RotateCcw className="w-7 h-7 text-white stroke-[2.6]" />
        </button>
      </header>

      <main className="w-full max-w-[360px] mx-auto px-4 flex-1 flex flex-col items-center justify-center">
        <div className="relative w-full">
          <div className="grid grid-cols-5 gap-1.5 w-full">
            {tiles.map((kind, idx) => {
              const isHint = hintPair?.includes(idx);
              return (
                <button
                  key={idx}
                  type="button"
                  disabled={!kind}
                  onClick={() => handleTileTap(idx)}
                  className={[
                    'aspect-square rounded-[10px] flex items-center justify-center transition-all duration-150',
                    kind
                      ? selected === idx
                        ? 'bg-[#fff3c4] ring-3 ring-amber-400 scale-105 shadow-lg cursor-pointer'
                        : isHint
                        ? 'bg-[#dcfce7] ring-3 ring-emerald-400 animate-pulse cursor-pointer'
                        : 'bg-[#f7f0e6] border-b-[4px] border-[#d3c6b6] hover:brightness-105 cursor-pointer shadow'
                      : 'opacity-0 pointer-events-none scale-75',
                  ].join(' ')}
                >
                  {kind && <OnetArtSvg kind={kind} />}
                </button>
              );
            })}
          </div>

          {matchPath && (
            <svg
              viewBox="0 0 100 100"
              preserveAspectRatio="none"
              className="pointer-events-none absolute inset-0 w-full h-full overflow-visible z-20"
            >
              <polyline
                points={svgPoints}
                fill="none"
                stroke="#fde047"
                strokeWidth="3.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="drop-shadow-[0_0_8px_rgba(253,224,71,0.9)]"
              />
              {cornerNode && (
                <circle
                  cx={((cornerNode[1] - 0.5) / ONET_COLS) * 100}
                  cy={((cornerNode[0] - 0.5) / ONET_ROWS) * 100}
                  r="4.2"
                  fill="#fde047"
                />
              )}
            </svg>
          )}
        </div>

        {remaining === 0 && (
          <div className="mt-6 flex flex-col items-center gap-3 animate-block-pop">
            <div className="font-display font-black text-2xl text-amber-300">
              ¡Tablero Limpio!
            </div>
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setLevel((l) => l + 1);
                setTiles(buildOnetBoard());
                setComboCount(0);
              }}
              className="px-7 py-2.5 rounded-xl bg-gradient-to-b from-[#49de67] to-[#24a841] border-b-4 border-[#15752a] font-display font-black text-lg cursor-pointer whitespace-nowrap"
            >
              Siguiente Nivel
            </button>
          </div>
        )}
      </main>

      <footer className="pb-6 flex items-center justify-center gap-4">
        <button
          type="button"
          onClick={handleShuffle}
          aria-label="Mezclar fichas"
          className="w-16 h-14 rounded-2xl bg-[#eb5e7b] border-b-4 border-[#b53350] flex items-center justify-center cursor-pointer"
        >
          <Shuffle className="w-7 h-7 text-white" />
        </button>
        <button
          type="button"
          onClick={handleHint}
          aria-label="Pista"
          className="w-16 h-14 rounded-2xl bg-[#eb5e7b] border-b-4 border-[#b53350] flex items-center justify-center cursor-pointer"
        >
          <Lightbulb className="w-7 h-7 text-white" />
        </button>
      </footer>
    </div>
  );
};

// ============================================================================
// MAIN MORE GAMES HUB (With Per-Game Resume Indicators & Local Persistence)
// ============================================================================
export const MoreGames: React.FC<MoreGamesProps> = ({ onBack }) => {
  const [activeMiniGame, setActiveMiniGame] = useState<MiniGameId>(() => {
    try {
      const saved = localStorage.getItem(MINIGAME_ACTIVE_KEY) as MiniGameId | null;
      if (
        saved === 'TICTACTOE' ||
        saved === 'WATERSORT' ||
        saved === 'BLOCKSLIDE' ||
        saved === 'ONELINE' ||
        saved === 'ONET'
      ) {
        return saved;
      }
    } catch {
      // Ignore
    }
    return 'HUB';
  });

  useEffect(() => {
    try {
      localStorage.setItem(MINIGAME_ACTIVE_KEY, activeMiniGame);
    } catch {
      // Ignore
    }
  }, [activeMiniGame]);

  const savedTtt = useMemo(
    () => (activeMiniGame === 'HUB' ? readLocalJson<SavedTicTacToeState>(MINIGAME_TTT_KEY) : null),
    [activeMiniGame]
  );
  const savedWs = useMemo(
    () => (activeMiniGame === 'HUB' ? readLocalJson<SavedWaterSortState>(MINIGAME_WATERSORT_KEY) : null),
    [activeMiniGame]
  );
  const savedBs = useMemo(
    () => (activeMiniGame === 'HUB' ? readLocalJson<SavedBlockSlideState>(MINIGAME_BLOCKSLIDE_KEY) : null),
    [activeMiniGame]
  );
  const savedOl = useMemo(
    () => (activeMiniGame === 'HUB' ? readLocalJson<SavedOneLineState>(MINIGAME_ONELINE_KEY) : null),
    [activeMiniGame]
  );
  const savedOnet = useMemo(
    () => (activeMiniGame === 'HUB' ? readLocalJson<SavedOnetState>(MINIGAME_ONET_KEY) : null),
    [activeMiniGame]
  );

  if (activeMiniGame === 'TICTACTOE') {
    return <TicTacToeGame onBack={() => setActiveMiniGame('HUB')} />;
  }
  if (activeMiniGame === 'WATERSORT') {
    return <WaterSortGame onBack={() => setActiveMiniGame('HUB')} />;
  }
  if (activeMiniGame === 'BLOCKSLIDE') {
    return <BlockSlideGame onBack={() => setActiveMiniGame('HUB')} />;
  }
  if (activeMiniGame === 'ONELINE') {
    return <OneLineGame onBack={() => setActiveMiniGame('HUB')} />;
  }
  if (activeMiniGame === 'ONET') {
    return <OnetGame onBack={() => setActiveMiniGame('HUB')} />;
  }

  return (
    <div
      style={{ background: 'linear-gradient(180deg, #435790 0%, #344778 100%)' }}
      className="min-h-screen w-full text-white flex flex-col select-none"
    >
      <header className="w-full bg-[#5a75ba] border-b-[3px] border-[#2e4073] shadow-sm">
        <div className="w-full max-w-[460px] mx-auto px-3 py-2.5 flex items-center justify-between">
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              onBack();
            }}
            aria-label="Volver"
            className="w-10 h-10 flex items-center justify-center rounded-xl hover:bg-white/10 cursor-pointer"
          >
            <ChevronLeft className="w-8 h-8 text-[#a9ccff] stroke-[3.2]" />
          </button>

          <h1 className="font-display text-2xl font-extrabold tracking-tight text-white">
            Más Juegos
          </h1>

          <div className="w-10" />
        </div>
      </header>

      <div className="w-full max-w-[440px] mx-auto px-4 py-4 space-y-4 overflow-y-auto">
        <div className="w-full py-1.5 rounded-lg bg-[#4961a1] text-center text-sm font-bold text-blue-100/90 shadow-inner">
          Jugados
        </div>

        {/* 1. Tic Tac Toe Card */}
        <button
          type="button"
          onClick={() => {
            soundEngine.playClick();
            setActiveMiniGame('TICTACTOE');
          }}
          className="w-full h-28 rounded-2xl bg-gradient-to-r from-[#2685db] to-[#46a8ec] border-b-[5px] border-[#1a5da0] px-5 flex items-center justify-between shadow-lg hover:brightness-105 active:translate-y-[2px] transition-all cursor-pointer"
        >
          <div className="w-20 h-20 rounded-xl bg-[#213366] p-1.5 grid grid-cols-3 grid-rows-3 gap-1 shadow-inner">
            <div className="rounded-[3px] bg-[#162247] flex items-center justify-center text-[11px] font-black text-sky-400">O</div>
            <div className="rounded-[3px] bg-[#162247] flex items-center justify-center text-[11px] font-black text-rose-400">X</div>
            <div className="rounded-[3px] bg-[#162247]" />
            <div className="rounded-[3px] bg-[#162247] flex items-center justify-center text-[11px] font-black text-rose-400">X</div>
            <div className="rounded-[3px] bg-[#162247] flex items-center justify-center text-[11px] font-black text-sky-400">O</div>
            <div className="rounded-[3px] bg-[#162247] flex items-center justify-center text-[11px] font-black text-sky-400">O</div>
            <div className="rounded-[3px] bg-[#162247] flex items-center justify-center text-[11px] font-black text-sky-400">O</div>
            <div className="rounded-[3px] bg-[#162247] flex items-center justify-center text-[11px] font-black text-rose-400">X</div>
            <div className="rounded-[3px] bg-[#162247] flex items-center justify-center text-[11px] font-black text-sky-400">O</div>
          </div>
          <div className="flex flex-col items-end">
            <span className="font-display italic font-black text-2xl sm:text-3xl text-white drop-shadow-[0_2px_0_rgba(0,0,0,0.3)]">
              Tic Tac Toe
            </span>
            {savedTtt && (savedTtt.playerScore > 0 || savedTtt.botScore > 0 || savedTtt.board.some(Boolean)) && (
              <span className="text-xs font-extrabold text-sky-100/90 mt-0.5">
                En curso · {savedTtt.playerScore} - {savedTtt.botScore}
              </span>
            )}
          </div>
        </button>

        {/* 2. Water Sort Card */}
        <button
          type="button"
          onClick={() => {
            soundEngine.playClick();
            setActiveMiniGame('WATERSORT');
          }}
          className="w-full h-28 rounded-2xl bg-gradient-to-r from-[#1b92de] to-[#27b5eb] border-b-[5px] border-[#11649c] px-5 flex items-center justify-between shadow-lg hover:brightness-105 active:translate-y-[2px] transition-all cursor-pointer overflow-hidden"
        >
          <div className="flex items-end gap-1.5 h-20">
            {[
              { layers: ['R', 'R', 'R', 'R'], solved: true },
              { layers: ['B', 'G', 'Y'], solved: false },
              { layers: ['P', 'P'], solved: false },
              { layers: ['O', 'B', 'O'], solved: false },
            ].map((item, i) => (
              <GlassTubeSvg
                key={i}
                uid={`card-${i}`}
                layers={item.layers}
                solved={item.solved}
                selected={false}
                className="w-7 h-[76px]"
              />
            ))}
          </div>
          <div className="flex flex-col items-end">
            <span className="font-display italic font-black text-2xl sm:text-3xl text-white drop-shadow-[0_2px_0_rgba(0,0,0,0.3)]">
              Water Sort
            </span>
            {savedWs && (
              <span className="text-xs font-extrabold text-sky-100/90 mt-0.5">
                Nivel {savedWs.levelIdx + 1} guardado
              </span>
            )}
          </div>
        </button>

        {/* 3. Block Slide Card */}
        <button
          type="button"
          onClick={() => {
            soundEngine.playClick();
            setActiveMiniGame('BLOCKSLIDE');
          }}
          className="w-full h-28 rounded-2xl bg-gradient-to-r from-[#5769c2] to-[#687ae0] border-b-[5px] border-[#384694] px-5 flex items-center justify-between shadow-lg hover:brightness-105 active:translate-y-[2px] transition-all cursor-pointer overflow-hidden"
        >
          <div className="flex flex-col gap-1 w-28">
            <div className="flex gap-1">
              <div className="h-3.5 w-14 rounded-sm bg-[#3b82f6] border-b-2 border-[#1d4ed8]" />
            </div>
            <div className="flex gap-1">
              <div className="h-3.5 w-16 rounded-sm bg-[#38bdf8] border-b-2 border-[#0284c7]" />
              <div className="h-3.5 w-6 rounded-sm bg-[#ef4444] border-b-2 border-[#991b1b]" />
            </div>
            <div className="flex gap-1">
              <div className="h-3.5 w-8 rounded-sm bg-[#a855f7] border-b-2 border-[#6b21a8]" />
              <div className="h-3.5 w-16 rounded-sm bg-[#facc15] border-b-2 border-[#ca8a04] flex items-center justify-center text-[9px] font-black text-amber-900">
                ←
              </div>
            </div>
            <div className="flex gap-1">
              <div className="h-3.5 w-10 rounded-sm bg-[#fb923c] border-b-2 border-[#c2410c]" />
              <div className="h-3.5 w-12 rounded-sm bg-[#22c55e] border-b-2 border-[#15803d]" />
            </div>
          </div>
          <div className="flex flex-col items-end">
            <span className="font-display italic font-black text-2xl sm:text-3xl text-white drop-shadow-[0_2px_0_rgba(0,0,0,0.3)]">
              Block Slide
            </span>
            {savedBs && savedBs.score > 0 && (
              <span className="text-xs font-extrabold text-indigo-100/90 mt-0.5">
                {savedBs.score} pts guardados
              </span>
            )}
          </div>
        </button>

        {/* 4. One Line Card */}
        <button
          type="button"
          onClick={() => {
            soundEngine.playClick();
            setActiveMiniGame('ONELINE');
          }}
          className="w-full h-28 rounded-2xl bg-gradient-to-r from-[#2d2d30] to-[#3a3a40] border-b-[5px] border-[#18181b] px-5 flex items-center justify-between shadow-lg hover:brightness-110 active:translate-y-[2px] transition-all cursor-pointer"
        >
          <div className="grid grid-cols-3 gap-1 w-20">
            <div className="aspect-square rounded bg-[#ef4444]" />
            <div className="aspect-square rounded bg-[#ef4444]" />
            <div className="aspect-square rounded bg-[#ef4444]" />
            <div className="aspect-square rounded bg-amber-400 flex items-center justify-center text-xs">👑</div>
            <div className="aspect-square rounded bg-[#ef4444]" />
            <div className="aspect-square rounded bg-[#ef4444]" />
            <div className="aspect-square rounded" />
            <div className="aspect-square rounded bg-[#fca5a5]" />
            <div className="aspect-square rounded bg-[#ef4444]" />
          </div>
          <div className="flex flex-col items-end">
            <span className="font-display italic font-black text-2xl sm:text-3xl text-white drop-shadow-[0_2px_0_rgba(0,0,0,0.45)]">
              One Line
            </span>
            {savedOl && savedOl.path.length > 1 && (
              <span className="text-xs font-extrabold text-slate-300 mt-0.5">
                Nivel {savedOl.stageIdx + 1} en curso
              </span>
            )}
          </div>
        </button>

        {/* 5. Onet Card */}
        <button
          type="button"
          onClick={() => {
            soundEngine.playClick();
            setActiveMiniGame('ONET');
          }}
          className="w-full h-28 rounded-2xl bg-gradient-to-r from-[#7d2e3d] to-[#943a4b] border-b-[5px] border-[#4d1a24] px-5 flex items-center justify-between shadow-lg hover:brightness-105 active:translate-y-[2px] transition-all cursor-pointer"
        >
          <div className="grid grid-cols-3 gap-1.5 w-24">
            <div className="aspect-square rounded-md bg-[#f7f2ea] flex items-center justify-center">
              <OnetArtSvg kind="melon" className="w-[80%] h-[80%]" />
            </div>
            <div className="aspect-square rounded-md bg-[#fff3c4] ring-2 ring-amber-300 flex items-center justify-center">
              <OnetArtSvg kind="strawberry" className="w-[80%] h-[80%]" />
            </div>
            <div className="aspect-square rounded-md bg-[#f7f2ea] flex items-center justify-center">
              <OnetArtSvg kind="blueberry" className="w-[80%] h-[80%]" />
            </div>
            <div className="aspect-square rounded-md bg-[#fff3c4] ring-2 ring-amber-300 flex items-center justify-center">
              <OnetArtSvg kind="strawberry" className="w-[80%] h-[80%]" />
            </div>
            <div className="aspect-square rounded-md flex items-center justify-center">
              <svg viewBox="0 0 24 24" className="w-5 h-5">
                <polygon points="12,2 15,9 22,9.5 16.8,14.2 18.5,21 12,17.2 5.5,21 7.2,14.2 2,9.5 9,9" fill="#fde047" stroke="#ca8a04" strokeWidth="1.2" />
              </svg>
            </div>
            <div className="aspect-square rounded-md bg-[#f7f2ea] flex items-center justify-center">
              <OnetArtSvg kind="kiwi" className="w-[80%] h-[80%]" />
            </div>
          </div>
          <div className="flex flex-col items-end">
            <span className="font-display italic font-black text-2xl sm:text-3xl text-white drop-shadow-[0_2px_0_rgba(0,0,0,0.3)]">
              Onet
            </span>
            {savedOnet && (
              <span className="text-xs font-extrabold text-rose-100/90 mt-0.5">
                Nivel {savedOnet.level} en curso
              </span>
            )}
          </div>
        </button>
      </div>
    </div>
  );
};
