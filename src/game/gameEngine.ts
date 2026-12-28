import { perfumeAudio } from '../audio/perfumeAudio';
import { BRAND_CONFIG, type Locale, type NoteKind } from '../config/brandConfig';
import { renderPerfumeScene } from './canvasRenderer';
import type {
  AmbientMote,
  BokehOrb,
  CaughtCounts,
  FallingNote,
  FloatingCallout,
  GamePhase,
  GlassRipple,
  HudSnapshot,
  LiquidBubble,
  ShimmerParticle,
} from './types';

type HudListener = (snapshot: HudSnapshot) => void;

export class NajdeerGameEngine {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private onHudUpdate: HudListener;

  private width = 1280;
  private height = 720;
  private dpr = 1;
  private rafId: number | null = null;
  private lastTimestamp = 0;
  private elapsed = 0;
  private reducedMotion = false;

  private phase: GamePhase = 'TITLE_MENU';
  private locale: Locale = 'ar';
  private purity = 0;
  private visualPurity = 0;
  private counts: CaughtCounts = { oud: 0, saffron: 0, rose: 0, mist: 0 };
  private hasMoved = false;

  // Bottle 2D critically-damped physical state
  private bottleX = 640;
  private bottleY = 640;
  private bottleTargetX = 640;
  private bottleTargetY = 640;
  private bottleVX = 0;
  private bottleVY = 0;
  private bottleTilt = 0;
  private bottleWidth = 108;
  private bottleHeight = 148;
  private bottleRestY = 640;

  // Fluid & luxury animation states
  private sloshAngle = 0;
  private sloshVel = 0;
  private wavePhase = 0;
  private waveAmp = 2.0;
  private glowBoost = 0;
  private mistDim = 0;
  private capLift = 0;
  private capLiftTarget = 0;
  private capPeekTimer = 0;
  private sprayActive = 0;
  private finaleTimer = 0;
  private sprayEmitTimer = 0;

  // World entities
  private bokehOrbs: BokehOrb[] = [];
  private ambientMotes: AmbientMote[] = [];
  private fallingNotes: FallingNote[] = [];
  private particles: ShimmerParticle[] = [];
  private ripples: GlassRipple[] = [];
  private callouts: FloatingCallout[] = [];
  private bubbles: LiquidBubble[] = [];

  private nextNoteId = 1;
  private spawnTimer = 0;
  private lastSpawnX = 0.5;
  private activePointerId: number | null = null;
  private pointerOffsetX = 0;
  private pointerOffsetY = 0;
  private keysPressed = new Set<string>();
  private lastEmittedPurity = -1;
  private lastEmittedPhase: GamePhase | null = null;
  private lastEmittedMoved = false;
  private resizeObserver: ResizeObserver | null = null;

  constructor(canvas: HTMLCanvasElement, onHudUpdate: HudListener) {
    this.canvas = canvas;
    const context = canvas.getContext('2d');
    if (!context) {
      throw new Error('Could not initialize 2D canvas context');
    }
    this.ctx = context;
    this.onHudUpdate = onHudUpdate;

    this.reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    this.initAmbientScene();
    this.resize();
    this.attachEvents();
    this.emitHud(true);
  }

  private initAmbientScene(): void {
    const hues: BokehOrb['hue'][] = ['gold', 'amber', 'champagne', 'rose', 'gold', 'rose'];
    this.bokehOrbs = Array.from({ length: 14 }, (_, i) => ({
      x: Math.random(),
      y: Math.random(),
      radiusRatio: 0.15 + Math.random() * 0.24,
      vx: (Math.random() - 0.5) * 0.014,
      vy: (Math.random() - 0.5) * 0.011,
      hue: hues[i % hues.length],
      alpha: 0.34 + Math.random() * 0.36,
      phase: Math.random() * Math.PI * 2,
    }));

    this.ambientMotes = Array.from({ length: 38 }, () => ({
      x: Math.random(),
      y: Math.random(),
      r: 0.8 + Math.random() * 1.5,
      vy: 0.009 + Math.random() * 0.017,
      driftPhase: Math.random() * Math.PI * 2,
      alpha: 0.22 + Math.random() * 0.34,
    }));

    this.bubbles = Array.from({ length: 14 }, () => ({
      u: (Math.random() - 0.5) * 0.82,
      v: Math.random(),
      r: 1.0 + Math.random() * 1.8,
      speed: 0.08 + Math.random() * 0.14,
      wobblePhase: Math.random() * Math.PI * 2,
    }));
  }

