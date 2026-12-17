import { BlockColorIndex, BoardGrid, GemType, PieceShape, TrayPiece } from '../types/game';

export const GRID_SIZE = 8;

export const PIECE_SHAPES: PieceShape[] = [
  // Single & lines
  { id: 'dot', matrix: [[1]], weight: 6 },
  { id: 'h2', matrix: [[1, 1]], weight: 10 },
  { id: 'v2', matrix: [[1], [1]], weight: 10 },
  { id: 'h3', matrix: [[1, 1, 1]], weight: 11 },
  { id: 'v3', matrix: [[1], [1], [1]], weight: 11 },
  { id: 'h4', matrix: [[1, 1, 1, 1]], weight: 6 },
  { id: 'v4', matrix: [[1], [1], [1], [1]], weight: 6 },
  { id: 'h5', matrix: [[1, 1, 1, 1, 1]], weight: 2 },
  { id: 'v5', matrix: [[1], [1], [1], [1], [1]], weight: 2 },

  // Squares & rectangles
  {
    id: 'sq2',
    matrix: [
      [1, 1],
      [1, 1],
    ],
    weight: 11,
  },
  {
    id: 'sq3',
    matrix: [
      [1, 1, 1],
      [1, 1, 1],
      [1, 1, 1],
    ],
    weight: 2,
  },
  {
    id: 'rect2x3',
    matrix: [
      [1, 1, 1],
      [1, 1, 1],
    ],
    weight: 3,
  },
  {
    id: 'rect3x2',
    matrix: [
      [1, 1],
      [1, 1],
      [1, 1],
    ],
    weight: 3,
  },

  // Small 2x2 corners (3 cells)
  {
    id: 'c2_tl',
    matrix: [
      [1, 1],
      [1, 0],
    ],
    weight: 9,
  },
  {
    id: 'c2_tr',
    matrix: [
      [1, 1],
      [0, 1],
    ],
    weight: 9,
  },
  {
    id: 'c2_bl',
    matrix: [
      [1, 0],
      [1, 1],
    ],
    weight: 9,
  },
  {
    id: 'c2_br',
    matrix: [
      [0, 1],
      [1, 1],
    ],
    weight: 9,
  },

  // Big 3x3 corners (5 cells)
  {
    id: 'L3_tl',
    matrix: [
      [1, 1, 1],
      [1, 0, 0],
      [1, 0, 0],
    ],
    weight: 2,
  },
  {
    id: 'L3_tr',
    matrix: [
      [1, 1, 1],
      [0, 0, 1],
      [0, 0, 1],
    ],
    weight: 2,
  },
  {
    id: 'L3_bl',
    matrix: [
      [1, 0, 0],
      [1, 0, 0],
      [1, 1, 1],
    ],
    weight: 2,
  },
  {
    id: 'L3_br',
    matrix: [
      [0, 0, 1],
      [0, 0, 1],
      [1, 1, 1],
    ],
    weight: 2,
  },

  // Standard 3x2 L & J shapes (4 cells)
  {
    id: 'L_down',
    matrix: [
      [1, 0],
      [1, 0],
      [1, 1],
    ],
    weight: 6,
  },
  {
    id: 'J_down',
    matrix: [
      [0, 1],
      [0, 1],
      [1, 1],
    ],
    weight: 6,
  },
  {
    id: 'L_up',
    matrix: [
      [1, 1],
      [1, 0],
      [1, 0],
    ],
    weight: 6,
  },
  {
    id: 'J_up',
    matrix: [
      [1, 1],
      [0, 1],
      [0, 1],
    ],
    weight: 6,
  },
  {
    id: 'L_right',
    matrix: [
      [1, 1, 1],
      [1, 0, 0],
    ],
    weight: 6,
  },
  {
    id: 'J_right',
    matrix: [
      [1, 1, 1],
      [0, 0, 1],
    ],
    weight: 6,
  },
  {
    id: 'L_left',
    matrix: [
      [1, 0, 0],
      [1, 1, 1],
    ],
    weight: 6,
  },
  {
    id: 'J_left',
    matrix: [
      [0, 0, 1],
      [1, 1, 1],
    ],
    weight: 6,
  },

  // T-shapes (4 cells)
  {
    id: 'T_up',
    matrix: [
      [0, 1, 0],
      [1, 1, 1],
    ],
    weight: 6,
  },
  {
    id: 'T_down',
    matrix: [
      [1, 1, 1],
      [0, 1, 0],
    ],
    weight: 6,
  },
  {
    id: 'T_left',
    matrix: [
      [0, 1],
      [1, 1],
      [0, 1],
    ],
    weight: 6,
  },
  {
    id: 'T_right',
    matrix: [
      [1, 0],
      [1, 1],
      [1, 0],
    ],
    weight: 6,
  },

  // S & Z shapes (4 cells)
  {
    id: 'S_h',
    matrix: [
      [0, 1, 1],
      [1, 1, 0],
    ],
    weight: 5,
  },
  {
    id: 'Z_h',
    matrix: [
      [1, 1, 0],
      [0, 1, 1],
    ],
    weight: 5,
  },
  {
    id: 'S_v',
    matrix: [
      [1, 0],
      [1, 1],
      [0, 1],
    ],
    weight: 5,
  },
  {
    id: 'Z_v',
    matrix: [
      [0, 1],
      [1, 1],
      [1, 0],
    ],
    weight: 5,
  },

];

