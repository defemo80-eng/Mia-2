import React, { useEffect, useImperativeHandle, useRef, forwardRef } from 'react';
import { SkinMaterial } from '../data/skins';

export interface ClearBurstCell {
  row: number;
  col: number;
  color: string;
  highlightColor: string;
  shadowColor: string;
}

export interface CanvasClearBurstPayload {
  boardRect: DOMRect;
  rows: number[];
  cols: number[];
  cells: ClearBurstCell[];
  accentColor: string;
  combo: number;
  isAllClear: boolean;
  material?: SkinMaterial;
}

export interface CanvasSkinShiftPayload {
  boardRect: DOMRect;
  accentColor: string;
}

export interface CanvasEffectsHandle {
  triggerClearBurst: (payload: CanvasClearBurstPayload) => void;
  triggerSkinShift: (payload: CanvasSkinShiftPayload) => void;
  triggerPlacementDust: (boardRect: DOMRect, cells: { r: number; c: number; color: string }[]) => void;
}

interface ShardParticle {
  kind: 'cube' | 'spark' | 'star' | 'thumb' | 'confetti';
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  highlight: string;
  shadow: string;
  rot: number;
  vRot: number;
  alpha: number;
  life: number;
  maxLife: number;
  gravity: number;
}

interface ShockRing {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  color: string;
  life: number;
  maxLife: number;
  lineWidth: number;
}

interface SweepBeam {
  axis: 'row' | 'col';
  x: number;
  y: number;
  length: number;
  thickness: number;
  color: string;
  rainbow: boolean;
  life: number;
  maxLife: number;
}

