import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ChevronLeft,
  ImagePlus,
  RotateCcw,
  Sparkles,
  Volume2,
  VolumeX,
  CheckCircle2,
  Crown,
  Award,
} from 'lucide-react';
import { soundEngine } from '../utils/sound';

export const PHOTO_GRID_SIZE = 6;
const PHOTO_PUZZLE_STORAGE_KEY = 'bloocks_dash_photo_puzzle_v1';

interface PhotoShape {
  id: string;
  matrix: number[][];
}

interface PhotoTrayPiece {
  uid: string;
  shape: PhotoShape;
  hueColor: string;
  used: boolean;
}

export interface SavedPhotoPuzzleState {
  photoDataUrl: string;
  board: boolean[][];
  tray: PhotoTrayPiece[];
  score?: number;
}

const PHOTO_SHAPES: PhotoShape[] = [
  { id: 'dot', matrix: [[1]] },
  { id: 'h2', matrix: [[1, 1]] },
  { id: 'v2', matrix: [[1], [1]] },
  { id: 'h3', matrix: [[1, 1, 1]] },
  { id: 'v3', matrix: [[1], [1], [1]] },
  { id: 'sq2', matrix: [[1, 1], [1, 1]] },
  { id: 'l3-a', matrix: [[1, 0], [1, 1]] },
  { id: 'l3-b', matrix: [[0, 1], [1, 1]] },
  { id: 'l3-c', matrix: [[1, 1], [1, 0]] },
  { id: 'l3-d', matrix: [[1, 1], [0, 1]] },
];

const PIECE_COLORS = [
  '#38bdf8',
  '#4ade80',
  '#fbbf24',
  '#fb7185',
  '#c084fc',
  '#22d3ee',
];

export function createEmptyPhotoBoard(): boolean[][] {
  return Array.from({ length: PHOTO_GRID_SIZE }, () =>
    Array.from({ length: PHOTO_GRID_SIZE }, () => false)
  );
}

function canPlacePhotoShape(board: boolean[][], shape: PhotoShape, startR: number, startC: number): boolean {
  for (let r = 0; r < shape.matrix.length; r++) {
    for (let c = 0; c < shape.matrix[0].length; c++) {
      if (shape.matrix[r][c] !== 1) continue;
      const nr = startR + r;
      const nc = startC + c;
      if (nr < 0 || nr >= PHOTO_GRID_SIZE || nc < 0 || nc >= PHOTO_GRID_SIZE) return false;
      if (board[nr][nc]) return false;
    }
  }
  return true;
}

function doesShapeFitAnywhere(board: boolean[][], shape: PhotoShape): boolean {
  for (let r = 0; r < PHOTO_GRID_SIZE; r++) {
    for (let c = 0; c < PHOTO_GRID_SIZE; c++) {
      if (canPlacePhotoShape(board, shape, r, c)) return true;
    }
  }
  return false;
}

function countRemainingEmpty(board: boolean[][]): number {
  let empty = 0;
  for (let r = 0; r < PHOTO_GRID_SIZE; r++) {
    for (let c = 0; c < PHOTO_GRID_SIZE; c++) {
      if (!board[r][c]) empty += 1;
    }
  }
  return empty;
}

function pickFittingShape(board: boolean[][]): PhotoShape | null {
  const emptyCount = countRemainingEmpty(board);
  if (emptyCount === 0) return null;

  const fitting = PHOTO_SHAPES.filter((s) => doesShapeFitAnywhere(board, s));
  if (fitting.length === 0) return null;

  // Prefer multi-cell shapes early on, and smaller shapes when few empty cells remain
  const weighted =
    emptyCount <= 4
      ? fitting.filter((s) => {
          const cells = s.matrix.flat().reduce((a, b) => a + b, 0);
          return cells <= Math.max(1, emptyCount);
        })
      : fitting.filter((s) => {
          const cells = s.matrix.flat().reduce((a, b) => a + b, 0);
          return cells >= 2;
        });

  const pool = weighted.length > 0 ? weighted : fitting;
  return pool[Math.floor(Math.random() * pool.length)];
}

