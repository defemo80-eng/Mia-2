import React, { useEffect, useState } from 'react';
import { BlockColorIndex, GemType } from '../types/game';
import { getSkinById, getSkinStageTheme } from '../data/skins';
import { SKIN_ICON_DATA_URLS } from '../data/skinIcons';

interface SkinTileProps {
  skinId: number;
  colorIndex?: BlockColorIndex;
  gem?: GemType;
  isGhost?: boolean;
  isClearingHighlight?: boolean;
  isMultiClearHighlight?: boolean;
  clearTintColor?: string;
  justPlaced?: boolean;
  skinMorphKey?: number;
  morphDelayMs?: number;
  glintDelayMs?: number;
  className?: string;
}

export const GemBadgeSvg: React.FC<{ gem: GemType; className?: string }> = ({
  gem,
  className = 'w-[62%] h-[62%]',
}) => {
  switch (gem) {
    case 'diamond':
      return (
        <svg viewBox="0 0 28 28" className={`${className} drop-shadow-[0_2px_3px_rgba(0,0,0,0.45)]`}>
          <polygon points="7,4 21,4 26,11 14,25 2,11" fill="#38bdf8" stroke="#0369a1" strokeWidth="1.2" />
          <polygon points="7,4 21,4 18,11 10,11" fill="#bae6fd" />
          <polygon points="2,11 10,11 14,25" fill="#0ea5e9" />
          <polygon points="10,11 18,11 14,25" fill="#7dd3fc" />
          <polygon points="18,11 26,11 14,25" fill="#0284c7" />
        </svg>
      );
    case 'ruby':
      return (
        <svg viewBox="0 0 28 28" className={`${className} drop-shadow-[0_2px_3px_rgba(0,0,0,0.45)]`}>
          <polygon
            points="14,2 17.5,8 24.4,8 21,14 24.4,20 17.5,20 14,26 10.5,20 3.6,20 7,14 3.6,8 10.5,8"
            fill="#ef4444"
            stroke="#991b1b"
            strokeWidth="1.1"
            strokeLinejoin="round"
          />
          <polygon points="14,6 17,10.5 20.5,14 17,17.5 14,22 11,17.5 7.5,14 11,10.5" fill="#f87171" />
          <polygon points="14,9.5 17,14 14,18.5 11,14" fill="#fecaca" opacity="0.85" />
        </svg>
      );
    case 'emerald':
      return (
        <svg viewBox="0 0 28 28" className={`${className} drop-shadow-[0_2px_3px_rgba(0,0,0,0.45)]`}>
          <polygon points="8,3 20,3 25,8 25,20 20,25 8,25 3,20 3,8" fill="#10b981" stroke="#065f46" strokeWidth="1.2" />
          <rect x="8.5" y="8.5" width="11" height="11" rx="1.2" fill="#6ee7b7" opacity="0.82" />
          <polygon points="8,3 20,3 18.5,8.5 9.5,8.5" fill="#a7f3d0" opacity="0.7" />
        </svg>
      );
    case 'star':
      return (
        <svg viewBox="0 0 28 28" className={`${className} drop-shadow-[0_2px_3px_rgba(0,0,0,0.45)]`}>
          <polygon
            points="14,3 25,11 21,24 7,24 3,11"
            fill="#f59e0b"
            stroke="#b45309"
            strokeWidth="1.2"
            strokeLinejoin="round"
          />
          <polygon points="14,3 25,11 19,14 14,11" fill="#fde047" />
          <polygon points="14,3 3,11 9,14 14,11" fill="#fef08a" />
          <polygon points="9,14 19,14 17,20 11,20" fill="#fbbf24" />
        </svg>
      );
    case 'crown':
      return (
        <svg viewBox="0 0 28 28" className={`${className} drop-shadow-[0_2px_3px_rgba(0,0,0,0.45)]`}>
          <path
            d="M3 20h22v3H3v-3zm0-2.5L5.5 7l6 5.2L14 5l2.5 7.2 6-5.2L25 17.5H3z"
            fill="#facc15"
            stroke="#b45309"
            strokeWidth="1.2"
            strokeLinejoin="round"
          />
          <circle cx="14" cy="14.5" r="2" fill="#ef4444" />
        </svg>
      );
  }
};