export function createEmptyBoard(): BoardGrid {
  return Array.from({ length: GRID_SIZE }, () =>
    Array.from({ length: GRID_SIZE }, () => ({
      filled: false,
      colorIndex: 0 as BlockColorIndex,
    }))
  );
}

export function cloneBoard(board: BoardGrid): BoardGrid {
  return board.map((row) => row.map((cell) => ({ ...cell })));
}

export function canPlacePiece(
  board: BoardGrid,
  shape: PieceShape,
  startRow: number,
  startCol: number
): boolean {
  const rows = shape.matrix.length;
  const cols = shape.matrix[0].length;

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (shape.matrix[r][c] === 1) {
        const br = startRow + r;
        const bc = startCol + c;
        if (br < 0 || br >= GRID_SIZE || bc < 0 || bc >= GRID_SIZE) {
          return false;
        }
        if (board[br][bc].filled) {
          return false;
        }
      }
    }
  }
  return true;
}

export function canShapeFitAnywhere(board: BoardGrid, shape: PieceShape): boolean {
  const rows = shape.matrix.length;
  const cols = shape.matrix[0].length;
  for (let r = 0; r <= GRID_SIZE - rows; r++) {
    for (let c = 0; c <= GRID_SIZE - cols; c++) {
      if (canPlacePiece(board, shape, r, c)) {
        return true;
      }
    }
  }
  return false;
}

export function canAnyTrayPieceFit(board: BoardGrid, tray: TrayPiece[]): boolean {
  return tray.some((piece) => !piece.used && canShapeFitAnywhere(board, piece.shape));
}

export function getPlacementPreview(
  board: BoardGrid,
  shape: PieceShape,
  startRow: number,
  startCol: number,
  colorIndex: BlockColorIndex
): {
  valid: boolean;
  cells: { r: number; c: number }[];
  clearRows: number[];
  clearCols: number[];
} {
  const cells: { r: number; c: number }[] = [];
  const rows = shape.matrix.length;
  const cols = shape.matrix[0].length;

  if (!canPlacePiece(board, shape, startRow, startCol)) {
    return { valid: false, cells: [], clearRows: [], clearCols: [] };
  }

  const testBoard = cloneBoard(board);
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (shape.matrix[r][c] === 1) {
        const br = startRow + r;
        const bc = startCol + c;
        cells.push({ r: br, c: bc });
        testBoard[br][bc] = { filled: true, colorIndex };
      }
    }
  }

  const clearRows: number[] = [];
  const clearCols: number[] = [];

  for (let r = 0; r < GRID_SIZE; r++) {
    if (testBoard[r].every((cell) => cell.filled)) {
      clearRows.push(r);
    }
  }
  for (let c = 0; c < GRID_SIZE; c++) {
    let full = true;
    for (let r = 0; r < GRID_SIZE; r++) {
      if (!testBoard[r][c].filled) {
        full = false;
        break;
      }
    }
    if (full) {
      clearCols.push(c);
    }
  }

  return { valid: true, cells, clearRows, clearCols };
}

