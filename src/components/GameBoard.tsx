import React from 'react';
import {
  BlastingTile,
  BlockColorIndex,
  BoardGrid,
  ClearFlash,
  FloatingPopup,
  Particle,
  Shockwave,
} from '../types/game';
import { GRID_SIZE } from '../data/pieces';
import { getSkinById, getSkinStageTheme, ORIGINAL_BLOCK_PALETTES } from '../data/skins';
import { SkinTile } from './SkinTile';

export interface FiveComboPartyBlock {
  id: string;
  skinId: number;
  col: number;
  startRow: number;
  targetRow: number;
  colorIndex: BlockColorIndex;
  delayMs: number;
  rotA: number;
  rotB: number;
  hopX1: number;
  hopX2: number;
  hopX3: number;
}

export interface FiveComboPartyState {
  id: string;
  blocks: FiveComboPartyBlock[];
}

interface GameBoardProps {
  boardRef: React.RefObject<HTMLDivElement | null>;
  board: BoardGrid;
  activeSkinId: number;
  skinMorphKey: number;
  combo: number;
  ghostCells: { r: number; c: number }[];
  ghostColorIndex: BlockColorIndex;
  clearPreviewRows: number[];
  clearPreviewCols: number[];
  flashes: ClearFlash[];
  shockwaves: Shockwave[];
  blastingTiles: BlastingTile[];
  particles: Particle[];
  popups: FloatingPopup[];
  perfectBurst?: { id: string; x: number; y: number } | null;
  fiveComboParty?: FiveComboPartyState | null;
  boardShake: boolean;
  rainbowAura?: boolean;
  isGameOverGray?: boolean;
  onCellClick?: (row: number, col: number) => void;
  hasSelectedPiece?: boolean;
}

