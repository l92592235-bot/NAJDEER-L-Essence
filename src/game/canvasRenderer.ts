import { BRAND_CONFIG, type Locale } from '../config/brandConfig';
import type {
  AmbientMote,
  BokehOrb,
  FallingNote,
  FloatingCallout,
  GamePhase,
  GlassRipple,
  LiquidBubble,
  ShimmerParticle,
} from './types';

export interface BottleRenderState {
  x: number;
  y: number; // bottom center of bottle base
  restY: number; // reference plinth baseline Y
  width: number;
  height: number;
  purity: number; // 0..100 visual smoothed
  sloshAngle: number; // tilt radians from movement
  tiltAngle: number; // subtle bottle body bank while gliding
  wavePhase: number;
  waveAmp: number;
  glowBoost: number; // 0..1 flare when catching positive note
  mistDim: number; // 0..1 gentle dimming on mist contact
  capLift: number; // 0..1 how lifted the champagne-gold cap is
  sprayActive: number; // 0..1 atomizer mist intensity
  phase: GamePhase;
}

export interface RenderScene {
  width: number;
  height: number;
  time: number;
  locale: Locale;
  bokehOrbs: BokehOrb[];
  ambientMotes: AmbientMote[];
  fallingNotes: FallingNote[];
  particles: ShimmerParticle[];
  ripples: GlassRipple[];
  callouts: FloatingCallout[];
  bubbles: LiquidBubble[];
  bottle: BottleRenderState;
  reducedMotion: boolean;
}

const BOKEH_COLORS: Record<BokehOrb['hue'], [string, string, string]> = {
  gold: ['rgba(250, 214, 118, 0.36)', 'rgba(226, 178, 68, 0.17)', 'rgba(226, 178, 68, 0)'],
  amber: ['rgba(242, 166, 86, 0.34)', 'rgba(204, 112, 62, 0.16)', 'rgba(204, 112, 62, 0)'],
  champagne: ['rgba(255, 240, 200, 0.3)', 'rgba(232, 198, 128, 0.14)', 'rgba(232, 198, 128, 0)'],
  rose: ['rgba(238, 146, 162, 0.3)', 'rgba(182, 86, 112, 0.15)', 'rgba(182, 86, 112, 0)'],
};

type RGB = [number, number, number];

interface VelvetPalette {
  top: RGB;
  mid: RGB;
  mid2: RGB;
  bottom: RGB;
  spotInner: RGB;
  spotOuter: RGB;
  wash: RGB;
  vignette: RGB;
}

const VELVET_PALETTES: VelvetPalette[] = [
  // 1. Royal Burgundy & Velvet Plum
  {
    top: [46, 18, 34],
    mid: [72, 26, 52],
    mid2: [48, 20, 40],
    bottom: [26, 16, 36],
    spotInner: [242, 176, 108],
    spotOuter: [176, 72, 102],
    wash: [128, 64, 138],
    vignette: [20, 8, 18],
  },
  // 2. Imperial Emerald & Aged Oud
  {
    top: [14, 38, 36],
    mid: [22, 66, 58],
    mid2: [18, 48, 46],
    bottom: [12, 26, 30],
    spotInner: [232, 196, 106],
    spotOuter: [48, 132, 104],
    wash: [72, 134, 118],
    vignette: [8, 20, 20],
  },
  // 3. Midnight Sapphire & Desert Dusk
  {
    top: [16, 26, 54],
    mid: [28, 46, 86],
    mid2: [24, 34, 68],
    bottom: [14, 18, 40],
    spotInner: [238, 198, 124],
    spotOuter: [68, 104, 168],
    wash: [104, 82, 164],
    vignette: [10, 12, 28],
  },
  // 4. Spiced Amber & Saffron Silk
  {
    top: [54, 24, 18],
    mid: [86, 40, 26],
    mid2: [58, 28, 22],
    bottom: [32, 16, 18],
    spotInner: [252, 198, 104],
    spotOuter: [198, 92, 64],
    wash: [168, 96, 58],
    vignette: [24, 10, 10],
  },
  // 5. Velvet Amethyst & Taif Rose
  {
    top: [38, 18, 52],
    mid: [68, 30, 82],
    mid2: [52, 24, 62],
    bottom: [26, 14, 38],
    spotInner: [248, 188, 174],
    spotOuter: [158, 76, 146],
    wash: [188, 98, 132],
    vignette: [18, 8, 26],
  },
];

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function lerpRgb(a: RGB, b: RGB, t: number): RGB {
  return [
    Math.round(lerp(a[0], b[0], t)),
    Math.round(lerp(a[1], b[1], t)),
    Math.round(lerp(a[2], b[2], t)),
  ];
}

function rgbaStr(rgb: RGB, alpha: number): string {
  return `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, ${alpha})`;
}

function sampleLivingPalette(time: number, purityNorm: number): VelvetPalette {
  // Smooth continuous shift (~7.5 seconds per mood; slightly livelier as purity rises)
  const cycleSpeed = 0.13 + purityNorm * 0.04;
  const pos = (time * cycleSpeed) % VELVET_PALETTES.length;
  const idxA = Math.floor(pos);
  const idxB = (idxA + 1) % VELVET_PALETTES.length;
  const frac = pos - idxA;
  // Cosine ease for silky, unhurried transitions with zero abrupt stops
  const ease = 0.5 - 0.5 * Math.cos(frac * Math.PI);

  const a = VELVET_PALETTES[idxA];
  const b = VELVET_PALETTES[idxB];
  return {
    top: lerpRgb(a.top, b.top, ease),
    mid: lerpRgb(a.mid, b.mid, ease),
    mid2: lerpRgb(a.mid2, b.mid2, ease),
    bottom: lerpRgb(a.bottom, b.bottom, ease),
    spotInner: lerpRgb(a.spotInner, b.spotInner, ease),
    spotOuter: lerpRgb(a.spotOuter, b.spotOuter, ease),
    wash: lerpRgb(a.wash, b.wash, ease),
    vignette: lerpRgb(a.vignette, b.vignette, ease),
  };
}