function pickWeightedShape(pool: PieceShape[]): PieceShape {
  const totalWeight = pool.reduce((sum, p) => sum + p.weight, 0);
  let rand = Math.random() * totalWeight;
  for (const p of pool) {
    rand -= p.weight;
    if (rand <= 0) return p;
  }
  return pool[0];
}

export function countShapeCells(shape: PieceShape): number {
  let count = 0;
  for (const row of shape.matrix) {
    for (const v of row) {
      if (v === 1) count++;
    }
  }
  return count;
}

export interface PlacementQuality {
  isPerfect: boolean;
  isTightRescue: boolean;
  clearedLines: number;
  occupancyBefore: number;
  contactRatio: number;
  validSpotsForShape: number;
}

function countValidSpots(board: BoardGrid, shape: PieceShape): number {
  const rows = shape.matrix.length;
  const cols = shape.matrix[0].length;
  let spots = 0;
  for (let r = 0; r <= GRID_SIZE - rows; r++) {
    for (let c = 0; c <= GRID_SIZE - cols; c++) {
      if (canPlacePiece(board, shape, r, c)) spots++;
    }
  }
  return spots;
}

function countIsolatedHoles(board: BoardGrid): number {
  let holes = 0;
  for (let r = 0; r < GRID_SIZE; r++) {
    for (let c = 0; c < GRID_SIZE; c++) {
      if (board[r][c].filled) continue;
      const up = r === 0 || board[r - 1][c].filled;
      const down = r === GRID_SIZE - 1 || board[r + 1][c].filled;
      const left = c === 0 || board[r][c - 1].filled;
      const right = c === GRID_SIZE - 1 || board[r][c + 1].filled;
      if (up && down && left && right) holes++;
    }
  }
  return holes;
}

export function analyzePlacementQuality(
  board: BoardGrid,
  shape: PieceShape,
  startRow: number,
  startCol: number
): PlacementQuality {
  let filledBefore = 0;
  for (let r = 0; r < GRID_SIZE; r++) {
    for (let c = 0; c < GRID_SIZE; c++) {
      if (board[r][c].filled) filledBefore++;
    }
  }
  const occupancyBefore = filledBefore / (GRID_SIZE * GRID_SIZE);
  const validSpotsForShape = countValidSpots(board, shape);

  const shapeCellSet = new Set<string>();
  const rows = shape.matrix.length;
  const cols = shape.matrix[0].length;
  const testBoard = cloneBoard(board);
  let cellsCount = 0;

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (shape.matrix[r][c] === 1) {
        const br = startRow + r;
        const bc = startCol + c;
        shapeCellSet.add(`${br}-${bc}`);
        testBoard[br][bc] = { filled: true, colorIndex: 0 as BlockColorIndex };
        cellsCount++;
      }
    }
  }

  let externalPerimeter = 0;
  let closedContacts = 0;
  const dirs = [
    [-1, 0],
    [1, 0],
    [0, -1],
    [0, 1],
  ];

  shapeCellSet.forEach((key) => {
    const [rStr, cStr] = key.split('-');
    const br = Number(rStr);
    const bc = Number(cStr);
    for (const [dr, dc] of dirs) {
      const nr = br + dr;
      const nc = bc + dc;
      if (shapeCellSet.has(`${nr}-${nc}`)) continue;
      externalPerimeter++;
      if (nr < 0 || nr >= GRID_SIZE || nc < 0 || nc >= GRID_SIZE || board[nr][nc].filled) {
        closedContacts++;
      }
    }
  });

  const contactRatio = externalPerimeter > 0 ? closedContacts / externalPerimeter : 0;

  let clearedLines = 0;
  for (let r = 0; r < GRID_SIZE; r++) {
    if (testBoard[r].every((cell) => cell.filled)) clearedLines++;
  }
  for (let c = 0; c < GRID_SIZE; c++) {
    let full = true;
    for (let r = 0; r < GRID_SIZE; r++) {
      if (!testBoard[r][c].filled) {
        full = false;
        break;
      }
    }
    if (full) clearedLines++;
  }

  const isTightRescue =
    (occupancyBefore >= 0.36 && validSpotsForShape <= 5) ||
    (occupancyBefore >= 0.42 && contactRatio >= 0.62) ||
    (occupancyBefore >= 0.48 && clearedLines >= 1);

  const isPerfect =
    contactRatio >= 0.99 ||
    (clearedLines >= 1 && contactRatio >= 0.68) ||
    (contactRatio >= 0.85 && cellsCount >= 3) ||
    (validSpotsForShape <= 2 && occupancyBefore >= 0.38);

  return {
    isPerfect,
    isTightRescue,
    clearedLines,
    occupancyBefore,
    contactRatio,
    validSpotsForShape,
  };
}

