import React, { useMemo, useState } from 'react';
import { Award, Crown, Sparkles, X } from 'lucide-react';
import { BADGES, BadgeDefinition, formatBadgePoints } from '../data/badges';
import { BadgeMedal } from './BadgeMedal';
import { soundEngine } from '../utils/sound';

interface BadgesModalProps {
  isOpen: boolean;
  badgePoints: number;
  unlockedBadgeIds: number[];
  onClose: () => void;
}

export const BadgesModal: React.FC<BadgesModalProps> = ({
  isOpen,
  badgePoints,
  unlockedBadgeIds,
  onClose,
}) => {
  const [selectedBadge, setSelectedBadge] = useState<BadgeDefinition | null>(null);

  const unlockedSet = useMemo(() => new Set(unlockedBadgeIds), [unlockedBadgeIds]);

  const nextLockedBadge = useMemo(
    () => BADGES.find((b) => !unlockedSet.has(b.id)) || null,
    [unlockedSet]
  );

  const isSupremeMaster = unlockedSet.has(100);

  if (!isOpen) return null;

  const progressToNextPct = nextLockedBadge
    ? Math.min(100, Math.round((badgePoints / nextLockedBadge.pointsRequired) * 100))
    : 100;

  return (
    <div className="fixed inset-0 z-[80] flex items-center justify-center bg-slate-950/85 p-3 sm:p-4">
      <div className="relative w-full max-w-lg max-h-[88vh] flex flex-col rounded-3xl bg-[#16234a] border-2 border-amber-300/40 shadow-2xl overflow-hidden text-white">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 bg-[#0f1836] border-b border-white/10 shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center shadow-lg">
              <Award className="w-6 h-6 text-white" />
            </div>
            <div>
              <h2 className="font-display font-black text-xl leading-tight">
                100 Insignias de Rango
              </h2>
              <p className="text-xs font-bold text-amber-300">
                {unlockedBadgeIds.length} / 100 ganadas · {formatBadgePoints(badgePoints)} pts acumulados
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              onClose();
            }}
            aria-label="Cerrar insignias"
            className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Supreme #100 Honor Banner if achieved */}
        {isSupremeMaster && (
          <div className="mx-4 mt-3 p-3.5 rounded-2xl bg-gradient-to-r from-indigo-900 via-purple-900 to-amber-900/80 border-2 border-amber-300 shadow-lg flex items-center gap-3 shrink-0">
            <BadgeMedal badge={BADGES[99]} unlocked size="sm" />
            <div className="text-left">
              <p className="font-display font-black text-xs text-amber-300 uppercase tracking-wider flex items-center gap-1">
                <Crown className="w-3.5 h-3.5" /> HONOR SUPREMO · #100 RODIO SUPREMO
              </p>
              <p className="text-xs font-bold text-white leading-snug mt-0.5">
                Eres una de las 10 personas en este mundo que han logrado llegar a esta meta. Hasta ahora eres el primero.
              </p>
            </div>
          </div>
        )}

        {/* Next Goal Progress Bar */}
        {nextLockedBadge && (
          <div className="mx-4 mt-3 px-4 py-2.5 rounded-2xl bg-[#0f1836]/90 border border-white/10 shrink-0">
            <div className="flex items-center justify-between text-xs font-bold mb-1.5">
              <span className="text-sky-200 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                Siguiente: <strong className="text-white">#{nextLockedBadge.id} {nextLockedBadge.name}</strong>
              </span>
              <span className="font-mono-num text-amber-300">
                {nextLockedBadge.pointsLabel} PTS
              </span>
            </div>
            <div className="w-full h-2.5 rounded-full bg-black/50 p-[2px]">
              <div
                style={{ width: `${Math.max(3, progressToNextPct)}%` }}
                className="h-full rounded-full bg-gradient-to-r from-amber-300 via-orange-400 to-emerald-400 transition-all duration-300"
              />
            </div>
          </div>
        )}

        {/* Selected Badge Detail Card */}
        {selectedBadge && (
          <div className="mx-4 mt-3 p-3 rounded-2xl bg-[#1e3166] border border-cyan-300/40 flex items-center justify-between gap-3 shrink-0">
            <div className="flex items-center gap-3">
              <BadgeMedal badge={selectedBadge} unlocked={unlockedSet.has(selectedBadge.id)} size="md" />
              <div>
                <p className="text-[11px] font-bold text-cyan-200">{selectedBadge.tier}</p>
                <p className="font-display font-black text-base text-white">
                  Insignia #{selectedBadge.id} · {selectedBadge.name}
                </p>
                <p className="text-xs font-extrabold text-amber-300">
                  Meta: {selectedBadge.pointsLabel} PTS ·{' '}
                  {unlockedSet.has(selectedBadge.id) ? '¡DESBLOQUEADA!' : 'Bloqueada'}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setSelectedBadge(null)}
              className="p-1.5 rounded-lg bg-black/25 text-white/80 hover:text-white cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Scrollable 100 Badges Grid */}
        <div className="flex-1 overflow-y-auto p-4 grid grid-cols-4 sm:grid-cols-5 gap-2.5">
          {BADGES.map((badge) => {
            const isUnlocked = unlockedSet.has(badge.id);
            const isSelected = selectedBadge?.id === badge.id;
            return (
              <button
                key={badge.id}
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setSelectedBadge(badge);
                }}
                className={[
                  'flex flex-col items-center p-2 rounded-2xl border text-center transition-colors cursor-pointer',
                  isSelected
                    ? 'bg-cyan-500/25 border-cyan-300'
                    : isUnlocked
                    ? 'bg-[#21336b] border-amber-300/45 hover:bg-[#2a4085]'
                    : 'bg-[#0e1733]/85 border-white/10 hover:bg-[#16224a]',
                ].join(' ')}
              >
                <BadgeMedal badge={badge} unlocked={isUnlocked} size="sm" />
                <span className="mt-1.5 font-display font-extrabold text-[11px] leading-tight text-white line-clamp-1">
                  {badge.name}
                </span>
                <span className="mt-0.5 font-mono-num text-[9px] font-bold text-amber-300/90 leading-tight">
                  {badge.pointsLabel}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