export const CanvasEffects = forwardRef<CanvasEffectsHandle>((_, ref) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const shardsRef = useRef<ShardParticle[]>([]);
  const ringsRef = useRef<ShockRing[]>([]);
  const beamsRef = useRef<SweepBeam[]>([]);
  const rafRef = useRef<number | null>(null);
  const lastTimeRef = useRef<number>(0);

  const ensureRunning = () => {
    if (rafRef.current !== null) return;
    lastTimeRef.current = performance.now();

    const step = (now: number) => {
      const dt = Math.min(0.035, Math.max(0.004, (now - lastTimeRef.current) / 1000));
      lastTimeRef.current = now;

      const canvas = canvasRef.current;
      if (!canvas) {
        rafRef.current = null;
        return;
      }

      const dpr = window.devicePixelRatio || 1;
      const w = window.innerWidth;
      const h = window.innerHeight;
      if (canvas.width !== Math.floor(w * dpr) || canvas.height !== Math.floor(h * dpr)) {
        canvas.width = Math.floor(w * dpr);
        canvas.height = Math.floor(h * dpr);
      }

      const ctx = canvas.getContext('2d');
      if (!ctx) {
        rafRef.current = null;
        return;
      }

      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, w, h);

      // 1. Directional paint/energy sweep beams across cleared lines
      const nextBeams: SweepBeam[] = [];
      for (const b of beamsRef.current) {
        b.life += dt;
        if (b.life >= b.maxLife) continue;
        const p = b.life / b.maxLife;
        const ease = 1 - Math.pow(1 - Math.min(1, p * 1.45), 3);
        const alpha = p < 0.2 ? p / 0.2 : Math.max(0, 1 - (p - 0.2) / 0.8);

        ctx.save();
        ctx.globalAlpha = alpha * 0.92;
        if (b.axis === 'row') {
          const curW = b.length * ease;
          const grad = ctx.createLinearGradient(b.x, b.y, b.x + curW, b.y);
          if (b.rainbow) {
            grad.addColorStop(0, 'rgba(255,59,107,0.1)');
            grad.addColorStop(0.25, '#fde047');
            grad.addColorStop(0.5, '#4ade80');
            grad.addColorStop(0.75, '#38bdf8');
            grad.addColorStop(1, '#ffffff');
          } else {
            grad.addColorStop(0, 'rgba(255,255,255,0.05)');
            grad.addColorStop(0.65, b.color);
            grad.addColorStop(1, '#ffffff');
          }
          ctx.fillStyle = grad;
          ctx.shadowColor = b.rainbow ? '#fde047' : b.color;
          ctx.shadowBlur = 18;
          ctx.beginPath();
          ctx.roundRect(b.x, b.y - b.thickness / 2, curW, b.thickness, 6);
          ctx.fill();

          // Leading brush tip flare
          ctx.fillStyle = '#ffffff';
          ctx.beginPath();
          ctx.arc(b.x + curW, b.y, b.thickness * 0.55, 0, Math.PI * 2);
          ctx.fill();
        } else {
          const curH = b.length * ease;
          const grad = ctx.createLinearGradient(b.x, b.y, b.x, b.y + curH);
          if (b.rainbow) {
            grad.addColorStop(0, 'rgba(255,59,107,0.1)');
            grad.addColorStop(0.25, '#fde047');
            grad.addColorStop(0.5, '#4ade80');
            grad.addColorStop(0.75, '#38bdf8');
            grad.addColorStop(1, '#ffffff');
          } else {
            grad.addColorStop(0, 'rgba(255,255,255,0.05)');
            grad.addColorStop(0.65, b.color);
            grad.addColorStop(1, '#ffffff');
          }
          ctx.fillStyle = grad;
          ctx.shadowColor = b.rainbow ? '#fde047' : b.color;
          ctx.shadowBlur = 18;
          ctx.beginPath();
          ctx.roundRect(b.x - b.thickness / 2, b.y, b.thickness, curH, 6);
          ctx.fill();

          ctx.fillStyle = '#ffffff';
          ctx.beginPath();
          ctx.arc(b.x, b.y + curH, b.thickness * 0.55, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
        nextBeams.push(b);
      }
      beamsRef.current = nextBeams;

      // 2. Glowing shockwave halos (Video 1 00:08 & 00:15)
      const nextRings: ShockRing[] = [];
      for (const r of ringsRef.current) {
        r.life += dt;
        if (r.life >= r.maxLife) continue;
        const p = r.life / r.maxLife;
        const ease = 1 - Math.pow(1 - p, 3);
        const curR = r.radius + (r.maxRadius - r.radius) * ease;
        const alpha = Math.max(0, 1 - p);

        ctx.save();
        ctx.globalAlpha = alpha * 0.85;
        ctx.strokeStyle = r.color;
        ctx.lineWidth = Math.max(1.5, r.lineWidth * (1 - p * 0.7));
        ctx.shadowColor = r.color;
        ctx.shadowBlur = 22;
        ctx.beginPath();
        ctx.arc(r.x, r.y, curR, 0, Math.PI * 2);
        ctx.stroke();

        // Soft glowing inner orb
        const orbGrad = ctx.createRadialGradient(r.x, r.y, 0, r.x, r.y, curR * 0.85);
        orbGrad.addColorStop(0, `${r.color}44`);
        orbGrad.addColorStop(1, 'transparent');
        ctx.fillStyle = orbGrad;
        ctx.beginPath();
        ctx.arc(r.x, r.y, curR * 0.85, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        nextRings.push(r);
      }
      ringsRef.current = nextRings;

      // 3. 3D Cube shards, sparkles, stars & flying thumbs-up particles with gravity
      const nextShards: ShardParticle[] = [];
      for (const s of shardsRef.current) {
        s.life += dt;
        if (s.life >= s.maxLife) continue;

        s.vy += s.gravity * dt;
        s.vx *= 0.985;
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        s.rot += s.vRot * dt;

        const p = s.life / s.maxLife;
        const fade = p > 0.68 ? 1 - (p - 0.68) / 0.32 : 1;

        ctx.save();
        ctx.globalAlpha = Math.max(0, s.alpha * fade);
        ctx.translate(s.x, s.y);
        ctx.rotate(s.rot);

        if (s.kind === 'cube') {
          const half = s.size / 2;
          // Base square
          ctx.fillStyle = s.color;
          ctx.beginPath();
          ctx.roundRect(-half, -half, s.size, s.size, 2);
          ctx.fill();
          // Top-left 3D bevel highlight
          ctx.fillStyle = s.highlight;
          ctx.beginPath();
          ctx.moveTo(-half, -half);
          ctx.lineTo(half, -half);
          ctx.lineTo(half * 0.55, -half * 0.55);
          ctx.lineTo(-half * 0.55, -half * 0.55);
          ctx.lineTo(-half * 0.55, half * 0.55);
          ctx.lineTo(-half, half);
          ctx.closePath();
          ctx.fill();
          // Bottom-right 3D bevel shadow
          ctx.fillStyle = s.shadow;
          ctx.beginPath();
          ctx.moveTo(half, half);
          ctx.lineTo(-half, half);
          ctx.lineTo(-half * 0.55, half * 0.55);
          ctx.lineTo(half * 0.55, half * 0.55);
          ctx.lineTo(half * 0.55, -half * 0.55);
          ctx.lineTo(half, -half);
          ctx.closePath();
          ctx.fill();
        } else if (s.kind === 'star') {
          const rOuter = s.size * 0.62;
          const rInner = rOuter * 0.38;
          ctx.fillStyle = s.color;
          ctx.shadowColor = '#ffffff';
          ctx.shadowBlur = 8;
          ctx.beginPath();
          for (let i = 0; i < 8; i++) {
            const ang = (i * Math.PI) / 4;
            const rad = i % 2 === 0 ? rOuter : rInner;
            const px = Math.cos(ang) * rad;
            const py = Math.sin(ang) * rad;
            if (i === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
          }
          ctx.closePath();
          ctx.fill();
        } else if (s.kind === 'thumb') {
          // Glossy blue/gold combo badge thumbs-up emblem (Video 1 00:31)
          const r = s.size * 0.55;
          ctx.fillStyle = '#2563eb';
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = 2;
          ctx.shadowColor = '#38bdf8';
          ctx.shadowBlur = 12;
          ctx.beginPath();
          ctx.roundRect(-r, -r, r * 2, r * 2, 6);
          ctx.fill();
          ctx.stroke();

          ctx.fillStyle = '#ffffff';
          ctx.font = `bold ${Math.round(s.size * 0.65)}px sans-serif`;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText('👍', 0, 1);
        } else if (s.kind === 'confetti') {
          ctx.fillStyle = s.color;
          ctx.fillRect(-s.size * 0.5, -s.size * 0.25, s.size, s.size * 0.5);
        } else {
          // Glowing spark orb
          ctx.fillStyle = s.color;
          ctx.shadowColor = s.color;
          ctx.shadowBlur = 10;
          ctx.beginPath();
          ctx.arc(0, 0, s.size * 0.45, 0, Math.PI * 2);
          ctx.fill();
        }

        ctx.restore();
        nextShards.push(s);
      }
      shardsRef.current = nextShards;

      ctx.restore();

      if (
        shardsRef.current.length > 0 ||
        ringsRef.current.length > 0 ||
        beamsRef.current.length > 0
      ) {
        rafRef.current = requestAnimationFrame(step);
      } else {
        rafRef.current = null;
      }
    };

    rafRef.current = requestAnimationFrame(step);
  };

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
      }
    };
  }, []);

  useImperativeHandle(ref, () => ({
    triggerPlacementDust(boardRect, cells) {
      const cw = boardRect.width / 8;
      const ch = boardRect.height / 8;
      for (const cell of cells) {
        const cx = boardRect.left + (cell.c + 0.5) * cw;
        const cy = boardRect.top + (cell.r + 0.5) * ch;
        for (let i = 0; i < 2; i++) {
          const ang = Math.random() * Math.PI * 2;
          const spd = 28 + Math.random() * 55;
          shardsRef.current.push({
            kind: 'spark',
            x: cx + (Math.random() - 0.5) * cw * 0.5,
            y: cy + (Math.random() - 0.5) * ch * 0.5,
            vx: Math.cos(ang) * spd,
            vy: Math.sin(ang) * spd - 12,
            size: 3.5 + Math.random() * 2.5,
            color: i === 0 ? '#ffffff' : cell.color,
            highlight: '#ffffff',
            shadow: cell.color,
            rot: 0,
            vRot: 0,
            alpha: 0.75,
            life: 0,
            maxLife: 0.34,
            gravity: 160,
          });
        }
      }
      ensureRunning();
    },

    triggerSkinShift({ boardRect, accentColor }) {
      const cx = boardRect.left + boardRect.width / 2;
      const cy = boardRect.top + boardRect.height / 2;
      ringsRef.current.push({
        x: cx,
        y: cy,
        radius: boardRect.width * 0.14,
        maxRadius: boardRect.width * 0.78,
        color: accentColor,
        life: 0,
        maxLife: 0.58,
        lineWidth: 6,
      });

      for (let i = 0; i < 16; i++) {
        const ang = (i / 16) * Math.PI * 2 + Math.random() * 0.2;
        const spd = 120 + Math.random() * 170;
        shardsRef.current.push({
          kind: 'star',
          x: cx,
          y: cy,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd - 40,
          size: 11 + Math.random() * 7,
          color: i % 2 === 0 ? '#fef08a' : '#ffffff',
          highlight: '#ffffff',
          shadow: accentColor,
          rot: Math.random() * Math.PI,
          vRot: (Math.random() - 0.5) * 6,
          alpha: 0.95,
          life: 0,
          maxLife: 0.58 + Math.random() * 0.25,
          gravity: 340,
        });
      }
      ensureRunning();
    },

    triggerClearBurst({ boardRect, rows, cols, cells, accentColor, combo, isAllClear, material = 'classic' }) {
      const cw = boardRect.width / 8;
      const ch = boardRect.height / 8;
      const totalLines = rows.length + cols.length;
      const rainbow = totalLines >= 2 || isAllClear;

      // 1. Directional paint/energy sweep beams across every cleared row & col
      rows.forEach((r) => {
        beamsRef.current.push({
          axis: 'row',
          x: boardRect.left,
          y: boardRect.top + (r + 0.5) * ch,
          length: boardRect.width,
          thickness: ch * 0.88,
          color: accentColor,
          rainbow,
          life: 0,
          maxLife: 0.42,
        });
      });

      cols.forEach((c) => {
        beamsRef.current.push({
          axis: 'col',
          x: boardRect.left + (c + 0.5) * cw,
          y: boardRect.top,
          length: boardRect.height,
          thickness: cw * 0.88,
          color: accentColor,
          rainbow,
          life: 0,
          maxLife: 0.42,
        });
      });

      // 2. Center Shockwave Halo (Video 1 00:08, 00:11, 00:15)
      const avgR = rows.length ? rows[0] : cells[0]?.row ?? 3.5;
      const avgC = cols.length ? cols[0] : cells[0]?.col ?? 3.5;
      const originX = boardRect.left + (avgC + 0.5) * cw;
      const originY = boardRect.top + (avgR + 0.5) * ch;

      ringsRef.current.push({
        x: originX,
        y: originY,
        radius: 14,
        maxRadius: rainbow || combo >= 3 ? boardRect.width * 0.68 : boardRect.width * 0.44,
        color: combo >= 3 ? '#fde047' : accentColor,
        life: 0,
        maxLife: 0.56,
        lineWidth: combo >= 3 ? 7 : 5,
      });

      // 3. Material-Specific Flying 3D Cube Shards + Stars + Sparks with Real Gravity Physics
      const cubesPerCell = totalLines >= 2 ? 5 : 4;
      cells.forEach((cell) => {
        const cx = boardRect.left + (cell.col + 0.5) * cw;
        const cy = boardRect.top + (cell.row + 0.5) * ch;

        for (let i = 0; i < cubesPerCell; i++) {
          const angle = Math.random() * Math.PI * 2;
          const speed = 95 + Math.random() * 215;
          const isCrystal = material === 'crystal';
          const isNeon = material === 'neon';

          shardsRef.current.push({
            kind: isCrystal && i % 2 === 0 ? 'star' : isNeon && i % 2 === 1 ? 'spark' : 'cube',
            x: cx + (Math.random() - 0.5) * cw * 0.45,
            y: cy + (Math.random() - 0.5) * ch * 0.45,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed - (140 + Math.random() * 140),
            size: Math.max(7, cw * (0.22 + Math.random() * 0.24)),
            color: isCrystal && i % 2 === 0 ? '#e0f2fe' : cell.color,
            highlight: cell.highlightColor,
            shadow: cell.shadowColor,
            rot: Math.random() * Math.PI * 2,
            vRot: (Math.random() - 0.5) * 14,
            alpha: 1,
            life: 0,
            maxLife: 0.68 + Math.random() * 0.36,
            gravity: 980,
          });
        }

        // Crisp star & spark accents per cleared tile
        shardsRef.current.push({
          kind: material === 'wood' ? 'confetti' : 'star',
          x: cx,
          y: cy,
          vx: (Math.random() - 0.5) * 180,
          vy: -120 - Math.random() * 150,
          size: 11 + Math.random() * 7,
          color: material === 'neon' ? accentColor : material === 'wood' ? '#fde68a' : '#fde047',
          highlight: '#ffffff',
          shadow: '#ca8a04',
          rot: Math.random() * Math.PI,
          vRot: (Math.random() - 0.5) * 8,
          alpha: 1,
          life: 0,
          maxLife: 0.55 + Math.random() * 0.25,
          gravity: 460,
        });
      });

      // 4. Flying Thumbs-Up badges on Combos (Video 1 00:31)
      if (combo >= 2 || totalLines >= 2) {
        const count = Math.min(4, combo >= 3 ? 4 : 3);
        for (let i = 0; i < count; i++) {
          shardsRef.current.push({
            kind: 'thumb',
            x: originX + (Math.random() - 0.5) * cw * 2,
            y: originY + (Math.random() - 0.5) * ch * 1.4,
            vx: (Math.random() - 0.5) * 150,
            vy: -220 - Math.random() * 140,
            size: 26 + Math.random() * 6,
            color: '#38bdf8',
            highlight: '#ffffff',
            shadow: '#1d4ed8',
            rot: (Math.random() - 0.5) * 0.35,
            vRot: (Math.random() - 0.5) * 1.2,
            alpha: 1,
            life: 0,
            maxLife: 0.82,
            gravity: 520,
          });
        }
      }

      // 5. All Clear! Grand Fireworks Fountain (Video 2 00:03)
      if (isAllClear) {
        const palette = ['#ff3b6b', '#fde047', '#4ade80', '#38bdf8', '#c084fc', '#ffffff'];
        const centerX = boardRect.left + boardRect.width / 2;
        const centerY = boardRect.top + boardRect.height * 0.45;
        for (let i = 0; i < 48; i++) {
          const ang = Math.random() * Math.PI * 2;
          const spd = 160 + Math.random() * 280;
          const col = palette[i % palette.length];
          shardsRef.current.push({
            kind: i % 3 === 0 ? 'star' : 'confetti',
            x: centerX,
            y: centerY,
            vx: Math.cos(ang) * spd,
            vy: Math.sin(ang) * spd - 160,
            size: 10 + Math.random() * 8,
            color: col,
            highlight: '#ffffff',
            shadow: col,
            rot: Math.random() * Math.PI * 2,
            vRot: (Math.random() - 0.5) * 12,
            alpha: 1,
            life: 0,
            maxLife: 1.05 + Math.random() * 0.35,
            gravity: 620,
          });
        }
      }

      ensureRunning();
    },
  }));

  return (
    <canvas
      ref={canvasRef}
      className="pointer-events-none fixed inset-0 w-full h-full z-50"
    />
  );
});

CanvasEffects.displayName = 'CanvasEffects';