  public startLoop(): void {
    if (this.rafId !== null) return;
    this.lastTimestamp = performance.now();
    const tick = (now: number) => {
      const rawDt = (now - this.lastTimestamp) / 1000;
      this.lastTimestamp = now;
      const dt = Math.min(0.05, Math.max(0.001, rawDt));

      this.update(dt);
      this.draw();
      this.rafId = requestAnimationFrame(tick);
    };
    this.rafId = requestAnimationFrame(tick);
  }

  public destroy(): void {
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    this.detachEvents();
  }

  public setLocale(locale: Locale): void {
    this.locale = locale;
  }

  public startGame(): void {
    perfumeAudio.playStartChime();
    this.phase = 'PLAYING';
    this.purity = 0;
    this.visualPurity = 0;
    this.counts = { oud: 0, saffron: 0, rose: 0, mist: 0 };
    this.hasMoved = false;
    this.fallingNotes = [];
    this.particles = [];
    this.ripples = [];
    this.callouts = [];
    this.glowBoost = 0.32;
    this.mistDim = 0;
    this.capLiftTarget = 0.08;
    this.capPeekTimer = 0;
    this.sprayActive = 0;
    this.finaleTimer = 0;
    this.spawnTimer = 0.42;
    this.bottleTargetX = this.width * 0.5;
    this.bottleTargetY = this.bottleRestY - this.height * 0.08;
    this.emitHud(true);
  }

  public replayGame(): void {
    this.startGame();
  }

  private getVerticalLimits(): { minY: number; maxY: number } {
    // Allow bottle to rise gracefully up through the mid-stage without touching the top HUD pill
    const minY = Math.max(this.bottleHeight + 130, this.height * 0.44);
    const maxY = this.bottleRestY;
    return { minY: Math.min(minY, maxY - 24), maxY };
  }

  private resize = (): void => {
    const parent = this.canvas.parentElement;
    const rect = parent?.getBoundingClientRect();
    const viewW = document.documentElement.clientWidth || window.innerWidth;
    const viewH = window.visualViewport?.height || document.documentElement.clientHeight || window.innerHeight;
    const rawW = rect && rect.width > 0 ? Math.min(rect.width, viewW) : viewW;
    const rawH = rect && rect.height > 0 ? Math.min(rect.height, viewH) : viewH;

    this.width = Math.max(280, Math.floor(rawW));
    this.height = Math.max(380, Math.floor(rawH));
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);