export function renderPerfumeScene(ctx: CanvasRenderingContext2D, scene: RenderScene): void {
  const { width, height, time } = scene;
  const purityNorm = Math.max(0, Math.min(1, scene.bottle.purity / 100));
  const palette = sampleLivingPalette(time, purityNorm);

  // Subtle living gradient angle drift
  const driftX = width * (0.28 + Math.sin(time * 0.16) * 0.18);

  // 1. Living Color-Shifting Luxury Velvet Background
  const bg = ctx.createLinearGradient(driftX, 0, width - driftX * 0.4, height);
  bg.addColorStop(0, rgbaStr(palette.top, 1));
  bg.addColorStop(0.38, rgbaStr(palette.mid, 1));
  bg.addColorStop(0.74, rgbaStr(palette.mid2, 1));
  bg.addColorStop(1, rgbaStr(palette.bottom, 1));
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, width, height);

  // Luminous breathing atelier bloom behind center stage (pulses gently on catch!)
  const spotX = width * 0.5 + Math.sin(time * 0.24) * width * 0.08;
  const spotY = height * (0.34 + Math.cos(time * 0.19) * 0.05);
  const spotRadius = Math.max(width, height) * 0.74;
  const catchPulse = scene.bottle.glowBoost * 0.12;
  const spot = ctx.createRadialGradient(spotX, spotY, 12, spotX, spotY, spotRadius);
  spot.addColorStop(0, rgbaStr(palette.spotInner, 0.28 + catchPulse));
  spot.addColorStop(0.36, rgbaStr(palette.spotOuter, 0.22 + catchPulse * 0.5));
  spot.addColorStop(0.72, rgbaStr(palette.mid, 0.1));
  spot.addColorStop(1, rgbaStr(palette.bottom, 0));
  ctx.fillStyle = spot;
  ctx.fillRect(0, 0, width, height);

  // Moving secondary silk color wash near lower-left / lower-right
  const washX = width * (0.22 + Math.cos(time * 0.15) * 0.18);
  const washY = height * (0.8 + Math.sin(time * 0.21) * 0.08);
  const coolSpot = ctx.createRadialGradient(
    washX,
    washY,
    10,
    washX,
    washY,
    Math.max(width, height) * 0.58
  );
  coolSpot.addColorStop(0, rgbaStr(palette.wash, 0.28));
  coolSpot.addColorStop(1, rgbaStr(palette.bottom, 0));
  ctx.fillStyle = coolSpot;
  ctx.fillRect(0, 0, width, height);

  // 2. Soft out-of-focus warm golden, champagne & rose bokeh light orbs
  drawBokehOrbs(ctx, scene);

  // 3. Ambient floating micro-motes
  drawAmbientMotes(ctx, scene);

  // 4. Fixed reflective velvet plinth horizon near bottom (bottle levitates gracefully above it!)
  const plinthY = scene.bottle.restY + 6;
  const plinthGrad = ctx.createLinearGradient(0, plinthY - 22, 0, height);
  plinthGrad.addColorStop(0, rgbaStr(palette.top, 0));
  plinthGrad.addColorStop(0.32, rgbaStr(palette.vignette, 0.36));
  plinthGrad.addColorStop(1, rgbaStr(palette.vignette, 0.68));
  ctx.fillStyle = plinthGrad;
  ctx.fillRect(0, plinthY - 22, width, height - plinthY + 22);

  // Hairline champagne horizon sheen
  const lineGrad = ctx.createLinearGradient(width * 0.08, plinthY, width * 0.92, plinthY);
  lineGrad.addColorStop(0, 'rgba(232, 198, 102, 0)');
  lineGrad.addColorStop(0.5, 'rgba(238, 206, 118, 0.32)');
  lineGrad.addColorStop(1, 'rgba(232, 198, 102, 0)');
  ctx.strokeStyle = lineGrad;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(width * 0.08, plinthY);
  ctx.lineTo(width * 0.92, plinthY);
  ctx.stroke();

  // 5. Falling botanical notes (behind ripples & callouts)
  for (const note of scene.fallingNotes) {
    drawFallingNote(ctx, note, time);
  }

  // 6. Bottle caustic reflection + levitating faceted crystal flacon + fluid physics
  drawHeroBottle(ctx, scene);

  // 7. Expanding glass-ring ripples
  for (const ripple of scene.ripples) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(ripple.x, ripple.y, ripple.radius, 0, Math.PI * 2);
    ctx.strokeStyle = ripple.color;
    ctx.globalAlpha = ripple.alpha;
    ctx.lineWidth = ripple.lineWidth;
    ctx.stroke();
    ctx.restore();
  }

  // 8. Shimmer dust & atomizer mist particles
  drawParticles(ctx, scene.particles);

  // 9. Graceful floating typography (+15%, +20%, +12%, -15%)
  drawFloatingCallouts(ctx, scene.callouts, scene.locale);

  // 10. Subtle velvet edge vignette matched to the current mood
  const vignette = ctx.createRadialGradient(
    width * 0.5,
    height * 0.45,
    Math.min(width, height) * 0.32,
    width * 0.5,
    height * 0.5,
    Math.max(width, height) * 0.85
  );
  vignette.addColorStop(0, rgbaStr(palette.vignette, 0));
  vignette.addColorStop(1, rgbaStr(palette.vignette, 0.36));
  ctx.fillStyle = vignette;
  ctx.fillRect(0, 0, width, height);
}

