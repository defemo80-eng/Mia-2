import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Volume2,
  VolumeX,
  Settings,
  RotateCcw,
  Palette,
  Compass,
  Sparkles,
  Home,
  ArrowRight,
  Star,
  Crown,
  ChevronLeft,
  Gamepad2,
  Infinity as InfinityIcon,
  Check,
  X,
  Megaphone,
  ImagePlus,
  Award,
} from 'lucide-react';
import {
  AdventureLevel,
  BlastingTile,
  BlockColorIndex,
  BoardGrid,
  ClearFlash,
  FloatingPopup,
  GameMode,
  GameState,
  GemType,
  Particle,
  SavedProgress,
  Shockwave,
  TrayPiece,
} from './types/game';
import {
  GRID_SIZE,
  analyzePlacementQuality,
  canAnyTrayPieceFit,
  canPlacePiece,
  cloneBoard,
  countShapeCells,
  createEmptyBoard,
  generateSmartTray,
  getPlacementPreview,
} from './data/pieces';
import { getAdventureLevel, TOTAL_ADVENTURE_LEVELS } from './data/adventureLevels';
import {
  getSkinById,
  getSkinStageTheme,
  ORIGINAL_BLOCK_PALETTES,
  SKINS,
} from './data/skins';
import { soundEngine, SpanishPhraseKey } from './utils/sound';
import { FiveComboPartyBlock, FiveComboPartyState, GameBoard } from './components/GameBoard';
import { PieceTray } from './components/PieceTray';
import { GemBadgeSvg, SkinTile } from './components/SkinTile';
import { SkinsModal } from './components/SkinsModal';
import { AdventureMap } from './components/AdventureMap';
import { MoreGames } from './components/MoreGames';
import { CanvasEffects, CanvasEffectsHandle } from './components/CanvasEffects';
import { ComboMascots, MascotCelebration } from './components/ComboMascots';
import { PWAInstallButton } from './components/PWAInstallButton';
import {
  PhotoPuzzleMode,
  SavedPhotoPuzzleState,
  createEmptyPhotoBoard,
  generatePhotoTray,
  loadSavedPhotoPuzzle,
  processGalleryPhotoFile,
} from './components/PhotoPuzzleMode';
import { IntroSplash } from './components/IntroSplash';
import { BADGES, BadgeDefinition } from './data/badges';
import { BadgesModal } from './components/BadgesModal';
import { BadgeMedal } from './components/BadgeMedal';

const STORAGE_KEY = 'bloocks_dash_progress_v2';
const LEGACY_STORAGE_KEY = 'bloocks_dash_progress_v1';
const CLASSIC_SESSION_KEY = 'bloocks_dash_classic_session_v1';
const ADVENTURE_SESSION_KEY = 'bloocks_dash_adventure_session_v1';
const ACTIVE_SCREEN_KEY = 'bloocks_dash_active_screen_v1';

interface ClassicSessionData {
  board: BoardGrid;
  tray: TrayPiece[];
  score: number;
  combo: number;
  movesWithoutClear: number;
  activeSkinId: number;
  isNewBest: boolean;
}

interface AdventureSessionData {
  level: number;
  board: BoardGrid;
  tray: TrayPiece[];
  score: number;
  combo: number;
  movesWithoutClear: number;
  collectedGems: Partial<Record<GemType, number>>;
  activeSkinId: number;
}