    this.canvas.width = Math.round(this.width * this.dpr);
    this.canvas.height = Math.round(this.height * this.dpr);
    this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);

    // Responsive crystal flacon proportions (tailored for Android, iPhone, tablet & desktop)
    const isNarrow = this.width < 520;
    const isShort = this.height < 680;
    const scale = isNarrow ? 0.82 : isShort ? 0.88 : 1.04;
    this.bottleWidth = Math.round(108 * scale);
    this.bottleHeight = Math.round(146 * scale);
    // Lift plinth slightly on mobile so bottle sits gracefully above home indicator / gesture bar
    this.bottleRestY = this.height - (isNarrow ? 64 : 52);

    if (this.phase === 'TITLE_MENU') {
      this.bottleX = this.width * 0.5;
      this.bottleTargetX = this.width * 0.5;
      this.bottleY = this.bottleRestY - 12;
      this.bottleTargetY = this.bottleRestY - 12;
    } else {
      const margin = this.bottleWidth * 0.6;
      const { minY, maxY } = this.getVerticalLimits();
      this.bottleX = clamp(this.bottleX, margin, this.width - margin);
      this.bottleTargetX = clamp(this.bottleTargetX, margin, this.width - margin);
      this.bottleY = clamp(this.bottleY, minY, maxY);
      this.bottleTargetY = clamp(this.bottleTargetY, minY, maxY);
    }
  };

  private attachEvents(): void {
    window.addEventListener('resize', this.resize);
    window.visualViewport?.addEventListener('resize', this.resize);
    window.addEventListener('orientationchange', this.resize);
    window.addEventListener('keydown', this.handleKeyDown);
    window.addEventListener('keyup', this.handleKeyUp);

    if (typeof ResizeObserver !== 'undefined' && this.canvas.parentElement) {
      this.resizeObserver = new ResizeObserver(() => this.resize());
      this.resizeObserver.observe(this.canvas.parentElement);
    }

    this.canvas.addEventListener('pointerdown', this.handlePointerDown);
    window.addEventListener('pointermove', this.handlePointerMove);
    window.addEventListener('pointerup', this.handlePointerUp);
    window.addEventListener('pointercancel', this.handlePointerUp);
    this.canvas.addEventListener('touchstart', this.preventTouchScroll, { passive: false });
    this.canvas.addEventListener('touchmove', this.preventTouchScroll, { passive: false });
  }

  private detachEvents(): void {
    window.removeEventListener('resize', this.resize);
    window.visualViewport?.removeEventListener('resize', this.resize);
    window.removeEventListener('orientationchange', this.resize);
    window.removeEventListener('keydown', this.handleKeyDown);
    window.removeEventListener('keyup', this.handleKeyUp);

    if (this.resizeObserver) {
      this.resizeObserver.disconnect();
      this.resizeObserver = null;
    }

    this.canvas.removeEventListener('pointerdown', this.handlePointerDown);
    window.removeEventListener('pointermove', this.handlePointerMove);
    window.removeEventListener('pointerup', this.handlePointerUp);
    window.removeEventListener('pointercancel', this.handlePointerUp);
    this.canvas.removeEventListener('touchstart', this.preventTouchScroll);
    this.canvas.removeEventListener('touchmove', this.preventTouchScroll);
  }

  private preventTouchScroll = (e: TouchEvent): void => {
    if (this.phase === 'PLAYING') {
      e.preventDefault();
    }
  };

  private handleKeyDown = (e: KeyboardEvent): void => {
    const k = e.key.toLowerCase();
    if (['arrowleft', 'arrowright', 'arrowup', 'arrowdown', 'a', 'd', 'w', 's'].includes(k)) {
      this.keysPressed.add(k);
      if (this.phase === 'PLAYING' && !this.hasMoved) {
        this.hasMoved = true;
        this.emitHud(true);
      }
    }
  };

  private handleKeyUp = (e: KeyboardEvent): void => {
    this.keysPressed.delete(e.key.toLowerCase());
  };

  private handlePointerDown = (e: PointerEvent): void => {
    if (this.phase !== 'PLAYING') return;
    perfumeAudio.unlock();
    this.activePointerId = e.pointerId;
    try {
      this.canvas.setPointerCapture(e.pointerId);
    } catch {
      // Ignore if synthetic event lacks active pointer
    }

    const rect = this.canvas.getBoundingClientRect();
    const px = e.clientX - rect.left;
    const py = e.clientY - rect.top;

    const bottleCenterY = this.bottleY - this.bottleHeight * 0.45;
    if (Math.hypot(px - this.bottleX, py - bottleCenterY) < this.bottleHeight * 0.72) {
      this.pointerOffsetX = this.bottleX - px;
      this.pointerOffsetY = bottleCenterY - py;
    } else {
      // Glide smoothly straight toward touched coordinate (slightly lifting finger above bottle so it isn't covered)
      this.pointerOffsetX = 0;
      this.pointerOffsetY = e.pointerType === 'touch' ? -28 : 0;
      this.setBottleTarget(px, py + this.bottleHeight * 0.45 + this.pointerOffsetY);
    }
    if (!this.hasMoved) {
      this.hasMoved = true;
      this.emitHud(true);
    }
  };

  private handlePointerMove = (e: PointerEvent): void => {
    if (this.phase !== 'PLAYING') return;
    const rect = this.canvas.getBoundingClientRect();
    const px = e.clientX - rect.left;
    const py = e.clientY - rect.top;

    if (e.pointerType === 'mouse' && this.activePointerId === null) {
      // Silky 2D cursor glide on desktop
      this.setBottleTarget(px, py + this.bottleHeight * 0.45);
      if (!this.hasMoved && Math.hypot(px - this.width * 0.5, py - this.bottleRestY) > 28) {
        this.hasMoved = true;
        this.emitHud(true);
      }
      return;
    }

    if (this.activePointerId !== e.pointerId) return;
    this.setBottleTarget(px + this.pointerOffsetX, py + this.pointerOffsetY + this.bottleHeight * 0.45);
  };

  private handlePointerUp = (e: PointerEvent): void => {
    if (this.activePointerId === e.pointerId) {
      try {
        this.canvas.releasePointerCapture(e.pointerId);
      } catch {
        // Ignore release errors
      }
      this.activePointerId = null;
      this.pointerOffsetX = 0;
      this.pointerOffsetY = 0;
    }
  };

  private setBottleTarget(rawX: number, rawY: number): void {
    const margin = this.bottleWidth * 0.58;
    const { minY, maxY } = this.getVerticalLimits();
    this.bottleTargetX = clamp(rawX, margin, this.width - margin);
    this.bottleTargetY = clamp(rawY, minY, maxY);
  }

  private update(dt: number): void {
    const motionFactor = this.reducedMotion ? 0.35 : 1;
    this.elapsed += dt * motionFactor;

    // 1. Bokeh orbs & ambient motes drift smoothly in all states
    for (const orb of this.bokehOrbs) {
      orb.x += orb.vx * dt * motionFactor;
      orb.y += orb.vy * dt * motionFactor;
      if (orb.x < -0.18) orb.x = 1.18;
      if (orb.x > 1.18) orb.x = -0.18;
      if (orb.y < -0.18) orb.y = 1.18;
      if (orb.y > 1.18) orb.y = -0.18;
    }

    for (const mote of this.ambientMotes) {
      mote.y -= mote.vy * dt * motionFactor;
      if (mote.y < -0.04) {
        mote.y = 1.04;
        mote.x = Math.random();
      }
    }

    // 2. Bubbles gently rising inside liquid
    for (const b of this.bubbles) {
      b.v += b.speed * dt;
      if (b.v > 0.98) {
        b.v = 0.02;
        b.u = (Math.random() - 0.5) * 0.82;
      }
    }

    // 3. Keyboard 2D gliding & rising
    if (this.phase === 'PLAYING') {
      const moveSpeed = Math.max(440, this.width * 0.62);
      const liftSpeed = Math.max(360, this.height * 0.48);
      let dx = 0;
      let dy = 0;
      if (this.keysPressed.has('arrowleft') || this.keysPressed.has('a')) dx -= 1;
      if (this.keysPressed.has('arrowright') || this.keysPressed.has('d')) dx += 1;
      if (this.keysPressed.has('arrowup') || this.keysPressed.has('w')) dy -= 1;
      if (this.keysPressed.has('arrowdown') || this.keysPressed.has('s')) dy += 1;
      if (dx !== 0 || dy !== 0) {
        this.setBottleTarget(this.bottleTargetX + dx * moveSpeed * dt, this.bottleTargetY + dy * liftSpeed * dt);
      }
    }

    // 4. Bottle phase targets (with smooth levitation & victory rise to center stage!)
    if (this.phase === 'TITLE_MENU') {
      this.bottleTargetX = this.width * 0.5 + Math.sin(this.elapsed * 0.65) * Math.min(26, this.width * 0.04);
      this.bottleTargetY = this.bottleRestY - 14 + Math.sin(this.elapsed * 1.15) * 7;
      const showcasePurity = 48 + Math.sin(this.elapsed * 0.48) * 8;
      this.visualPurity += (showcasePurity - this.visualPurity) * Math.min(1, dt * 2.2);
      this.capLiftTarget = 0;
    } else if (this.phase === 'MIST_FINALE') {
      // Dramatically rise and glide into exact center pedestal!
      this.bottleTargetX = this.width * 0.5;
      this.bottleTargetY = Math.min(this.bottleRestY - 88, this.height * 0.65);
      this.visualPurity += (100 - this.visualPurity) * Math.min(1, dt * 5.2);
    } else if (this.phase === 'VICTORY') {
      // Gently hover in place beneath the VIP Invitation Card
      this.bottleTargetX = this.width * 0.5;
      this.bottleTargetY = this.bottleRestY - 16 + Math.sin(this.elapsed * 1.2) * 6;
      this.visualPurity += (100 - this.visualPurity) * Math.min(1, dt * 4.5);
    } else {
      this.visualPurity += (this.purity - this.visualPurity) * Math.min(1, dt * 5.2);
    }

    // Silky critically-damped 2D spring physics (feels weightless yet luxurious)
    const stiffness = this.phase === 'PLAYING' ? 92 : this.phase === 'MIST_FINALE' ? 42 : 24;
    const dampingXY = 2 * Math.sqrt(stiffness) * 0.92; // silky smooth with near-zero overshoot
    const ax = (this.bottleTargetX - this.bottleX) * stiffness - this.bottleVX * dampingXY;
    const ay = (this.bottleTargetY - this.bottleY) * stiffness - this.bottleVY * dampingXY;

    this.bottleVX += ax * dt;
    this.bottleVY += ay * dt;
    this.bottleX += this.bottleVX * dt;
    this.bottleY += this.bottleVY * dt;

    // Gentle body bank tilt responding organically to horizontal velocity
    const targetTilt = clamp(this.bottleVX * 0.00018, -0.14, 0.14);
    this.bottleTilt += (targetTilt - this.bottleTilt) * (1 - Math.exp(-10 * dt));

    // Fluid slosh responds organically to horizontal & vertical movement
    const targetSlosh = clamp((-this.bottleVX * 0.0004 - ax * 0.000016), -0.26, 0.26);
    const springK = 36;
    const dampingSlosh = 5.4;
    const sloshAccel = (targetSlosh - this.sloshAngle) * springK - this.sloshVel * dampingSlosh;
    this.sloshVel += sloshAccel * dt;
    this.sloshAngle = clamp(this.sloshAngle + this.sloshVel * dt, -0.3, 0.3);

    const speedMag = Math.hypot(this.bottleVX, this.bottleVY * 0.65);
    this.wavePhase += dt * (2.5 + Math.min(5.2, speedMag * 0.009));
    const desiredAmp = 1.6 + Math.min(5.2, speedMag * 0.01) + this.glowBoost * 2.4;
    this.waveAmp += (desiredAmp - this.waveAmp) * Math.min(1, dt * 6);

    // Smooth glow/dim/cap transitions
    this.glowBoost = Math.max(0, this.glowBoost - dt * 1.45);
    this.mistDim = Math.max(0, this.mistDim - dt * 0.92);

    if (this.phase === 'PLAYING') {
      if (this.capPeekTimer > 0) {
        this.capPeekTimer -= dt;
        this.capLiftTarget = 0.28;
      } else {
        this.capLiftTarget = 0.06;
      }
    }
    this.capLift += (this.capLiftTarget - this.capLift) * (1 - Math.exp(-7 * dt));

    // 5. Phase-specific updates
    if (this.phase === 'PLAYING') {
      this.updateSpawner(dt);
      this.updateNotes(dt);
    } else if (this.phase === 'MIST_FINALE') {
      this.finaleTimer += dt;
      this.capLiftTarget = 1.0;
      if (this.finaleTimer > 0.32) {
        this.sprayActive = Math.min(1, (this.finaleTimer - 0.32) / 0.36);
        this.sprayEmitTimer -= dt;
        if (this.sprayEmitTimer <= 0) {
          this.emitAtomizerMistBurst(7);
          this.sprayEmitTimer = 0.03;
        }
      }
      for (const note of this.fallingNotes) {
        note.caught = true;
        note.fadeOut -= dt * 2.6;
      }
      this.fallingNotes = this.fallingNotes.filter((n) => n.fadeOut > 0);

      if (this.finaleTimer >= 1.9) {
        this.phase = 'VICTORY';
        this.emitHud(true);
      }
    } else if (this.phase === 'VICTORY') {
      this.capLiftTarget = 1.0;
      this.sprayActive = Math.max(0.22, this.sprayActive - dt * 0.4);
      this.sprayEmitTimer -= dt;
      if (this.sprayEmitTimer <= 0) {
        this.emitAtomizerMistBurst(2);
        this.sprayEmitTimer = 0.14;
      }
    }

    // 6. Update particles, ripples, callouts
    this.updateEffects(dt);
    this.emitHud(false);
  }

  private updateSpawner(dt: number): void {
    this.spawnTimer -= dt;
    if (this.spawnTimer > 0) return;

    const purityRatio = this.purity / 100;
    const baseInterval = 1.08 - purityRatio * 0.24;
    this.spawnTimer = baseInterval + (Math.random() - 0.35) * 0.28;

    const kind = this.pickNoteKind();
    const specMargin = Math.max(48, this.width * 0.08);
    let normX = Math.random();
    if (Math.abs(normX - this.lastSpawnX) < 0.16) {
      normX = (normX + 0.35 + Math.random() * 0.3) % 1;
    }
    this.lastSpawnX = normX;
    const baseX = specMargin + normX * (this.width - specMargin * 2);

    const speedBase = this.height * 0.225;
    const kindSpeedMult =
      kind === 'saffron' ? 1.14 : kind === 'mist' ? 1.04 : kind === 'oud' ? 0.96 : 0.92;

    this.fallingNotes.push({
      id: this.nextNoteId++,
      kind,
      baseX,
      x: baseX,
      y: -36,
      vy: (speedBase + purityRatio * this.height * 0.065) * kindSpeedMult,
      vxSwayAmp: 12 + Math.random() * 18,
      swayFreq: 1.1 + Math.random() * 0.85,
      swayPhase: Math.random() * Math.PI * 2,
      rotation: (Math.random() - 0.5) * 0.5,
      vRot: (Math.random() - 0.5) * (kind === 'rose' ? 0.9 : 0.45),
      scale: this.width < 520 ? 0.95 : 1.06,
      radius: 23,
      caught: false,
      fadeOut: 1,
    });
  }

  private pickNoteKind(): NoteKind {
    const r = Math.random();
    if (this.purity < 15) {
      if (r < 0.38) return 'oud';
      if (r < 0.68) return 'rose';
      if (r < 0.88) return 'saffron';
      return 'mist';
    }
    if (r < 0.28) return 'oud';
    if (r < 0.50) return 'saffron';
    if (r < 0.74) return 'rose';
    return 'mist';
  }

  private updateNotes(dt: number): void {
    const catchYTop = this.bottleY - this.bottleHeight - 40;
    const catchYBottom = this.bottleY - this.bottleHeight * 0.24;
    const catchHalfW = this.bottleWidth * 0.6;

    for (const note of this.fallingNotes) {
      if (note.caught) {
        note.fadeOut -= dt * 4.5;
        continue;
      }

      note.y += note.vy * dt;
      note.swayPhase += note.swayFreq * dt;
      note.x = note.baseX + Math.sin(note.swayPhase) * note.vxSwayAmp;
      note.rotation += note.vRot * dt;

      if (
        note.y >= catchYTop &&
        note.y <= catchYBottom &&
        Math.abs(note.x - this.bottleX) <= catchHalfW + note.radius * 0.45
      ) {
        note.caught = true;
        this.handleCatch(note);
      }
    }

    this.fallingNotes = this.fallingNotes.filter(
      (n) => (!n.caught && n.y < this.height + 60) || (n.caught && n.fadeOut > 0.02)
    );
  }

  private handleCatch(note: FallingNote): void {
    const spec = BRAND_CONFIG.notes[note.kind];
    this.counts[note.kind] += 1;
    this.purity = clamp(this.purity + spec.delta, 0, 100);
    perfumeAudio.playNoteCatch(note.kind);

    const catchX = this.bottleX + (note.x - this.bottleX) * 0.35;
    const catchY = this.bottleY - this.bottleHeight - 8;

    if (note.kind === 'mist') {
      this.mistDim = Math.min(1, this.mistDim + 0.85);
      this.ripples.push({
        x: catchX,
        y: catchY,
        radius: 14,
        maxRadius: 68,
        alpha: 0.48,
        color: 'rgba(176, 182, 192, 0.85)',
        lineWidth: 1.2,
      });

      for (let i = 0; i < 12; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = 28 + Math.random() * 52;
        this.particles.push({
          x: catchX,
          y: catchY,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 18,
          size: 3 + Math.random() * 4.5,
          alpha: 0.45,
          life: 0,
          maxLife: 0.65 + Math.random() * 0.35,
          color: 'rgba(164, 170, 180, 0.72)',
          isMist: true,
        });
      }
    } else {
      this.glowBoost = Math.min(1, this.glowBoost + 0.92);
      this.capPeekTimer = 0.48;
      this.sloshVel += (note.x - this.bottleX) * 0.014;
      // Subtle buoyant micro-lift kick on positive catch!
      this.bottleVY -= 62;

      this.ripples.push({
        x: catchX,
        y: catchY,
        radius: 10,
        maxRadius: 84,
        alpha: 0.76,
        color: spec.accentHex,
        lineWidth: 1.35,
      });
      this.ripples.push({
        x: catchX,
        y: catchY,
        radius: 6,
        maxRadius: 58,
        alpha: 0.52,
        color: '#FFF4D4',
        lineWidth: 0.85,
      });

      for (let i = 0; i < 18; i++) {
        const angle = -Math.PI * 0.1 - Math.random() * Math.PI * 0.8;
        const speed = 38 + Math.random() * 96;
        this.particles.push({
          x: catchX + (Math.random() - 0.5) * 20,
          y: catchY + (Math.random() - 0.5) * 8,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 12,
          size: 1.0 + Math.random() * 2.2,
          alpha: 0.88,
          life: 0,
          maxLife: 0.75 + Math.random() * 0.55,
          color: i % 3 === 0 ? '#FFF6D8' : spec.accentHex,
        });
      }
    }

    // Stagger floating typography cleanly so consecutive catches never overlap
    let calloutX = clamp(catchX, 56, this.width - 56);
    let calloutY = catchY - 26;
    for (const prev of this.callouts) {
      if (Math.abs(prev.x - calloutX) < 76 && Math.abs(prev.y - calloutY) < 42) {
        calloutY = prev.y - 44;
      }
    }

    this.callouts.push({
      x: calloutX,
      y: calloutY,
      vy: -48,
      text: `${spec.delta > 0 ? '+' : ''}${spec.delta}%`,
      subText: spec.label[this.locale],
      color: note.kind === 'mist' ? '#C2C7D0' : '#F8E3A0',
      alpha: 0.98,
      life: 0,
      maxLife: 1.05,
    });

    if (this.purity >= 100 && this.phase === 'PLAYING') {
      this.purity = 100;
      this.phase = 'MIST_FINALE';
      this.finaleTimer = 0;
      this.sprayEmitTimer = 0;
      this.glowBoost = 1;
      perfumeAudio.playVictorySoundscape();
      this.emitHud(true);
    } else {
      this.emitHud(true);
    }
  }

  private emitAtomizerMistBurst(count: number): void {
    const nozzleX = this.bottleX;
    const nozzleY = this.bottleY - this.bottleHeight - this.bottleHeight * 0.14;

    for (let i = 0; i < count; i++) {
      const spread = (Math.random() - 0.5) * 1.15;
      const angle = -Math.PI / 2 + spread;
      const speed = 145 + Math.random() * 220;
      const isCloud = Math.random() < 0.44;

      this.particles.push({
        x: nozzleX + (Math.random() - 0.5) * 6,
        y: nozzleY,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        size: isCloud ? 5.5 + Math.random() * 7.5 : 1.0 + Math.random() * 2.1,
        alpha: isCloud ? 0.28 : 0.9,
        life: 0,
        maxLife: isCloud ? 1.2 + Math.random() * 0.65 : 1.1 + Math.random() * 0.85,
        color:
          i % 4 === 0
            ? 'rgba(255, 248, 224, 0.95)'
            : isCloud
              ? 'rgba(244, 206, 120, 0.48)'
              : '#F2D888',
        isMist: isCloud,
      });
    }
  }

  private updateEffects(dt: number): void {
    for (const r of this.ripples) {
      r.radius += (r.maxRadius - r.radius) * (1 - Math.exp(-5.4 * dt)) + 22 * dt;
      r.alpha = Math.max(0, 1 - r.radius / r.maxRadius) * 0.72;
    }
    this.ripples = this.ripples.filter((r) => r.radius < r.maxRadius && r.alpha > 0.01);

    for (const p of this.particles) {
      p.life += dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vx *= Math.exp(-(p.isMist ? 2.4 : 1.8) * dt);
      p.vy *= Math.exp(-(p.isMist ? 2.2 : 1.5) * dt);
      if (!p.isMist) {
        p.vy -= 8 * dt;
      } else {
        p.size += dt * 7.5;
      }
    }
    this.particles = this.particles.filter((p) => p.life < p.maxLife);

    for (const c of this.callouts) {
      c.life += dt;
      c.y += c.vy * dt;
      c.vy *= Math.exp(-1.4 * dt);
    }
    this.callouts = this.callouts.filter((c) => c.life < c.maxLife);
  }

  private draw(): void {
    renderPerfumeScene(this.ctx, {
      width: this.width,
      height: this.height,
      time: this.elapsed,
      locale: this.locale,
      bokehOrbs: this.bokehOrbs,
      ambientMotes: this.ambientMotes,
      fallingNotes: this.fallingNotes,
      particles: this.particles,
      ripples: this.ripples,
      callouts: this.callouts,
      bubbles: this.bubbles,
      reducedMotion: this.reducedMotion,
      bottle: {
        x: this.bottleX,
        y: this.bottleY,
        restY: this.bottleRestY,
        width: this.bottleWidth,
        height: this.bottleHeight,
        purity: this.visualPurity,
        sloshAngle: this.sloshAngle,
        tiltAngle: this.bottleTilt,
        wavePhase: this.wavePhase,
        waveAmp: this.waveAmp,
        glowBoost: this.glowBoost,
        mistDim: this.mistDim,
        capLift: this.capLift,
        sprayActive: this.sprayActive,
        phase: this.phase,
      },
    });
  }

  private emitHud(force: boolean): void {
    if (
      !force &&
      this.purity === this.lastEmittedPurity &&
      this.phase === this.lastEmittedPhase &&
      this.hasMoved === this.lastEmittedMoved
    ) {
      return;
    }
    this.lastEmittedPurity = this.purity;
    this.lastEmittedPhase = this.phase;
    this.lastEmittedMoved = this.hasMoved;
    this.onHudUpdate({
      phase: this.phase,
      purity: Math.round(this.purity),
      counts: { ...this.counts },
      hasMoved: this.hasMoved,
    });
  }
}

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}