function drawBokehOrbs(ctx: CanvasRenderingContext2D, scene: RenderScene): void {
  const { width, height, time, bokehOrbs } = scene;
  const minDim = Math.min(width, height);

  ctx.save();
  ctx.globalCompositeOperation = 'screen';

  for (const orb of bokehOrbs) {
    const x = orb.x * width;
    const y = orb.y * height;
    const breath = 1 + Math.sin(time * 0.35 + orb.phase) * 0.06;
    const r = orb.radiusRatio * minDim * breath;
    const [inner, mid, outer] = BOKEH_COLORS[orb.hue];

    const grad = ctx.createRadialGradient(x, y, 0, x, y, r);
    grad.addColorStop(0, inner);
    grad.addColorStop(0.55, mid);
    grad.addColorStop(0.86, mid.replace(/[\d.]+\)$/, '0.02)'));
    grad.addColorStop(1, outer);

    ctx.globalAlpha = orb.alpha;
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

function drawAmbientMotes(ctx: CanvasRenderingContext2D, scene: RenderScene): void {
  const { width, height, time, ambientMotes } = scene;
  ctx.save();
  for (const mote of ambientMotes) {
    const twinkle = 0.55 + Math.sin(time * 1.4 + mote.driftPhase) * 0.45;
    ctx.globalAlpha = mote.alpha * twinkle;
    ctx.fillStyle = '#EED79A';
    ctx.beginPath();
    ctx.arc(
      mote.x * width + Math.sin(time * 0.4 + mote.driftPhase) * 8,
      mote.y * height,
      mote.r,
      0,
      Math.PI * 2
    );
    ctx.fill();
  }
  ctx.restore();
}

function traceChamferedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  c: number
): void {
  ctx.beginPath();
  ctx.moveTo(x + c, y);
  ctx.lineTo(x + w - c, y);
  ctx.lineTo(x + w, y + c);
  ctx.lineTo(x + w, y + h - c);
  ctx.lineTo(x + w - c, y + h);
  ctx.lineTo(x + c, y + h);
  ctx.lineTo(x, y + h - c);
  ctx.lineTo(x, y + c);
  ctx.closePath();
}