function simulatePlaceAndEvaluate(
  board: BoardGrid,
  shape: PieceShape,
  startRow: number,
  startCol: number
): { nextBoard: BoardGrid; linesCleared: number; score: number } {
  const nextBoard = cloneBoard(board);
  const rows = shape.matrix.length;
  const cols = shape.matrix[0].length;
  let neighborContacts = 0;
  let edgeContacts = 0;

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (shape.matrix[r][c] === 1) {
        const br = startRow + r;
        const bc = startCol + c;
        nextBoard[br][bc] = { filled: true, colorIndex: 0 as BlockColorIndex };
        if (br === 0 || br === GRID_SIZE - 1) edgeContacts++;
        if (bc === 0 || bc === GRID_SIZE - 1) edgeContacts++;
        const dirs = [
          [-1, 0],
          [1, 0],
          [0, -1],
          [0, 1],
        ];
        for (const [dr, dc] of dirs) {
          const nr = br + dr;
          const nc = bc + dc;
          if (nr >= 0 && nr < GRID_SIZE && nc >= 0 && nc < GRID_SIZE && board[nr][nc].filled) {
            neighborContacts++;
          }
        }
      }
    }
  }

  const clearRows: number[] = [];
  const clearCols: number[] = [];

  for (let r = 0; r < GRID_SIZE; r++) {
    if (nextBoard[r].every((cell) => cell.filled)) {
      clearRows.push(r);
    }
  }
  for (let c = 0; c < GRID_SIZE; c++) {
    let full = true;
    for (let r = 0; r < GRID_SIZE; r++) {
      if (!nextBoard[r][c].filled) {
        full = false;
        break;
      }
    }
    if (full) {
      clearCols.push(c);
    }
  }

  for (const r of clearRows) {
    for (let c = 0; c < GRID_SIZE; c++) {
      nextBoard[r][c] = { filled: false, colorIndex: 0 as BlockColorIndex };
    }
  }
  for (const c of clearCols) {
    for (let r = 0; r < GRID_SIZE; r++) {
      nextBoard[r][c] = { filled: false, colorIndex: 0 as BlockColorIndex };
    }
  }

  let nearCompleteBonus = 0;
  for (let r = 0; r < GRID_SIZE; r++) {
    const cnt = nextBoard[r].filter((cell) => cell.filled).length;
    if (cnt === GRID_SIZE - 1) nearCompleteBonus += 18;
    else if (cnt === GRID_SIZE - 2) nearCompleteBonus += 8;
  }
  for (let c = 0; c < GRID_SIZE; c++) {
    let cnt = 0;
    for (let r = 0; r < GRID_SIZE; r++) {
      if (nextBoard[r][c].filled) cnt++;
    }
    if (cnt === GRID_SIZE - 1) nearCompleteBonus += 18;
    else if (cnt === GRID_SIZE - 2) nearCompleteBonus += 8;
  }

  const holesPenalty = countIsolatedHoles(nextBoard) * 26;
  const linesCleared = clearRows.length + clearCols.length;
  const cells = countShapeCells(shape);
  const score =
    linesCleared * 240 +
    neighborContacts * 7 +
    edgeContacts * 3 +
    cells * 2 +
    nearCompleteBonus -
    holesPenalty;
  return { nextBoard, linesCleared, score };
}

