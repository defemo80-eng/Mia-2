import { AdventureLevel, BlockColorIndex, BoardGrid, GemType } from '../types/game';
import { createEmptyBoard } from './pieces';

function buildBoardFromPattern(
  pattern: string[],
  gemMap: Record<string, GemType> = {
    D: 'diamond',
    R: 'ruby',
    E: 'emerald',
    S: 'star',
    C: 'crown',
  }
): BoardGrid {
  const board = createEmptyBoard();
  for (let r = 0; r < 8; r++) {
    const rowStr = pattern[r] || '........';
    for (let c = 0; c < 8; c++) {
      const ch = rowStr[c] || '.';
      if (ch !== '.') {
        const gem = gemMap[ch];
        board[r][c] = {
          filled: true,
          colorIndex: ((r + c) % 7) as BlockColorIndex,
          gem,
        };
      }
    }
  }
  return board;
}

const HANDCRAFTED_LEVELS: AdventureLevel[] = [
  {
    level: 1,
    title: 'Primeros Bloques',
    chapter: 'Despertar de Bloques',
    goalType: 'score',
    targetScore: 100,
    startingSkinId: 1,
    initialBoard: buildBoardFromPattern([
      '........',
      '........',
      '..#..#..',
      '..####..',
      '..####..',
      '..#..#..',
      '........',
      '........',
    ]),
  },
  {
    level: 2,
    title: 'Caza de Diamantes',
    chapter: 'Despertar de Bloques',
    goalType: 'gems',
    targetGems: { diamond: 3 },
    startingSkinId: 5,
    initialBoard: buildBoardFromPattern([
      '........',
      '.D....D.',
      '..#..#..',
      '........',
      '........',
      '..#..#..',
      '.D....D.',
      '........',
    ]),
  },
  {
    level: 3,
    title: 'Puente Central',
    chapter: 'Despertar de Bloques',
    goalType: 'score',
    targetScore: 150,
    startingSkinId: 3,
    initialBoard: buildBoardFromPattern([
      '........',
      '........',
      '.######.',
      '........',
      '........',
      '.######.',
      '........',
      '........',
    ]),
  },
  {
    level: 4,
    title: 'Rubíes Escondidos',
    chapter: 'Despertar de Bloques',
    goalType: 'gems',
    targetGems: { ruby: 4 },
    startingSkinId: 9,
    initialBoard: buildBoardFromPattern([
      '..R..R..',
      '........',
      '..####..',
      '........',
      '....R...',
      '..####..',
      '........',
      '.R....R.',
    ]),
  },
  {
    level: 5,
    title: 'Tablero Cruzado',
    chapter: 'Despertar de Bloques',
    goalType: 'score',
    targetScore: 190,
    startingSkinId: 6,
    initialBoard: buildBoardFromPattern([
      '#......#',
      '.#....#.',
      '..#..#..',
      '...##...',
      '...##...',
      '..#..#..',
      '.#....#.',
      '#......#',
    ]),
  },
  {
    level: 6,
    title: 'Cofre de Estrellas',
    chapter: 'Despertar de Bloques',
    goalType: 'gems',
    targetGems: { star: 4, diamond: 2 },
    startingSkinId: 46,
    initialBoard: buildBoardFromPattern([
      '.S....S.',
      '..#..#..',
      '...DD...',
      '........',
      '........',
      '...SS...',
      '..#..#..',
      '.S....S.',
    ]),
  },
  {
    level: 7,
    title: 'Valle Esmeralda',
    chapter: 'Cazador de Gemas',
    goalType: 'gems',
    targetGems: { emerald: 4 },
    startingSkinId: 32,
    initialBoard: buildBoardFromPattern([
      'E......E',
      '.#....#.',
      '..E..E..',
      '...##...',
      '...##...',
      '..E..E..',
      '.#....#.',
      '........',
    ]),
  },
  {
    level: 8,
    title: 'Doble Barrera',
    chapter: 'Cazador de Gemas',
    goalType: 'score',
    targetScore: 240,
    startingSkinId: 16,
    initialBoard: buildBoardFromPattern([
      '........',
      '###..###',
      '#......#',
      '........',
      '........',
      '#......#',
      '###..###',
      '........',
    ]),
  },
  {
    level: 9,
    title: 'Joyas del Bosque',
    chapter: 'Cazador de Gemas',
    goalType: 'gems',
    targetGems: { diamond: 3, emerald: 3 },
    startingSkinId: 42,
    initialBoard: buildBoardFromPattern([
      '..D..E..',
      '.##..##.',
      'E......D',
      '........',
      '........',
      'D......E',
      '.##..##.',
      '..E..D..',
    ]),
  },
  {
    level: 10,
    title: 'Reloj de Arena',
    chapter: 'Cazador de Gemas',
    goalType: 'score',
    targetScore: 290,
    startingSkinId: 24,
    initialBoard: buildBoardFromPattern([
      '.######.',
      '..####..',
      '...##...',
      '........',
      '........',
      '...##...',
      '..####..',
      '.######.',
    ]),
  },
  {
    level: 11,
    title: 'Coronas Reales',
    chapter: 'Cazador de Gemas',
    goalType: 'gems',
    targetGems: { crown: 3, ruby: 3 },
    startingSkinId: 47,
    initialBoard: buildBoardFromPattern([
      'C......C',
      '.R....R.',
      '..####..',
      '........',
      '........',
      '..####..',
      '.R....R.',
      'C......C',
    ]),
  },
  {
    level: 12,
    title: 'Muro Rubí',
    chapter: 'Cazador de Gemas',
    goalType: 'score',
    targetScore: 340,
    startingSkinId: 25,
    initialBoard: buildBoardFromPattern([
      '#..##..#',
      '........',
      '.##..##.',
      '...##...',
      '...##...',
      '.##..##.',
      '........',
      '#..##..#',
    ]),
  },
  {
    level: 13,
    title: 'Islas Flotantes',
    chapter: 'Laberinto Táctico',
    goalType: 'gems',
    targetGems: { diamond: 4, star: 4 },
    startingSkinId: 30,
    initialBoard: buildBoardFromPattern([
      '.D....S.',
      '.##..##.',
      '........',
      '..S..D..',
      '..D..S..',
      '........',
      '.##..##.',
      '.S....D.',
    ]),
  },
  {
    level: 14,
    title: 'Ajedrez Neón',
    chapter: 'Laberinto Táctico',
    goalType: 'score',
    targetScore: 380,
    startingSkinId: 31,
    initialBoard: buildBoardFromPattern([
      '#.#..#.#',
      '.#....#.',
      '#......#',
      '........',
      '........',
      '#......#',
      '.#....#.',
      '#.#..#.#',
    ]),
  },
  {
    level: 15,
    title: 'Tríada Preciosa',
    chapter: 'Laberinto Táctico',
    goalType: 'gems',
    targetGems: { ruby: 3, emerald: 3, diamond: 3 },
    startingSkinId: 34,
    initialBoard: buildBoardFromPattern([
      'R..DD..E',
      '.#....#.',
      'E..##..R',
      '........',
      '........',
      'R..##..E',
      '.#....#.',
      'E..DD..R',
    ]),
  },
  {
    level: 16,
    title: 'Fortaleza Galáctica',
    chapter: 'Laberinto Táctico',
    goalType: 'score',
    targetScore: 420,
    startingSkinId: 92,
    initialBoard: buildBoardFromPattern([
      '###..###',
      '#......#',
      '#..##..#',
      '........',
      '........',
      '#..##..#',
      '#......#',
      '###..###',
    ]),
  },
  {
    level: 17,
    title: 'Constelación',
    chapter: 'Laberinto Táctico',
    goalType: 'gems',
    targetGems: { star: 5, crown: 2 },
    startingSkinId: 91,
    initialBoard: buildBoardFromPattern([
      'S..C...S',
      '..#..#..',
      'S......S',
      '...##...',
      '...##...',
      'S......S',
      '..#..#..',
      'S...C..S',
    ]),
  },
  {
    level: 18,
    title: 'Torbellino',
    chapter: 'Laberinto Táctico',
    goalType: 'score',
    targetScore: 460,
    startingSkinId: 50,
    initialBoard: buildBoardFromPattern([
      '#####...',
      '#.......',
      '#..###..',
      '#..#....',
      '....#..#',
      '..###..#',
      '.......#',
      '...#####',
    ]),
  },
  {
    level: 19,
    title: 'Fiebre de Combos',
    chapter: 'Tormenta de Combos',
    goalType: 'score',
    targetScore: 500,
    startingSkinId: 93,
    initialBoard: buildBoardFromPattern([
      '##....##',
      '........',
      '..####..',
      '..#..#..',
      '..#..#..',
      '..####..',
      '........',
      '##....##',
    ]),
  },
  {
    level: 20,
    title: 'Tesoro del Océano',
    chapter: 'Tormenta de Combos',
    goalType: 'gems',
    targetGems: { diamond: 4, crown: 3 },
    startingSkinId: 43,
    initialBoard: buildBoardFromPattern([
      'D.C..C.D',
      '.#....#.',
      'D..##..D',
      '........',
      '........',
      'D..##..D',
      '.#....#.',
      'C..DD..C',
    ]),
  },
  {
    level: 21,
    title: 'Panal Dorado',
    chapter: 'Tormenta de Combos',
    goalType: 'score',
    targetScore: 540,
    startingSkinId: 54,
    initialBoard: buildBoardFromPattern([
      '.##..##.',
      '#......#',
      '.#.##.#.',
      '........',
      '........',
      '.#.##.#.',
      '#......#',
      '.##..##.',
    ]),
  },
  {
    level: 22,
    title: 'Cámara de Rubíes',
    chapter: 'Tormenta de Combos',
    goalType: 'gems',
    targetGems: { ruby: 5, star: 3 },
    startingSkinId: 89,
    initialBoard: buildBoardFromPattern([
      'R..SS..R',
      '.##..##.',
      'R......R',
      '..#..#..',
      '..#..#..',
      'R......R',
      '.##..##.',
      'R..SS..R',
    ]),
  },
  {
    level: 23,
    title: 'Eclipse Total',
    chapter: 'Tormenta de Combos',
    goalType: 'score',
    targetScore: 580,
    startingSkinId: 96,
    initialBoard: buildBoardFromPattern([
      '..####..',
      '.#....#.',
      '#......#',
      '#..##..#',
      '#..##..#',
      '#......#',
      '.#....#.',
      '..####..',
    ]),
  },
  {
    level: 24,
    title: 'Corona Suprema',
    chapter: 'Maestro de Bloocks Dash',
    goalType: 'gems',
    targetGems: { crown: 4, diamond: 4 },
    startingSkinId: 100,
    initialBoard: buildBoardFromPattern([
      'C..DD..C',
      '.#....#.',
      'D.C..C.D',
      '...##...',
      '...##...',
      'D.C..C.D',
      '.#....#.',
      'C..DD..C',
    ]),
  },
];