function drawHeroBottle(ctx: CanvasRenderingContext2D, scene: RenderScene): void {
  const { bottle, time, bubbles } = scene;
  const cx = bottle.x;
  const baseY = bottle.y;
  const w = bottle.width;
  const h = bottle.height;
  const left = cx - w / 2;
  const bodyTop = baseY - h;
  const chamfer = w * 0.13;

  const purityNorm = Math.max(0, Math.min(1, bottle.purity / 100));
  const glowStrength = (0.42 + purityNorm * 0.65 + bottle.glowBoost * 0.45) * (1 - bottle.mistDim * 0.65);

  // Elevation factor: 0 on plinth, grows smoothly as the bottle rises upward
  const liftHeight = Math.max(0, bottle.restY - baseY);
  const liftNorm = Math.min(1, liftHeight / Math.max(120, scene.height * 0.36));

  // Projected golden caustic glow & soft shadow on the plinth below (expands and softens as bottle rises!)
  ctx.save();
  const floorY = bottle.restY + 6;
  const causticRadius = w * (1.1 + liftNorm * 0.55);
  const causticAlphaScale = 1 - liftNorm * 0.42;
  const causticGrad = ctx.createRadialGradient(cx, floorY, w * 0.08, cx, floorY, causticRadius);
  if (bottle.mistDim > 0.25) {
    causticGrad.addColorStop(0, `rgba(158, 162, 172, ${0.24 * bottle.mistDim * causticAlphaScale})`);
    causticGrad.addColorStop(0.55, `rgba(202, 158, 72, ${0.12 * glowStrength * causticAlphaScale})`);
    causticGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
  } else {
    causticGrad.addColorStop(0, `rgba(248, 204, 102, ${0.38 * glowStrength * causticAlphaScale})`);
    causticGrad.addColorStop(0.45, `rgba(224, 166, 62, ${0.16 * glowStrength * causticAlphaScale})`);
    causticGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
  }
  ctx.fillStyle = causticGrad;
  ctx.beginPath();
  ctx.ellipse(cx, floorY, causticRadius, 18 + liftNorm * 8, 0, 0, Math.PI * 2);
  ctx.fill();

  // Contact shadow right on the plinth directly below the bottle
  ctx.fillStyle = `rgba(14, 6, 12, ${(0.56 - liftNorm * 0.32)})`;
  ctx.beginPath();
  ctx.ellipse(cx, floorY - 2, w * (0.48 - liftNorm * 0.1), 5 + liftNorm * 3, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Soft vertical silk light aura directly behind the levitating crystal body
  ctx.save();
  const auraR = Math.max(w, h) * (0.98 + liftNorm * 0.24);
  const aura = ctx.createRadialGradient(cx, bodyTop + h * 0.54, w * 0.1, cx, bodyTop + h * 0.54, auraR);
  aura.addColorStop(0, `rgba(244, 198, 96, ${0.28 * glowStrength})`);
  aura.addColorStop(0.48, `rgba(206, 134, 64, ${0.11 * glowStrength})`);
  aura.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = aura;
  ctx.beginPath();
  ctx.arc(cx, bodyTop + h * 0.54, auraR, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Bottle body outer glass shell tint with silky motion banking tilt
  ctx.save();
  ctx.translate(cx, bodyTop + h * 0.5);
  ctx.rotate(bottle.tiltAngle);
  ctx.translate(-cx, -(bodyTop + h * 0.5));
  traceChamferedRect(ctx, left, bodyTop, w, h, chamfer);
  const glassFill = ctx.createLinearGradient(left, bodyTop, left + w, bodyTop + h);
  glassFill.addColorStop(0, 'rgba(255, 250, 238, 0.14)');
  glassFill.addColorStop(0.28, 'rgba(28, 22, 20, 0.34)');
  glassFill.addColorStop(0.68, 'rgba(18, 14, 14, 0.44)');
  glassFill.addColorStop(1, 'rgba(232, 207, 135, 0.16)');
  ctx.fillStyle = glassFill;
  ctx.fill();

  // Heavy crystal bottom slab refraction
  const baseThick = h * 0.18;
  const innerPadX = w * 0.09;
  const innerTop = bodyTop + h * 0.085;
  const innerBottom = baseY - baseThick;
  const innerW = w - innerPadX * 2;
  const innerH = innerBottom - innerTop;
  const innerLeft = left + innerPadX;
  const innerChamfer = chamfer * 0.55;

  // Clip inner chamber for heavy base caustics
  ctx.save();
  traceChamferedRect(ctx, left, innerBottom - 2, w, baseThick + 2, chamfer * 0.85);
  ctx.clip();
  const baseGlass = ctx.createLinearGradient(left, innerBottom, left + w, baseY);
  baseGlass.addColorStop(0, `rgba(238, 204, 118, ${0.14 + purityNorm * 0.16})`);
  baseGlass.addColorStop(0.32, 'rgba(255, 248, 224, 0.24)');
  baseGlass.addColorStop(0.56, `rgba(178, 126, 40, ${0.18 + purityNorm * 0.14})`);
  baseGlass.addColorStop(0.84, 'rgba(255, 240, 200, 0.16)');
  baseGlass.addColorStop(1, `rgba(218, 174, 62, ${0.22 + purityNorm * 0.14})`);
  ctx.fillStyle = baseGlass;
  ctx.fillRect(left, innerBottom - 2, w, baseThick + 4);

  // Diagonal prismatic facets inside heavy crystal base
  ctx.strokeStyle = `rgba(255, 244, 206, ${0.22 + purityNorm * 0.16})`;
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(left + w * 0.12, innerBottom);
  ctx.lineTo(left + w * 0.22, baseY - 2);
  ctx.moveTo(left + w * 0.88, innerBottom);
  ctx.lineTo(left + w * 0.78, baseY - 2);
  ctx.stroke();

  // Horizontal crystal shelf glow at base interior
  const shelfGrad = ctx.createLinearGradient(innerLeft, innerBottom, innerLeft + innerW, innerBottom);
  shelfGrad.addColorStop(0, 'rgba(255, 232, 168, 0.08)');
  shelfGrad.addColorStop(0.5, `rgba(255, 236, 174, ${0.42 + purityNorm * 0.28})`);
  shelfGrad.addColorStop(1, 'rgba(255, 232, 168, 0.08)');
  ctx.fillStyle = shelfGrad;
  ctx.fillRect(innerLeft, innerBottom - 1.5, innerW, 4);
  ctx.restore();

  // Fluid Perfume Liquid Physics inside inner glass chamber
  if (purityNorm > 0.006) {
    ctx.save();
    traceChamferedRect(ctx, innerLeft, innerTop, innerW, innerH, innerChamfer);
    ctx.clip();

    const liquidHeight = innerH * (0.04 + purityNorm * 0.89);
    const surfaceY = innerBottom - liquidHeight;

    // Back wave (deeper amber for 3D meniscus depth)
    drawLiquidWavePath(
      ctx,
      innerLeft - 6,
      innerW + 12,
      innerBottom + 4,
      surfaceY + 2,
      bottle.sloshAngle * 0.75,
      bottle.wavePhase - 0.9,
      bottle.waveAmp * 0.85
    );
    const backGrad = ctx.createLinearGradient(0, surfaceY, 0, innerBottom);
    const dimMix = bottle.mistDim * 0.45;
    backGrad.addColorStop(0, mixGoldColor(210, 148, 42, 0.78, dimMix));
    backGrad.addColorStop(1, mixGoldColor(138, 82, 18, 0.88, dimMix));
    ctx.fillStyle = backGrad;
    ctx.fill();

    // Front luminous perfume liquid wave
    drawLiquidWavePath(
      ctx,
      innerLeft - 6,
      innerW + 12,
      innerBottom + 4,
      surfaceY,
      bottle.sloshAngle,
      bottle.wavePhase,
      bottle.waveAmp
    );
    const liqGrad = ctx.createLinearGradient(innerLeft, surfaceY, innerLeft + innerW, innerBottom);
    liqGrad.addColorStop(0, mixGoldColor(250, 214, 114, 0.86, dimMix));
    liqGrad.addColorStop(0.28, mixGoldColor(226, 168, 52, 0.9, dimMix));
    liqGrad.addColorStop(0.62, mixGoldColor(186, 118, 28, 0.94, dimMix));
    liqGrad.addColorStop(1, mixGoldColor(238, 190, 82, 0.9, dimMix));
    ctx.fillStyle = liqGrad;
    ctx.fill();

    // Glowing liquid internal core light
    const coreGrad = ctx.createRadialGradient(
      cx,
      surfaceY + liquidHeight * 0.45,
      4,
      cx,
      surfaceY + liquidHeight * 0.5,
      innerW * 0.72
    );
    coreGrad.addColorStop(0, `rgba(255, 240, 186, ${(0.28 + bottle.glowBoost * 0.28) * (1 - dimMix)})`);
    coreGrad.addColorStop(1, 'rgba(212, 145, 36, 0)');
    ctx.fillStyle = coreGrad;
    ctx.fillRect(innerLeft, surfaceY - 12, innerW, liquidHeight + 16);

    // Delicate rising micro-bubbles inside the amber essence
    for (const b of bubbles) {
      const bx = cx + b.u * innerW + Math.sin(time * 2.2 + b.wobblePhase) * 2.2;
      const by = innerBottom - b.v * liquidHeight;
      if (by > surfaceY + 4 && by < innerBottom - 3) {
        ctx.fillStyle = `rgba(255, 246, 214, ${0.28 + purityNorm * 0.2})`;
        ctx.beginPath();
        ctx.arc(bx, by, b.r, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Bright specular meniscus highlight along the surface wave
    ctx.beginPath();
    const steps = 28;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const px = innerLeft + t * innerW;
      const tilt = (t - 0.5) * innerW * Math.sin(bottle.sloshAngle);
      const wave =
        Math.sin(t * Math.PI * 2.2 + bottle.wavePhase) * bottle.waveAmp +
        Math.cos(t * Math.PI * 4.1 - bottle.wavePhase * 0.6) * bottle.waveAmp * 0.35;
      const py = surfaceY + tilt + wave;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.strokeStyle = `rgba(255, 246, 208, ${(0.72 + bottle.glowBoost * 0.25) * (1 - bottle.mistDim * 0.5)})`;
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.restore();
  }

  // Internal glass facet bevel lines
  traceChamferedRect(ctx, innerLeft, innerTop, innerW, innerH, innerChamfer);
  ctx.strokeStyle = 'rgba(255, 244, 210, 0.14)';
  ctx.lineWidth = 1;
  ctx.stroke();

  // Sharp vertical glass refraction highlights (left & right facets)
  const leftHighlight = ctx.createLinearGradient(left + chamfer * 0.9, bodyTop, left + chamfer * 0.9, baseY);
  leftHighlight.addColorStop(0, 'rgba(255, 250, 236, 0.42)');
  leftHighlight.addColorStop(0.35, 'rgba(255, 246, 224, 0.22)');
  leftHighlight.addColorStop(0.8, 'rgba(255, 240, 200, 0.14)');
  leftHighlight.addColorStop(1, 'rgba(255, 248, 224, 0.36)');
  ctx.strokeStyle = leftHighlight;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(left + w * 0.11, bodyTop + h * 0.08);
  ctx.lineTo(left + w * 0.11, baseY - h * 0.05);
  ctx.stroke();

  // Softer secondary right sheen strip
  const rightHighlight = ctx.createLinearGradient(left + w * 0.87, bodyTop, left + w * 0.87, baseY);
  rightHighlight.addColorStop(0, 'rgba(248, 224, 162, 0.18)');
  rightHighlight.addColorStop(0.5, 'rgba(255, 246, 220, 0.3)');
  rightHighlight.addColorStop(1, 'rgba(212, 175, 55, 0.2)');
  ctx.fillStyle = rightHighlight;
  ctx.fillRect(left + w * 0.84, bodyTop + h * 0.1, w * 0.055, h * 0.82);

  // Diagonal light gloss pass across upper left shoulder
  ctx.save();
  traceChamferedRect(ctx, left, bodyTop, w, h, chamfer);
  ctx.clip();
  const gloss = ctx.createLinearGradient(left, bodyTop, left + w * 0.65, bodyTop + h * 0.55);
  gloss.addColorStop(0, 'rgba(255, 255, 255, 0.12)');
  gloss.addColorStop(0.35, 'rgba(255, 250, 234, 0.03)');
  gloss.addColorStop(1, 'rgba(255, 255, 255, 0)');
  ctx.fillStyle = gloss;
  ctx.fillRect(left, bodyTop, w * 0.55, h * 0.65);
  ctx.restore();

  // Outer crystal rim hairline border (glows warmer with catch boost)
  traceChamferedRect(ctx, left, bodyTop, w, h, chamfer);
  const rimGrad = ctx.createLinearGradient(left, bodyTop, left + w, baseY);
  rimGrad.addColorStop(0, `rgba(255, 246, 214, ${0.42 + bottle.glowBoost * 0.3})`);
  rimGrad.addColorStop(0.3, `rgba(212, 175, 55, ${0.28 + bottle.glowBoost * 0.26})`);
  rimGrad.addColorStop(0.68, 'rgba(255, 244, 216, 0.18)');
  rimGrad.addColorStop(1, `rgba(232, 207, 135, ${0.38 + bottle.glowBoost * 0.28})`);
  ctx.strokeStyle = bottle.mistDim > 0.2 ? 'rgba(170, 174, 182, 0.38)' : rimGrad;
  ctx.lineWidth = 1.35;
  ctx.stroke();

  // Dip tube subtly visible through the center of the glass
  ctx.save();
  ctx.strokeStyle = 'rgba(255, 248, 224, 0.14)';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(cx, bodyTop);
  ctx.quadraticCurveTo(cx + bottle.sloshAngle * 14, bodyTop + h * 0.45, cx + 2, innerBottom - 2);
  ctx.stroke();
  ctx.restore();

  // Minimalist Frosted Glass Label reading "NAJDEER"
  const labelW = w * 0.72;
  const labelH = h * 0.33;
  const labelX = cx - labelW / 2;
  const labelY = bodyTop + h * 0.31;

  ctx.save();
  traceChamferedRect(ctx, labelX, labelY, labelW, labelH, 3);
  const labelBg = ctx.createLinearGradient(labelX, labelY, labelX, labelY + labelH);
  labelBg.addColorStop(0, 'rgba(20, 17, 18, 0.62)');
  labelBg.addColorStop(1, 'rgba(12, 10, 12, 0.72)');
  ctx.fillStyle = labelBg;
  ctx.fill();

  // Subtle gold hairline border on label
  ctx.strokeStyle = 'rgba(232, 207, 135, 0.42)';
  ctx.lineWidth = 0.9;
  ctx.stroke();

  // Top edge specular reflection on frosted label
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.22)';
  ctx.beginPath();
  ctx.moveTo(labelX + 4, labelY + 1);
  ctx.lineTo(labelX + labelW - 4, labelY + 1);
  ctx.stroke();

  // Brand name typography on the bottle label
  ctx.fillStyle = '#F7EFE0';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const fontSize = Math.max(10, Math.round(w * 0.118));
  ctx.font = `500 ${fontSize}px "Cormorant Garamond", Georgia, serif`;
  ctx.fillText(BRAND_CONFIG.brandNameEn.split('').join(' '), cx, labelY + labelH * 0.43);

  // Subtle micro hairline divider
  ctx.strokeStyle = 'rgba(212, 175, 55, 0.35)';
  ctx.lineWidth = 0.6;
  ctx.beginPath();
  ctx.moveTo(cx - labelW * 0.18, labelY + labelH * 0.64);
  ctx.lineTo(cx + labelW * 0.18, labelY + labelH * 0.64);
  ctx.stroke();

  // Arabic / Extrait micro caption
  const subSize = Math.max(6.5, Math.round(w * 0.052));
  ctx.fillStyle = 'rgba(232, 207, 135, 0.8)';
  ctx.font = `400 ${subSize}px "Montserrat", sans-serif`;
  ctx.fillText(BRAND_CONFIG.bottleLabelSubEn, cx, labelY + labelH * 0.79);
  ctx.restore();

  // Brushed Champagne-Gold Collar (Neck)
  const neckW = w * 0.34;
  const neckH = h * 0.085;
  const neckX = cx - neckW / 2;
  const neckY = bodyTop - neckH;
  drawBrushedGoldBlock(ctx, neckX, neckY, neckW, neckH, 2);

  // Atomizer nozzle (emerges subtly when cap lifts on catch or victory)
  const nozzleW = neckW * 0.54;
  const nozzleH = neckH * 1.15;
  const nozzleX = cx - nozzleW / 2;
  const nozzleY = neckY - nozzleH + 1;

  if (bottle.capLift > 0.04) {
    drawBrushedGoldBlock(ctx, nozzleX, nozzleY, nozzleW, nozzleH, 1.5);
    // Tiny dark atomizer aperture at center top
    const aperY = nozzleY + nozzleH * 0.38;
    ctx.fillStyle = 'rgba(18, 15, 16, 0.88)';
    ctx.beginPath();
    ctx.arc(cx, aperY, Math.max(2, nozzleW * 0.13), 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(242, 222, 162, 0.6)';
    ctx.lineWidth = 0.75;
    ctx.stroke();

    // Subtle shimmering plume glow at atomizer tip when spraying
    if (bottle.sprayActive > 0.02) {
      const fanGrad = ctx.createRadialGradient(
        cx,
        nozzleY - 4,
        2,
        cx,
        nozzleY - h * 0.58,
        w * 1.35
      );
      fanGrad.addColorStop(0, `rgba(255, 244, 200, ${0.42 * bottle.sprayActive})`);
      fanGrad.addColorStop(0.35, `rgba(232, 194, 96, ${0.22 * bottle.sprayActive})`);
      fanGrad.addColorStop(1, 'rgba(212, 175, 55, 0)');
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      ctx.fillStyle = fanGrad;
      ctx.beginPath();
      ctx.moveTo(cx - 4, nozzleY);
      ctx.lineTo(cx - w * 1.15, nozzleY - h * 1.18);
      ctx.lineTo(cx + w * 1.15, nozzleY - h * 1.18);
      ctx.lineTo(cx + 4, nozzleY);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
  }

  // Heavy Brushed Champagne-Gold Weighted Cap (lifts gracefully on catch / victory)
  const capW = w * 0.44;
  const capH = h * 0.25;
  const liftOffset = bottle.capLift * (capH * 1.48);
  const capX = cx - capW / 2;
  const capY = neckY - capH + 2 - liftOffset;
  const capAlpha = Math.max(0, 1 - Math.max(0, (bottle.capLift - 0.58) / 0.42));

  if (capAlpha > 0.01) {
    ctx.save();
    ctx.globalAlpha = capAlpha;
    drawBrushedGoldBlock(ctx, capX, capY, capW, capH, 3);
    // Subtle crown horizontal bevel line
    ctx.strokeStyle = 'rgba(255, 248, 224, 0.45)';
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    ctx.moveTo(capX + 3, capY + capH * 0.16);
    ctx.lineTo(capX + capW - 3, capY + capH * 0.16);
    ctx.stroke();

    // Subtle bottom shadow line inside cap base
    ctx.strokeStyle = 'rgba(62, 42, 14, 0.55)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(capX + 2, capY + capH - 3);
    ctx.lineTo(capX + capW - 2, capY + capH - 3);
    ctx.stroke();
    ctx.restore();
  }

  // Subtle rim flare flash on neck lip when catching a botanical note
  if (bottle.glowBoost > 0.04) {
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    const flare = ctx.createRadialGradient(cx, neckY + 4, 2, cx, neckY + 4, w * 0.65);
    flare.addColorStop(0, `rgba(255, 242, 192, ${0.52 * bottle.glowBoost})`);
    flare.addColorStop(0.5, `rgba(212, 175, 55, ${0.22 * bottle.glowBoost})`);
    flare.addColorStop(1, 'rgba(212, 175, 55, 0)');
    ctx.fillStyle = flare;
    ctx.beginPath();
    ctx.arc(cx, neckY + 4, w * 0.65, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  ctx.restore();
}

function drawBrushedGoldBlock(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  radius: number
): void {
  ctx.save();
  traceChamferedRect(ctx, x, y, w, h, radius);
  const metal = ctx.createLinearGradient(x, y, x + w, y);
  metal.addColorStop(0, '#8A6B29');
  metal.addColorStop(0.18, '#C8A64E');
  metal.addColorStop(0.32, '#F2E0A2');
  metal.addColorStop(0.46, '#C49F43');
  metal.addColorStop(0.66, '#E4CA7B');
  metal.addColorStop(0.84, '#9E7B2E');
  metal.addColorStop(1, '#6D521D');
  ctx.fillStyle = metal;
  ctx.fill();

  // Delicate vertical brushed sheen lines
  ctx.clip();
  ctx.strokeStyle = 'rgba(255, 248, 224, 0.11)';
  ctx.lineWidth = 0.7;
  for (let gx = x + 4; gx < x + w; gx += 4) {
    ctx.beginPath();
    ctx.moveTo(gx, y);
    ctx.lineTo(gx, y + h);
    ctx.stroke();
  }

  // Top edge specular reflection
  ctx.strokeStyle = 'rgba(255, 250, 232, 0.62)';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(x + 2, y + 0.8);
  ctx.lineTo(x + w - 2, y + 0.8);
  ctx.stroke();

  ctx.restore();

  traceChamferedRect(ctx, x, y, w, h, radius);
  ctx.strokeStyle = 'rgba(255, 242, 198, 0.28)';
  ctx.lineWidth = 0.7;
  ctx.stroke();
}

function drawLiquidWavePath(
  ctx: CanvasRenderingContext2D,
  left: number,
  width: number,
  bottom: number,
  baseSurfaceY: number,
  sloshAngle: number,
  wavePhase: number,
  waveAmp: number
): void {
  const steps = 28;
  ctx.beginPath();
  ctx.moveTo(left, bottom);
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const px = left + t * width;
    const tilt = (t - 0.5) * width * Math.sin(sloshAngle);
    const wave =
      Math.sin(t * Math.PI * 2.2 + wavePhase) * waveAmp +
      Math.cos(t * Math.PI * 4.1 - wavePhase * 0.6) * waveAmp * 0.35;
    ctx.lineTo(px, baseSurfaceY + tilt + wave);
  }
  ctx.lineTo(left + width, bottom);
  ctx.closePath();
}

function mixGoldColor(
  r: number,
  g: number,
  b: number,
  a: number,
  dimMix: number
): string {
  const grey = 128;
  const nr = Math.round(r + (grey - r) * dimMix);
  const ng = Math.round(g + (grey - g) * dimMix);
  const nb = Math.round(b + (grey - b) * dimMix);
  return `rgba(${nr}, ${ng}, ${nb}, ${a})`;
}

function drawFallingNote(ctx: CanvasRenderingContext2D, note: FallingNote, time: number): void {
  const spec = BRAND_CONFIG.notes[note.kind];
  const alpha = note.caught ? Math.max(0, note.fadeOut) : 1;
  if (alpha <= 0.01) return;

  ctx.save();
  ctx.translate(note.x, note.y);
  ctx.globalAlpha = alpha;

  // Soft ambient halo behind each note
  const haloR = note.radius * 2.15;
  const halo = ctx.createRadialGradient(0, 0, note.radius * 0.2, 0, 0, haloR);
  halo.addColorStop(0, spec.glowRgba);
  halo.addColorStop(0.5, spec.glowRgba.replace(/[\d.]+\)$/, '0.12)'));
  halo.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(0, 0, haloR, 0, Math.PI * 2);
  ctx.fill();

  ctx.rotate(note.rotation);
  ctx.scale(note.scale, note.scale);

  if (note.kind === 'oud') {
    drawOudChipVector(ctx, time);
  } else if (note.kind === 'saffron') {
    drawSaffronThreadsVector(ctx);
  } else if (note.kind === 'rose') {
    drawTaifRoseVector(ctx);
  } else {
    drawSyntheticMistVector(ctx, time);
  }

  ctx.restore();
}

function drawOudChipVector(ctx: CanvasRenderingContext2D, time: number): void {
  // Sculpted luxury agarwood chip with golden resin veins
  ctx.beginPath();
  ctx.moveTo(-16, 4);
  ctx.bezierCurveTo(-15, -9, -4, -15, 7, -12);
  ctx.bezierCurveTo(16, -9, 19, -1, 14, 7);
  ctx.bezierCurveTo(8, 14, -6, 15, -13, 10);
  ctx.closePath();

  const woodGrad = ctx.createLinearGradient(-15, -12, 16, 12);
  woodGrad.addColorStop(0, '#5E3D22');
  woodGrad.addColorStop(0.38, '#2C1B10');
  woodGrad.addColorStop(0.7, '#4B2F18');
  woodGrad.addColorStop(1, '#1E120A');
  ctx.fillStyle = woodGrad;
  ctx.fill();

  ctx.strokeStyle = 'rgba(232, 196, 98, 0.78)';
  ctx.lineWidth = 1.25;
  ctx.stroke();

  // Luminous golden oud resin veins
  ctx.strokeStyle = 'rgba(244, 212, 118, 0.72)';
  ctx.lineWidth = 1.1;
  ctx.beginPath();
  ctx.moveTo(-11, 2);
  ctx.bezierCurveTo(-4, -3, 3, -6, 12, -3);
  ctx.moveTo(-7, 8);
  ctx.bezierCurveTo(0, 4, 5, 2, 10, 5);
  ctx.stroke();

  // Tiny drifting golden resin ember dot
  const pulse = 0.65 + Math.sin(time * 4) * 0.35;
  ctx.fillStyle = `rgba(255, 232, 154, ${pulse})`;
  ctx.beginPath();
  ctx.arc(4, -5, 1.8, 0, Math.PI * 2);
  ctx.fill();
}

function drawSaffronThreadsVector(ctx: CanvasRenderingContext2D): void {
  // Three graceful crimson-gold saffron stigma threads
  const strands = [
    { cx: -6, cy: -2, tx: -12, ty: -14 },
    { cx: 1, cy: -4, tx: 1, ty: -17 },
    { cx: 7, cy: -1, tx: 13, ty: -12 },
  ];

  // Soft base stem
  ctx.strokeStyle = '#E8C568';
  ctx.lineWidth = 1.6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, 14);
  ctx.quadraticCurveTo(-1, 6, 0, 2);
  ctx.stroke();

  for (const s of strands) {
    const grad = ctx.createLinearGradient(0, 8, s.tx, s.ty);
    grad.addColorStop(0, '#E8C568');
    grad.addColorStop(0.32, '#C8373E');
    grad.addColorStop(0.84, '#E0534A');
    grad.addColorStop(1, '#F6D379');
    ctx.strokeStyle = grad;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(0, 8);
    ctx.quadraticCurveTo(s.cx, s.cy, s.tx, s.ty);
    ctx.stroke();

    // Trumpet tip highlight
    ctx.fillStyle = '#F7DA88';
    ctx.beginPath();
    ctx.arc(s.tx, s.ty, 1.8, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawTaifRoseVector(ctx: CanvasRenderingContext2D): void {
  // Minimalist velvety blush-gold damask rose petals
  for (let i = 0; i < 5; i++) {
    const angle = (i * Math.PI * 2) / 5 - Math.PI / 2;
    ctx.save();
    ctx.rotate(angle);
    const petalGrad = ctx.createRadialGradient(0, -8, 1, 0, -9, 12);
    petalGrad.addColorStop(0, 'rgba(248, 214, 212, 0.92)');
    petalGrad.addColorStop(0.6, 'rgba(216, 148, 154, 0.78)');
    petalGrad.addColorStop(1, 'rgba(176, 102, 112, 0.65)');
    ctx.fillStyle = petalGrad;
    ctx.beginPath();
    ctx.ellipse(0, -9, 7.5, 9.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(242, 208, 166, 0.55)';
    ctx.lineWidth = 0.7;
    ctx.stroke();
    ctx.restore();
  }

  // Inner blush-gold spiral heart
  const core = ctx.createRadialGradient(0, 0, 0.5, 0, 0, 7);
  core.addColorStop(0, '#F7E0B2');
  core.addColorStop(0.6, '#E4A8AA');
  core.addColorStop(1, '#B86A74');
  ctx.fillStyle = core;
  ctx.beginPath();
  ctx.arc(0, 0, 6.2, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = 'rgba(255, 236, 200, 0.85)';
  ctx.lineWidth = 0.95;
  ctx.beginPath();
  ctx.arc(0, 0, 3.2, 0.2, Math.PI * 1.65);
  ctx.stroke();
}

function drawSyntheticMistVector(ctx: CanvasRenderingContext2D, time: number): void {
  // Muted cool-grey swirling vapor wisp (refined obstacle aesthetic)
  const drift = Math.sin(time * 3.2) * 1.6;
  const puffs = [
    { x: -6 + drift, y: -2, r: 9.5, a: 0.42 },
    { x: 6 - drift, y: 1, r: 8.5, a: 0.36 },
    { x: 0, y: -6, r: 8, a: 0.4 },
    { x: 0, y: 4, r: 7.5, a: 0.32 },
  ];

  for (const p of puffs) {
    const g = ctx.createRadialGradient(p.x, p.y, 1, p.x, p.y, p.r);
    g.addColorStop(0, `rgba(190, 196, 206, ${p.a})`);
    g.addColorStop(0.65, `rgba(130, 136, 146, ${p.a * 0.55})`);
    g.addColorStop(1, 'rgba(90, 94, 102, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Crisp metallic swirling vapor stroke
  ctx.strokeStyle = 'rgba(198, 202, 210, 0.58)';
  ctx.lineWidth = 1.25;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-12, 4);
  ctx.bezierCurveTo(-6, -8, 5, -9, 12, -1);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(154, 160, 170, 0.45)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(-9, 9);
  ctx.bezierCurveTo(-2, 3, 4, 8, 10, 5);
  ctx.stroke();
}

function drawParticles(ctx: CanvasRenderingContext2D, particles: ShimmerParticle[]): void {
  ctx.save();
  for (const p of particles) {
    const lifeRatio = 1 - p.life / p.maxLife;
    const alpha = Math.max(0, p.alpha * lifeRatio);
    if (alpha <= 0.01) continue;

    ctx.globalAlpha = alpha;
    if (p.isMist) {
      const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.size * 2.2);
      g.addColorStop(0, p.color);
      g.addColorStop(1, 'rgba(212, 175, 55, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size * 2.2, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

function drawFloatingCallouts(
  ctx: CanvasRenderingContext2D,
  callouts: FloatingCallout[],
  locale: Locale
): void {
  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  for (const c of callouts) {
    const t = c.life / c.maxLife;
    const alpha = t < 0.2 ? t / 0.2 : Math.max(0, 1 - (t - 0.2) / 0.8);
    ctx.globalAlpha = alpha * c.alpha;

    ctx.fillStyle = c.color;
    ctx.font = '500 18px "Cormorant Garamond", Georgia, serif';
    ctx.fillText(c.text, c.x, c.y);

    if (c.subText) {
      ctx.fillStyle = 'rgba(246, 240, 230, 0.8)';
      ctx.font =
        locale === 'ar'
          ? '400 12px "Cairo", "Amiri", sans-serif'
          : '400 10.5px "Montserrat", sans-serif';
      ctx.fillText(c.subText, c.x, c.y + 18);
    }
  }
  ctx.restore();
}