interface ShapeEval {
  shape: PieceShape;
  bestScore: number;
  linesCleared: number;
  bestNextBoard: BoardGrid;
}

function evaluateBestForBoard(board: BoardGrid, shape: PieceShape): ShapeEval | null {
  const rows = shape.matrix.length;
  const cols = shape.matrix[0].length;
  let bestScore = -Infinity;
  let bestLines = 0;
  let bestNextBoard: BoardGrid | null = null;

  for (let r = 0; r <= GRID_SIZE - rows; r++) {
    for (let c = 0; c <= GRID_SIZE - cols; c++) {
      if (!canPlacePiece(board, shape, r, c)) continue;
      const sim = simulatePlaceAndEvaluate(board, shape, r, c);
      if (sim.score > bestScore) {
        bestScore = sim.score;
        bestLines = sim.linesCleared;
        bestNextBoard = sim.nextBoard;
      }
    }
  }

  if (!bestNextBoard) return null;
  return { shape, bestScore, linesCleared: bestLines, bestNextBoard };
}

const BULKY_SHAPE_IDS = new Set([
  'sq3',
  'L3_tl',
  'L3_tr',
  'L3_bl',
  'L3_br',
  'h5',
  'v5',
  'rect2x3',
  'rect3x2',
]);

function pickHelpfulCandidate(board: BoardGrid, occupancy: number): ShapeEval | null {
  const evals: ShapeEval[] = [];
  for (const shape of PIECE_SHAPES) {
    if (occupancy >= 0.22 && BULKY_SHAPE_IDS.has(shape.id)) continue;
    const ev = evaluateBestForBoard(board, shape);
    if (ev) evals.push(ev);
  }
  if (evals.length === 0) {
    for (const shape of PIECE_SHAPES) {
      const ev = evaluateBestForBoard(board, shape);
      if (ev) evals.push(ev);
    }
  }
  if (evals.length === 0) return null;

  // Always favor line-clearing shapes so pieces consistently help the player clear and win
  const clearing = evals.filter((e) => e.linesCleared > 0);
  const pool = clearing.length > 0 ? clearing : evals;

  // Prioritize top-scoring, easy-to-fit compact shapes
  pool.sort((a, b) => b.bestScore - a.bestScore);
  const sliceCount = occupancy >= 0.45 ? 2 : occupancy >= 0.22 ? 3 : 4;
  const topSlice = pool.slice(0, Math.min(pool.length, sliceCount));
  const weights = topSlice.map((e, idx) => {
    const rankBoost = Math.max(1, topSlice.length - idx);
    const cellCount = countShapeCells(e.shape);
    const crowdedBoost = occupancy >= 0.36 && cellCount <= 3 ? 2.1 : 1;
    const dotPenalty = e.shape.id === 'dot' && occupancy < 0.30 ? 0.45 : 1;
    return e.shape.weight * rankBoost * crowdedBoost * dotPenalty;
  });

  const totalW = weights.reduce((s, w) => s + w, 0);
  let rand = Math.random() * totalW;
  for (let i = 0; i < topSlice.length; i++) {
    rand -= weights[i];
    if (rand <= 0) return topSlice[i];
  }
  return topSlice[0];
}