export const TOTAL_ADVENTURE_LEVELS = 30;

export function getAdventureLevel(levelNum: number): AdventureLevel {
  const existing = HANDCRAFTED_LEVELS.find((l) => l.level === levelNum);
  if (existing) {
    return {
      ...existing,
      initialBoard: existing.initialBoard.map((row) => row.map((c) => ({ ...c }))),
    };
  }

  // Procedural balanced levels 25..30+
  const isGemLevel = levelNum % 2 === 0;
  const board = createEmptyBoard();
  const seed = levelNum * 137;
  const gemTypes: GemType[] = ['diamond', 'ruby', 'emerald', 'star', 'crown'];
  const targetGems: Partial<Record<GemType, number>> = {};

  const numObstacles = Math.min(20, 10 + (levelNum - 24) * 2);
  for (let i = 0; i < numObstacles; i++) {
    const r = (seed + i * 11) % 8;
    const c = (seed + i * 29) % 8;
    if (!board[r][c].filled) {
      const assignGem = isGemLevel && i < 6;
      const g = assignGem ? gemTypes[i % 3] : undefined;
      if (g) {
        targetGems[g] = (targetGems[g] || 0) + 1;
      }
      board[r][c] = {
        filled: true,
        colorIndex: ((r + c + levelNum) % 7) as BlockColorIndex,
        gem: g,
      };
    }
  }

  return {
    level: levelNum,
    title: isGemLevel ? `Búsqueda Maestra ${levelNum}` : `Desafío Supremo ${levelNum}`,
    chapter: 'Maestro de Bloocks Dash',
    goalType: isGemLevel ? 'gems' : 'score',
    targetScore: isGemLevel ? undefined : 580 + (levelNum - 24) * 60,
    targetGems: isGemLevel ? targetGems : undefined,
    startingSkinId: ((levelNum * 7) % 100) + 1,
    initialBoard: board,
  };
}
