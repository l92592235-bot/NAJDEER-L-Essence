import type { NoteKind } from '../config/brandConfig';

export type GamePhase = 'TITLE_MENU' | 'PLAYING' | 'MIST_FINALE' | 'VICTORY';

export interface CaughtCounts {
  oud: number;
  saffron: number;
  rose: number;
  mist: number;
}

export interface HudSnapshot {
  phase: GamePhase;
  purity: number;
  counts: CaughtCounts;
  hasMoved: boolean;
}

export interface BokehOrb {
  x: number; // normalized 0..1
  y: number; // normalized 0..1
  radiusRatio: number; // ratio of min(width, height)
  vx: number;
  vy: number;
  hue: 'gold' | 'amber' | 'champagne' | 'rose';
  alpha: number;
  phase: number;
}

export interface AmbientMote {
  x: number;
  y: number;
  r: number;
  vy: number;
  driftPhase: number;
  alpha: number;
}

export interface FallingNote {
  id: number;
  kind: NoteKind;
  x: number;
  y: number;
  vy: number;
  vxSwayAmp: number;
  swayFreq: number;
  swayPhase: number;
  baseX: number;
  rotation: number;
  vRot: number;
  scale: number;
  radius: number;
  caught: boolean;
  fadeOut: number;
}

export interface ShimmerParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  life: number;
  maxLife: number;
  color: string;
  isMist?: boolean;
}

export interface GlassRipple {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  alpha: number;
  color: string;
  lineWidth: number;
}

export interface FloatingCallout {
  x: number;
  y: number;
  vy: number;
  text: string;
  subText: string;
  color: string;
  alpha: number;
  life: number;
  maxLife: number;
}

export interface LiquidBubble {
  u: number; // -0.45..0.45 relative to inner chamber width
  v: number; // 0..1 relative to liquid height
  r: number;
  speed: number;
  wobblePhase: number;
}
