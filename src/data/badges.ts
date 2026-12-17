export interface BadgeDefinition {
  id: number;
  name: string;
  pointsRequired: number;
  pointsLabel: string;
  tier: string;
  primaryColor: string;
  secondaryColor: string;
  rimColor: string;
  style: 'metal' | 'stone' | 'gem' | 'cosmic' | 'supreme';
}

export function formatBadgePoints(pts: number): string {
  if (pts >= 1_000_000_000_000) return '1 BILLÓN';
  return pts.toLocaleString('es-ES');
}

interface RawBadgeSpec {
  id: number;
  name: string;
  points: number;
  c1: string;
  c2: string;
  rim: string;
  style: BadgeDefinition['style'];
}

const RAW_BADGES: RawBadgeSpec[] = [
  // 1-10: Metales Base
  { id: 1, name: 'Aluminio', points: 1_000, c1: '#e2e8f0', c2: '#94a3b8', rim: '#f8fafc', style: 'metal' },
  { id: 2, name: 'Hierro', points: 5_000, c1: '#9ca3af', c2: '#4b5563', rim: '#d1d5db', style: 'metal' },
  { id: 3, name: 'Acero', points: 18_000, c1: '#cbd5e1', c2: '#475569', rim: '#e2e8f0', style: 'metal' },
  { id: 4, name: 'Cobre', points: 25_000, c1: '#ea8c55', c2: '#9a3412', rim: '#fdba74', style: 'metal' },
  { id: 5, name: 'Bronce', points: 50_000, c1: '#d97706', c2: '#78350f', rim: '#fcd34d', style: 'metal' },
  { id: 6, name: 'Latón', points: 100_000, c1: '#eab308', c2: '#854d0e', rim: '#fef08a', style: 'metal' },
  { id: 7, name: 'Zinc', points: 250_000, c1: '#a1a1aa', c2: '#52525b', rim: '#e4e4e7', style: 'metal' },
  { id: 8, name: 'Níquel', points: 360_000, c1: '#e7e5e4', c2: '#78716c', rim: '#fafaf9', style: 'metal' },
  { id: 9, name: 'Estaño', points: 790_000, c1: '#d6d3d1', c2: '#57534e', rim: '#f5f5f4', style: 'metal' },
  { id: 10, name: 'Plomo', points: 1_000_000, c1: '#64748b', c2: '#1e293b', rim: '#94a3b8', style: 'metal' },

  // 11-20: Rocas y Cuarzos
  { id: 11, name: 'Carbón', points: 2_000_000, c1: '#3f3f46', c2: '#09090b', rim: '#71717a', style: 'stone' },
  { id: 12, name: 'Grafito', points: 3_000_000, c1: '#52525b', c2: '#18181b', rim: '#a1a1aa', style: 'stone' },
  { id: 13, name: 'Arcilla', points: 4_000_000, c1: '#c26d4a', c2: '#7c2d12', rim: '#fdba74', style: 'stone' },
  { id: 14, name: 'Arenisca', points: 5_000_000, c1: '#d6a36e', c2: '#92400e', rim: '#fde68a', style: 'stone' },
  { id: 15, name: 'Granito', points: 6_000_000, c1: '#94a3b8', c2: '#334155', rim: '#cbd5e1', style: 'stone' },
  { id: 16, name: 'Mármol', points: 7_000_000, c1: '#f8fafc', c2: '#cbd5e1', rim: '#ffffff', style: 'stone' },
  { id: 17, name: 'Pizarra', points: 8_000_000, c1: '#475569', c2: '#0f172a', rim: '#94a3b8', style: 'stone' },
  { id: 18, name: 'Basalto', points: 9_500_000, c1: '#334155', c2: '#020617', rim: '#64748b', style: 'stone' },
  { id: 19, name: 'Cuarzo Blanco', points: 11_000_000, c1: '#ffffff', c2: '#bae6fd', rim: '#ffffff', style: 'gem' },
  { id: 20, name: 'Cuarzo Rosa', points: 12_000_000, c1: '#fbcfe8', c2: '#ec4899', rim: '#fce7f3', style: 'gem' },

  // 21-30: Minerales Semipreciosos
  { id: 21, name: 'Obsidiana', points: 15_000_000, c1: '#312e81', c2: '#09090b', rim: '#818cf8', style: 'stone' },
  { id: 22, name: 'Ágata', points: 18_000_000, c1: '#fb923c', c2: '#c2410c', rim: '#fed7aa', style: 'stone' },
  { id: 23, name: 'Jaspe', points: 20_000_000, c1: '#dc2626', c2: '#7f1d1d', rim: '#fca5a5', style: 'stone' },
  { id: 24, name: 'Ónix', points: 22_000_000, c1: '#27272a', c2: '#000000', rim: '#71717a', style: 'stone' },
  { id: 25, name: 'Malaquita', points: 25_000_000, c1: '#10b981', c2: '#064e3b', rim: '#6ee7b7', style: 'stone' },
  { id: 26, name: 'Lapislázuli', points: 28_000_000, c1: '#2563eb', c2: '#1e1b4b', rim: '#93c5fd', style: 'stone' },
  { id: 27, name: 'Turquesa', points: 30_000_000, c1: '#2dd4bf', c2: '#0f766e', rim: '#99f6e4', style: 'stone' },
  { id: 28, name: 'Amatista', points: 35_000_000, c1: '#a855f7', c2: '#581c87', rim: '#e9d5ff', style: 'gem' },
  { id: 29, name: 'Citrino', points: 40_000_000, c1: '#facc15', c2: '#b45309', rim: '#fef08a', style: 'gem' },
  { id: 30, name: 'Aguamarina', points: 45_000_000, c1: '#67e8f9', c2: '#0284c7', rim: '#cffafe', style: 'gem' },

  // 31-40: Gemas y Metales Nobles
  { id: 31, name: 'Peridoto', points: 50_000_000, c1: '#a3e635', c2: '#3f6212', rim: '#ecfccb', style: 'gem' },
  { id: 32, name: 'Granate', points: 55_000_000, c1: '#e11d48', c2: '#4c0519', rim: '#fda4af', style: 'gem' },
  { id: 33, name: 'Topacio', points: 60_000_000, c1: '#38bdf8', c2: '#0369a1', rim: '#bae6fd', style: 'gem' },
  { id: 34, name: 'Ópalo', points: 65_000_000, c1: '#f0abfc', c2: '#38bdf8', rim: '#ffffff', style: 'gem' },
  { id: 35, name: 'Jade', points: 70_000_000, c1: '#22c55e', c2: '#14532d', rim: '#86efac', style: 'gem' },
  { id: 36, name: 'Cromo', points: 75_000_000, c1: '#f1f5f9', c2: '#64748b', rim: '#ffffff', style: 'metal' },
  { id: 37, name: 'Titanio', points: 80_000_000, c1: '#cbd5e1', c2: '#334155', rim: '#f8fafc', style: 'metal' },
  { id: 38, name: 'Tungsteno', points: 85_000_000, c1: '#64748b', c2: '#0f172a', rim: '#94a3b8', style: 'metal' },
  { id: 39, name: 'Cobalto', points: 90_000_000, c1: '#3b82f6', c2: '#1e3a8a', rim: '#93c5fd', style: 'metal' },
  { id: 40, name: 'Plata', points: 100_000_000, c1: '#f8fafc', c2: '#94a3b8', rim: '#ffffff', style: 'metal' },

  // 41-50: Zafiros y Aleaciones Raras
  { id: 41, name: 'Plata Esterlina', points: 110_000_000, c1: '#ffffff', c2: '#64748b', rim: '#f1f5f9', style: 'metal' },
  { id: 42, name: 'Electrum', points: 120_000_000, c1: '#fde047', c2: '#a16207', rim: '#fef9c3', style: 'metal' },
  { id: 43, name: 'Zafiro Blanco', points: 130_000_000, c1: '#ffffff', c2: '#93c5fd', rim: '#ffffff', style: 'gem' },
  { id: 44, name: 'Zafiro Amarillo', points: 140_000_000, c1: '#fde047', c2: '#ca8a04', rim: '#fef9c3', style: 'gem' },
  { id: 45, name: 'Zafiro Rosa', points: 150_000_000, c1: '#f472b6', c2: '#be185d', rim: '#fbcfe8', style: 'gem' },
  { id: 46, name: 'Zafiro Azul', points: 160_000_000, c1: '#3b82f6', c2: '#1d4ed8', rim: '#93c5fd', style: 'gem' },
  { id: 47, name: 'Espinela Roja', points: 170_000_000, c1: '#ef4444', c2: '#991b1b', rim: '#fecaca', style: 'gem' },
  { id: 48, name: 'Turmalina', points: 180_000_000, c1: '#ec4899', c2: '#10b981', rim: '#f9a8d4', style: 'gem' },
  { id: 49, name: 'Tanzanita', points: 190_000_000, c1: '#6366f1', c2: '#312e81', rim: '#c7d2fe', style: 'gem' },
  { id: 50, name: 'Alejandrita', points: 200_000_000, c1: '#2dd4bf', c2: '#7e22ce', rim: '#a5f3fc', style: 'gem' },

  // 51-60: Esmeraldas, Rubíes y Oro
  { id: 51, name: 'Esmeralda', points: 220_000_000, c1: '#34d399', c2: '#047857', rim: '#a7f3d0', style: 'gem' },
  { id: 52, name: 'Esmeralda Imperial', points: 240_000_000, c1: '#10b981', c2: '#022c22', rim: '#6ee7b7', style: 'gem' },
  { id: 53, name: 'Rubí', points: 260_000_000, c1: '#f43f5e', c2: '#9f1239', rim: '#fecdd3', style: 'gem' },
  { id: 54, name: 'Rubí Sangre', points: 280_000_000, c1: '#dc2626', c2: '#450a0a', rim: '#fca5a5', style: 'gem' },
  { id: 55, name: 'Oro Blanco', points: 300_000_000, c1: '#f8fafc', c2: '#cbd5e1', rim: '#ffffff', style: 'metal' },
  { id: 56, name: 'Oro Rosa', points: 325_000_000, c1: '#fda4af', c2: '#be123c', rim: '#ffe4e6', style: 'metal' },
  { id: 57, name: 'Oro Amarillo', points: 350_000_000, c1: '#fde047', c2: '#ca8a04', rim: '#fef9c3', style: 'metal' },
  { id: 58, name: 'Oro Puro 24K', points: 375_000_000, c1: '#facc15', c2: '#a16207', rim: '#fef08a', style: 'metal' },
  { id: 59, name: 'Oro Imperial', points: 400_000_000, c1: '#fbbf24', c2: '#78350f', rim: '#fef3c7', style: 'metal' },
  { id: 60, name: 'Platino', points: 500_000_000, c1: '#e2e8f0', c2: '#475569', rim: '#ffffff', style: 'metal' },

  // 61-70: Grupo del Platino y Diamantes
  { id: 61, name: 'Platino Puro', points: 520_000_000, c1: '#f8fafc', c2: '#64748b', rim: '#ffffff', style: 'metal' },
  { id: 62, name: 'Rutenio', points: 540_000_000, c1: '#94a3b8', c2: '#1e293b', rim: '#e2e8f0', style: 'metal' },
  { id: 63, name: 'Paladio', points: 560_000_000, c1: '#cbd5e1', c2: '#475569', rim: '#f8fafc', style: 'metal' },
  { id: 64, name: 'Osmio', points: 580_000_000, c1: '#60a5fa', c2: '#1e3a8a', rim: '#bfdbfe', style: 'metal' },
  { id: 65, name: 'Iridio', points: 600_000_000, c1: '#e2e8f0', c2: '#334155', rim: '#ffffff', style: 'metal' },
  { id: 66, name: 'Diamante', points: 650_000_000, c1: '#e0f2fe', c2: '#38bdf8', rim: '#ffffff', style: 'gem' },
  { id: 67, name: 'Diamante Negro', points: 700_000_000, c1: '#334155', c2: '#020617', rim: '#94a3b8', style: 'gem' },
  { id: 68, name: 'Diamante Amarillo', points: 750_000_000, c1: '#fef08a', c2: '#eab308', rim: '#ffffff', style: 'gem' },
  { id: 69, name: 'Diamante Rosa', points: 800_000_000, c1: '#fbcfe8', c2: '#db2777', rim: '#ffffff', style: 'gem' },
  { id: 70, name: 'Diamante Azul', points: 900_000_000, c1: '#7dd3fc', c2: '#1d4ed8', rim: '#ffffff', style: 'gem' },

  // 71-80: Gemas Ultra-Raras
  { id: 71, name: 'Diamante Verde', points: 1_000_000_000, c1: '#86efac', c2: '#15803d', rim: '#ffffff', style: 'gem' },
  { id: 72, name: 'Diamante Rojo', points: 2_000_000_000, c1: '#fda4af', c2: '#b91c1c', rim: '#ffffff', style: 'gem' },
  { id: 73, name: 'Benitoíta', points: 3_000_000_000, c1: '#60a5fa', c2: '#1e3a8a', rim: '#dbeafe', style: 'gem' },
  { id: 74, name: 'Taaffeíta', points: 4_000_000_000, c1: '#d8b4fe', c2: '#7e22ce', rim: '#f3e8ff', style: 'gem' },
  { id: 75, name: 'Musgravita', points: 5_000_000_000, c1: '#a855f7', c2: '#3b0764', rim: '#e9d5ff', style: 'gem' },
  { id: 76, name: 'Grandidierita', points: 6_000_000_000, c1: '#2dd4bf', c2: '#065f46', rim: '#99f6e4', style: 'gem' },
  { id: 77, name: 'Serendibita', points: 7_000_000_000, c1: '#22d3ee', c2: '#0f172a', rim: '#a5f3fc', style: 'gem' },
  { id: 78, name: 'Jeremejevita', points: 8_000_000_000, c1: '#93c5fd', c2: '#1d4ed8', rim: '#eff6ff', style: 'gem' },
  { id: 79, name: 'Painita', points: 9_000_000_000, c1: '#ea580c', c2: '#450a0a', rim: '#fed7aa', style: 'gem' },
  { id: 80, name: 'Jadeíta Imperial', points: 10_000_000_000, c1: '#4ade80', c2: '#064e3b', rim: '#bbf7d0', style: 'gem' },

  // 81-90: Reliquias Galácticas
  { id: 81, name: 'Ópalo Negro', points: 15_000_000_000, c1: '#38bdf8', c2: '#090d16', rim: '#f472b6', style: 'cosmic' },
  { id: 82, name: 'Berilo Rojo', points: 20_000_000_000, c1: '#f43f5e', c2: '#7f1d1d', rim: '#fecdd3', style: 'gem' },
  { id: 83, name: 'Escandio', points: 30_000_000_000, c1: '#cbd5e1', c2: '#334155', rim: '#f8fafc', style: 'metal' },
  { id: 84, name: 'Lutecio', points: 40_000_000_000, c1: '#e2e8f0', c2: '#475569', rim: '#ffffff', style: 'metal' },
  { id: 85, name: 'Renio', points: 50_000_000_000, c1: '#94a3b8', c2: '#1e293b', rim: '#cbd5e1', style: 'metal' },
  { id: 86, name: 'Meteorito Gibeon', points: 60_000_000_000, c1: '#78716c', c2: '#1c1917', rim: '#d6d3d1', style: 'cosmic' },
  { id: 87, name: 'Moldavita', points: 70_000_000_000, c1: '#4ade80', c2: '#14532d', rim: '#bbf7d0', style: 'cosmic' },
  { id: 88, name: 'Vidrio Libio', points: 80_000_000_000, c1: '#fde047', c2: '#a16207', rim: '#fef9c3', style: 'cosmic' },
  { id: 89, name: 'Polvo Lunar', points: 100_000_000_000, c1: '#cbd5e1', c2: '#334155', rim: '#f1f5f9', style: 'cosmic' },
  { id: 90, name: 'Roca Lunar', points: 120_000_000_000, c1: '#94a3b8', c2: '#1e293b', rim: '#e2e8f0', style: 'cosmic' },

  // 91-100: Rango Cósmico & Rodio Supremo
  { id: 91, name: 'Roca Marciana', points: 150_000_000_000, c1: '#f97316', c2: '#7c2d12', rim: '#fdba74', style: 'cosmic' },
  { id: 92, name: 'Plutonio', points: 200_000_000_000, c1: '#fde047', c2: '#713f12', rim: '#fef08a', style: 'cosmic' },
  { id: 93, name: 'Californio', points: 300_000_000_000, c1: '#fbbf24', c2: '#92400e', rim: '#fef3c7', style: 'cosmic' },
  { id: 94, name: 'Francio', points: 400_000_000_000, c1: '#fb923c', c2: '#7c2d12', rim: '#fed7aa', style: 'cosmic' },
  { id: 95, name: 'Astato', points: 500_000_000_000, c1: '#c084fc', c2: '#4c1d95', rim: '#f3e8ff', style: 'cosmic' },
  { id: 96, name: 'Antimateria', points: 600_000_000_000, c1: '#e879f9', c2: '#1e1b4b', rim: '#f5d0fe', style: 'cosmic' },
  { id: 97, name: 'Estrella de Neutrones', points: 700_000_000_000, c1: '#38bdf8', c2: '#0f172a', rim: '#ffffff', style: 'cosmic' },
  { id: 98, name: 'Rodio Negro', points: 800_000_000_000, c1: '#475569', c2: '#020617', rim: '#cbd5e1', style: 'cosmic' },
  { id: 99, name: 'Rodio Blanco', points: 900_000_000_000, c1: '#ffffff', c2: '#94a3b8', rim: '#ffffff', style: 'cosmic' },
  { id: 100, name: 'Rodio Supremo', points: 1_000_000_000_000, c1: '#67e8f9', c2: '#a855f7', rim: '#fde047', style: 'supreme' },
];

function getTierName(id: number): string {
  if (id <= 10) return '1-10 · Metales Base';
  if (id <= 20) return '11-20 · Rocas y Cuarzos';
  if (id <= 30) return '21-30 · Minerales Preciosos';
  if (id <= 40) return '31-40 · Gemas y Metales Nobles';
  if (id <= 50) return '41-50 · Zafiros Reales';
  if (id <= 60) return '51-60 · Rubíes y Oro Puro';
  if (id <= 70) return '61-70 · Platino y Diamantes';
  if (id <= 80) return '71-80 · Gemas Legendarias';
  if (id <= 90) return '81-90 · Reliquias Espaciales';
  return '91-100 · Rodio Supremo';
}

export const BADGES: BadgeDefinition[] = RAW_BADGES.map((b) => ({
  id: b.id,
  name: b.name,
  pointsRequired: b.points,
  pointsLabel: formatBadgePoints(b.points),
  tier: getTierName(b.id),
  primaryColor: b.c1,
  secondaryColor: b.c2,
  rimColor: b.rim,
  style: b.style,
}));

export function getBadgeById(id: number): BadgeDefinition {
  return BADGES.find((b) => b.id === id) || BADGES[0];
}