export function generateSmartTray(
  board: BoardGrid,
  neededGems?: GemType[]
): TrayPiece[] {
  let filledCells = 0;
  for (let r = 0; r < GRID_SIZE; r++) {
    for (let c = 0; c < GRID_SIZE; c++) {
      if (board[r][c].filled) filledCells++;
    }
  }
  const occupancy = filledCells / (GRID_SIZE * GRID_SIZE);

  // Deal 3 pieces sequentially so ALL 3 fit together cleanly and help clear lines
  const shapes: PieceShape[] = [];
  let simBoard = cloneBoard(board);

  for (let i = 0; i < 3; i++) {
    let simFilled = 0;
    for (let r = 0; r < GRID_SIZE; r++) {
      for (let c = 0; c < GRID_SIZE; c++) {
        if (simBoard[r][c].filled) simFilled++;
      }
    }
    const simOcc = Math.max(occupancy, simFilled / (GRID_SIZE * GRID_SIZE));
    const candidate = pickHelpfulCandidate(simBoard, simOcc);
    if (candidate) {
      shapes.push(candidate.shape);
      simBoard = candidate.bestNextBoard;
    } else {
      const fallbackPool = PIECE_SHAPES.filter((s) => canShapeFitAnywhere(board, s));
      shapes.push(
        fallbackPool.length > 0 ? pickWeightedShape(fallbackPool) : PIECE_SHAPES[0]
      );
    }
  }

  // Safety guarantee: when board gets moderately full, ensure at least 1 compact (<= 3 cells) piece fits right now
  if (occupancy >= 0.38 && !shapes.some((s) => countShapeCells(s) <= 3 && canShapeFitAnywhere(board, s))) {
    const compactFitting = PIECE_SHAPES.filter(
      (s) => countShapeCells(s) <= 3 && canShapeFitAnywhere(board, s)
    );
    if (compactFitting.length > 0) {
      let largestIdx = 0;
      let maxCells = -1;
      shapes.forEach((s, idx) => {
        const c = countShapeCells(s);
        if (c > maxCells) {
          maxCells = c;
          largestIdx = idx;
        }
      });
      shapes[largestIdx] = pickWeightedShape(compactFitting);
    }
  }

  // Shuffle order so the player enjoys spotting the helpful sequence
  for (let i = shapes.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shapes[i], shapes[j]] = [shapes[j], shapes[i]];
  }

  let guaranteedGemPlaced = false;
  return shapes.map((shape, idx) => {
    let gems: Record<string, GemType> | undefined;

    const shouldAttachGem =
      neededGems &&
      neededGems.length > 0 &&
      (Math.random() < 0.94 || (!guaranteedGemPlaced && idx === shapes.length - 1));

    if (shouldAttachGem && neededGems) {
      const filledCoords: { r: number; c: number }[] = [];
      shape.matrix.forEach((row, r) =>
        row.forEach((v, c) => {
          if (v === 1) filledCoords.push({ r, c });
        })
      );
      if (filledCoords.length > 0) {
        gems = {};
        guaranteedGemPlaced = true;
        const count = filledCoords.length >= 3 && Math.random() < 0.55 ? 2 : 1;
        for (let k = 0; k < count; k++) {
          const pickCoord = filledCoords[Math.floor(Math.random() * filledCoords.length)];
          const gemType = neededGems[Math.floor(Math.random() * neededGems.length)];
          gems[`${pickCoord.r}-${pickCoord.c}`] = gemType;
        }
      }
    }

    return {
      uid: `${Date.now()}-${idx}-${Math.random().toString(36).slice(2, 7)}`,
      shape,
      colorIndex: Math.floor(Math.random() * 7) as BlockColorIndex,
      used: false,
      gems,
    };
  });
}
