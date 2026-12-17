import React from 'react';
import { Lock } from 'lucide-react';
import { BadgeDefinition } from '../data/badges';

interface BadgeMedalProps {
  badge: BadgeDefinition;
  unlocked: boolean;
  size?: 'xs' | 'sm' | 'md' | 'lg';
}

export const BadgeMedal: React.FC<BadgeMedalProps> = ({
  badge,
  unlocked,
  size = 'md',
}) => {
  const sizeClass =
    size === 'xs'
      ? 'w-7 h-7 text-[9px]'
      : size === 'sm'
      ? 'w-11 h-11 text-xs'
      : size === 'lg'
      ? 'w-24 h-24 text-2xl'
      : 'w-14 h-14 text-sm';

  if (badge.style === 'supreme') {
    return (
      <div
        className={`relative flex items-center justify-center ${sizeClass} ${
          unlocked ? '' : 'opacity-45 grayscale'
        }`}
      >
        <svg viewBox="0 0 100 100" className="w-full h-full drop-shadow-[0_0_12px_rgba(168,85,247,0.85)]">
          <defs>
            <linearGradient id={`supG-${size}`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#a5f3fc" />
              <stop offset="50%" stopColor="#c084fc" />
              <stop offset="100%" stopColor="#fde047" />
            </linearGradient>
          </defs>
          {/* Radiant Wings */}
          <path
            d="M16 56 C4 44 6 28 24 30 C16 40 22 50 32 54 Z M84 56 C96 44 94 28 76 30 C84 40 78 50 68 54 Z"
            fill={`url(#supG-${size})`}
            opacity="0.92"
          />
          {/* Supreme Crown Top */}
          <path d="M32 24 L38 11 L50 20 L62 11 L68 24 Z" fill="#fde047" stroke="#ffffff" strokeWidth="1.5" />
          {/* Diamond Medallion Core */}
          <polygon
            points="50,24 77,43 68,80 32,80 23,43"
            fill={`url(#supG-${size})`}
            stroke="#ffffff"
            strokeWidth="3"
            strokeLinejoin="round"
          />
          <polygon points="50,29 69,44 50,74 31,44" fill="#ffffff" opacity="0.35" />
          <text
            x="50"
            y="59"
            textAnchor="middle"
            fontWeight="900"
            fontSize="20"
            fill="#0f172a"
          >
            100
          </text>
        </svg>
        {!unlocked && (
          <span className="absolute -bottom-0.5 -right-0.5 w-4 h-4 rounded-full bg-slate-900 border border-white/30 flex items-center justify-center">
            <Lock className="w-2.5 h-2.5 text-slate-300" />
          </span>
        )}
      </div>
    );
  }

  return (
    <div
      style={
        unlocked
          ? {
              background: `radial-gradient(circle at 32% 28%, ${badge.primaryColor} 0%, ${badge.secondaryColor} 100%)`,
              boxShadow: `inset 0 2px 3px rgba(255,255,255,0.65), inset 0 -3px 4px rgba(0,0,0,0.45), 0 0 12px ${badge.primaryColor}66`,
              borderColor: badge.rimColor,
            }
          : {
              background: 'radial-gradient(circle at 32% 28%, #334155 0%, #0f172a 100%)',
              borderColor: 'rgba(148, 163, 184, 0.35)',
            }
      }
      className={`relative rounded-full border-2 flex items-center justify-center select-none ${sizeClass}`}
    >
      {/* Faceted shine for gems / cosmic ranks */}
      {unlocked && (badge.style === 'gem' || badge.style === 'cosmic') && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-[16%] rounded-full border border-white/45 bg-white/15 rotate-45"
        />
      )}

      {/* Glossy top reflection */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-[9%] left-[18%] right-[18%] h-[22%] rounded-full bg-gradient-to-b from-white/55 to-transparent"
      />

      <span
        style={{
          textShadow: unlocked ? '0 1px 3px rgba(0,0,0,0.75)' : undefined,
        }}
        className={`relative z-10 font-mono-num font-black leading-none ${
          unlocked ? 'text-white' : 'text-slate-400'
        }`}
      >
        {badge.id}
      </span>

      {!unlocked && size !== 'xs' && (
        <span className="absolute -bottom-0.5 -right-0.5 w-4 h-4 rounded-full bg-slate-900 border border-white/25 flex items-center justify-center">
          <Lock className="w-2.5 h-2.5 text-slate-300" />
        </span>
      )}
    </div>
  );
};