function loadClassicSession(): ClassicSessionData | null {
  try {
    const raw = localStorage.getItem(CLASSIC_SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as ClassicSessionData;
    if (!Array.isArray(parsed.board) || !Array.isArray(parsed.tray) || parsed.tray.length === 0) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

function loadAdventureSession(): AdventureSessionData | null {
  try {
    const raw = localStorage.getItem(ADVENTURE_SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as AdventureSessionData;
    if (
      typeof parsed.level !== 'number' ||
      !Array.isArray(parsed.board) ||
      !Array.isArray(parsed.tray) ||
      parsed.tray.length === 0
    ) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

function saveClassicSession(data: ClassicSessionData | null) {
  try {
    if (!data) {
      localStorage.removeItem(CLASSIC_SESSION_KEY);
    } else {
      localStorage.setItem(CLASSIC_SESSION_KEY, JSON.stringify(data));
    }
  } catch {
    // Ignore quota errors
  }
}

function saveAdventureSession(data: AdventureSessionData | null) {
  try {
    if (!data) {
      localStorage.removeItem(ADVENTURE_SESSION_KEY);
    } else {
      localStorage.setItem(ADVENTURE_SESSION_KEY, JSON.stringify(data));
    }
  } catch {
    // Ignore quota errors
  }
}

const DEFAULT_PROGRESS: SavedProgress = {
  classicHighScore: 0,
  classicBestCombo: 0,
  adventureUnlockedLevel: 1,
  adventureStars: {},
  selectedSkinId: 1,
  autoSkinOnCombo: true,
  soundEnabled: true,
  badgePoints: 0,
  unlockedBadgeIds: [],
};

function loadProgress(): SavedProgress {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<SavedProgress>;
      const safeSkin =
        parsed.selectedSkinId && parsed.selectedSkinId >= 1 && parsed.selectedSkinId <= SKINS.length
          ? parsed.selectedSkinId
          : 1;
      return {
        ...DEFAULT_PROGRESS,
        ...parsed,
        selectedSkinId: safeSkin,
        adventureStars: parsed.adventureStars || {},
        badgePoints: typeof parsed.badgePoints === 'number' ? parsed.badgePoints : 0,
        unlockedBadgeIds: Array.isArray(parsed.unlockedBadgeIds) ? parsed.unlockedBadgeIds : [],
      };
    }
    // Migrate high scores & levels cleanly from v1
    const legacyRaw = localStorage.getItem(LEGACY_STORAGE_KEY);
    if (legacyRaw) {
      const legacy = JSON.parse(legacyRaw) as Partial<SavedProgress>;
      return {
        ...DEFAULT_PROGRESS,
        classicHighScore: legacy.classicHighScore || 0,
        classicBestCombo: legacy.classicBestCombo || 0,
        adventureUnlockedLevel: legacy.adventureUnlockedLevel || 1,
        adventureStars: legacy.adventureStars || {},
        selectedSkinId:
          legacy.selectedSkinId && legacy.selectedSkinId < SKINS.length
            ? legacy.selectedSkinId
            : 1,
        autoSkinOnCombo: legacy.autoSkinOnCombo ?? true,
        soundEnabled: legacy.soundEnabled ?? true,
        badgePoints: 0,
        unlockedBadgeIds: [],
      };
    }
    return DEFAULT_PROGRESS;
  } catch {
    return DEFAULT_PROGRESS;
  }
}

interface ActiveDrag {
  piece: TrayPiece;
  isTouch: boolean;
  boardCellSize: number;
  startX: number;
  startY: number;
}

interface HoverPreview {
  row: number;
  col: number;
  cells: { r: number; c: number }[];
  clearRows: number[];
  clearCols: number[];
}

const EMPTY_CELLS: { r: number; c: number }[] = [];
const EMPTY_NUMS: number[] = [];

const BLOOCKS_TITLE_LETTERS: { char: string; fill: string; shade: string; tilt: string }[] = [
  { char: 'B', fill: '#ff9d1c', shade: '#c45b00', tilt: '-rotate-3' },
  { char: 'L', fill: '#2998ff', shade: '#0e52b3', tilt: 'rotate-2 translate-y-0.5' },
  { char: 'O', fill: '#ef3542', shade: '#9c1122', tilt: '-rotate-2' },
  { char: 'O', fill: '#ffd426', shade: '#c48900', tilt: 'rotate-3 translate-y-0.5' },
  { char: 'C', fill: '#2ed968', shade: '#0e8738', tilt: '-rotate-2' },
  { char: 'K', fill: '#26d0ff', shade: '#0b7ea8', tilt: 'rotate-2' },
  { char: 'S', fill: '#b54ef7', shade: '#6f18b5', tilt: '-rotate-3 translate-y-0.5' },
];

const POPULAR_PARTY_APP_SKIN_IDS: number[] = Array.from({ length: 100 }, (_, i) => i + 1);

function pickPhrase(options: SpanishPhraseKey[], lastBase?: string): SpanishPhraseKey {
  const filtered = lastBase
    ? options.filter((k) => !k.startsWith(lastBase))
    : options;
  const pool = filtered.length > 0 ? filtered : options;
  return pool[Math.floor(Math.random() * pool.length)];
}

export default function App() {
  const [progress, setProgress] = useState<SavedProgress>(() => loadProgress());
  const [savedClassicSession, setSavedClassicSession] = useState<ClassicSessionData | null>(() =>
    loadClassicSession()
  );
  const [savedAdventureSession, setSavedAdventureSession] = useState<AdventureSessionData | null>(
    () => loadAdventureSession()
  );
  const [photoPuzzleState, setPhotoPuzzleState] = useState<SavedPhotoPuzzleState | null>(() =>
    loadSavedPhotoPuzzle()
  );
  const [showIntroSplash, setShowIntroSplash] = useState(true);
  const handleIntroComplete = useCallback(() => setShowIntroSplash(false), []);
  const [gameState, setGameState] = useState<GameState>(() => {
    try {
      const lastScreen = localStorage.getItem(ACTIVE_SCREEN_KEY);
      if (lastScreen === 'MORE_GAMES') return 'MORE_GAMES';
      if (lastScreen === 'LEVEL_SELECT') return 'LEVEL_SELECT';
      if (lastScreen === 'PHOTO_PUZZLE' && loadSavedPhotoPuzzle()) return 'PHOTO_PUZZLE';
      if (lastScreen === 'PLAYING_CLASSIC' && loadClassicSession()) return 'PLAYING';
      if (lastScreen === 'PLAYING_ADVENTURE' && loadAdventureSession()) return 'PLAYING';
    } catch {
      // Ignore storage errors
    }
    return 'MENU';
  });
  const [mode, setMode] = useState<GameMode>(() => {
    try {
      const lastScreen = localStorage.getItem(ACTIVE_SCREEN_KEY);
      if (lastScreen === 'PLAYING_ADVENTURE' && loadAdventureSession()) return 'adventure';
    } catch {
      // Ignore
    }
    return 'classic';
  });

  // Active play state (hydrates from saved session if browser reloaded mid-game)
  const [board, setBoard] = useState<BoardGrid>(() => {
    try {
      const lastScreen = localStorage.getItem(ACTIVE_SCREEN_KEY);
      if (lastScreen === 'PLAYING_CLASSIC') {
        const s = loadClassicSession();
        if (s) return s.board;
      } else if (lastScreen === 'PLAYING_ADVENTURE') {
        const s = loadAdventureSession();
        if (s) return s.board;
      }
    } catch {
      // Ignore
    }
    return createEmptyBoard();
  });
  const [tray, setTray] = useState<TrayPiece[]>(() => {
    try {
      const lastScreen = localStorage.getItem(ACTIVE_SCREEN_KEY);
      if (lastScreen === 'PLAYING_CLASSIC') {
        const s = loadClassicSession();
        if (s) return s.tray;
      } else if (lastScreen === 'PLAYING_ADVENTURE') {
        const s = loadAdventureSession();
        if (s) return s.tray;
      }
    } catch {
      // Ignore
    }
    return [];
  });
  const [trayDealKey, setTrayDealKey] = useState(1);
  const [score, setScore] = useState(() => {
    try {
      const lastScreen = localStorage.getItem(ACTIVE_SCREEN_KEY);
      if (lastScreen === 'PLAYING_CLASSIC') return loadClassicSession()?.score || 0;
      if (lastScreen === 'PLAYING_ADVENTURE') return loadAdventureSession()?.score || 0;
    } catch {
      // Ignore
    }
    return 0;
  });
  const [displayScore, setDisplayScore] = useState(() => {
    try {
      const lastScreen = localStorage.getItem(ACTIVE_SCREEN_KEY);
      if (lastScreen === 'PLAYING_CLASSIC') return loadClassicSession()?.score || 0;
      if (lastScreen === 'PLAYING_ADVENTURE') return loadAdventureSession()?.score || 0;
    } catch {
      // Ignore
    }
    return 0;
  });
  const [scoreBumpKey, setScoreBumpKey] = useState(0);
  const [combo, setCombo] = useState(() => {
    try {
      const lastScreen = localStorage.getItem(ACTIVE_SCREEN_KEY);
      if (lastScreen === 'PLAYING_CLASSIC') return loadClassicSession()?.combo || 0;
      if (lastScreen === 'PLAYING_ADVENTURE') return loadAdventureSession()?.combo || 0;
    } catch {
      // Ignore
    }
    return 0;
  });
  const [movesWithoutClear, setMovesWithoutClear] = useState(() => {
    try {
      const lastScreen = localStorage.getItem(ACTIVE_SCREEN_KEY);
      if (lastScreen === 'PLAYING_CLASSIC') return loadClassicSession()?.movesWithoutClear || 0;
      if (lastScreen === 'PLAYING_ADVENTURE') return loadAdventureSession()?.movesWithoutClear || 0;
    } catch {
      // Ignore
    }
    return 0;
  });
  const [activeSkinId, setActiveSkinId] = useState<number>(() => {
    try {
      const lastScreen = localStorage.getItem(ACTIVE_SCREEN_KEY);
      if (lastScreen === 'PLAYING_CLASSIC') {
        const s = loadClassicSession();
        if (s?.activeSkinId) return s.activeSkinId;
      } else if (lastScreen === 'PLAYING_ADVENTURE') {
        const s = loadAdventureSession();
        if (s?.activeSkinId) return s.activeSkinId;
      }
    } catch {
      // Ignore
    }
    return progress.selectedSkinId;
  });
  const [skinMorphKey, setSkinMorphKey] = useState(0);
  const [skinBanner, setSkinBanner] = useState<{ id: number; name: string } | null>(null);
  const [isNewBest, setIsNewBest] = useState(() => {
    try {
      const lastScreen = localStorage.getItem(ACTIVE_SCREEN_KEY);
      if (lastScreen === 'PLAYING_CLASSIC') return Boolean(loadClassicSession()?.isNewBest);
    } catch {
      // Ignore
    }
    return false;
  });
  const [isGameOverGray, setIsGameOverGray] = useState(false);
  const [rainbowAura, setRainbowAura] = useState(false);

  // Adventure level state
  const [currentLevel, setCurrentLevel] = useState<AdventureLevel | null>(() => {
    try {
      const lastScreen = localStorage.getItem(ACTIVE_SCREEN_KEY);
      if (lastScreen === 'PLAYING_ADVENTURE') {
        const s = loadAdventureSession();
        if (s) return getAdventureLevel(s.level);
      }
    } catch {
      // Ignore
    }
    return null;
  });
  const [collectedGems, setCollectedGems] = useState<Partial<Record<GemType, number>>>(() => {
    try {
      const lastScreen = localStorage.getItem(ACTIVE_SCREEN_KEY);
      if (lastScreen === 'PLAYING_ADVENTURE') return loadAdventureSession()?.collectedGems || {};
    } catch {
      // Ignore
    }
    return {};
  });
  const [earnedStars, setEarnedStars] = useState(3);

  // Visual FX state
  const [flashes, setFlashes] = useState<ClearFlash[]>([]);
  const [shockwaves, setShockwaves] = useState<Shockwave[]>([]);
  const [blastingTiles, setBlastingTiles] = useState<BlastingTile[]>([]);
  const [particles, setParticles] = useState<Particle[]>([]);
  const [popups, setPopups] = useState<FloatingPopup[]>([]);
  const [boardShake, setBoardShake] = useState(false);
  const [themeFlashKey, setThemeFlashKey] = useState(0);

  // Modals & Interaction
  const [skinsModalOpen, setSkinsModalOpen] = useState(false);
  const [badgesModalOpen, setBadgesModalOpen] = useState(false);
  const [badgeCelebrationQueue, setBadgeCelebrationQueue] = useState<BadgeDefinition[]>([]);
  const badgeCelebration = badgeCelebrationQueue[0] || null;
  const [settingsModalOpen, setSettingsModalOpen] = useState(false);
  const [selectedPieceId, setSelectedPieceId] = useState<string | null>(null);
  const [activeDrag, setActiveDrag] = useState<ActiveDrag | null>(null);
  const [hoverPreview, setHoverPreview] = useState<HoverPreview | null>(null);
  const [mascotCelebration, setMascotCelebration] = useState<MascotCelebration | null>(null);
  const [perfectBurst, setPerfectBurst] = useState<{ id: string; x: number; y: number } | null>(null);
  const [fiveComboParty, setFiveComboParty] = useState<FiveComboPartyState | null>(null);
  const [voiceToast, setVoiceToast] = useState<string | null>(null);

  const boardRef = useRef<HTMLDivElement | null>(null);
  const boardRectRef = useRef<DOMRect | null>(null);
  const galleryInputRef = useRef<HTMLInputElement | null>(null);
  const canvasFxRef = useRef<CanvasEffectsHandle | null>(null);
  const bannerTimerRef = useRef<number | null>(null);
  const mascotTimerRef = useRef<number | null>(null);
  const perfectTimerRef = useRef<number | null>(null);
  const fiveComboTimerRef = useRef<number | null>(null);
  const voiceToastTimerRef = useRef<number | null>(null);
  const lastCoordsKeyRef = useRef<string>('');
  const lastSpokenBaseRef = useRef<string>('');
  const twoComboAlternatorRef = useRef(0);
  const displayScoreRef = useRef(displayScore);
  const dragOriginRef = useRef<{ x: number; y: number } | null>(null);
  const dragMovedRef = useRef(false);
  const activeDragRef = useRef<ActiveDrag | null>(null);
  const floatingDragRef = useRef<HTMLDivElement | null>(null);
  const boardLatestRef = useRef<BoardGrid>(board);
  boardLatestRef.current = board;
  const progressLatestRef = useRef<SavedProgress>(progress);
  progressLatestRef.current = progress;

  useEffect(() => {
    soundEngine.setEnabled(progress.soundEnabled);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    } catch {
      // Ignore quota errors
    }
  }, [progress]);

  // Auto-dismiss unlocked badge celebrations #1-#99 after 3.8s; keep #100 Supreme Honor open until tapped
  useEffect(() => {
    if (!badgeCelebration || badgeCelebration.id === 100) return;
    const timer = window.setTimeout(() => {
      setBadgeCelebrationQueue((prev) => prev.slice(1));
    }, 3800);
    return () => window.clearTimeout(timer);
  }, [badgeCelebration]);

  const awardBadgePoints = useCallback((earnedPts: number) => {
    if (earnedPts <= 0) return;
    const prev = progressLatestRef.current;
    const nextBadgePoints = (prev.badgePoints || 0) + earnedPts;
    const existingSet = new Set(prev.unlockedBadgeIds || []);
    const newlyUnlocked = BADGES.filter(
      (b) => nextBadgePoints >= b.pointsRequired && !existingSet.has(b.id)
    );
    const nextUnlockedIds =
      newlyUnlocked.length > 0
        ? [...existingSet, ...newlyUnlocked.map((b) => b.id)]
        : prev.unlockedBadgeIds || [];

    const nextProgress: SavedProgress = {
      ...prev,
      badgePoints: nextBadgePoints,
      unlockedBadgeIds: nextUnlockedIds,
    };
    progressLatestRef.current = nextProgress;
    setProgress(nextProgress);

    if (newlyUnlocked.length > 0) {
      soundEngine.playAllClear();
      setBadgeCelebrationQueue((q) => [...q, ...newlyUnlocked]);
    }
  }, []);

  // Persist current view and live Classic / Adventure board states ("mente local")
  useEffect(() => {
    try {
      if (gameState === 'MENU') {
        localStorage.setItem(ACTIVE_SCREEN_KEY, 'MENU');
      } else if (gameState === 'MORE_GAMES') {
        localStorage.setItem(ACTIVE_SCREEN_KEY, 'MORE_GAMES');
      } else if (gameState === 'LEVEL_SELECT') {
        localStorage.setItem(ACTIVE_SCREEN_KEY, 'LEVEL_SELECT');
      } else if (gameState === 'PHOTO_PUZZLE') {
        localStorage.setItem(ACTIVE_SCREEN_KEY, 'PHOTO_PUZZLE');
      } else if (gameState === 'PLAYING' || gameState === 'PAUSED') {
        localStorage.setItem(
          ACTIVE_SCREEN_KEY,
          mode === 'classic' ? 'PLAYING_CLASSIC' : 'PLAYING_ADVENTURE'
        );
      }
    } catch {
      // Ignore storage errors
    }
  }, [gameState, mode]);

  useEffect(() => {
    if ((gameState !== 'PLAYING' && gameState !== 'PAUSED') || isGameOverGray || tray.length === 0) {
      return;
    }
    if (mode === 'classic') {
      const session: ClassicSessionData = {
        board,
        tray,
        score,
        combo,
        movesWithoutClear,
        activeSkinId,
        isNewBest,
      };
      saveClassicSession(session);
      setSavedClassicSession(session);
    } else if (mode === 'adventure' && currentLevel) {
      const session: AdventureSessionData = {
        level: currentLevel.level,
        board,
        tray,
        score,
        combo,
        movesWithoutClear,
        collectedGems,
        activeSkinId,
      };
      saveAdventureSession(session);
      setSavedAdventureSession(session);
    }
  }, [
    gameState,
    isGameOverGray,
    mode,
    board,
    tray,
    score,
    combo,
    movesWithoutClear,
    activeSkinId,
    isNewBest,
    currentLevel,
    collectedGems,
  ]);

  // Smooth rolling score animation (Video 1 & Video 2)
  useEffect(() => {
    if (displayScoreRef.current === score) return;
    if (score === 0) {
      displayScoreRef.current = 0;
      setDisplayScore(0);
      return;
    }

    const startVal = displayScoreRef.current;
    const diff = score - startVal;
    const duration = Math.min(360, Math.max(130, Math.abs(diff) * 3));
    const startTime = performance.now();
    let rafId = 0;

    const tick = (now: number) => {
      const elapsed = now - startTime;
      const t = Math.min(1, elapsed / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      const val = Math.round(startVal + diff * eased);
      displayScoreRef.current = val;
      setDisplayScore(val);
      if (t < 1) {
        rafId = requestAnimationFrame(tick);
      }
    };

    rafId = requestAnimationFrame(tick);
    setScoreBumpKey((k) => k + 1);
    return () => cancelAnimationFrame(rafId);
  }, [score]);

  const activeSkin = useMemo(() => getSkinById(activeSkinId), [activeSkinId]);
  const stageTheme = useMemo(() => getSkinStageTheme(activeSkinId), [activeSkinId]);

  const showSkinChangeBanner = useCallback((skinId: number) => {
    const sk = getSkinById(skinId);
    setSkinBanner({ id: sk.id, name: sk.name });
    if (bannerTimerRef.current) {
      window.clearTimeout(bannerTimerRef.current);
    }
    bannerTimerRef.current = window.setTimeout(() => {
      setSkinBanner(null);
    }, 1600);
  }, []);

  const clearActiveCelebrations = useCallback(() => {
    if (mascotTimerRef.current) {
      window.clearTimeout(mascotTimerRef.current);
      mascotTimerRef.current = null;
    }
    if (perfectTimerRef.current) {
      window.clearTimeout(perfectTimerRef.current);
      perfectTimerRef.current = null;
    }
    if (fiveComboTimerRef.current) {
      window.clearTimeout(fiveComboTimerRef.current);
      fiveComboTimerRef.current = null;
    }
    setMascotCelebration(null);
    setPerfectBurst(null);
    setFiveComboParty(null);
  }, []);

  useEffect(() => {
    return () => {
      clearActiveCelebrations();
    };
  }, [clearActiveCelebrations]);

  const triggerMascotCelebration = useCallback((comboCount: number) => {
    const cheers = ['¡COMBO FIESTA!', '¡QUÉ CRACK!', '¡IMPARABLE!', '¡BRUTAL!', '¡LEYENDA!'];
    const phrase = cheers[(Math.floor(comboCount / 3) - 1) % cheers.length];
    setMascotCelebration({
      id: `mascot-${Date.now()}-${comboCount}`,
      combo: comboCount,
      multiplier: comboCount,
      phrase,
    });
    soundEngine.playMascotFanfare();
    if (mascotTimerRef.current) {
      window.clearTimeout(mascotTimerRef.current);
    }
    mascotTimerRef.current = window.setTimeout(() => {
      setMascotCelebration(null);
    }, 3800);
  }, []);

  const triggerPerfectBurst = useCallback((x: number, y: number) => {
    setPerfectBurst({
      id: `perf-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      x,
      y,
    });
    if (perfectTimerRef.current) {
      window.clearTimeout(perfectTimerRef.current);
    }
    perfectTimerRef.current = window.setTimeout(() => {
      setPerfectBurst(null);
    }, 980);
  }, []);

  const triggerFiveComboParty = useCallback(
    (
      snapshotBoard: BoardGrid,
      clearedCells: { r: number; c: number; colorIndex: BlockColorIndex }[]
    ) => {
      const blocks: FiveComboPartyBlock[] = [];
      const partyId = `party-${Date.now()}`;

      // Shuffle iconic popular apps & games so dozens of different apps rain down together
      const shuffledApps = [...POPULAR_PARTY_APP_SKIN_IDS];
      for (let i = shuffledApps.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [shuffledApps[i], shuffledApps[j]] = [shuffledApps[j], shuffledApps[i]];
      }
      let appCursor = 0;
      const nextAppSkinId = () => {
        const id = shuffledApps[appCursor % shuffledApps.length];
        appCursor += 1;
        return id;
      };

      // Primary wave: fill all 64 cells (8 rows x 8 cols) raining from above the top edge
      for (let targetRow = GRID_SIZE - 1; targetRow >= 0; targetRow--) {
        const layerIdx = GRID_SIZE - 1 - targetRow;
        for (let col = 0; col < GRID_SIZE; col++) {
          const cellColor =
            snapshotBoard[targetRow]?.[col]?.colorIndex ??
            clearedCells[(targetRow + col) % Math.max(1, clearedCells.length)]?.colorIndex ??
            (((targetRow + col) % 7) as BlockColorIndex);
          const colJitter = ((col * 37 + targetRow * 19) % 140);
          blocks.push({
            id: `${partyId}-grid-${targetRow}-${col}`,
            skinId: nextAppSkinId(),
            col,
            startRow: -1.35 - (layerIdx % 3) * 0.65 - (col % 2) * 0.35,
            targetRow,
            colorIndex: cellColor,
            delayMs: layerIdx * 48 + (colJitter % 75),
            rotA: ((targetRow + col) % 2 === 0 ? -1 : 1) * (8 + ((targetRow + col) % 9)),
            rotB: ((targetRow + col) % 2 === 0 ? 1 : -1) * (10 + ((targetRow * 3 + col) % 11)),
            hopX1: (col % 2 === 0 ? 1 : -1) * (10 + (col % 3) * 5),
            hopX2: (col % 2 === 0 ? -1 : 1) * (12 + (targetRow % 3) * 5),
            hopX3: (col % 2 === 0 ? 1 : -1) * (14 + ((targetRow + col) % 4) * 4),
          });
        }
      }

      // Secondary bonus rain wave: 24 extra apps tumbling in across columns for maximum density
      for (let i = 0; i < 24; i++) {
        const col = i % GRID_SIZE;
        const targetRow = (i * 3 + Math.floor(i / GRID_SIZE) * 2) % GRID_SIZE;
        blocks.push({
          id: `${partyId}-rain-${i}`,
          skinId: nextAppSkinId(),
          col,
          startRow: -2.2 - (i % 4) * 0.75,
          targetRow,
          colorIndex: (i % 7) as BlockColorIndex,
          delayMs: 260 + i * 24,
          rotA: i % 2 === 0 ? -16 : 16,
          rotB: i % 2 === 0 ? 18 : -18,
          hopX1: i % 2 === 0 ? 18 : -18,
          hopX2: i % 2 === 0 ? -20 : 20,
          hopX3: i % 2 === 0 ? 16 : -16,
        });
      }

      setFiveComboParty({ id: partyId, blocks });
      soundEngine.playAllClear();

      if (fiveComboTimerRef.current) {
        window.clearTimeout(fiveComboTimerRef.current);
      }
      fiveComboTimerRef.current = window.setTimeout(() => {
        setFiveComboParty(null);
      }, 4000);
    },
    []
  );

  const handleTestVoice = useCallback(() => {
    setProgress((prev) => (prev.soundEnabled ? prev : { ...prev, soundEnabled: true }));
    const spoken = soundEngine.testVoice();
    setVoiceToast(spoken);
    if (voiceToastTimerRef.current) {
      window.clearTimeout(voiceToastTimerRef.current);
    }
    voiceToastTimerRef.current = window.setTimeout(() => {
      setVoiceToast(null);
    }, 2600);
  }, []);

  const addPopup = useCallback(
    (
      text: string,
      subtext: string | undefined,
      xPercent: number,
      yPercent: number,
      tone: FloatingPopup['tone'],
      badge?: string
    ) => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setPopups((prev) => [...prev, { id, text, subtext, badge, xPercent, yPercent, tone }]);
      window.setTimeout(() => {
        setPopups((prev) => prev.filter((p) => p.id !== id));
      }, 1020);
    },
    []
  );

  const spawnClearFX = useCallback(
    (
      rows: number[],
      cols: number[],
      skinId: number,
      clearedCellInfo: { r: number; c: number; colorIndex: BlockColorIndex }[],
      comboLevel: number,
      isAllClear = false
    ) => {
      const skin = getSkinById(skinId);
      const theme = getSkinStageTheme(skinId);
      const flashId = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setFlashes((prev) => [...prev, { id: flashId, rows, cols }]);
      window.setTimeout(() => {
        setFlashes((prev) => prev.filter((f) => f.id !== flashId));
      }, 400);

      const boardEl = boardRef.current;
      if (boardEl) {
        const boardRect = boardEl.getBoundingClientRect();
        canvasFxRef.current?.triggerClearBurst({
          boardRect,
          rows,
          cols,
          accentColor: theme.accentColor,
          combo: comboLevel,
          isAllClear,
          material: theme.material,
          cells: clearedCellInfo.map(({ r, c, colorIndex }) => {
            const pal = ORIGINAL_BLOCK_PALETTES[colorIndex % ORIGINAL_BLOCK_PALETTES.length];
            return {
              row: r,
              col: c,
              color: skin.multiColor ? pal.inner : skin.particleColors[0] || pal.inner,
              highlightColor: skin.multiColor ? pal.top : skin.borderLight,
              shadowColor: skin.multiColor ? pal.bottom : skin.borderDark,
            };
          }),
        });
      }

      // Center radial shockwave ring (Video 1 00:08 & 00:15)
      const avgR = rows.length > 0 ? rows[0] : clearedCellInfo[0]?.r ?? 3.5;
      const avgC = cols.length > 0 ? cols[0] : clearedCellInfo[0]?.c ?? 3.5;
      const swX = ((avgC + 0.5) / GRID_SIZE) * 100;
      const swY = ((avgR + 0.5) / GRID_SIZE) * 100;
      const swId = `${flashId}-sw`;
      setShockwaves((prev) => [
        ...prev,
        {
          id: swId,
          x: swX,
          y: swY,
          color: comboLevel >= 3 ? '#fde047' : theme.accentColor,
          big: rows.length + cols.length >= 2 || comboLevel >= 3,
        },
      ]);
      window.setTimeout(() => {
        setShockwaves((prev) => prev.filter((s) => s.id !== swId));
      }, 560);

      const newBlasting: BlastingTile[] = clearedCellInfo.map((info, idx) => ({
        id: `${flashId}-bt-${info.r}-${info.c}`,
        row: info.r,
        col: info.c,
        colorIndex: info.colorIndex,
        skinId,
        delayMs: Math.min(130, idx * 14),
      }));
      setBlastingTiles((prev) => [...prev, ...newBlasting]);
      window.setTimeout(() => {
        setBlastingTiles((prev) => prev.filter((b) => !b.id.startsWith(flashId)));
      }, 480);

      // Rich 3D cube-shard + spark + star explosions (Video 1 00:15 & 00:31)
      const newParticles: Particle[] = [];
      clearedCellInfo.forEach(({ r, c, colorIndex }) => {
        const cx = ((c + 0.5) / GRID_SIZE) * 100;
        const cy = ((r + 0.5) / GRID_SIZE) * 100;
        const cellColor =
          skin.multiColor
            ? ORIGINAL_BLOCK_PALETTES[colorIndex % ORIGINAL_BLOCK_PALETTES.length].particle
            : skin.particleColors[Math.floor(Math.random() * skin.particleColors.length)];

        for (let i = 0; i < 3; i++) {
          const angle = Math.random() * Math.PI * 2;
          const speed = 34 + Math.random() * 76;
          const kind: Particle['kind'] = i === 0 ? 'cube' : i === 1 ? 'spark' : 'star';
          newParticles.push({
            id: `${flashId}-${r}-${c}-${i}`,
            x: cx,
            y: cy,
            tx: Math.round(Math.cos(angle) * speed),
            ty: Math.round(Math.sin(angle) * speed - 14),
            size:
              kind === 'cube'
                ? 8 + Math.random() * 7
                : kind === 'star'
                ? 11 + Math.random() * 7
                : 4 + Math.random() * 4,
            color: kind === 'cube' ? cellColor : kind === 'star' ? '#fde047' : '#ffffff',
            rot: Math.round((Math.random() - 0.5) * 420),
            kind,
          });
        }
      });

      setParticles((prev) => [...prev.slice(-64), ...newParticles]);
      window.setTimeout(() => {
        setParticles((prev) => prev.filter((p) => !p.id.startsWith(flashId)));
      }, 620);
    },
    []
  );

  const startClassicGame = useCallback(
    (forceReset = false) => {
      soundEngine.playClick();
      clearActiveCelebrations();

      const existing = !forceReset ? loadClassicSession() : null;
      if (existing) {
        displayScoreRef.current = existing.score;
        setMode('classic');
        setBoard(existing.board);
        setTray(existing.tray);
        setTrayDealKey((k) => k + 1);
        setScore(existing.score);
        setDisplayScore(existing.score);
        setCombo(existing.combo);
        setMovesWithoutClear(existing.movesWithoutClear);
        setCurrentLevel(null);
        setCollectedGems({});
        setIsNewBest(existing.isNewBest);
        setIsGameOverGray(false);
        setRainbowAura(false);
        setBlastingTiles([]);
        setParticles([]);
        setFlashes([]);
        setActiveSkinId(existing.activeSkinId || progress.selectedSkinId);
        setSelectedPieceId(null);
        activeDragRef.current = null;
        setActiveDrag(null);
        setHoverPreview(null);
        setGameState('PLAYING');
        return;
      }

      if (forceReset) {
        saveClassicSession(null);
        setSavedClassicSession(null);
      }

      const initialBoard = createEmptyBoard();
      const initialTray = generateSmartTray(initialBoard);
      displayScoreRef.current = 0;
      setMode('classic');
      setBoard(initialBoard);
      setTray(initialTray);
      setTrayDealKey((k) => k + 1);
      setScore(0);
      setDisplayScore(0);
      setCombo(0);
      setMovesWithoutClear(0);
      setCurrentLevel(null);
      setCollectedGems({});
      setIsNewBest(false);
      setIsGameOverGray(false);
      setRainbowAura(false);
      setBlastingTiles([]);
      setParticles([]);
      setFlashes([]);
      setActiveSkinId(progress.selectedSkinId);
      setSelectedPieceId(null);
      activeDragRef.current = null;
      setActiveDrag(null);
      setHoverPreview(null);
      setGameState('PLAYING');
    },
    [progress.selectedSkinId, clearActiveCelebrations]
  );

  const startAdventureLevel = useCallback(
    (levelNum: number, forceReset = false) => {
      soundEngine.playClick();
      clearActiveCelebrations();

      const existing = !forceReset ? loadAdventureSession() : null;
      if (existing && existing.level === levelNum) {
        const lvl = getAdventureLevel(levelNum);
        displayScoreRef.current = existing.score;
        setMode('adventure');
        setCurrentLevel(lvl);
        setBoard(existing.board);
        setTray(existing.tray);
        setTrayDealKey((k) => k + 1);
        setScore(existing.score);
        setDisplayScore(existing.score);
        setCombo(existing.combo);
        setMovesWithoutClear(existing.movesWithoutClear);
        setCollectedGems(existing.collectedGems || {});
        setIsNewBest(false);
        setIsGameOverGray(false);
        setRainbowAura(false);
        setBlastingTiles([]);
        setParticles([]);
        setFlashes([]);
        setActiveSkinId(existing.activeSkinId || progress.selectedSkinId);
        setSelectedPieceId(null);
        activeDragRef.current = null;
        setActiveDrag(null);
        setHoverPreview(null);
        setGameState('PLAYING');
        return;
      }

      if (forceReset) {
        saveAdventureSession(null);
        setSavedAdventureSession(null);
      }

      const lvl = getAdventureLevel(levelNum);
      const initialBoard = cloneBoard(lvl.initialBoard);
      const neededGems =
        lvl.goalType === 'gems' && lvl.targetGems
          ? (Object.keys(lvl.targetGems) as GemType[])
          : undefined;
      const initialTray = generateSmartTray(initialBoard, neededGems);
      displayScoreRef.current = 0;
      setMode('adventure');
      setCurrentLevel(lvl);
      setBoard(initialBoard);
      setTray(initialTray);
      setTrayDealKey((k) => k + 1);
      setScore(0);
      setDisplayScore(0);
      setCombo(0);
      setMovesWithoutClear(0);
      setCollectedGems({});
      setIsNewBest(false);
      setIsGameOverGray(false);
      setRainbowAura(false);
      setBlastingTiles([]);
      setParticles([]);
      setFlashes([]);
      setActiveSkinId(progress.selectedSkinId);
      setSelectedPieceId(null);
      activeDragRef.current = null;
      setActiveDrag(null);
      setHoverPreview(null);
      setGameState('PLAYING');
    },
    [progress.selectedSkinId, clearActiveCelebrations]
  );

  const getGridCoordsFromPointer = useCallback(
    (
      pointerX: number,
      pointerY: number,
      piece: TrayPiece,
      isTouch: boolean,
      currentBoard?: BoardGrid,
      allowWideSnap = false
    ): { row: number; col: number } | null => {
      const rect = boardRectRef.current || boardRef.current?.getBoundingClientRect();
      if (!rect) return null;
      const cw = rect.width / GRID_SIZE;
      const ch = rect.height / GRID_SIZE;

      const verticalLift = isTouch ? Math.round(Math.min(58, Math.max(44, ch * 1.22))) : 8;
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
      const topLeftX = centerX - (cols * cw) / 2;
      const topLeftY = centerY - (rows * ch) / 2;

      const exactCol = (topLeftX - rect.left) / cw;
      const exactRow = (topLeftY - rect.top) / ch;
      const baseCol = Math.round(exactCol);
      const baseRow = Math.round(exactRow);

      const activeBoard = currentBoard || boardLatestRef.current;
      if (canPlacePiece(activeBoard, piece.shape, baseRow, baseCol)) {
        return { row: baseRow, col: baseCol };
      }

      // Maximum sensitivity magnetic snap (0.85 while gliding, 1.15 on release)
      const maxRadius = allowWideSnap ? 1.15 : 0.85;
      let best: { row: number; col: number; dist: number } | null = null;
      for (let dr = -1; dr <= 1; dr++) {
        for (let dc = -1; dc <= 1; dc++) {
          if (dr === 0 && dc === 0) continue;
          const r = baseRow + dr;
          const c = baseCol + dc;
          if (!canPlacePiece(activeBoard, piece.shape, r, c)) continue;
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

  const placePieceAt = useCallback(
    (piece: TrayPiece, startRow: number, startCol: number): boolean => {
      if (isGameOverGray || fiveComboParty) return false;
      const preview = getPlacementPreview(board, piece.shape, startRow, startCol, piece.colorIndex);
      if (!preview.valid) {
        soundEngine.playInvalid();
        return false;
      }

      const placementQuality = analyzePlacementQuality(board, piece.shape, startRow, startCol);
      const avgCellRow =
        preview.cells.reduce((sum, cell) => sum + cell.r, 0) / Math.max(1, preview.cells.length);
      const avgCellCol =
        preview.cells.reduce((sum, cell) => sum + cell.c, 0) / Math.max(1, preview.cells.length);
      const pieceCenterX = Math.min(78, Math.max(22, ((avgCellCol + 0.5) / GRID_SIZE) * 100));
      const pieceCenterY = Math.min(76, Math.max(20, ((avgCellRow + 0.5) / GRID_SIZE) * 100));

      const nextBoard = cloneBoard(board).map((r) =>
        r.map((cell) => ({ ...cell, justPlaced: false }))
      );
      for (const cell of preview.cells) {
        const localR = cell.r - startRow;
        const localC = cell.c - startCol;
        const pieceGem = piece.gems?.[`${localR}-${localC}`];
        nextBoard[cell.r][cell.c] = {
          filled: true,
          colorIndex: piece.colorIndex,
          gem: pieceGem,
          justPlaced: true,
        };
      }

      soundEngine.playPlace();

      if (placementQuality.isPerfect) {
        triggerPerfectBurst(pieceCenterX, pieceCenterY);
      }

      const placementBoardEl = boardRef.current;
      if (placementBoardEl) {
        const currentSkin = getSkinById(activeSkinId);
        const palColor = currentSkin.multiColor
          ? ORIGINAL_BLOCK_PALETTES[piece.colorIndex % ORIGINAL_BLOCK_PALETTES.length].particle
          : currentSkin.particleColors[0] || '#ffffff';
        canvasFxRef.current?.triggerPlacementDust(
          placementBoardEl.getBoundingClientRect(),
          preview.cells.map((cell) => ({ r: cell.r, c: cell.c, color: palColor }))
        );
      }

      const cellsCount = countShapeCells(piece.shape);
      const { clearRows, clearCols } = preview;
      const totalCleared = clearRows.length + clearCols.length;

      let nextCombo = combo;
      let nextMovesWithoutClear = movesWithoutClear;
      let pointsEarned = cellsCount;
      let nextSkinId = activeSkinId;
      const updatedGems: Partial<Record<GemType, number>> = { ...collectedGems };
      let clearedCellInfo: { r: number; c: number; colorIndex: BlockColorIndex }[] = [];
      let isFiveComboStreak = false;

      if (totalCleared > 0) {
        nextCombo = combo + 1;
        nextMovesWithoutClear = 0;

        const toClear = new Set<string>();
        clearRows.forEach((r) => {
          for (let c = 0; c < GRID_SIZE; c++) toClear.add(`${r}-${c}`);
        });
        clearCols.forEach((c) => {
          for (let r = 0; r < GRID_SIZE; r++) toClear.add(`${r}-${c}`);
        });

        clearedCellInfo = [];
        let gemHarvested = false;

        toClear.forEach((key) => {
          const [rStr, cStr] = key.split('-');
          const r = Number(rStr);
          const c = Number(cStr);
          clearedCellInfo.push({ r, c, colorIndex: nextBoard[r][c].colorIndex });
          const g = nextBoard[r][c].gem;
          if (g) {
            updatedGems[g] = (updatedGems[g] || 0) + 1;
            gemHarvested = true;
          }
          nextBoard[r][c] = {
            filled: false,
            colorIndex: 0 as BlockColorIndex,
            justPlaced: false,
          };
        });

        const isAllClear = nextBoard.every((row) => row.every((cell) => !cell.filled));
        const rawComboPoints =
          200 +
          (nextCombo - 1) * 160 +
          (totalCleared - 1) * 150 +
          (isAllClear ? 300 : 0);
        const clearPoints = Math.min(1000, Math.max(200, rawComboPoints));
        pointsEarned = clearPoints;

        spawnClearFX(clearRows, clearCols, activeSkinId, clearedCellInfo, nextCombo, isAllClear);
        soundEngine.playClear(totalCleared, nextCombo);
        if (isAllClear) soundEngine.playAllClear();
        if (gemHarvested) soundEngine.playGemCollect();

        if (totalCleared >= 2 || isAllClear || nextCombo >= 3) {
          setRainbowAura(true);
          window.setTimeout(() => setRainbowAura(false), 1150);
        }

        if (totalCleared >= 2 || nextCombo >= 2) {
          setBoardShake(true);
          window.setTimeout(() => setBoardShake(false), 260);
        }

        const avgRow = clearRows.length > 0 ? clearRows[0] : startRow;
        const avgCol = clearCols.length > 0 ? clearCols[0] : startCol;
        const px = Math.min(76, Math.max(24, ((avgCol + 0.5) / GRID_SIZE) * 100));
        const py = Math.min(76, Math.max(24, ((avgRow + 0.5) / GRID_SIZE) * 100));

        // Expressive callouts & glossy Combo badge
        let callout = '¡Bien!';
        let tone: FloatingPopup['tone'] = 'emerald';
        const comboBadge = nextCombo >= 2 ? `Combo ${nextCombo}` : undefined;

        if (isAllClear) {
          callout = `¡Todo Limpio! x${Math.max(2, nextCombo)}`;
          tone = 'gold';
        } else if (totalCleared >= 4 || nextCombo >= 5) {
          callout = '¡Increíble!';
          tone = 'gold';
        } else if (totalCleared === 3) {
          callout = '¡Excelente!';
          tone = 'gold';
        } else if (totalCleared === 2) {
          callout = '¡Genial!';
          tone = 'emerald';
        } else if (nextCombo >= 2) {
          callout = `Combo ${nextCombo}`;
          tone = 'cyan';
        }

        const sub = `+${clearPoints}`;
        addPopup(callout, sub, px, py, tone, comboBadge !== callout ? comboBadge : undefined);

        // Celebrate with cartoon mascots every 3rd combo (3, 6, 9, 12...) for 3.8s
        const isMascotCombo = nextCombo > 0 && nextCombo % 3 === 0;
        if (isMascotCombo) {
          triggerMascotCelebration(nextCombo);
        }

        isFiveComboStreak = nextCombo > 0 && nextCombo % 5 === 0;

        if (progress.autoSkinOnCombo) {
          // Climb 1 -> 2 -> ... -> 100, and when passing #100 wrap back to #1 Original
          nextSkinId = activeSkinId >= SKINS.length ? 1 : activeSkinId + 1;
          setActiveSkinId(nextSkinId);
          setProgress((prev) => ({ ...prev, selectedSkinId: nextSkinId }));
          setSkinMorphKey((k) => k + 1);
          setThemeFlashKey((k) => k + 1);
          soundEngine.playSkinShift();
          showSkinChangeBanner(nextSkinId);
          if (placementBoardEl) {
            const nextTheme = getSkinStageTheme(nextSkinId);
            canvasFxRef.current?.triggerSkinShift({
              boardRect: placementBoardEl.getBoundingClientRect(),
              accentColor: nextTheme.accentColor,
            });
          }
        }

        // Voices ONLY at exact user-requested moments:
        // - 5 combos (when app rain starts): "Ya eres un dios"
        // - Every 2 combos: alternates 1st -> "Wow", 2nd -> "Eres una mente maestra"
        // - Perfect placement (exact expected fit): "Perfecto"
        // - Multi-line / All-Clear great play: "Wow"
        if (isFiveComboStreak) {
          const chosenPhrase = pickPhrase(['eres_dios_hombre', 'eres_dios_mujer'], lastSpokenBaseRef.current);
          soundEngine.playSpanishPhrase(chosenPhrase, 95, 'unbelievable_hype');
          lastSpokenBaseRef.current = 'eres_dios';
        } else if (nextCombo === 2) {
          const useMastermind = twoComboAlternatorRef.current % 2 === 1;
          twoComboAlternatorRef.current += 1;
          if (useMastermind) {
            const chosenPhrase = pickPhrase(
              ['mente_maestra_hombre', 'mente_maestra_mujer'],
              lastSpokenBaseRef.current
            );
            soundEngine.playSpanishPhrase(chosenPhrase, 90, 'unbelievable');
            lastSpokenBaseRef.current = 'mente_maestra';
          } else {
            const chosenPhrase = pickPhrase(['wow_hombre', 'wow_mujer'], lastSpokenBaseRef.current);
            soundEngine.playSpanishPhrase(chosenPhrase, 90, 'great');
            lastSpokenBaseRef.current = 'wow';
          }
        } else if (placementQuality.isPerfect) {
          const chosenPhrase = pickPhrase(['perfecto_hombre', 'perfecto_mujer'], lastSpokenBaseRef.current);
          soundEngine.playSpanishPhrase(chosenPhrase, 85, 'great');
          lastSpokenBaseRef.current = 'perfecto';
        } else if (totalCleared >= 2 || isAllClear) {
          const chosenPhrase = pickPhrase(['wow_hombre', 'wow_mujer'], lastSpokenBaseRef.current);
          soundEngine.playSpanishPhrase(chosenPhrase, 85, 'good');
          lastSpokenBaseRef.current = 'wow';
        }
      } else {
        nextMovesWithoutClear = movesWithoutClear + 1;
        if (nextMovesWithoutClear >= 3) {
          nextCombo = 0;
        }
        if (placementQuality.isPerfect) {
          const chosenPhrase = pickPhrase(['perfecto_hombre', 'perfecto_mujer'], lastSpokenBaseRef.current);
          soundEngine.playSpanishPhrase(chosenPhrase, 80, 'great');
          lastSpokenBaseRef.current = 'perfecto';
        }
      }

      const nextScore = score + pointsEarned;
      awardBadgePoints(pointsEarned);

      if (mode === 'classic') {
        if (nextScore > progress.classicHighScore && progress.classicHighScore > 0) {
          setIsNewBest(true);
        }
        setProgress((prev) => {
          const newBest = Math.max(prev.classicHighScore, nextScore);
          const newComboBest = Math.max(prev.classicBestCombo, nextCombo);
          if (newBest === prev.classicHighScore && newComboBest === prev.classicBestCombo) {
            return prev;
          }
          const updated = {
            ...prev,
            classicHighScore: newBest,
            classicBestCombo: newComboBest,
          };
          progressLatestRef.current = updated;
          return updated;
        });
      }

      let nextTray = tray.map((t) => (t.uid === piece.uid ? { ...t, used: true } : t));
      if (nextTray.every((t) => t.used)) {
        const remainingGemsNeeded =
          mode === 'adventure' && currentLevel?.goalType === 'gems' && currentLevel.targetGems
            ? (Object.entries(currentLevel.targetGems)
                .filter(([g, target]) => (updatedGems[g as GemType] || 0) < (target || 0))
                .map(([g]) => g as GemType))
            : undefined;
        nextTray = generateSmartTray(nextBoard, remainingGemsNeeded);
        setTrayDealKey((k) => k + 1);
      }

      setBoard(nextBoard);
      setTray(nextTray);
      setScore(nextScore);
      setCombo(nextCombo);
      setMovesWithoutClear(nextMovesWithoutClear);
      setCollectedGems(updatedGems);
      setSelectedPieceId(null);

      if (mode === 'adventure' && currentLevel) {
        let won = false;
        if (currentLevel.goalType === 'score' && currentLevel.targetScore) {
          won = nextScore >= currentLevel.targetScore;
        } else if (currentLevel.goalType === 'gems' && currentLevel.targetGems) {
          won = Object.entries(currentLevel.targetGems).every(
            ([gemKey, targetCount]) => (updatedGems[gemKey as GemType] || 0) >= (targetCount || 0)
          );
        }

        if (won) {
          clearActiveCelebrations();
          saveAdventureSession(null);
          setSavedAdventureSession(null);
          const stars = nextCombo >= 3 ? 3 : nextCombo >= 1 ? 2 : 1;
          setEarnedStars(stars);
          soundEngine.playWin();
          setProgress((prev) => ({
            ...prev,
            adventureUnlockedLevel: Math.max(
              prev.adventureUnlockedLevel,
              Math.min(TOTAL_ADVENTURE_LEVELS, currentLevel.level + 1)
            ),
            adventureStars: {
              ...prev.adventureStars,
              [currentLevel.level]: Math.max(prev.adventureStars[currentLevel.level] || 0, stars),
            },
          }));
          setGameState('LEVEL_COMPLETE');
          return true;
        }
      }

      const canContinue = canAnyTrayPieceFit(nextBoard, nextTray);
      if (isFiveComboStreak && canContinue) {
        triggerFiveComboParty(nextBoard, clearedCellInfo);
      }

      if (!canContinue) {
        clearActiveCelebrations();
        if (mode === 'classic') {
          saveClassicSession(null);
          setSavedClassicSession(null);
        } else {
          saveAdventureSession(null);
          setSavedAdventureSession(null);
        }
        setIsGameOverGray(true);
        soundEngine.playGameOver();
        addPopup('¡Sin espacio!', undefined, 50, 50, 'rose');
        // If dying while on skin #100, wrap back to #1 for the next run;
        // otherwise keep the skin reached saved across exits/reloads
        const postDeathSkin = nextSkinId >= SKINS.length ? 1 : nextSkinId;
        setProgress((prev) => ({
          ...prev,
          selectedSkinId: postDeathSkin,
        }));
        window.setTimeout(() => {
          setGameState('GAME_OVER');
        }, 850);
      }

      return true;
    },
    [
      isGameOverGray,
      fiveComboParty,
      board,
      combo,
      movesWithoutClear,
      activeSkinId,
      collectedGems,
      score,
      mode,
      currentLevel,
      tray,
      progress.autoSkinOnCombo,
      progress.classicHighScore,
      spawnClearFX,
      addPopup,
      showSkinChangeBanner,
      triggerMascotCelebration,
      triggerPerfectBurst,
      triggerFiveComboParty,
      clearActiveCelebrations,
      awardBadgePoints,
    ]
  );

  const isActivelyDragging = Boolean(activeDrag);

  useEffect(() => {
    if (!isActivelyDragging) return;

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
        ? Math.round(Math.min(58, Math.max(44, current.boardCellSize * 1.22)))
        : 8;

      // Pure GPU-composited transform — zero layout thrashing, zero React re-renders per pixel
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
          const preview = getPlacementPreview(
            boardLatestRef.current,
            current.piece.shape,
            coords.row,
            coords.col,
            current.piece.colorIndex
          );
          if (preview.valid) {
            const willClear = preview.clearRows.length + preview.clearCols.length > 0;
            soundEngine.playHoverSnap(willClear);
            setHoverPreview({ ...preview, row: coords.row, col: coords.col });
          } else {
            setHoverPreview(null);
          }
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
          placePieceAt(current.piece, coords.row, coords.col);
        }
      }
      dragOriginRef.current = null;
      activeDragRef.current = null;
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
  }, [isActivelyDragging, getGridCoordsFromPointer, placePieceAt]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (badgeCelebration) setBadgeCelebrationQueue((prev) => prev.slice(1));
        else if (badgesModalOpen) setBadgesModalOpen(false);
        else if (skinsModalOpen) setSkinsModalOpen(false);
        else if (settingsModalOpen) setSettingsModalOpen(false);
        else if (selectedPieceId) setSelectedPieceId(null);
        else if (gameState === 'PLAYING') setGameState('PAUSED');
        else if (gameState === 'PAUSED') setGameState('PLAYING');
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [badgeCelebration, badgesModalOpen, skinsModalOpen, settingsModalOpen, selectedPieceId, gameState]);

  const handleStartDrag = useCallback((piece: TrayPiece, e: React.PointerEvent<HTMLDivElement>) => {
    if (gameState !== 'PLAYING' || isGameOverGray || fiveComboParty) return;
    soundEngine.unlock();
    soundEngine.playPickup();
    const boardRect = boardRef.current?.getBoundingClientRect() || null;
    boardRectRef.current = boardRect;
    const cellSize = boardRect ? boardRect.width / GRID_SIZE : 44;

    dragOriginRef.current = { x: e.clientX, y: e.clientY };
    dragMovedRef.current = false;
    lastCoordsKeyRef.current = '';
    setSelectedPieceId(null);
    const nextDrag: ActiveDrag = {
      piece,
      isTouch: e.pointerType === 'touch',
      boardCellSize: cellSize,
      startX: e.clientX,
      startY: e.clientY,
    };
    activeDragRef.current = nextDrag;
    setActiveDrag(nextDrag);
  }, [gameState, isGameOverGray, fiveComboParty]);

  const handleOpenGallery = useCallback(() => {
    soundEngine.playClick();
    galleryInputRef.current?.click();
  }, []);

  const handleGalleryFileChange = useCallback(async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const photoDataUrl = await processGalleryPhotoFile(file);
      const empty = createEmptyPhotoBoard();
      const carryScore =
        photoPuzzleState &&
        photoPuzzleState.board.every((row) => row.every(Boolean))
          ? photoPuzzleState.score || 0
          : 0;
      const freshPuzzle: SavedPhotoPuzzleState = {
        photoDataUrl,
        board: empty,
        tray: generatePhotoTray(empty),
        score: carryScore,
      };
      setPhotoPuzzleState(freshPuzzle);
      setSettingsModalOpen(false);
      setGameState('PHOTO_PUZZLE');
    } catch {
      // Ignore unreadable non-image selections gracefully
    }
  }, [photoPuzzleState]);

  const handlePhotoScoreRecord = useCallback((photoScore: number) => {
    setProgress((prev) => {
      if (photoScore <= prev.classicHighScore) return prev;
      return { ...prev, classicHighScore: photoScore };
    });
  }, []);

  const handleSelectTrayPiece = useCallback((p: TrayPiece) => {
    if (dragMovedRef.current) return;
    soundEngine.playClick();
    setSelectedPieceId((prev) => (prev === p.uid ? null : p.uid));
  }, []);

  const handleCellClick = (row: number, col: number) => {
    if (gameState !== 'PLAYING' || !selectedPieceId || isGameOverGray || fiveComboParty) return;
    const piece = tray.find((t) => t.uid === selectedPieceId && !t.used);
    if (!piece) return;
    placePieceAt(piece, row, col);
  };

  const toggleSound = () => {
    setProgress((prev) => {
      const next = !prev.soundEnabled;
      soundEngine.setEnabled(next);
      if (next) soundEngine.playClick();
      return { ...prev, soundEnabled: next };
    });
  };

  const handleSelectSkinFromGallery = (skinId: number) => {
    soundEngine.playSkinShift();
    setActiveSkinId(skinId);
    setSkinMorphKey((k) => k + 1);
    setThemeFlashKey((k) => k + 1);
    setProgress((prev) => ({ ...prev, selectedSkinId: skinId }));
  };

  const handleToggleAutoSkin = () => {
    soundEngine.playClick();
    setProgress((prev) => ({ ...prev, autoSkinOnCombo: !prev.autoSkinOnCombo }));
  };

  // Combo Heart color based on streak (Blue -> Coral Pink -> Golden Glow as in Video 1 & 2)
  const comboHeartFill =
    combo >= 5 ? '#fbbf24' : combo >= 3 ? '#fb7185' : '#60a5fa';
  const comboHeartGlow =
    combo >= 5
      ? 'drop-shadow(0 0 18px rgba(251, 191, 36, 0.85))'
      : combo >= 3
      ? 'drop-shadow(0 0 16px rgba(251, 113, 133, 0.8))'
      : 'drop-shadow(0 0 14px rgba(96, 165, 250, 0.8))';

  const introSplashOverlay = showIntroSplash ? (
    <IntroSplash onComplete={handleIntroComplete} />
  ) : null;

  const unlockedBadgesCount = (progress.unlockedBadgeIds || []).length;

  const badgesModalOverlay = (
    <BadgesModal
      isOpen={badgesModalOpen}
      badgePoints={progress.badgePoints || 0}
      unlockedBadgeIds={progress.unlockedBadgeIds || []}
      onClose={() => setBadgesModalOpen(false)}
    />
  );

  const badgeCelebrationOverlay = badgeCelebration ? (
    <div className="fixed inset-0 z-[90] flex items-center justify-center bg-slate-950/75 backdrop-blur-sm p-4">
      <div
        className={[
          'w-full max-w-sm rounded-3xl p-6 text-center space-y-4 shadow-2xl border-2 animate-block-pop',
          badgeCelebration.id === 100
            ? 'bg-gradient-to-b from-[#2e1065] via-[#1e1b4b] to-[#0f172a] border-amber-300 shadow-[0_0_50px_rgba(251,191,36,0.45)]'
            : 'bg-[#172857] border-amber-300/80 shadow-[0_0_32px_rgba(251,191,36,0.3)]',
        ].join(' ')}
      >
        <div className="flex justify-center">
          <BadgeMedal badge={badgeCelebration} unlocked size="lg" />
        </div>

        <div className="space-y-2">
          <p className="text-xs font-black tracking-widest uppercase text-amber-300">
            {badgeCelebration.id === 100
              ? '👑 META FINAL COMPLETADA · 1 BILLÓN PTS'
              : `INSIGNIA #${badgeCelebration.id} DESBLOQUEADA`}
          </p>
          <h2 className="font-display font-black text-2xl text-white leading-tight">
            ¡Felicidades! Has ganado la insignia número {badgeCelebration.id}
          </h2>
          <p className="font-display font-extrabold text-lg text-cyan-300">
            {badgeCelebration.name} · {badgeCelebration.pointsLabel} PTS
          </p>

          {badgeCelebration.id === 100 && (
            <div className="mt-3 p-3.5 rounded-2xl bg-amber-400/15 border border-amber-300/60">
              <p className="text-sm font-black text-amber-200 leading-relaxed">
                Eres una de las 10 personas en este mundo que han logrado llegar a esta meta. Hasta ahora eres el primero.
              </p>
            </div>
          )}
        </div>

        <div className="grid grid-cols-2 gap-2.5 pt-1">
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              setBadgeCelebrationQueue((prev) => prev.slice(1));
              setBadgesModalOpen(true);
            }}
            className="py-2.5 px-3 rounded-xl bg-[#27407c] hover:bg-[#31509c] border-b-[4px] border-[#111d42] text-white font-display font-bold text-sm cursor-pointer flex items-center justify-center gap-1.5"
          >
            <Award className="w-4 h-4 text-amber-300" />
            <span>Ver Insignias</span>
          </button>

          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              setBadgeCelebrationQueue((prev) => prev.slice(1));
            }}
            className="py-2.5 px-3 rounded-xl bg-gradient-to-b from-[#49de67] to-[#24a841] border-b-[4px] border-[#15752a] text-white font-display font-black text-sm cursor-pointer"
          >
            {badgeCelebration.id === 100 ? '¡Soy Leyenda!' : '¡Genial!'}
          </button>
        </div>
      </div>
    </div>
  ) : null;

  const hiddenGalleryInput = (
    <input
      ref={galleryInputRef}
      type="file"
      accept="image/*"
      onChange={handleGalleryFileChange}
      className="hidden"
      aria-label="Seleccionar foto de la galería"
    />
  );

  // =========================================================================
  // 1. AUTHENTIC BLOCK BLAST HOME SCREEN (Matching Screenshot 193943.png)
  // =========================================================================
  if (gameState === 'MENU') {
    return (
      <div className="relative min-h-screen w-full bg-slate-950 text-white flex flex-col items-center justify-between px-5 py-5 select-none overflow-hidden">
        {introSplashOverlay}
        {hiddenGalleryInput}
        {badgesModalOverlay}
        {badgeCelebrationOverlay}
        {/* Isolated full-spectrum smooth rainbow backdrop so foreground logo & heartbeat buttons preserve true colors */}
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-0 animate-gemini-rainbow"
        />

        {/* Top Row: Compact 100 Skins + Visible Probar Voz + Install Button Left, Volume + Insignias + Gallery + Gear Right */}
        <div className="relative z-10 w-full max-w-[440px] flex items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setSkinsModalOpen(true);
              }}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-black/35 hover:bg-black/50 border border-white/25 text-xs font-extrabold text-white transition-colors cursor-pointer whitespace-nowrap"
            >
              <Palette className="w-4 h-4 text-amber-300" />
              <span>100 Skins · #{activeSkin.id}</span>
            </button>

            <button
              type="button"
              onClick={handleTestVoice}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-600/55 hover:bg-emerald-600/70 border border-emerald-200/45 text-xs font-extrabold text-white transition-colors cursor-pointer whitespace-nowrap"
            >
              <Megaphone className="w-3.5 h-3.5 text-emerald-200" />
              <span>Probar voz</span>
            </button>

            <PWAInstallButton />
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={toggleSound}
              aria-label={progress.soundEnabled ? 'Silenciar sonido' : 'Activar sonido'}
              className="p-2 rounded-xl bg-black/35 hover:bg-black/50 border border-white/15 text-white transition-colors cursor-pointer"
            >
              {progress.soundEnabled ? (
                <Volume2 className="w-5 h-5 text-amber-300" />
              ) : (
                <VolumeX className="w-5 h-5 text-white/60" />
              )}
            </button>

            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setBadgesModalOpen(true);
              }}
              aria-label="Ver mis 100 insignias"
              title="Insignias de Rango"
              className="flex items-center gap-1 px-2.5 py-2 rounded-xl bg-amber-500/30 hover:bg-amber-500/45 border border-amber-300/50 text-amber-100 text-xs font-extrabold transition-colors cursor-pointer"
            >
              <Award className="w-5 h-5 text-amber-300" />
              <span className="font-mono-num">{unlockedBadgesCount}</span>
            </button>

            <button
              type="button"
              onClick={handleOpenGallery}
              aria-label="Abrir galería para armar rompecabezas con foto"
              title="Rompecabezas con tu Foto"
              className="flex items-center gap-1.5 px-2.5 py-2 rounded-xl bg-pink-600/70 hover:bg-pink-500/80 border border-pink-200/40 text-white text-xs font-extrabold transition-colors cursor-pointer"
            >
              <ImagePlus className="w-5 h-5 text-pink-100" />
              <span className="hidden sm:inline">Foto</span>
            </button>

            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setSettingsModalOpen(true);
              }}
              aria-label="Ajustes"
              className="p-2 rounded-xl bg-black/35 hover:bg-black/50 text-sky-200 transition-colors cursor-pointer"
            >
              <Settings className="w-7 h-7 text-[#b5d6ff] drop-shadow" />
            </button>
          </div>
        </div>

        {voiceToast && (
          <div className="fixed top-16 left-1/2 -translate-x-1/2 z-50 px-4 py-2 rounded-xl bg-slate-950/90 border border-emerald-400/70 text-xs sm:text-sm font-bold text-emerald-200 shadow-xl animate-block-pop whitespace-nowrap">
            🔊 {voiceToast}
          </div>
        )}

        {/* Playful 3D Chunky BLOOCKS + Cyan DASH Logo */}
        <div className="relative z-10 w-full max-w-[360px] flex flex-col items-center text-center my-auto py-4">
          <div className="relative flex items-end justify-center gap-0.5 sm:gap-1 mb-1">
            {BLOOCKS_TITLE_LETTERS.map((item, idx) => (
              <div key={idx} className={`relative ${item.tilt}`}>
                {/* Tilted Golden Crown on top of first O (index 2) */}
                {idx === 2 && (
                  <svg
                    viewBox="0 0 40 28"
                    className="w-9 h-7 absolute -top-5 left-1/2 -translate-x-1/2 rotate-12 drop-shadow-[0_3px_2px_rgba(0,0,0,0.35)] z-10"
                  >
                    <path
                      d="M5 24h30v3H5v-3zm1-2L3 9l10 6 7-10 7 10 10-6-3 13H6z"
                      fill="#ffd426"
                      stroke="#d98b00"
                      strokeWidth="1.5"
                      strokeLinejoin="round"
                    />
                    <circle cx="3" cy="8" r="2.6" fill="#ffe666" />
                    <circle cx="20" cy="4" r="2.8" fill="#ffe666" />
                    <circle cx="37" cy="8" r="2.6" fill="#ffe666" />
                  </svg>
                )}
                <span
                  style={{
                    color: item.fill,
                    textShadow: `0 5px 0 ${item.shade}, 0 9px 14px rgba(0,0,0,0.35)`,
                    WebkitTextStroke: '2px rgba(255,255,255,0.22)',
                    paintOrder: 'stroke fill',
                  }}
                  className="font-display font-black text-5xl sm:text-[58px] leading-none tracking-tight inline-block"
                >
                  {item.char}
                </span>
              </div>
            ))}
          </div>

          <h1
            style={{
              textShadow: '0 4px 0 #0969a8, 0 8px 16px rgba(0,0,0,0.3)',
            }}
            className="font-display italic font-black text-[44px] sm:text-5xl tracking-wider text-[#26c9ff] leading-none"
          >
            DASH
          </h1>
          <p className="mt-1.5 text-xs font-extrabold tracking-[0.22em] text-[#45b8ff] uppercase drop-shadow">
            AVENTURA MAESTRA
          </p>

          {/* 3 Iconic Stacked Buttons with Soft Heartbeat Pulse */}
          <div className="w-full max-w-[300px] mt-16 space-y-4">
            <button
              type="button"
              style={{ animationDelay: '0ms' }}
              onClick={() => {
                soundEngine.playClick();
                setGameState('LEVEL_SELECT');
              }}
              className="w-full py-3.5 px-6 rounded-2xl bg-gradient-to-b from-[#ffac1c] to-[#f28705] border-b-[5px] border-[#bd5e00] hover:brightness-105 active:border-b-[3px] transition-all flex items-center justify-center gap-3 shadow-[0_8px_20px_rgba(0,0,0,0.28)] cursor-pointer animate-soft-heartbeat"
            >
              <Compass className="w-7 h-7 text-white stroke-[2.5]" />
              <span className="font-display font-black text-2xl text-white drop-shadow-[0_2px_0_rgba(150,70,0,0.5)]">
                Aventura
              </span>
            </button>

            <button
              type="button"
              style={{ animationDelay: '220ms' }}
              onClick={() => startClassicGame(false)}
              className="w-full py-3.5 px-6 rounded-2xl bg-gradient-to-b from-[#2be08d] to-[#11ba6d] border-b-[5px] border-[#0a824a] hover:brightness-105 active:border-b-[3px] transition-all flex items-center justify-center gap-3 shadow-[0_8px_20px_rgba(0,0,0,0.28)] cursor-pointer animate-soft-heartbeat whitespace-nowrap"
            >
              <InfinityIcon className="w-8 h-8 text-white stroke-[2.8]" />
              <span className="font-display font-black text-2xl text-white drop-shadow-[0_2px_0_rgba(8,100,55,0.5)]">
                {savedClassicSession && savedClassicSession.score > 0
                  ? `Clásico (${savedClassicSession.score})`
                  : 'Clásico'}
              </span>
            </button>

            <button
              type="button"
              style={{ animationDelay: '440ms' }}
              onClick={() => {
                soundEngine.playClick();
                setGameState('MORE_GAMES');
              }}
              className="w-full py-3.5 px-6 rounded-2xl bg-gradient-to-b from-[#23bdf7] to-[#0ca2e6] border-b-[5px] border-[#076fa3] hover:brightness-105 active:border-b-[3px] transition-all flex items-center justify-center gap-3 shadow-[0_8px_20px_rgba(0,0,0,0.28)] cursor-pointer animate-soft-heartbeat"
            >
              <Gamepad2 className="w-7 h-7 text-white fill-white/15" />
              <span className="font-display font-black text-2xl text-white drop-shadow-[0_2px_0_rgba(6,80,120,0.5)]">
                Más Juegos
              </span>
            </button>
          </div>
        </div>

        <div className="h-3" />

        {/* Home Settings Modal */}
        {settingsModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 backdrop-blur-sm p-4">
            <div className="w-full max-w-xs rounded-3xl bg-[#27407c] border-2 border-white/20 p-6 space-y-4 shadow-2xl">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-2xl font-black text-white">Ajustes</h2>
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    setSettingsModalOpen(false);
                  }}
                  aria-label="Cerrar ajustes"
                  className="p-1.5 rounded-xl bg-black/20 hover:bg-black/35 text-white cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <button
                type="button"
                onClick={toggleSound}
                className="w-full p-3.5 rounded-2xl bg-[#192952] flex items-center justify-between font-bold cursor-pointer"
              >
                <span className="flex items-center gap-2.5">
                  {progress.soundEnabled ? (
                    <Volume2 className="w-5 h-5 text-emerald-400" />
                  ) : (
                    <VolumeX className="w-5 h-5 text-slate-400" />
                  )}
                  <span>Efectos de Sonido</span>
                </span>
                <span className="text-xs font-black text-amber-300">
                  {progress.soundEnabled ? 'ACTIVO' : 'MUDO'}
                </span>
              </button>

              <button
                type="button"
                onClick={handleToggleAutoSkin}
                className="w-full p-3.5 rounded-2xl bg-[#192952] flex items-center justify-between font-bold cursor-pointer text-left"
              >
                <span className="flex items-center gap-2.5">
                  <Sparkles className="w-5 h-5 text-amber-300" />
                  <span className="text-sm">Cambiar Skin en Combo</span>
                </span>
                <span className="text-xs font-black text-cyan-300">
                  {progress.autoSkinOnCombo ? 'SÍ' : 'NO'}
                </span>
              </button>

              <button
                type="button"
                onClick={handleTestVoice}
                className="w-full p-3.5 rounded-2xl bg-[#192952] hover:bg-[#22366b] flex items-center justify-between font-bold cursor-pointer"
              >
                <span className="flex items-center gap-2.5">
                  <Megaphone className="w-5 h-5 text-cyan-300" />
                  <span>Probar Voz / Sonido</span>
                </span>
                <span className="text-xs font-black text-emerald-300">PROBAR</span>
              </button>

              <button
                type="button"
                onClick={handleOpenGallery}
                className="w-full p-3.5 rounded-2xl bg-pink-600/40 hover:bg-pink-600/55 border border-pink-300/35 flex items-center justify-between font-bold cursor-pointer"
              >
                <span className="flex items-center gap-2.5">
                  <ImagePlus className="w-5 h-5 text-pink-200" />
                  <span>Elegir Foto de Galería</span>
                </span>
                <span className="text-xs font-black text-pink-200">ABRIR</span>
              </button>

              {photoPuzzleState && (
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    setSettingsModalOpen(false);
                    setGameState('PHOTO_PUZZLE');
                  }}
                  className="w-full p-3.5 rounded-2xl bg-[#192952] hover:bg-[#22366b] flex items-center justify-between font-bold cursor-pointer"
                >
                  <span className="flex items-center gap-2.5">
                    <Sparkles className="w-5 h-5 text-amber-300" />
                    <span>Continuar Foto Guardada</span>
                  </span>
                  <span className="text-xs font-black text-amber-300">IR</span>
                </button>
              )}

              <PWAInstallButton variant="settings" />

              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setSettingsModalOpen(false);
                  setSkinsModalOpen(true);
                }}
                className="w-full py-3.5 rounded-2xl bg-gradient-to-b from-[#ffac1c] to-[#f28705] border-b-[4px] border-[#bd5e00] text-white font-display font-black text-lg flex items-center justify-center gap-2 cursor-pointer"
              >
                <Palette className="w-5 h-5" />
                <span>Explorar 100 Skins</span>
              </button>
            </div>
          </div>
        )}

        <SkinsModal
          isOpen={skinsModalOpen}
          activeSkinId={activeSkinId}
          autoSkinOnCombo={progress.autoSkinOnCombo}
          onSelectSkin={handleSelectSkinFromGallery}
          onToggleAutoSkin={handleToggleAutoSkin}
          onClose={() => setSkinsModalOpen(false)}
        />
      </div>
    );
  }

  // =========================================================================
  // 2. ADVENTURE LEVEL MAP (Matching Screenshot 193954.png)
  // =========================================================================
  if (gameState === 'LEVEL_SELECT') {
    return (
      <>
        {introSplashOverlay}
        {hiddenGalleryInput}
        {badgesModalOverlay}
        {badgeCelebrationOverlay}
        <AdventureMap
          unlockedLevel={progress.adventureUnlockedLevel}
          starsMap={progress.adventureStars}
          activeSkinId={activeSkinId}
          inProgressAdventure={
            savedAdventureSession
              ? { level: savedAdventureSession.level, score: savedAdventureSession.score }
              : null
          }
          onSelectLevel={(lvlNum) => startAdventureLevel(lvlNum, false)}
          onBack={() => {
            soundEngine.playClick();
            setGameState('MENU');
          }}
        />
      </>
    );
  }

  // =========================================================================
  // 2B. MORE GAMES ARCADE HUB (Matching Screenshot 194042.png)
  // =========================================================================
  if (gameState === 'MORE_GAMES') {
    return (
      <>
        {introSplashOverlay}
        {hiddenGalleryInput}
        {badgesModalOverlay}
        {badgeCelebrationOverlay}
        <MoreGames
          onBack={() => {
            setGameState('MENU');
          }}
        />
      </>
    );
  }

  // =========================================================================
  // 2C. OFFLINE GALLERY PHOTO PUZZLE MODE
  // =========================================================================
  if (gameState === 'PHOTO_PUZZLE' && photoPuzzleState) {
    return (
      <>
        {introSplashOverlay}
        {hiddenGalleryInput}
        {badgesModalOverlay}
        {badgeCelebrationOverlay}
        <PhotoPuzzleMode
          initialPuzzle={photoPuzzleState}
          highScore={progress.classicHighScore}
          soundEnabled={progress.soundEnabled}
          unlockedBadgesCount={unlockedBadgesCount}
          onRecordScore={handlePhotoScoreRecord}
          onEarnPoints={awardBadgePoints}
          onOpenBadges={() => setBadgesModalOpen(true)}
          onToggleSound={toggleSound}
          onPickNewPhoto={handleOpenGallery}
          onBack={() => {
            setPhotoPuzzleState(loadSavedPhotoPuzzle());
            setGameState('MENU');
          }}
        />
      </>
    );
  }

  // =========================================================================
  // 3. ACTIVE GAMEPLAY VIEW (MATCHING CLASSIC & ADVENTURE SCREENSHOTS)
  // =========================================================================
  const adventureScorePct =
    mode === 'adventure' && currentLevel?.goalType === 'score' && currentLevel.targetScore
      ? Math.min(100, Math.round((displayScore / currentLevel.targetScore) * 100))
      : 0;

  // Streak progress bar percentage (matches Screenshot 194148.png cyan bar)
  const streakBarPct =
    combo > 0 ? Math.min(100, 18 + combo * 18) : Math.min(100, ((activeSkinId % 10) / 10) * 100);

  return (
    <div
      style={{ background: stageTheme.screenBg }}
      className="relative min-h-screen w-full text-white flex flex-col justify-between py-3 px-3 sm:px-5 transition-colors duration-500 overflow-hidden touch-none overscroll-none select-none"
    >
      {introSplashOverlay}
      {hiddenGalleryInput}
      {badgesModalOverlay}
      {badgeCelebrationOverlay}
      <CanvasEffects ref={canvasFxRef} />
      <ComboMascots celebration={mascotCelebration} />

      {voiceToast && (
        <div className="pointer-events-none fixed top-14 left-1/2 -translate-x-1/2 z-50 px-4 py-2 rounded-xl bg-slate-950/90 border border-emerald-400/70 text-xs sm:text-sm font-bold text-emerald-200 shadow-xl animate-block-pop whitespace-nowrap">
          🔊 {voiceToast}
        </div>
      )}

      {/* Full-Screen Luminous Flash on Radical Combo Skin Shift */}
      {themeFlashKey > 0 && (
        <div
          key={`tf-${themeFlashKey}`}
          style={{ background: `radial-gradient(circle, ${stageTheme.accentColor}aa 0%, transparent 72%)` }}
          className="pointer-events-none fixed inset-0 z-10 animate-theme-flash"
        />
      )}

      {/* Ambient Floating Theme Motes */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden z-0">
        {[12, 28, 48, 72, 86].map((leftPct, i) => (
          <div
            key={leftPct}
            style={{
              left: `${leftPct}%`,
              top: `${16 + i * 14}%`,
              width: `${10 + (i % 3) * 6}px`,
              height: `${10 + (i % 3) * 6}px`,
              backgroundColor: stageTheme.accentColor,
              animationDelay: `${i * 0.65}s`,
              filter: 'blur(1px)',
            }}
            className="absolute rounded-full opacity-25 animate-ambient-drift"
          />
        ))}
      </div>

      {/* Top Row: Crown/Back Left & Skins + Probar Voz + Sound + Gear Right */}
      <header className="relative z-10 w-full max-w-[416px] mx-auto flex flex-col">
        <div className="flex items-center justify-between gap-2">
          {mode === 'classic' ? (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  clearActiveCelebrations();
                  setGameState('MENU');
                }}
                aria-label="Volver al inicio"
                className="p-1.5 -ml-1.5 rounded-xl hover:bg-white/10 transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-7 h-7 text-[#a9ccff] stroke-[3]" />
              </button>
              <Crown className="w-7 h-7 fill-amber-400 text-amber-300 drop-shadow-[0_2px_4px_rgba(0,0,0,0.45)]" />
              <span className="font-mono-num font-black text-2xl text-amber-300 drop-shadow-[0_2px_4px_rgba(0,0,0,0.45)]">
                {progress.classicHighScore}
              </span>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                clearActiveCelebrations();
                setGameState('LEVEL_SELECT');
              }}
              aria-label="Volver al mapa de Aventura"
              className="p-1.5 -ml-1.5 rounded-xl hover:bg-white/10 transition-colors cursor-pointer flex items-center gap-1"
            >
              <ChevronLeft className="w-8 h-8 text-[#a9ccff] stroke-[3]" />
              <span className="font-display font-extrabold text-sm text-white/90">
                Nv. {currentLevel?.level}
              </span>
            </button>
          )}

          <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setSkinsModalOpen(true);
              }}
              aria-label="Cambiar Skin"
              className="flex items-center gap-1 px-2 py-1.5 rounded-xl bg-black/25 hover:bg-black/35 border border-white/15 text-xs font-bold text-white transition-colors cursor-pointer whitespace-nowrap"
            >
              <Palette className="w-4 h-4 text-amber-300" />
              <span className="font-mono-num">#{activeSkin.id}</span>
            </button>

            <button
              type="button"
              onClick={handleTestVoice}
              aria-label="Probar voz divertida"
              className="flex items-center gap-1 px-2 py-1.5 rounded-xl bg-emerald-500/25 hover:bg-emerald-500/35 border border-emerald-300/35 text-xs font-bold text-emerald-100 transition-colors cursor-pointer whitespace-nowrap"
            >
              <Megaphone className="w-3.5 h-3.5 text-emerald-300" />
              <span className="hidden min-[400px]:inline">Voz</span>
            </button>

            <button
              type="button"
              onClick={toggleSound}
              aria-label={progress.soundEnabled ? 'Silenciar sonido' : 'Activar sonido'}
              className="p-2 rounded-xl bg-black/30 hover:bg-black/45 text-white transition-colors cursor-pointer"
            >
              {progress.soundEnabled ? (
                <Volume2 className="w-4 h-4 text-amber-300" />
              ) : (
                <VolumeX className="w-4 h-4 text-white/60" />
              )}
            </button>

            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setBadgesModalOpen(true);
              }}
              aria-label="Ver mis 100 insignias"
              title="Insignias de Rango"
              className="flex items-center gap-1 px-2 py-1.5 rounded-xl bg-amber-500/25 hover:bg-amber-500/40 border border-amber-300/45 text-amber-100 text-xs font-extrabold transition-colors cursor-pointer"
            >
              <Award className="w-4 h-4 text-amber-300" />
              <span className="font-mono-num">{unlockedBadgesCount}</span>
            </button>

            <button
              type="button"
              onClick={handleOpenGallery}
              aria-label="Abrir galería de fotos para rompecabezas"
              title="Rompecabezas con tu Foto"
              className="p-2 rounded-xl bg-pink-600/65 hover:bg-pink-500/80 border border-pink-200/35 text-white transition-colors cursor-pointer"
            >
              <ImagePlus className="w-4 h-4 text-pink-100" />
            </button>

            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setGameState(gameState === 'PAUSED' ? 'PLAYING' : 'PAUSED');
              }}
              aria-label="Ajustes y pausa"
              className="p-2 rounded-xl bg-black/30 hover:bg-black/45 text-white transition-colors cursor-pointer"
            >
              <Settings className="w-5 h-5 text-[#b5d6ff]" />
            </button>
          </div>
        </div>

        {/* Center Score (Classic) OR Large 3D Gem Icons + Counts (Adventure 194003.png) */}
        <div className="relative flex flex-col items-center justify-center py-2 sm:py-3">
          {mode === 'classic' ? (
            <div className="relative flex items-center justify-center min-h-[68px]">
              {combo > 0 && (
                <svg
                  key={`heart-${combo}`}
                  viewBox="0 0 64 60"
                  style={{ filter: comboHeartGlow }}
                  className="pointer-events-none absolute w-24 h-22 opacity-90 animate-heart-beat"
                >
                  <path
                    d="M32 55S5 37.5 5 18.5A13.5 13.5 0 0 1 32 13a13.5 13.5 0 0 1 27 5.5C59 37.5 32 55 32 55z"
                    fill={comboHeartFill}
                  />
                </svg>
              )}
              <span
                key={scoreBumpKey}
                style={{
                  WebkitTextStroke: '2px rgba(15, 25, 52, 0.35)',
                  paintOrder: 'stroke fill',
                }}
                className="relative z-10 font-display tabular-nums font-black text-5xl sm:text-[56px] leading-none tracking-tight text-white drop-shadow-[0_4px_10px_rgba(0,0,0,0.45)] animate-score-bump"
              >
                {displayScore}
              </span>
            </div>
          ) : currentLevel?.goalType === 'gems' && currentLevel.targetGems ? (
            <div className="flex items-center justify-center gap-7 sm:gap-9 py-1">
              {Object.entries(currentLevel.targetGems).map(([gKey, target]) => {
                const g = gKey as GemType;
                const got = collectedGems[g] || 0;
                const remaining = Math.max(0, (target || 0) - got);
                return (
                  <div key={g} className="flex flex-col items-center">
                    <GemBadgeSvg gem={g} className="w-11 h-11" />
                    <div className="mt-1 font-display font-black text-xl leading-none text-white font-mono-num drop-shadow-[0_2px_4px_rgba(0,0,0,0.45)] flex items-center gap-1">
                      {remaining === 0 ? (
                        <Check className="w-5 h-5 text-emerald-300 stroke-[3]" />
                      ) : (
                        <span>{remaining}</span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="w-full max-w-[300px] flex flex-col items-center">
              <div className="font-mono-num font-black text-3xl text-white drop-shadow">
                {displayScore}{' '}
                <span className="text-base text-white/75">/ {currentLevel?.targetScore}</span>
              </div>
              <div className="w-full h-2.5 rounded-full bg-black/30 overflow-hidden mt-1.5">
                <div
                  style={{ width: `${adventureScorePct}%` }}
                  className="h-full bg-gradient-to-r from-amber-300 to-emerald-400 transition-all duration-200"
                />
              </div>
            </div>
          )}
        </div>
      </header>

      {/* Center Board & Floating Tray */}
      <main className="relative z-10 flex-1 flex flex-col items-center justify-center">
        {skinBanner && (
          <div className="absolute -top-2 z-40 flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-black/70 backdrop-blur-sm border border-amber-300/80 text-xs font-bold text-amber-200 shadow-xl animate-block-pop pointer-events-none">
            <Sparkles className="w-3.5 h-3.5 text-amber-300" />
            <span>
              Skin #{skinBanner.id} · <strong className="text-white">{skinBanner.name}</strong>
            </span>
          </div>
        )}

        <GameBoard
          boardRef={boardRef}
          board={board}
          activeSkinId={activeSkinId}
          skinMorphKey={skinMorphKey}
          combo={combo}
          ghostCells={hoverPreview ? hoverPreview.cells : EMPTY_CELLS}
          ghostColorIndex={activeDrag ? activeDrag.piece.colorIndex : 0}
          clearPreviewRows={hoverPreview ? hoverPreview.clearRows : EMPTY_NUMS}
          clearPreviewCols={hoverPreview ? hoverPreview.clearCols : EMPTY_NUMS}
          flashes={flashes}
          shockwaves={shockwaves}
          blastingTiles={blastingTiles}
          particles={particles}
          popups={popups}
          perfectBurst={perfectBurst}
          fiveComboParty={fiveComboParty}
          boardShake={boardShake}
          rainbowAura={rainbowAura}
          isGameOverGray={isGameOverGray}
          onCellClick={handleCellClick}
          hasSelectedPiece={Boolean(selectedPieceId)}
        />

        {/* Visible Combo Counter + 3-Combo Mascot Party Charge Meter */}
        <div className="w-full max-w-[392px] sm:max-w-[416px] mx-auto mt-2.5 px-1 space-y-1.5">
          <div className="flex items-center justify-between text-xs font-extrabold text-white/90">
            <div className="flex items-center gap-2">
              <span className="font-display font-black tracking-wide text-amber-300">
                COMBO x{combo}
              </span>
              <span aria-hidden="true" className="text-white/40">·</span>
              <span className="text-[11px] text-cyan-200/90">
                {combo > 0 && combo % 3 === 0
                  ? '¡Fiesta de muñequitos!'
                  : `Muñequitos en ${3 - (combo % 3)}`}
              </span>
            </div>

            <div className="flex items-center gap-1" aria-label="Progreso hacia fiesta cada 3 combos">
              {[1, 2, 3].map((step) => {
                const mod = combo > 0 && combo % 3 === 0 ? 3 : combo % 3;
                const lit = step <= mod;
                return (
                  <span
                    key={step}
                    className={[
                      'w-3.5 h-2 rounded-[3px] transition-all duration-200',
                      lit
                        ? 'bg-gradient-to-r from-amber-300 to-cyan-300 shadow-[0_0_8px_rgba(253,224,71,0.85)]'
                        : 'bg-black/35 border border-white/15',
                    ].join(' ')}
                  />
                );
              })}
            </div>
          </div>

          <div className="w-full h-2.5 rounded-full bg-[#19264d]/85 border border-white/10 p-[2px] shadow-inner">
            <div
              style={{ width: `${Math.max(8, streakBarPct)}%` }}
              className="h-full rounded-full bg-gradient-to-r from-[#22d3ee] to-[#38f2ff] shadow-[0_0_8px_rgba(56,242,255,0.75)] transition-all duration-300"
            />
          </div>
        </div>

        <PieceTray
          tray={tray}
          trayDealKey={trayDealKey}
          activeSkinId={activeSkinId}
          skinMorphKey={skinMorphKey}
          draggingPieceId={activeDrag?.piece.uid || null}
          selectedPieceId={selectedPieceId}
          onStartDrag={handleStartDrag}
          onSelectPiece={handleSelectTrayPiece}
        />
      </main>

      <div className="h-2" />

      {/* GPU-Composited Floating Dragged Piece Overlay (Zero-Lag Direct Transform Tracking) */}
      {activeDrag && (
        <div
          ref={floatingDragRef}
          style={{
            transform: `translate3d(${activeDrag.startX}px, ${
              activeDrag.startY -
              (activeDrag.isTouch
                ? Math.round(Math.min(58, Math.max(44, activeDrag.boardCellSize * 1.22)))
                : 8)
            }px, 0) translate(-50%, -50%) scale(1.06)`,
          }}
          className="floating-drag-piece"
        >
          <div
            style={{
              display: 'grid',
              gridTemplateRows: `repeat(${activeDrag.piece.shape.matrix.length}, ${Math.max(
                32,
                activeDrag.boardCellSize * 0.94
              )}px)`,
              gridTemplateColumns: `repeat(${activeDrag.piece.shape.matrix[0].length}, ${Math.max(
                32,
                activeDrag.boardCellSize * 0.94
              )}px)`,
              gap: '2px',
            }}
          >
            {activeDrag.piece.shape.matrix.map((row, r) =>
              row.map((val, c) => (
                <div key={`${r}-${c}`} className="w-full h-full">
                  {val === 1 && (
                    <SkinTile
                      skinId={activeSkinId}
                      colorIndex={activeDrag.piece.colorIndex}
                      gem={activeDrag.piece.gems?.[`${r}-${c}`]}
                    />
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* PAUSED / SETTINGS MODAL */}
      {gameState === 'PAUSED' && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 backdrop-blur-sm p-4">
          <div className="w-full max-w-xs rounded-3xl bg-[#27407c] border-2 border-white/20 p-6 text-center space-y-4 shadow-2xl">
            <h2 className="font-display text-2xl font-black text-white">Pausa y Ajustes</h2>

            <div className="space-y-2 text-left">
              <button
                type="button"
                onClick={toggleSound}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#192952] flex items-center justify-between text-sm font-bold cursor-pointer"
              >
                <span className="flex items-center gap-2">
                  {progress.soundEnabled ? (
                    <Volume2 className="w-4 h-4 text-emerald-400" />
                  ) : (
                    <VolumeX className="w-4 h-4 text-slate-400" />
                  )}
                  <span>Sonido</span>
                </span>
                <span className="text-xs font-black text-amber-300">
                  {progress.soundEnabled ? 'ON' : 'OFF'}
                </span>
              </button>

              <button
                type="button"
                onClick={handleToggleAutoSkin}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#192952] flex items-center justify-between text-sm font-bold cursor-pointer"
              >
                <span className="flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-amber-300" />
                  <span>Skin al hacer Combo</span>
                </span>
                <span className="text-xs font-black text-cyan-300">
                  {progress.autoSkinOnCombo ? 'SÍ' : 'NO'}
                </span>
              </button>

              <button
                type="button"
                onClick={handleTestVoice}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#192952] hover:bg-[#233870] flex items-center justify-between text-sm font-bold cursor-pointer"
              >
                <span className="flex items-center gap-2">
                  <Megaphone className="w-4 h-4 text-cyan-300" />
                  <span>Probar Voz / Sonido</span>
                </span>
                <span className="text-xs font-black text-emerald-300">PROBAR</span>
              </button>
            </div>

            <div className="flex flex-col gap-3">
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setGameState('PLAYING');
                }}
                className="w-full py-3.5 rounded-2xl bg-gradient-to-b from-[#49de67] to-[#24a841] border-b-[5px] border-[#15752a] text-white font-display font-black text-lg cursor-pointer"
              >
                Continuar
              </button>
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setSkinsModalOpen(true);
                }}
                className="w-full py-3 rounded-2xl bg-[#355299] border-b-[4px] border-[#1c2f63] text-white font-display font-bold flex items-center justify-center gap-2 cursor-pointer"
              >
                <Palette className="w-4 h-4 text-amber-300" />
                <span>100 Skins (#{activeSkin.id})</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  if (mode === 'classic') startClassicGame(true);
                  else if (currentLevel) startAdventureLevel(currentLevel.level, true);
                }}
                className="w-full py-3.5 rounded-2xl bg-gradient-to-b from-[#ffab3d] to-[#eb790c] border-b-[5px] border-[#b35100] text-white font-display font-black text-lg cursor-pointer flex items-center justify-center gap-2"
              >
                <RotateCcw className="w-5 h-5" />
                <span>Reiniciar</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  clearActiveCelebrations();
                  setGameState('MENU');
                }}
                className="w-full py-3 rounded-2xl bg-[#192952] border-b-[4px] border-[#0e1936] text-blue-100 font-bold cursor-pointer flex items-center justify-center gap-2"
              >
                <Home className="w-4 h-4" />
                <span>Inicio</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* LEVEL COMPLETE MODAL */}
      {gameState === 'LEVEL_COMPLETE' && currentLevel && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 backdrop-blur-sm p-4">
          <div className="w-full max-w-xs rounded-3xl bg-[#27407c] border-2 border-amber-300/70 p-6 text-center space-y-5 shadow-2xl">
            <div className="flex items-center justify-center gap-2">
              {[1, 2, 3].map((s) => (
                <Star
                  key={s}
                  className={[
                    'w-10 h-10',
                    s <= earnedStars
                      ? 'fill-amber-400 text-amber-400 drop-shadow-[0_0_12px_rgba(251,191,36,0.75)]'
                      : 'text-slate-600',
                  ].join(' ')}
                />
              ))}
            </div>

            <div>
              <p className="text-xs font-bold text-amber-200">Nivel {currentLevel.level} Completado</p>
              <h2 className="font-display text-3xl font-black text-white mt-1">¡Victoria!</h2>
              <p className="mt-2 text-sm text-blue-100 font-mono-num">
                Puntos: <strong className="text-white">{score}</strong>
              </p>
            </div>

            <div className="flex flex-col gap-3">
              {currentLevel.level < TOTAL_ADVENTURE_LEVELS ? (
                <button
                  type="button"
                  onClick={() => startAdventureLevel(currentLevel.level + 1, true)}
                  className="w-full py-3.5 rounded-2xl bg-gradient-to-b from-[#49de67] to-[#24a841] border-b-[5px] border-[#15752a] text-white font-display font-black text-lg flex items-center justify-center gap-2 cursor-pointer"
                >
                  <span>Siguiente Nivel</span>
                  <ArrowRight className="w-5 h-5" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setGameState('LEVEL_SELECT')}
                  className="w-full py-3.5 rounded-2xl bg-gradient-to-b from-[#ffab3d] to-[#eb790c] border-b-[5px] border-[#b35100] text-white font-display font-black text-lg cursor-pointer"
                >
                  Mapa de Aventura
                </button>
              )}

              <button
                type="button"
                onClick={() => startAdventureLevel(currentLevel.level, true)}
                className="w-full py-3 rounded-2xl bg-[#192952] border-b-[4px] border-[#0e1936] text-blue-100 font-bold cursor-pointer"
              >
                Repetir
              </button>
            </div>
          </div>
        </div>
      )}

      {/* GAME OVER MODAL */}
      {gameState === 'GAME_OVER' && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-sm p-4">
          <div className="w-full max-w-xs rounded-3xl bg-[#27407c] border-2 border-white/20 p-6 text-center space-y-5 shadow-2xl">
            <div>
              {isNewBest && (
                <div className="mb-1 text-xs font-black tracking-wide text-amber-300">
                  ¡NUEVO RÉCORD!
                </div>
              )}
              <h2 className="font-display text-3xl font-black text-white">Fin de Partida</h2>
            </div>

            <div className="py-3.5 px-4 rounded-2xl bg-[#18274d] border border-white/10 space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span className="text-blue-200">Puntuación</span>
                <span className="font-mono-num font-black text-2xl text-white">{score}</span>
              </div>
              {mode === 'classic' && (
                <div className="flex items-center justify-between text-sm">
                  <span className="text-blue-200">Récord</span>
                  <span className="font-mono-num font-bold text-amber-300">{progress.classicHighScore}</span>
                </div>
              )}
              <div className="flex items-center justify-between text-sm">
                <span className="text-blue-200">Último Skin</span>
                <span className="font-bold text-cyan-300">#{activeSkin.id} {activeSkin.name}</span>
              </div>
            </div>

            <div className="flex flex-col gap-3">
              <button
                type="button"
                onClick={() => {
                  if (mode === 'classic') startClassicGame(true);
                  else if (currentLevel) startAdventureLevel(currentLevel.level, true);
                }}
                className="w-full py-3.5 rounded-2xl bg-gradient-to-b from-[#49de67] to-[#24a841] border-b-[5px] border-[#15752a] text-white font-display font-black text-lg flex items-center justify-center gap-2 cursor-pointer"
              >
                <RotateCcw className="w-5 h-5" />
                <span>Jugar de Nuevo</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  clearActiveCelebrations();
                  setGameState('MENU');
                }}
                className="w-full py-3 rounded-2xl bg-[#192952] border-b-[4px] border-[#0e1936] text-blue-100 font-bold cursor-pointer"
              >
                Inicio
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 100 Skins Gallery Modal */}
      <SkinsModal
        isOpen={skinsModalOpen}
        activeSkinId={activeSkinId}
        autoSkinOnCombo={progress.autoSkinOnCombo}
        onSelectSkin={handleSelectSkinFromGallery}
        onToggleAutoSkin={handleToggleAutoSkin}
        onClose={() => setSkinsModalOpen(false)}
      />
    </div>
  );
}