const SkinTileInner: React.FC<SkinTileProps> = ({
  skinId,
  gem,
  isGhost = false,
  isClearingHighlight = false,
  isMultiClearHighlight = false,
  clearTintColor,
  justPlaced = false,
  skinMorphKey,
  morphDelayMs = 0,
  className = '',
}) => {
  const safeId = skinId >= 1 && skinId <= 100 ? skinId : 1;
  const skin = getSkinById(safeId);
  const stageTheme = getSkinStageTheme(safeId);
  const embeddedSrc = SKIN_ICON_DATA_URLS[safeId];
  const fallbackSrc = `/assets/skins/app-${safeId}.jpg`;
  const [useFallbackUrl, setUseFallbackUrl] = useState(false);

  useEffect(() => {
    setUseFallbackUrl(false);
  }, [safeId]);

  const activeSrc = useFallbackUrl || !embeddedSrc ? fallbackSrc : embeddedSrc;

  const isNeon = stageTheme.material === 'neon';
  const isCrystal = stageTheme.material === 'crystal';
  const isGold = stageTheme.material === 'gold';

  const materialBoxShadow = isNeon
    ? `0 0 8px ${stageTheme.accentColor}99, inset 2px 2px 0 rgba(255,255,255,0.42), inset -2px -2px 0 rgba(0,0,0,0.45), 0 2px 4px rgba(0,0,0,0.45)`
    : isCrystal
    ? `inset 2px 2px 0 rgba(255,255,255,0.68), inset -2px -2px 0 rgba(0,0,0,0.28), 0 2px 5px rgba(0,0,0,0.4)`
    : isGold
    ? `inset 2px 2px 0 rgba(254,240,138,0.65), inset -2px -2px 0 rgba(120,53,15,0.55), 0 2px 5px rgba(0,0,0,0.42)`
    : `inset 2px 2px 0 rgba(255,255,255,0.36), inset -2px -2px 0 rgba(0,0,0,0.34), 0 2px 4px rgba(0,0,0,0.42)`;

  return (
    <div
      key={skinMorphKey ? `morph-${skinMorphKey}` : undefined}
      style={{
        background: skin.baseBg,
        boxShadow: isGhost ? undefined : materialBoxShadow,
        animationDelay: skinMorphKey && morphDelayMs ? `${morphDelayMs}ms` : undefined,
      }}
      className={[
        'relative w-full h-full overflow-hidden select-none flex items-center justify-center rounded-[5px]',
        isNeon ? 'ring-1 ring-inset ring-cyan-300/80' : 'ring-1 ring-inset ring-black/25',
        isGhost ? 'opacity-45 scale-[0.97]' : '',
        isClearingHighlight ? 'animate-clear-pulse' : '',
        justPlaced ? 'animate-block-pop' : '',
        skinMorphKey ? 'animate-skin-morph' : '',
        className,
      ].join(' ')}
    >
      {/* Real Official App Icon Artwork (100% Embedded Offline Data URI) */}
      <div className="relative w-full h-full flex items-center justify-center overflow-hidden">
        <img
          src={activeSrc}
          alt={skin.name}
          decoding="sync"
          onError={() => {
            if (!useFallbackUrl) setUseFallbackUrl(true);
          }}
          draggable={false}
          className="w-full h-full object-cover pointer-events-none"
        />
      </div>

      {/* Lightweight CSS 3D Cushion Rim & Specular Highlight */}
      <div
        style={{
          boxShadow: `inset 0 2px 0 ${skin.borderLight}66, inset 0 -2px 0 ${skin.borderDark}88, inset 2px 0 0 ${skin.borderLight}44, inset -2px 0 0 ${skin.borderDark}66`,
        }}
        className="pointer-events-none absolute inset-0 rounded-[5px]"
      />
      <div className="pointer-events-none absolute inset-x-[7%] top-[4%] h-[18%] rounded-t-[3px] bg-gradient-to-b from-white/30 to-transparent" />

      {/* Vivid colored or rainbow anticipation recolor when hovered piece will clear this line */}
      {isClearingHighlight && clearTintColor && (
        <div
          style={{
            background: isMultiClearHighlight
              ? 'linear-gradient(135deg, rgba(255,66,108,0.88), rgba(255,213,56,0.88), rgba(74,222,128,0.88), rgba(56,189,248,0.88))'
              : clearTintColor,
            boxShadow: `inset 2px 2px 0 rgba(255,255,255,0.65), inset -2px -2px 0 rgba(0,0,0,0.3), 0 0 14px ${clearTintColor}`,
          }}
          className="pointer-events-none absolute inset-0 opacity-80"
        />
      )}

      {/* Adventure mode collectible gem overlay */}
      {gem && (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-slate-950/35">
          <GemBadgeSvg gem={gem} />
        </div>
      )}
    </div>
  );
};

export const SkinTile = React.memo(SkinTileInner);

