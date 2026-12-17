import React from 'react';
import { TrayPiece } from '../types/game';
import { SkinTile } from './SkinTile';

interface PieceTrayProps {
  tray: TrayPiece[];
  trayDealKey: number;
  activeSkinId: number;
  skinMorphKey: number;
  draggingPieceId: string | null;
  selectedPieceId: string | null;
  onStartDrag: (piece: TrayPiece, e: React.PointerEvent<HTMLDivElement>) => void;
  onSelectPiece: (piece: TrayPiece) => void;
}

const PieceTrayInner: React.FC<PieceTrayProps> = ({
  tray,
  trayDealKey,
  activeSkinId,
  skinMorphKey,
  draggingPieceId,
  selectedPieceId,
  onStartDrag,
  onSelectPiece,
}) => {
  return (
    <div className="w-full max-w-[400px] sm:max-w-[420px] mx-auto grid grid-cols-3 gap-2 pt-3 pb-1 touch-none select-none">
      {tray.map((piece, idx) => {
        const isDragging = draggingPieceId === piece.uid;
        const isSelected = selectedPieceId === piece.uid && !isDragging;
        const rows = piece.shape.matrix.length;
        const cols = piece.shape.matrix[0].length;
        const maxDim = Math.max(rows, cols);
        const cellSize = maxDim >= 5 ? 16 : maxDim === 4 ? 19 : maxDim === 3 ? 22 : 25;

        return (
          <div
            key={`${trayDealKey}-${piece.uid}`}
            style={{ animationDelay: `${idx * 45}ms` }}
            onPointerDown={(e) => {
              if (!piece.used) {
                if (e.cancelable) e.preventDefault();
                onStartDrag(piece, e);
              }
            }}
            onClick={() => {
              if (!piece.used) {
                onSelectPiece(piece);
              }
            }}
            className={[
              'relative h-[96px] sm:h-[108px] flex items-center justify-center touch-none select-none animate-tray-deal',
              piece.used || isDragging
                ? 'opacity-0 scale-90 pointer-events-none'
                : isSelected
                ? 'scale-110 transition-transform duration-75 cursor-grab active:cursor-grabbing'
                : 'hover:scale-105 transition-transform duration-75 cursor-grab active:cursor-grabbing',
            ].join(' ')}
          >
            {!piece.used && (
              <div
                style={{
                  display: 'grid',
                  gridTemplateRows: `repeat(${rows}, ${cellSize}px)`,
                  gridTemplateColumns: `repeat(${cols}, ${cellSize}px)`,
                  gap: '2px',
                  boxShadow: isSelected
                    ? '0 0 18px rgba(255, 224, 102, 0.75)'
                    : '0 6px 12px rgba(8,15,36,0.35)',
                }}
                className="rounded-md"
              >
                {piece.shape.matrix.map((row, r) =>
                  row.map((val, c) => (
                    <div key={`${r}-${c}`} className="w-full h-full">
                      {val === 1 && (
                        <SkinTile
                          skinId={activeSkinId}
                          colorIndex={piece.colorIndex}
                          gem={piece.gems?.[`${r}-${c}`]}
                          skinMorphKey={skinMorphKey}
                        />
                      )}
                    </div>
                  ))
                )}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};

export const PieceTray = React.memo(PieceTrayInner);

