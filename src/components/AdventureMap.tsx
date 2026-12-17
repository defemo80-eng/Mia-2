import React, { useMemo, useState } from 'react';
import { ChevronLeft, Grid3X3, Lock, Star, Trophy, X } from 'lucide-react';
import { getAdventureLevel, TOTAL_ADVENTURE_LEVELS } from '../data/adventureLevels';
import { SkinTile } from './SkinTile';
import { BlockColorIndex } from '../types/game';
import { soundEngine } from '../utils/sound';

interface AdventureMapProps {
  unlockedLevel: number;
  starsMap: Record<number, number>;
  activeSkinId: number;
  inProgressAdventure?: { level: number; score: number } | null;
  onSelectLevel: (levelNum: number) => void;
  onBack: () => void;
}

// 11x14 pixel-art sculpture silhouette matching Block Blast Adventure screen
const SILHOUETTE_MASK = [
  '..######...',
  '.########..',
  '#########..',
  '.....####..',
  '...#######.',
  '..########.',
  '..########.',
  '..#######..',
  '.##########',
  '.##########',
  '##########.',
  '..########.',
  '..###......',
  '..##.......',
];

export const AdventureMap: React.FC<AdventureMapProps> = ({
  unlockedLevel,
  starsMap,
  activeSkinId,
  inProgressAdventure,
  onSelectLevel,
  onBack,
}) => {
  const [showLevelPicker, setShowLevelPicker] = useState(false);
  const completedCount = Math.max(0, unlockedLevel - 1);

  // Build ordered cell coordinates from bottom-right upward so completed levels fill the sculpture organically
  const orderedCells = useMemo(() => {
    const coords: { r: number; c: number }[] = [];
    for (let r = SILHOUETTE_MASK.length - 1; r >= 0; r--) {
      for (let c = SILHOUETTE_MASK[r].length - 1; c >= 0; c--) {
        if (SILHOUETTE_MASK[r][c] === '#') {
          coords.push({ r, c });
        }
      }
    }
    return coords;
  }, []);

  const filledSet = useMemo(() => {
    const map = new Map<string, number>();
    const totalMaskCells = orderedCells.length;
    const progressCells = Math.min(
      totalMaskCells,
      Math.round((completedCount / TOTAL_ADVENTURE_LEVELS) * totalMaskCells)
    );
    // Guarantee at least 2 blocks per completed level visually on early levels
    const count = Math.max(
      progressCells,
      Math.min(totalMaskCells, completedCount * 2)
    );
    for (let i = 0; i < count; i++) {
      const { r, c } = orderedCells[i];
      const levelIdx = Math.min(
        TOTAL_ADVENTURE_LEVELS,
        Math.floor((i / totalMaskCells) * TOTAL_ADVENTURE_LEVELS) + 1
      );
      map.set(`${r}-${c}`, levelIdx);
    }
    return map;
  }, [completedCount, orderedCells]);

  const levels = useMemo(
    () => Array.from({ length: TOTAL_ADVENTURE_LEVELS }, (_, i) => getAdventureLevel(i + 1)),
    []
  );

  const totalStars = Object.values(starsMap).reduce((sum, s) => sum + s, 0);

  return (
    <div
      style={{ background: 'linear-gradient(180deg, #4b629b 0%, #3d5182 100%)' }}
      className="min-h-screen w-full text-white flex flex-col justify-between select-none"
    >
      {/* Top Bar matching Block Blast Adventure */}
      <header className="w-full bg-[#5a75ba] border-b-[3px] border-[#2e4073] shadow-sm">
        <div className="w-full max-w-[460px] mx-auto px-3 py-2.5 flex items-center justify-between">
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              onBack();
            }}
            aria-label="Volver al inicio"
            className="w-10 h-10 flex items-center justify-center rounded-xl hover:bg-white/10 active:scale-95 transition cursor-pointer"
          >
            <ChevronLeft className="w-8 h-8 text-[#a9ccff] stroke-[3.2]" />
          </button>

          <h1 className="font-display text-2xl font-extrabold tracking-tight text-white drop-shadow-[0_2px_0_rgba(20,32,68,0.45)]">
            Aventura
          </h1>

          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              setShowLevelPicker(true);
            }}
            aria-label="Ver todos los niveles"
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-[#2f4273]/80 hover:bg-[#253661] text-xs font-bold text-blue-100 transition cursor-pointer whitespace-nowrap"
          >
            <Grid3X3 className="w-4 h-4 text-amber-300" />
            <span>{completedCount}/{TOTAL_ADVENTURE_LEVELS}</span>
          </button>
        </div>
      </header>

      {/* Center Trophy & Pixel-Art Sculpture */}
      <main className="flex-1 w-full max-w-[420px] mx-auto px-4 py-4 flex flex-col items-center justify-center">
        {/* Dark Trophy Silhouette + Tagline */}
        <div className="flex flex-col items-center text-center mb-5">
          <div className="relative mb-2.5">
            <Trophy
              className={[
                'w-16 h-16 transition-all',
                completedCount >= TOTAL_ADVENTURE_LEVELS
                  ? 'text-amber-400 fill-amber-400 drop-shadow-[0_0_20px_rgba(251,191,36,0.7)]'
                  : 'text-[#24345d] fill-[#24345d]',
              ].join(' ')}
            />
            <Star
              className={[
                'w-4 h-4 absolute top-3.5 left-1/2 -translate-x-1/2',
                completedCount >= TOTAL_ADVENTURE_LEVELS
                  ? 'text-amber-100 fill-amber-100'
                  : 'text-[#3f5387] fill-[#3f5387]',
              ].join(' ')}
            />
          </div>
          <p className="text-sm sm:text-base font-bold text-white/95 max-w-[260px] leading-snug drop-shadow-[0_1px_2px_rgba(0,0,0,0.3)]">
            Participa en la Aventura y gana el trofeo.
          </p>
        </div>

        {/* 11x14 Pixel-Art Jigsaw Grid */}
        <div className="w-full max-w-[300px] sm:max-w-[324px] mx-auto">
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: `repeat(11, minmax(0, 1fr))`,
              gap: '1.5px',
            }}
          >
            {SILHOUETTE_MASK.map((rowStr, rIdx) =>
              rowStr.split('').map((ch, cIdx) => {
                if (ch !== '#') {
                  return <div key={`${rIdx}-${cIdx}`} className="aspect-square" />;
                }
                const ownerLevel = filledSet.get(`${rIdx}-${cIdx}`);
                const isFilled = ownerLevel !== undefined;

                return (
                  <div
                    key={`${rIdx}-${cIdx}`}
                    onClick={() => {
                      if (isFilled && ownerLevel) {
                        soundEngine.playClick();
                        onSelectLevel(ownerLevel);
                      }
                    }}
                    className={[
                      'aspect-square rounded-[1px] overflow-hidden transition-transform',
                      isFilled
                        ? 'cursor-pointer hover:scale-105 shadow-[0_2px_4px_rgba(0,0,0,0.35)]'
                        : 'bg-[#354878] border border-[#2a3a64]/80',
                    ].join(' ')}
                  >
                    {isFilled && (
                      <SkinTile
                        skinId={activeSkinId}
                        colorIndex={3 as BlockColorIndex}
                      />
                    )}
                  </div>
                );
              })
            )}
          </div>
        </div>
      </main>

      {/* Bottom Green "Nivel X" Action Bar */}
      <footer className="w-full bg-[#5a75ba] border-t border-white/10 py-3.5 px-4">
        <div className="w-full max-w-[320px] mx-auto">
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              onSelectLevel(inProgressAdventure ? inProgressAdventure.level : unlockedLevel);
            }}
            className="w-full py-3.5 px-6 rounded-xl bg-gradient-to-b from-[#5be225] via-[#40c40d] to-[#2ea405] border-b-[5px] border-[#1f7502] hover:brightness-105 active:translate-y-[2px] active:border-b-[3px] transition-all shadow-[0_6px_18px_rgba(0,0,0,0.3)] cursor-pointer flex items-center justify-center whitespace-nowrap"
          >
            <span className="font-display font-black text-2xl text-white tracking-tight drop-shadow-[0_2px_0_rgba(18,84,0,0.55)]">
              {inProgressAdventure
                ? `Continuar Nivel ${inProgressAdventure.level}`
                : `Nivel ${unlockedLevel}`}
            </span>
          </button>
        </div>
      </footer>

      {/* Level Selector Drawer / Modal */}
      {showLevelPicker && (
        <div className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-[420px] max-h-[82vh] rounded-3xl bg-[#273d74] border-2 border-white/20 flex flex-col overflow-hidden shadow-2xl">
            <div className="px-5 py-4 border-b border-white/10 flex items-center justify-between">
              <div>
                <h2 className="font-display text-xl font-black text-white">Mapa de Niveles</h2>
                <p className="text-xs text-blue-200 font-semibold">
                  {totalStars} estrellas · Desbloqueado hasta Nivel {unlockedLevel}
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setShowLevelPicker(false);
                }}
                aria-label="Cerrar selector"
                className="p-2 rounded-xl bg-black/25 hover:bg-black/40 text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-4 overflow-y-auto grid grid-cols-4 gap-2.5">
              {levels.map((lvl) => {
                const unlocked = lvl.level <= unlockedLevel;
                const current = lvl.level === unlockedLevel;
                const stars = starsMap[lvl.level] || 0;

                return (
                  <button
                    key={lvl.level}
                    type="button"
                    disabled={!unlocked}
                    onClick={() => {
                      if (!unlocked) return;
                      soundEngine.playClick();
                      setShowLevelPicker(false);
                      onSelectLevel(lvl.level);
                    }}
                    className={[
                      'p-2.5 rounded-2xl border-b-[4px] flex flex-col items-center justify-center gap-1 transition-all',
                      current
                        ? 'bg-gradient-to-b from-[#5be225] to-[#2ea405] border-[#1f7502] text-white cursor-pointer'
                        : unlocked
                        ? 'bg-[#365294] border-[#1d2e5c] hover:bg-[#4161ad] text-white cursor-pointer'
                        : 'bg-[#1a2950]/70 border-[#111b38] text-slate-400 opacity-65 cursor-not-allowed',
                    ].join(' ')}
                  >
                    {unlocked ? (
                      <span className="font-display font-black text-lg leading-none">
                        {lvl.level}
                      </span>
                    ) : (
                      <Lock className="w-4 h-4" />
                    )}
                    <div className="flex items-center gap-0.5">
                      {[1, 2, 3].map((s) => (
                        <Star
                          key={s}
                          className={[
                            'w-2.5 h-2.5',
                            s <= stars ? 'fill-amber-300 text-amber-300' : 'text-black/30',
                          ].join(' ')}
                        />
                      ))}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
