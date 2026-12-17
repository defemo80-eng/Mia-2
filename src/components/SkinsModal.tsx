import React, { useMemo, useState } from 'react';
import { X, Search, Sparkles, Check } from 'lucide-react';
import { SKINS } from '../data/skins';
import { SkinTile } from './SkinTile';

interface SkinsModalProps {
  isOpen: boolean;
  activeSkinId: number;
  autoSkinOnCombo: boolean;
  onSelectSkin: (skinId: number) => void;
  onToggleAutoSkin: () => void;
  onClose: () => void;
}

type RangeFilter = 'all' | '1-20' | '21-40' | '41-60' | '61-80' | '81-100';

const RANGE_TABS: { id: RangeFilter; label: string }[] = [
  { id: 'all', label: 'Todos (100)' },
  { id: '1-20', label: '1–20' },
  { id: '21-40', label: '21–40' },
  { id: '41-60', label: '41–60' },
  { id: '61-80', label: '61–80' },
  { id: '81-100', label: '81–100' },
];

export const SkinsModal: React.FC<SkinsModalProps> = ({
  isOpen,
  activeSkinId,
  autoSkinOnCombo,
  onSelectSkin,
  onToggleAutoSkin,
  onClose,
}) => {
  const [range, setRange] = useState<RangeFilter>('all');
  const [query, setQuery] = useState('');

  const filteredSkins = useMemo(() => {
    const q = query.trim().toLowerCase();
    return SKINS.filter((skin) => {
      if (range === '1-20' && (skin.id < 1 || skin.id > 20)) return false;
      if (range === '21-40' && (skin.id < 21 || skin.id > 40)) return false;
      if (range === '41-60' && (skin.id < 41 || skin.id > 60)) return false;
      if (range === '61-80' && (skin.id < 61 || skin.id > 80)) return false;
      if (range === '81-100' && (skin.id < 81 || skin.id > 100)) return false;
      if (q) {
        return (
          skin.name.toLowerCase().includes(q) ||
          skin.description.toLowerCase().includes(q) ||
          String(skin.id) === q
        );
      }
      return true;
    });
  }, [range, query]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 backdrop-blur-sm p-3 sm:p-6">
      <div className="relative w-full max-w-5xl max-h-[90vh] flex flex-col rounded-3xl bg-[#20366b] border-2 border-white/20 shadow-[0_24px_70px_rgba(0,0,0,0.75)] overflow-hidden">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-4 px-5 py-4 border-b border-white/15 bg-[#192b56]">
          <div>
            <h2 className="font-display text-xl sm:text-2xl font-black text-white tracking-tight">
              100 Skins de Apps y Juegos
            </h2>
            <p className="text-xs sm:text-sm text-blue-200">
              Disponible en Clásico y Aventura · Skin actual: #{activeSkinId} {SKINS[activeSkinId - 1]?.name}
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onToggleAutoSkin}
              className={[
                'flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold border transition-colors whitespace-nowrap shrink-0 cursor-pointer',
                autoSkinOnCombo
                  ? 'bg-amber-400/20 border-amber-300/70 text-amber-200'
                  : 'bg-[#284280] border-white/15 text-blue-100 hover:text-white',
              ].join(' ')}
            >
              <Sparkles className="w-4 h-4" />
              <span>Cambio por combo: {autoSkinOnCombo ? 'Activado' : 'Manual'}</span>
            </button>

            <button
              type="button"
              onClick={onClose}
              aria-label="Cerrar galería de skins"
              className="p-2.5 rounded-xl bg-[#284280] hover:bg-[#32519b] text-white transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Filter & Search Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-3 border-b border-white/10 bg-[#1d3162]">
          <div className="flex items-center gap-1 p-1 rounded-xl bg-[#15244a] border border-white/10 overflow-x-auto max-w-full">
            {RANGE_TABS.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setRange(tab.id)}
                className={[
                  'px-3 py-1.5 rounded-lg text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer',
                  range === tab.id
                    ? 'bg-amber-400 text-slate-950'
                    : 'text-blue-200 hover:text-white',
                ].join(' ')}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="relative w-full sm:w-64">
            <Search className="w-4 h-4 text-blue-200/70 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Buscar skin o número..."
              className="w-full pl-9 pr-3 py-2 rounded-xl bg-[#15244a] border border-white/15 text-sm text-white placeholder:text-blue-200/50 focus:outline-none focus:border-amber-400"
            />
          </div>
        </div>

        {/* Grid of 100 Skins */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {filteredSkins.map((skin) => {
            const isSelected = skin.id === activeSkinId;
            return (
              <button
                key={skin.id}
                type="button"
                onClick={() => onSelectSkin(skin.id)}
                className={[
                  'group text-left flex items-center gap-3.5 p-3 rounded-2xl border transition-all cursor-pointer',
                  isSelected
                    ? 'bg-[#2a4588] border-amber-300 shadow-[0_0_20px_rgba(251,191,36,0.22)]'
                    : 'bg-[#172850] border-white/10 hover:border-white/30 hover:bg-[#1e3468]',
                ].join(' ')}
              >
                {/* Preview tile */}
                <div className="w-14 h-14 shrink-0 p-1 rounded-xl bg-[#111e3d] border border-white/10">
                  <SkinTile skinId={skin.id} colorIndex={(skin.id % 7) as 0 | 1 | 2 | 3 | 4 | 5 | 6} />
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-display font-bold text-sm text-white truncate">
                      <span className="font-mono-num text-amber-300 mr-1.5">#{skin.id}</span>
                      {skin.name}
                    </span>
                    {isSelected && (
                      <span className="flex items-center gap-1 text-[11px] font-bold text-amber-300 shrink-0">
                        <Check className="w-3.5 h-3.5" />
                        Activo
                      </span>
                    )}
                  </div>
                  <p className="mt-1 text-xs text-blue-200/80 line-clamp-2 leading-relaxed">
                    {skin.description}
                  </p>
                </div>
              </button>
            );
          })}

          {filteredSkins.length === 0 && (
            <div className="col-span-full py-12 text-center text-sm text-blue-200/80">
              No se encontraron skins con ese criterio.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