export function generatePhotoTray(board: boolean[][]): PhotoTrayPiece[] {
  const simBoard = board.map((r) => [...r]);
  const pieces: PhotoTrayPiece[] = [];
  for (let i = 0; i < 3; i++) {
    const shape = pickFittingShape(simBoard) || PHOTO_SHAPES[0];
    pieces.push({
      uid: `pp-${Date.now()}-${i}-${Math.random().toString(36).slice(2, 6)}`,
      shape,
      hueColor: PIECE_COLORS[Math.floor(Math.random() * PIECE_COLORS.length)],
      used: false,
    });
  }
  return pieces;
}

/**
 * Ensures every unused piece in the tray can ALWAYS be placed somewhere on the board,
 * so no matter the order the user places tiles, the photo ALWAYS finishes 100%.
 */
function ensureTrayAlwaysFits(board: boolean[][], tray: PhotoTrayPiece[]): PhotoTrayPiece[] {
  if (countRemainingEmpty(board) === 0) return tray;
  return tray.map((piece) => {
    if (piece.used) return piece;
    if (doesShapeFitAnywhere(board, piece.shape)) return piece;
    const replacement = pickFittingShape(board) || PHOTO_SHAPES[0];
    return {
      ...piece,
      uid: `pp-fix-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      shape: replacement,
    };
  });
}

export function loadSavedPhotoPuzzle(): SavedPhotoPuzzleState | null {
  try {
    const raw = localStorage.getItem(PHOTO_PUZZLE_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as SavedPhotoPuzzleState;
    if (!parsed.photoDataUrl || !Array.isArray(parsed.board) || !Array.isArray(parsed.tray)) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function savePhotoPuzzle(state: SavedPhotoPuzzleState | null) {
  try {
    if (!state) {
      localStorage.removeItem(PHOTO_PUZZLE_STORAGE_KEY);
    } else {
      localStorage.setItem(PHOTO_PUZZLE_STORAGE_KEY, JSON.stringify(state));
    }
  } catch {
    // Ignore storage quota issues on huge images
  }
}

/**
 * Offline local image processor: center-crops any gallery image into a crisp
 * 720x720 square JPEG Data URL so it works 100% without Wi-Fi and renders at 60fps.
 */
export function processGalleryPhotoFile(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('No se pudo leer la imagen'));
    reader.onload = () => {
      const dataUrl = typeof reader.result === 'string' ? reader.result : '';
      if (!dataUrl) {
        reject(new Error('Imagen vacía'));
        return;
      }
      const img = new Image();
      img.onerror = () => reject(new Error('Formato de imagen no compatible'));
      img.onload = () => {
        const size = 720;
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(dataUrl);
          return;
        }
        const minSide = Math.min(img.width, img.height);
        const sx = Math.max(0, (img.width - minSide) / 2);
        const sy = Math.max(0, (img.height - minSide) / 2);
        ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, size, size);
        try {
          resolve(canvas.toDataURL('image/jpeg', 0.86));
        } catch {
          resolve(dataUrl);
        }
      };
      img.src = dataUrl;
    };
    reader.readAsDataURL(file);
  });
}

interface PhotoPuzzleModeProps {
  initialPuzzle: SavedPhotoPuzzleState;
  highScore: number;
  soundEnabled: boolean;
  unlockedBadgesCount?: number;
  onRecordScore: (score: number) => void;
  onEarnPoints?: (earnedPts: number) => void;
  onOpenBadges?: () => void;
  onToggleSound: () => void;
  onPickNewPhoto: () => void;
  onBack: () => void;
}

interface ActivePhotoDrag {
  piece: PhotoTrayPiece;
  isTouch: boolean;
  boardCellSize: number;
  startX: number;
  startY: number;
}

export const PhotoPuzzleMode: React.FC<PhotoPuzzleModeProps> = ({
  initialPuzzle,
  highScore,
  soundEnabled,
  unlockedBadgesCount = 0,
  onRecordScore,
  onEarnPoints,
  onOpenBadges,
  onToggleSound,
  onPickNewPhoto,
  onBack,
}) => {
  const [photoDataUrl, setPhotoDataUrl] = useState(initialPuzzle.photoDataUrl);
  const [board, setBoard] = useState<boolean[][]>(initialPuzzle.board);
  const [tray, setTray] = useState<PhotoTrayPiece[]>(initialPuzzle.tray);
  const [score, setScore] = useState<number>(initialPuzzle.score || 0);
  const [floatingPts, setFloatingPts] = useState<{ id: number; pts: number; isRecord: boolean } | null>(null);
  const [selectedPieceId, setSelectedPieceId] = useState<string | null>(null);
  const [activeDrag, setActiveDrag] = useState<ActivePhotoDrag | null>(null);
  const [hoverPreview, setHoverPreview] = useState<{
    row: number;
    col: number;
    cells: { r: number; c: number }[];
    hueColor: string;
  } | null>(null);
  const [lastPlacedKeySet, setLastPlacedKeySet] = useState<Set<string>>(() => new Set());
  const [showPerfectToast, setShowPerfectToast] = useState(false);

  const boardRef = useRef<HTMLDivElement | null>(null);
  const boardRectRef = useRef<DOMRect | null>(null);
  const floatingDragRef = useRef<HTMLDivElement | null>(null);
  const activeDragRef = useRef<ActivePhotoDrag | null>(null);
  const boardLatestRef = useRef<boolean[][]>(board);
  const lastCoordsKeyRef = useRef<string>('');
  const dragOriginRef = useRef<{ x: number; y: number } | null>(null);
  const dragMovedRef = useRef(false);
  const completionPlayedRef = useRef(false);

  boardLatestRef.current = board;

  // Sync if user picks a new photo from gallery while already inside PhotoPuzzleMode
  useEffect(() => {
    setPhotoDataUrl(initialPuzzle.photoDataUrl);
    setBoard(initialPuzzle.board);
    setTray(initialPuzzle.tray);
    setScore(initialPuzzle.score || 0);
    setSelectedPieceId(null);
    setHoverPreview(null);
    setLastPlacedKeySet(new Set());
    completionPlayedRef.current = false;
  }, [initialPuzzle]);

  useEffect(() => {
    savePhotoPuzzle({ photoDataUrl, board, tray, score });
  }, [photoDataUrl, board, tray, score]);

  const filledCount = useMemo(() => {
    let count = 0;
    for (let r = 0; r < PHOTO_GRID_SIZE; r++) {
      for (let c = 0; c < PHOTO_GRID_SIZE; c++) {
        if (board[r][c]) count += 1;
      }
    }
    return count;
  }, [board]);

  const totalCells = PHOTO_GRID_SIZE * PHOTO_GRID_SIZE;
  const isCompleted = filledCount === totalCells;

  useEffect(() => {
    if (isCompleted && !completionPlayedRef.current) {
      completionPlayedRef.current = true;
      soundEngine.playAllClear();
      soundEngine.playSpanishPhrase(
        Math.random() < 0.5 ? 'mente_maestra_mujer' : 'perfecto_hombre',
        95,
        'unbelievable'
      );
    }
  }, [isCompleted]);

  const getGridCoordsFromPointer = useCallback(
    (
      pointerX: number,
      pointerY: number,
      piece: PhotoTrayPiece,
      isTouch: boolean,
      currentBoard: boolean[][],
      allowWideSnap = false
    ): { row: number; col: number } | null => {
      const rect = boardRectRef.current || boardRef.current?.getBoundingClientRect();
      if (!rect) return null;
      const cw = rect.width / PHOTO_GRID_SIZE;
      const ch = rect.height / PHOTO_GRID_SIZE;

      const verticalLift = isTouch ? Math.round(Math.min(54, Math.max(40, ch * 1.05))) : 6;
      const centerX = pointerX;
      const centerY = pointerY - verticalLift;

      const margin = cw * 1.9;
      if (
        centerX < rect.left - margin ||
        centerX > rect.right + margin ||
        centerY < rect.top - margin ||
        centerY > rect.bottom + margin
      ) {
        return null;
      }

      const rows = piece.shape.matrix.length;
      const cols = piece.shape.matrix[0].length;
      const exactCol = (centerX - (cols * cw) / 2 - rect.left) / cw;
      const exactRow = (centerY - (rows * ch) / 2 - rect.top) / ch;
      const baseCol = Math.round(exactCol);
      const baseRow = Math.round(exactRow);

      if (canPlacePhotoShape(currentBoard, piece.shape, baseRow, baseCol)) {
        return { row: baseRow, col: baseCol };
      }

      const maxRadius = allowWideSnap ? 1.15 : 0.85;
      let best: { row: number; col: number; dist: number } | null = null;
      for (let dr = -1; dr <= 1; dr++) {
        for (let dc = -1; dc <= 1; dc++) {
          if (dr === 0 && dc === 0) continue;
          const r = baseRow + dr;
          const c = baseCol + dc;
          if (!canPlacePhotoShape(currentBoard, piece.shape, r, c)) continue;
          const dist = Math.hypot(r - exactRow, c - exactCol);
          if (dist <= maxRadius && (!best || dist < best.dist)) {
            best = { row: r, col: c, dist };
          }
        }
      }

      return best ? { row: best.row, col: best.col } : null;
    },
    []
  );

  const placePhotoPieceAt = useCallback(
    (piece: PhotoTrayPiece, startRow: number, startCol: number): boolean => {
      if (!canPlacePhotoShape(boardLatestRef.current, piece.shape, startRow, startCol)) {
        soundEngine.playInvalid();
        return false;
      }

      const nextBoard = boardLatestRef.current.map((r) => [...r]);
      const placedKeys = new Set<string>();
      for (let r = 0; r < piece.shape.matrix.length; r++) {
        for (let c = 0; c < piece.shape.matrix[0].length; c++) {
          if (piece.shape.matrix[r][c] === 1) {
            const nr = startRow + r;
            const nc = startCol + c;
            nextBoard[nr][nc] = true;
            placedKeys.add(`${nr}-${nc}`);
          }
        }
      }

      soundEngine.playPlace();
      setLastPlacedKeySet(placedKeys);

      // Award points for every tile placed, newly completed photo rows/cols, and full photo completion
      let newlyCompletedLines = 0;
      for (let r = 0; r < PHOTO_GRID_SIZE; r++) {
        const wasFull = boardLatestRef.current[r].every(Boolean);
        const nowFull = nextBoard[r].every(Boolean);
        if (!wasFull && nowFull) newlyCompletedLines += 1;
      }
      for (let c = 0; c < PHOTO_GRID_SIZE; c++) {
        let wasFull = true;
        let nowFull = true;
        for (let r = 0; r < PHOTO_GRID_SIZE; r++) {
          if (!boardLatestRef.current[r][c]) wasFull = false;
          if (!nextBoard[r][c]) nowFull = false;
        }
        if (!wasFull && nowFull) newlyCompletedLines += 1;
      }

      const remainingEmpty = countRemainingEmpty(nextBoard);
      const isNowComplete = remainingEmpty === 0;
      const earnedPts =
        placedKeys.size * 50 +
        newlyCompletedLines * 300 +
        (isNowComplete ? 1000 : 0);
      const nextScore = score + earnedPts;

      if (newlyCompletedLines > 0) {
        soundEngine.playClear(newlyCompletedLines, newlyCompletedLines + 1);
      }

      setScore(nextScore);
      onRecordScore(nextScore);
      onEarnPoints?.(earnedPts);
      setFloatingPts({
        id: Date.now(),
        pts: earnedPts,
        isRecord: nextScore > highScore && highScore > 0,
      });
      window.setTimeout(() => {
        setFloatingPts(null);
      }, 900);

      // Check snugness for brief joyful "Perfect" feedback
      let touchesWallOrTile = 0;
      let possibleEdges = 0;
      placedKeys.forEach((key) => {
        const [rStr, cStr] = key.split('-');
        const rr = Number(rStr);
        const cc = Number(cStr);
        const dirs = [
          [-1, 0],
          [1, 0],
          [0, -1],
          [0, 1],
        ];
        for (const [dr, dc] of dirs) {
          const nr = rr + dr;
          const nc = cc + dc;
          if (placedKeys.has(`${nr}-${nc}`)) continue;
          possibleEdges += 1;
          if (
            nr < 0 ||
            nr >= PHOTO_GRID_SIZE ||
            nc < 0 ||
            nc >= PHOTO_GRID_SIZE ||
            boardLatestRef.current[nr][nc]
          ) {
            touchesWallOrTile += 1;
          }
        }
      });
      if (possibleEdges > 0 && touchesWallOrTile / possibleEdges >= 0.75) {
        setShowPerfectToast(true);
        window.setTimeout(() => setShowPerfectToast(false), 850);
      }

      let nextTray = tray.map((t) => (t.uid === piece.uid ? { ...t, used: true } : t));
      if (remainingEmpty > 0) {
        if (nextTray.every((t) => t.used)) {
          nextTray = generatePhotoTray(nextBoard);
        } else {
          nextTray = ensureTrayAlwaysFits(nextBoard, nextTray);
        }
      }

      setBoard(nextBoard);
      setTray(nextTray);
      setSelectedPieceId(null);
      setHoverPreview(null);
      return true;
    },
    [tray, score, highScore, onRecordScore, onEarnPoints]
  );

  const isDragging = Boolean(activeDrag);

  useEffect(() => {
    if (!isDragging) return;

    const handleMove = (e: PointerEvent) => {
      const current = activeDragRef.current;
      if (!current) return;

      if (dragOriginRef.current) {
        const dx = e.clientX - dragOriginRef.current.x;
        const dy = e.clientY - dragOriginRef.current.y;
        if (dx * dx + dy * dy > 16) {
          dragMovedRef.current = true;
        }
      }

      const verticalLift = current.isTouch
        ? Math.round(Math.min(54, Math.max(40, current.boardCellSize * 1.05)))
        : 6;

      if (floatingDragRef.current) {
        floatingDragRef.current.style.transform = `translate3d(${e.clientX}px, ${
          e.clientY - verticalLift
        }px, 0) translate(-50%, -50%) scale(1.06)`;
      }

      const coords = getGridCoordsFromPointer(
        e.clientX,
        e.clientY,
        current.piece,
        current.isTouch,
        boardLatestRef.current,
        false
      );
      const nextKey = coords ? `${coords.row}-${coords.col}` : 'none';
      if (nextKey !== lastCoordsKeyRef.current) {
        lastCoordsKeyRef.current = nextKey;
        if (coords) {
          const cells: { r: number; c: number }[] = [];
          for (let r = 0; r < current.piece.shape.matrix.length; r++) {
            for (let c = 0; c < current.piece.shape.matrix[0].length; c++) {
              if (current.piece.shape.matrix[r][c] === 1) {
                cells.push({ r: coords.row + r, c: coords.col + c });
              }
            }
          }
          soundEngine.playHoverSnap(false);
          setHoverPreview({
            row: coords.row,
            col: coords.col,
            cells,
            hueColor: current.piece.hueColor,
          });
        } else {
          setHoverPreview(null);
        }
      }
    };

    const handleUp = (e: PointerEvent) => {
      const current = activeDragRef.current;
      if (current) {
        const coords = getGridCoordsFromPointer(
          e.clientX,
          e.clientY,
          current.piece,
          current.isTouch,
          boardLatestRef.current,
          true
        );
        if (coords) {
          placePhotoPieceAt(current.piece, coords.row, coords.col);
        }
      }
      activeDragRef.current = null;
      dragOriginRef.current = null;
      lastCoordsKeyRef.current = '';
      setActiveDrag(null);
      setHoverPreview(null);
    };

    window.addEventListener('pointermove', handleMove, { passive: true });
    window.addEventListener('pointerup', handleUp);
    window.addEventListener('pointercancel', handleUp);
    return () => {
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('pointerup', handleUp);
      window.removeEventListener('pointercancel', handleUp);
    };
  }, [isDragging, getGridCoordsFromPointer, placePhotoPieceAt]);

  const handleStartDrag = (piece: PhotoTrayPiece, e: React.PointerEvent<HTMLDivElement>) => {
    if (isCompleted) return;
    soundEngine.unlock();
    soundEngine.playPickup();
    const rect = boardRef.current?.getBoundingClientRect() || null;
    boardRectRef.current = rect;
    const cellSize = rect ? rect.width / PHOTO_GRID_SIZE : 54;

    dragOriginRef.current = { x: e.clientX, y: e.clientY };
    dragMovedRef.current = false;
    lastCoordsKeyRef.current = '';
    setSelectedPieceId(null);

    const nextDrag: ActivePhotoDrag = {
      piece,
      isTouch: e.pointerType === 'touch',
      boardCellSize: cellSize,
      startX: e.clientX,
      startY: e.clientY,
    };
    activeDragRef.current = nextDrag;
    setActiveDrag(nextDrag);
  };

  const handleCellClick = (row: number, col: number) => {
    if (!selectedPieceId || isCompleted) return;
    const piece = tray.find((t) => t.uid === selectedPieceId && !t.used);
    if (!piece) return;
    placePhotoPieceAt(piece, row, col);
  };

  const handleResetPuzzle = () => {
    soundEngine.playClick();
    const empty = createEmptyPhotoBoard();
    completionPlayedRef.current = false;
    setBoard(empty);
    setTray(generatePhotoTray(empty));
    if (!isCompleted) {
      setScore(0);
    }
    setSelectedPieceId(null);
    setHoverPreview(null);
    setLastPlacedKeySet(new Set());
  };

  const ghostSet = useMemo(
    () => new Set((hoverPreview?.cells || []).map((c) => `${c.r}-${c.c}`)),
    [hoverPreview]
  );

  const pct = Math.round((filledCount / totalCells) * 100);

  return (
    <div
      style={{
        background: 'radial-gradient(circle at 50% 20%, #312e81 0%, #1e1b4b 58%, #0f172a 100%)',
      }}
      className="relative min-h-screen w-full text-white flex flex-col justify-between py-3 px-3 sm:px-5 overflow-hidden touch-none overscroll-none select-none"
    >
      {/* Top Bar */}
      <header className="relative z-10 w-full max-w-[416px] mx-auto flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => {
            soundEngine.playClick();
            onBack();
          }}
          className="flex items-center gap-1 p-1.5 -ml-1.5 rounded-xl hover:bg-white/10 transition-colors cursor-pointer"
        >
          <ChevronLeft className="w-7 h-7 text-[#a9ccff] stroke-[3]" />
          <span className="font-display font-black text-sm sm:text-base text-white">
            Rompecabezas Foto
          </span>
        </button>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              onPickNewPhoto();
            }}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-gradient-to-b from-pink-500 to-rose-600 border-b-[3px] border-rose-800 text-xs font-extrabold text-white cursor-pointer whitespace-nowrap"
          >
            <ImagePlus className="w-4 h-4" />
            <span>Galería</span>
          </button>

          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              onOpenBadges?.();
            }}
            aria-label="Ver mis 100 insignias"
            title="Insignias de Rango"
            className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-amber-500/25 hover:bg-amber-500/40 border border-amber-300/45 text-amber-200 text-xs font-extrabold transition-colors cursor-pointer"
          >
            <Award className="w-4 h-4 text-amber-300" />
            <span className="font-mono-num">{unlockedBadgesCount}</span>
          </button>

          <button
            type="button"
            onClick={handleResetPuzzle}
            aria-label="Reiniciar rompecabezas"
            className="p-2 rounded-xl bg-black/30 hover:bg-black/45 text-amber-300 transition-colors cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={onToggleSound}
            aria-label={soundEnabled ? 'Silenciar sonido' : 'Activar sonido'}
            className="p-2 rounded-xl bg-black/30 hover:bg-black/45 text-white transition-colors cursor-pointer"
          >
            {soundEnabled ? (
              <Volume2 className="w-4 h-4 text-amber-300" />
            ) : (
              <VolumeX className="w-4 h-4 text-white/60" />
            )}
          </button>
        </div>
      </header>

      {/* Score & Record Header (No clutter instructions) */}
      <div className="w-full max-w-[392px] sm:max-w-[416px] mx-auto mt-1 space-y-2">
        <div className="flex items-center justify-between px-1">
          <div className="flex items-center gap-1.5">
            <Crown className="w-6 h-6 fill-amber-400 text-amber-300" />
            <span className="font-mono-num font-black text-xl text-amber-300">
              {Math.max(highScore, score)}
            </span>
          </div>

          <span className="font-display tabular-nums font-black text-3xl text-white">
            {score}
          </span>

          <span className="font-mono-num font-black text-sm text-indigo-200">
            {pct}%
          </span>
        </div>
        <div className="w-full h-2 rounded-full bg-black/40 border border-white/10 p-[2px]">
          <div
            style={{ width: `${Math.max(4, pct)}%` }}
            className="h-full rounded-full bg-gradient-to-r from-amber-300 via-pink-400 to-emerald-400 transition-all duration-200"
          />
        </div>
      </div>

      {/* Main 6x6 Realistic Photo Puzzle Board (No background sketch!) */}
      <main className="relative z-10 flex-1 flex flex-col items-center justify-center my-2">
        <div
          style={{
            boxShadow: isCompleted
              ? '0 0 36px rgba(250, 204, 21, 0.75), 0 14px 32px rgba(0,0,0,0.6)'
              : '0 14px 32px rgba(0,0,0,0.55)',
          }}
          className={[
            'relative w-full max-w-[388px] sm:max-w-[412px] aspect-square mx-auto rounded-2xl p-[5px] transition-all duration-300',
            isCompleted
              ? 'bg-gradient-to-br from-amber-300 via-pink-400 to-cyan-300'
              : 'bg-[#17153b] border-2 border-indigo-400/35',
          ].join(' ')}
        >
          <div
            ref={boardRef}
            className={[
              'relative w-full h-full grid grid-cols-6 grid-rows-6 rounded-[11px] overflow-hidden bg-[#0e142f] transition-all duration-300',
              isCompleted ? 'gap-0' : 'gap-[2px]',
            ].join(' ')}
          >
            {board.map((row, rIdx) =>
              row.map((isFilled, cIdx) => {
                const key = `${rIdx}-${cIdx}`;
                const isGhost = ghostSet.has(key);
                const justPlaced = lastPlacedKeySet.has(key);
                const bgPosX = `${(cIdx / (PHOTO_GRID_SIZE - 1)) * 100}%`;
                const bgPosY = `${(rIdx / (PHOTO_GRID_SIZE - 1)) * 100}%`;

                return (
                  <div
                    key={key}
                    onClick={() => handleCellClick(rIdx, cIdx)}
                    className={[
                      'relative w-full h-full overflow-hidden',
                      !isFilled
                        ? 'border border-indigo-400/20 bg-[#151d42]'
                        : '',
                      selectedPieceId && !isFilled ? 'cursor-pointer' : '',
                    ].join(' ')}
                  >
                    {isFilled && (
                      <div
                        style={{
                          backgroundImage: `url(${photoDataUrl})`,
                          backgroundSize: `${PHOTO_GRID_SIZE * 100}% ${PHOTO_GRID_SIZE * 100}%`,
                          backgroundPosition: `${bgPosX} ${bgPosY}`,
                          boxShadow: isCompleted
                            ? 'none'
                            : 'inset 1.5px 1.5px 0 rgba(255,255,255,0.42), inset -1.5px -1.5px 0 rgba(0,0,0,0.34)',
                        }}
                        className={[
                          'w-full h-full',
                          justPlaced ? 'animate-block-pop' : '',
                        ].join(' ')}
                      />
                    )}

                    {!isFilled && isGhost && (
                      <div
                        style={{
                          backgroundColor: hoverPreview?.hueColor || '#38bdf8',
                          boxShadow:
                            'inset 2px 2px 0 rgba(255,255,255,0.5), inset -2px -2px 0 rgba(0,0,0,0.3)',
                        }}
                        className="w-full h-full opacity-55"
                      />
                    )}
                  </div>
                );
              })
            )}

            {floatingPts && (
              <div
                key={floatingPts.id}
                style={{ left: '50%', top: '42%' }}
                className="pointer-events-none absolute z-30 animate-float-score whitespace-nowrap"
              >
                <span
                  style={{
                    WebkitTextStroke: '4px #0e1738',
                    paintOrder: 'stroke fill',
                  }}
                  className="font-display font-black text-3xl text-amber-300"
                >
                  +{floatingPts.pts}
                </span>
              </div>
            )}

            {showPerfectToast && !isCompleted && (
              <div className="pointer-events-none absolute inset-x-0 top-1/2 -translate-y-1/2 flex justify-center z-20 animate-block-pop">
                <span
                  style={{
                    WebkitTextStroke: '4px #1e1b4b',
                    paintOrder: 'stroke fill',
                  }}
                  className="font-display italic font-black text-3xl text-amber-300 drop-shadow-lg"
                >
                  ¡Perfect!
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Completed Actions OR Active Piece Tray */}
        {isCompleted ? (
          <div className="w-full max-w-[388px] mt-4 rounded-2xl bg-[#192952]/90 border border-amber-300/60 p-4 text-center space-y-3 shadow-2xl animate-block-pop">
            <div className="flex items-center justify-center gap-2 text-amber-300 font-display font-black text-xl">
              <CheckCircle2 className="w-6 h-6 text-emerald-400" />
              <span>¡Foto Armadísima!</span>
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  onPickNewPhoto();
                }}
                className="py-2.5 px-3 rounded-xl bg-gradient-to-b from-pink-500 to-rose-600 border-b-[4px] border-rose-800 text-white font-display font-black text-sm flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <ImagePlus className="w-4 h-4" />
                <span>Otra Foto</span>
              </button>
              <button
                type="button"
                onClick={handleResetPuzzle}
                className="py-2.5 px-3 rounded-xl bg-gradient-to-b from-[#49de67] to-[#24a841] border-b-[4px] border-[#15752a] text-white font-display font-black text-sm flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Armar Otra Vez</span>
              </button>
            </div>
          </div>
        ) : (
          <div className="w-full max-w-[388px] sm:max-w-[412px] mx-auto grid grid-cols-3 gap-2 pt-3 pb-1 touch-none select-none">
            {tray.map((piece) => {
              const isThisDragging = activeDrag?.piece.uid === piece.uid;
              const isSelected = selectedPieceId === piece.uid && !isThisDragging;
              const rows = piece.shape.matrix.length;
              const cols = piece.shape.matrix[0].length;
              const maxDim = Math.max(rows, cols);
              const cellSize = maxDim >= 3 ? 22 : 27;

              return (
                <div
                  key={piece.uid}
                  onPointerDown={(e) => {
                    if (!piece.used) {
                      if (e.cancelable) e.preventDefault();
                      handleStartDrag(piece, e);
                    }
                  }}
                  onClick={() => {
                    if (!piece.used && !dragMovedRef.current) {
                      soundEngine.playClick();
                      setSelectedPieceId((prev) => (prev === piece.uid ? null : piece.uid));
                    }
                  }}
                  className={[
                    'relative h-[94px] sm:h-[104px] flex items-center justify-center touch-none select-none cursor-grab active:cursor-grabbing',
                    piece.used || isThisDragging ? 'opacity-0 pointer-events-none' : '',
                    isSelected ? 'scale-110 transition-transform duration-75' : '',
                  ].join(' ')}
                >
                  {!piece.used && (
                    <div
                      style={{
                        display: 'grid',
                        gridTemplateRows: `repeat(${rows}, ${cellSize}px)`,
                        gridTemplateColumns: `repeat(${cols}, ${cellSize}px)`,
                        gap: '2px',
                      }}
                    >
                      {piece.shape.matrix.map((row, r) =>
                        row.map((val, c) => (
                          <div key={`${r}-${c}`} className="w-full h-full">
                            {val === 1 && (
                              <div
                                style={{
                                  backgroundColor: piece.hueColor,
                                  backgroundImage: `linear-gradient(145deg, rgba(255,255,255,0.38) 0%, transparent 55%, rgba(0,0,0,0.25) 100%)`,
                                  boxShadow:
                                    'inset 2px 2px 0 rgba(255,255,255,0.5), inset -2px -2px 0 rgba(0,0,0,0.35)',
                                }}
                                className="w-full h-full rounded-[4px] flex items-center justify-center"
                              >
                                <Sparkles className="w-3 h-3 text-white/75" />
                              </div>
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
        )}
      </main>

      {/* GPU-accelerated Floating Drag Piece */}
      {activeDrag && (
        <div
          ref={floatingDragRef}
          style={{
            transform: `translate3d(${activeDrag.startX}px, ${
              activeDrag.startY -
              (activeDrag.isTouch
                ? Math.round(Math.min(54, Math.max(40, activeDrag.boardCellSize * 1.05)))
                : 6)
            }px, 0) translate(-50%, -50%) scale(1.06)`,
          }}
          className="floating-drag-piece"
        >
          <div
            style={{
              display: 'grid',
              gridTemplateRows: `repeat(${activeDrag.piece.shape.matrix.length}, ${Math.max(
                36,
                activeDrag.boardCellSize * 0.94
              )}px)`,
              gridTemplateColumns: `repeat(${activeDrag.piece.shape.matrix[0].length}, ${Math.max(
                36,
                activeDrag.boardCellSize * 0.94
              )}px)`,
              gap: '2px',
            }}
          >
            {activeDrag.piece.shape.matrix.map((row, r) =>
              row.map((val, c) => (
                <div key={`${r}-${c}`} className="w-full h-full">
                  {val === 1 && (
                    <div
                      style={{
                        backgroundColor: activeDrag.piece.hueColor,
                        boxShadow:
                          'inset 2px 2px 0 rgba(255,255,255,0.55), inset -2px -2px 0 rgba(0,0,0,0.35), 0 10px 20px rgba(0,0,0,0.45)',
                      }}
                      className="w-full h-full rounded-[5px] flex items-center justify-center"
                    >
                      <Sparkles className="w-4 h-4 text-white/80" />
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
};