const GameBoardInner: React.FC<GameBoardProps> = ({
  boardRef,
  board,
  activeSkinId,
  skinMorphKey,
  combo,
  ghostCells,
  ghostColorIndex,
  clearPreviewRows,
  clearPreviewCols,
  flashes,
  shockwaves,
  blastingTiles,
  particles,
  popups,
  perfectBurst = null,
  fiveComboParty = null,
  boardShake,
  rainbowAura = false,
  isGameOverGray = false,
  onCellClick,
  hasSelectedPiece = false,
}) => {
  const skin = getSkinById(activeSkinId);
  const stageTheme = getSkinStageTheme(activeSkinId);
  const hoverColor = skin.multiColor
    ? ORIGINAL_BLOCK_PALETTES[ghostColorIndex % ORIGINAL_BLOCK_PALETTES.length].particle
    : skin.particleColors[0] || stageTheme.accentColor;

  const ghostMap = new Set(ghostCells.map((cell) => `${cell.r}-${cell.c}`));
  const clearRowSet = new Set(clearPreviewRows);
  const clearColSet = new Set(clearPreviewCols);

  const blastingMap = new Map<string, BlastingTile>();
  for (const bt of blastingTiles) {
    blastingMap.set(`${bt.row}-${bt.col}`, bt);
  }

  const hasComboAura = combo >= 2 && !rainbowAura && !fiveComboParty;
  const isPartyActive = Boolean(fiveComboParty);
  const isMultiClear = clearPreviewRows.length + clearPreviewCols.length >= 2;
  const isNeonBoard = stageTheme.material === 'neon';
  const isCrystalBoard = stageTheme.material === 'crystal';
  const isWoodBoard = stageTheme.material === 'wood';

  return (
    <div
      className={[
        'relative w-full max-w-[392px] sm:max-w-[416px] aspect-square mx-auto rounded-[12px] p-[5px] transition-shadow duration-300',
        boardShake ? 'animate-board-shake' : '',
      ].join(' ')}
      style={{
        background: isPartyActive
          ? '#0b1024'
          : rainbowAura
          ? 'linear-gradient(135deg, #ff3b6b, #ffcb2b, #3be875, #2bd2ff, #b25dff, #ff3b6b)'
          : hasComboAura
          ? `linear-gradient(135deg, ${stageTheme.accentColor}, ${stageTheme.boardBg}, ${stageTheme.accentColor})`
          : isWoodBoard
          ? `linear-gradient(145deg, ${stageTheme.boardBorderColor}, ${stageTheme.boardBg} 55%, #160c04)`
          : isCrystalBoard
          ? `linear-gradient(135deg, rgba(255,255,255,0.45), ${stageTheme.boardBg} 42%, ${stageTheme.boardBorderColor}88)`
          : stageTheme.boardBg,
        border: `1.5px solid ${
          isPartyActive || rainbowAura
            ? '#fef08a'
            : isNeonBoard || isCrystalBoard || stageTheme.material === 'gold'
            ? stageTheme.boardBorderColor
            : 'rgba(255,255,255,0.16)'
        }`,
        boxShadow: isPartyActive
          ? '0 0 44px rgba(192, 132, 252, 0.9), 0 0 22px rgba(56, 189, 248, 0.85), 0 12px 32px rgba(0, 0, 0, 0.55)'
          : rainbowAura
          ? '0 0 38px rgba(255, 220, 100, 0.92), 0 12px 32px rgba(0, 0, 0, 0.55)'
          : hasComboAura
          ? `0 0 28px ${stageTheme.accentColor}88, 0 12px 28px rgba(0, 0, 0, 0.48)`
          : stageTheme.boardGlow
          ? `${stageTheme.boardGlow}, 0 12px 28px rgba(0, 0, 0, 0.52), inset 0 1px 0 rgba(255,255,255,0.2)`
          : '0 12px 28px rgba(0, 0, 0, 0.45), inset 0 1px 0 rgba(255,255,255,0.16)',
      }}
    >
      {/* Isolated multi-color rainbow backdrop during 5-combo party so falling app icons keep true colors */}
      {isPartyActive && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-[11px] animate-gemini-rainbow"
        />
      )}

      {/* 8x8 Authentic Tight-Grid Block Blast Board */}
      <div
        ref={boardRef}
        style={{ backgroundColor: isPartyActive ? 'rgba(10, 15, 34, 0.24)' : stageTheme.gridLine }}
        className="relative z-10 w-full h-full grid grid-cols-8 grid-rows-8 gap-[2px] rounded-[7px] overflow-visible shadow-inner transition-colors duration-500"
      >
        {/* Anticipation Row/Col Neon Glow Strips when hovering piece will clear lines (Video 2 00:01) */}
        {clearPreviewRows.map((r) => (
          <div
            key={`preview-r-${r}`}
            style={{
              top: `${(r / GRID_SIZE) * 100}%`,
              height: `${100 / GRID_SIZE}%`,
              boxShadow: `0 0 20px ${hoverColor}`,
              background: `linear-gradient(90deg, ${hoverColor}55, #ffffff44, ${hoverColor}55)`,
            }}
            className="pointer-events-none absolute inset-x-0 rounded-[3px] z-10 animate-pulse"
          />
        ))}
        {clearPreviewCols.map((c) => (
          <div
            key={`preview-c-${c}`}
            style={{
              left: `${(c / GRID_SIZE) * 100}%`,
              width: `${100 / GRID_SIZE}%`,
              boxShadow: `0 0 20px ${hoverColor}`,
              background: `linear-gradient(180deg, ${hoverColor}55, #ffffff44, ${hoverColor}55)`,
            }}
            className="pointer-events-none absolute inset-y-0 rounded-[3px] z-10 animate-pulse"
          />
        ))}

        {board.map((row, rIdx) =>
          row.map((cell, cIdx) => {
            const key = `${rIdx}-${cIdx}`;
            const isGhost = ghostMap.has(key);
            const isWillClear = clearRowSet.has(rIdx) || clearColSet.has(cIdx);
            const blasting = blastingMap.get(key);

            return (
              <div
                key={key}
                onClick={() => onCellClick?.(rIdx, cIdx)}
                style={{
                  backgroundColor: isPartyActive
                    ? 'rgba(255, 255, 255, 0.14)'
                    : isWillClear && !cell.filled && !isGhost
                    ? `${hoverColor}44`
                    : stageTheme.cellBg,
                }}
                className={[
                  'relative w-full h-full',
                  hasSelectedPiece && !cell.filled ? 'cursor-pointer brightness-110' : '',
                ].join(' ')}
              >
                {cell.filled && !isPartyActive && (
                  <div
                    style={
                      isGameOverGray
                        ? { transitionDelay: `${(GRID_SIZE - 1 - rIdx) * 50}ms` }
                        : undefined
                    }
                    className={[
                      'w-full h-full transition-all duration-300',
                      isGameOverGray ? 'grayscale brightness-75 opacity-80' : '',
                    ].join(' ')}
                  >
                    <SkinTile
                      skinId={activeSkinId}
                      colorIndex={cell.colorIndex}
                      gem={cell.gem}
                      justPlaced={cell.justPlaced}
                      isClearingHighlight={isWillClear}
                      isMultiClearHighlight={isMultiClear}
                      clearTintColor={hoverColor}
                      skinMorphKey={skinMorphKey}
                      morphDelayMs={(rIdx + cIdx) * 26}
                      glintDelayMs={((rIdx * 3 + cIdx) % 8) * 450}
                    />
                  </div>
                )}

                {!cell.filled && blasting && (
                  <div
                    style={{ animationDelay: `${blasting.delayMs}ms` }}
                    className="pointer-events-none absolute inset-0 animate-tile-blast z-10"
                  >
                    <SkinTile
                      skinId={blasting.skinId}
                      colorIndex={blasting.colorIndex}
                    />
                  </div>
                )}

                {!cell.filled && isGhost && (
                  <SkinTile
                    skinId={activeSkinId}
                    colorIndex={ghostColorIndex}
                    isGhost
                    isClearingHighlight={isWillClear}
                    isMultiClearHighlight={isMultiClear}
                    clearTintColor={hoverColor}
                  />
                )}
              </div>
            );
          })
        )}

        {/* Directional Color/Rainbow Splash Sweeps (Video 1 & Video 2) */}
        {flashes.map((flash) => {
          const isMulti = flash.rows.length + flash.cols.length >= 2;
          return (
            <React.Fragment key={flash.id}>
              {flash.rows.map((r) => (
                <div
                  key={`row-${r}`}
                  style={{
                    top: `${(r / GRID_SIZE) * 100}%`,
                    height: `${100 / GRID_SIZE}%`,
                    background: isMulti
                      ? 'linear-gradient(90deg, rgba(255,59,107,0.9), rgba(255,209,43,0.98), rgba(59,232,117,0.95), rgba(43,210,255,0.98), rgba(178,93,255,0.9))'
                      : `linear-gradient(90deg, transparent, ${stageTheme.accentColor}, #ffffff, ${stageTheme.accentColor}, transparent)`,
                  }}
                  className="pointer-events-none absolute inset-x-0 rounded-[3px] shadow-[0_0_28px_rgba(255,255,255,0.95)] animate-line-flash z-20"
                />
              ))}
              {flash.cols.map((c) => (
                <div
                  key={`col-${c}`}
                  style={{
                    left: `${(c / GRID_SIZE) * 100}%`,
                    width: `${100 / GRID_SIZE}%`,
                    background: isMulti
                      ? 'linear-gradient(180deg, rgba(255,59,107,0.9), rgba(255,209,43,0.98), rgba(59,232,117,0.95), rgba(43,210,255,0.98), rgba(178,93,255,0.9))'
                      : `linear-gradient(180deg, transparent, ${stageTheme.accentColor}, #ffffff, ${stageTheme.accentColor}, transparent)`,
                  }}
                  className="pointer-events-none absolute inset-y-0 rounded-[3px] shadow-[0_0_28px_rgba(255,255,255,0.95)] animate-col-flash z-20"
                />
              ))}
            </React.Fragment>
          );
        })}

        {/* Expanding Radial Combo Shockwaves (Video 1 00:08 & 00:15) */}
        <div className="pointer-events-none absolute inset-0 overflow-visible z-25">
          {shockwaves.map((sw) => (
            <div
              key={sw.id}
              style={{
                left: `${sw.x}%`,
                top: `${sw.y}%`,
                width: sw.big ? '140px' : '92px',
                height: sw.big ? '140px' : '92px',
                borderColor: sw.color,
                boxShadow: `0 0 26px ${sw.color}, inset 0 0 18px ${sw.color}`,
              }}
              className="absolute rounded-full border-solid animate-shockwave"
            />
          ))}
        </div>

        {/* 3D Cube Shard, Spark & Starburst Explosions (Video 1 00:15 & 00:31) */}
        <div className="pointer-events-none absolute inset-0 overflow-visible z-30">
          {particles.map((p) => {
            if (p.kind === 'star') {
              return (
                <svg
                  key={p.id}
                  viewBox="0 0 24 24"
                  style={
                    {
                      left: `${p.x}%`,
                      top: `${p.y}%`,
                      width: `${p.size}px`,
                      height: `${p.size}px`,
                      '--tx': `${p.tx}px`,
                      '--ty': `${p.ty}px`,
                      '--rot': `${p.rot}deg`,
                    } as React.CSSProperties
                  }
                  className="absolute animate-particle-burst drop-shadow-[0_0_6px_rgba(255,255,255,0.9)]"
                >
                  <polygon
                    points="12,1 14.8,8.8 23,12 14.8,15.2 12,23 9.2,15.2 1,12 9.2,8.8"
                    fill={p.color}
                  />
                </svg>
              );
            }

            return (
              <div
                key={p.id}
                style={
                  {
                    left: `${p.x}%`,
                    top: `${p.y}%`,
                    width: `${p.size}px`,
                    height: `${p.size}px`,
                    backgroundColor: p.color,
                    boxShadow:
                      p.kind === 'cube'
                        ? 'inset 2px 2px 0 rgba(255,255,255,0.7), inset -2px -2px 0 rgba(0,0,0,0.35), 0 3px 6px rgba(0,0,0,0.4)'
                        : `0 0 10px ${p.color}`,
                    '--tx': `${p.tx}px`,
                    '--ty': `${p.ty}px`,
                    '--rot': `${p.rot}deg`,
                  } as React.CSSProperties
                }
                className={[
                  'absolute animate-particle-burst',
                  p.kind === 'cube' ? 'rounded-[2px]' : 'rounded-full',
                ].join(' ')}
              />
            );
          })}
        </div>

        {/* 5-Combo Streak 7s Full-Board Falling & Dancing Apps Overlay */}
        {fiveComboParty && (
          <div
            key={fiveComboParty.id}
            className="pointer-events-none absolute inset-0 overflow-hidden rounded-[7px] z-35"
          >
            {fiveComboParty.blocks.map((b) => {
              const dropRows = Math.max(0.5, b.targetRow - b.startRow);
              const animDuration = Math.max(1600, 3920 - b.delayMs);
              return (
                <div
                  key={b.id}
                  style={
                    {
                      left: `${(b.col / GRID_SIZE) * 100}%`,
                      top: `${(b.startRow / GRID_SIZE) * 100}%`,
                      width: `${100 / GRID_SIZE}%`,
                      height: `${100 / GRID_SIZE}%`,
                      animationDelay: `${b.delayMs}ms`,
                      animationDuration: `${animDuration}ms`,
                      '--drop-y': `${Math.round(dropRows * 100)}%`,
                      '--rot-a': `${b.rotA}deg`,
                      '--rot-b': `${b.rotB}deg`,
                      '--hop-x1': `${b.hopX1}%`,
                      '--hop-x2': `${b.hopX2}%`,
                      '--hop-x3': `${b.hopX3}%`,
                    } as React.CSSProperties
                  }
                  className="absolute p-[1.5px] animate-combo-floor-cascade"
                >
                  <SkinTile skinId={b.skinId} colorIndex={b.colorIndex} />
                </div>
              );
            })}
            <div className="pointer-events-none absolute z-10 inset-x-0 top-3 flex justify-center">
              <div
                style={{
                  WebkitTextStroke: '3px #1e1b4b',
                  paintOrder: 'stroke fill',
                }}
                className="px-4 py-1 rounded-full bg-black/65 backdrop-blur-sm border border-white/45 font-display italic font-black text-sm sm:text-base text-amber-200 shadow-lg"
              >
                ✨ ¡5 COMBOS! ¡LLUVIA DE APPS! ✨
              </div>
            </div>
          </div>
        )}

        {/* Brief Non-Blocking "Perfect" Snug-Fit Callout */}
        {perfectBurst && (
          <div
            key={perfectBurst.id}
            style={{
              left: `${perfectBurst.x}%`,
              top: `${perfectBurst.y}%`,
            }}
            className="pointer-events-none absolute z-45 animate-perfect-pop whitespace-nowrap"
          >
            <div className="flex items-center gap-1.5">
              <span className="text-amber-200 text-lg drop-shadow">✦</span>
              <span
                style={{
                  color: '#fde047',
                  WebkitTextStroke: '5px #1e1b4b',
                  paintOrder: 'stroke fill',
                }}
                className="font-display italic font-black text-3xl sm:text-4xl tracking-tight drop-shadow-[0_6px_12px_rgba(0,0,0,0.65)]"
              >
                Perfect
              </span>
              <span className="text-cyan-200 text-lg drop-shadow">✦</span>
            </div>
          </div>
        )}

        {/* Outlined Block Blast Callouts ("Combo 2", "Good!", "Unbelievable!", "All Clear! x 2") */}
        {popups.map((popup) => {
          const textColor = {
            gold: '#ffd93b',
            cyan: '#5ce1ff',
            emerald: '#5ef278',
            rose: '#ff6b8b',
            violet: '#e08aff',
          }[popup.tone];

          return (
            <div
              key={popup.id}
              style={{
                left: `${popup.xPercent}%`,
                top: `${popup.yPercent}%`,
              }}
              className="pointer-events-none absolute z-40 text-center animate-float-score whitespace-nowrap flex flex-col items-center"
            >
              {popup.badge && (
                <div
                  style={{
                    WebkitTextStroke: '3px #0e245c',
                    paintOrder: 'stroke fill',
                  }}
                  className="mb-0.5 px-3 py-0.5 rounded-full bg-gradient-to-b from-[#38bdf8] to-[#2563eb] border-2 border-white shadow-[0_4px_12px_rgba(0,0,0,0.45)] font-display font-black text-base sm:text-lg text-white -rotate-3"
                >
                  {popup.badge}
                </div>
              )}

              {popup.subtext && (
                <div
                  style={{
                    WebkitTextStroke: '4px rgba(15, 25, 52, 0.95)',
                    paintOrder: 'stroke fill',
                  }}
                  className="font-display font-black text-2xl sm:text-[28px] text-amber-300 leading-none mb-0.5 drop-shadow-[0_3px_6px_rgba(0,0,0,0.6)]"
                >
                  {popup.subtext}
                </div>
              )}

              <div className="relative flex items-center gap-1.5">
                <span className="text-amber-200 text-lg drop-shadow">✦</span>
                <span
                  style={{
                    color: textColor,
                    WebkitTextStroke: '6px rgba(12, 22, 48, 0.96)',
                    paintOrder: 'stroke fill',
                  }}
                  className="font-display italic font-black text-3xl sm:text-[42px] leading-none tracking-tight drop-shadow-[0_6px_10px_rgba(0,0,0,0.6)]"
                >
                  {popup.text}
                </span>
                <span className="text-amber-200 text-lg drop-shadow">✦</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export const GameBoard = React.memo(GameBoardInner);
