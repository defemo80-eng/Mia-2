export type GameMode = 'classic' | 'adventure';

export type GameState =
  | 'MENU'
  | 'LEVEL_SELECT'
  | 'MORE_GAMES'
  | 'PHOTO_PUZZLE'
  | 'PLAYING'
  | 'PAUSED'
  | 'LEVEL_COMPLETE'
  | 'GAME_OVER';

export type BlockColorIndex = 0 | 1 | 2 | 3 | 4 | 5 | 6;

export type GemType = 'diamond' | 'ruby' | 'emerald' | 'star' | 'crown';

export interface GridCell {
  filled: boolean;
  colorIndex: BlockColorIndex;
  gem?: GemType;
  justPlaced?: boolean;
}

export type BoardGrid = GridCell[][];

export interface PieceShape {
  id: string;
  matrix: number[][]; // 1 = filled, 0 = empty
  weight: number;
}

export interface TrayPiece {
  uid: string;
  shape: PieceShape;
  colorIndex: BlockColorIndex;
  used: boolean;
  gems?: Record<string, GemType>; // key: "${row}-${col}"
}

export interface FloatingPopup {
  id: string;
  text: string;
  subtext?: string;
  badge?: string;
  xPercent: number;
  yPercent: number;
  tone: 'gold' | 'cyan' | 'emerald' | 'rose' | 'violet';
}

export interface Particle {
  id: string;
  x: number; // 0..100 %
  y: number; // 0..100 %
  tx: number; // px horizontal burst
  ty: number; // px vertical burst
  size: number;
  color: string;
  rot: number; // deg final rotation
  kind: 'cube' | 'spark' | 'star';
}

export interface Shockwave {
  id: string;
  x: number;
  y: number;
  color: string;
  big?: boolean;
}

export interface BlastingTile {
  id: string;
  row: number;
  col: number;
  colorIndex: BlockColorIndex;
  skinId: number;
  delayMs: number;
}

export interface ClearFlash {
  id: string;
  rows: number[];
  cols: number[];
}

export type AdventureGoalType = 'score' | 'gems';

export interface AdventureLevel {
  level: number;
  title: string;
  chapter: string;
  goalType: AdventureGoalType;
  targetScore?: number;
  targetGems?: Partial<Record<GemType, number>>;
  initialBoard: BoardGrid;
  startingSkinId?: number;
}

export interface SkinDefinition {
  id: number;
  name: string;
  description: string;
  category: 'Clásicos' | 'Redes y Pop' | 'Energía y Épicos';
  baseBg: string;
  accentBg: string;
  borderLight: string;
  borderDark: string;
  particleColors: string[];
  multiColor?: boolean;
  animated?: 'cosmic' | 'lightning' | 'master' | 'aurora';
  screenBg?: string;
  boardBg?: string;
  cellBg?: string;
}

export interface SavedProgress {
  classicHighScore: number;
  classicBestCombo: number;
  adventureUnlockedLevel: number;
  adventureStars: Record<number, number>;
  selectedSkinId: number;
  autoSkinOnCombo: boolean;
  soundEnabled: boolean;
  badgePoints?: number;
  unlockedBadgeIds?: number[];
}
