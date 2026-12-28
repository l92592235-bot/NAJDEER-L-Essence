import { useCallback, useEffect, useRef, useState } from 'react';
import { perfumeAudio } from './audio/perfumeAudio';
import { HudPill } from './components/HudPill';
import { StartOverlay } from './components/StartOverlay';
import { VictoryOverlay } from './components/VictoryOverlay';
import { BRAND_CONFIG, type Locale } from './config/brandConfig';
import { NajdeerGameEngine } from './game/gameEngine';
import type { HudSnapshot } from './game/types';

export default function App() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const engineRef = useRef<NajdeerGameEngine | null>(null);

  const [locale, setLocale] = useState<Locale>('ar');
  const [muted, setMuted] = useState(false);
  const [hud, setHud] = useState<HudSnapshot>({
    phase: 'TITLE_MENU',
    purity: 0,
    counts: { oud: 0, saffron: 0, rose: 0, mist: 0 },
    hasMoved: false,
  });

  // Sync document direction and language attribute for seamless Arabic RTL / English LTR
  useEffect(() => {
    const dir = locale === 'ar' ? 'rtl' : 'ltr';
    document.documentElement.dir = dir;
    document.documentElement.lang = locale;
    engineRef.current?.setLocale(locale);
  }, [locale]);

  // Mount and manage the HTML5 Canvas game engine lifecycle
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const engine = new NajdeerGameEngine(canvas, (snapshot) => {
      setHud(snapshot);
    });
    engine.setLocale(locale);
    engine.startLoop();
    engineRef.current = engine;

    return () => {
      engine.destroy();
      engineRef.current = null;
    };
    // Intentionally run once on mount; locale updates go through engineRef.current.setLocale
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleBegin = useCallback(() => {
    engineRef.current?.startGame();
  }, []);

  const handleReplay = useCallback(() => {
    engineRef.current?.replayGame();
  }, []);

  const handleToggleMute = useCallback(() => {
    const nextMuted = perfumeAudio.toggleMute();
    setMuted(nextMuted);
  }, []);

  const handleToggleLocale = useCallback(() => {
    setLocale((prev) => (prev === 'ar' ? 'en' : 'ar'));
  }, []);

  const t = BRAND_CONFIG.copy[locale];
  const isAr = locale === 'ar';
  const showPurityHud = hud.phase === 'PLAYING' || hud.phase === 'MIST_FINALE';

  return (
    <main
      dir={isAr ? 'rtl' : 'ltr'}
      className="fixed inset-0 w-full h-[100dvh] max-w-full overflow-hidden bg-gradient-to-br from-[#2B1322] via-[#3E1B2F] to-[#1A1121] select-none"
    >
      {/* Full-Viewport Interactive HTML5 Canvas */}
      <canvas
        ref={canvasRef}
        className={`block w-full h-full touch-none ${
          hud.phase === 'PLAYING' ? 'cursor-grab active:cursor-grabbing' : 'cursor-default'
        }`}
        aria-label={BRAND_CONFIG.collectionLabelEn}
      />

      {/* Slim Glass Pill HUD & Corner Bilingual Toggle */}
      <HudPill
        locale={locale}
        purity={hud.purity}
        muted={muted}
        showPurity={showPurityHud}
        onToggleMute={handleToggleMute}
        onToggleLocale={handleToggleLocale}
      />

      {/* Subtle disappearing gesture cue during initial moments of play */}
      {hud.phase === 'PLAYING' && !hud.hasMoved && (
        <div
          className="pointer-events-none fixed inset-x-0 z-20 flex justify-center px-6"
          style={{ top: 'max(4.5rem, calc(env(safe-area-inset-top, 0px) + 4rem))' }}
        >
          <p
            className={`text-xs sm:text-[13px] text-[#F2E9D8]/76 text-center max-w-[320px] leading-relaxed ${
              isAr ? 'font-body-ar font-light' : 'font-body-en font-light tracking-[0.04em]'
            }`}
          >
            {t.dragHint}
          </p>
        </div>
      )}

      {/* Brief quiet caption during atomizer mist spray finale */}
      {hud.phase === 'MIST_FINALE' && (
        <div className="pointer-events-none fixed inset-x-0 top-[22%] z-20 flex justify-center px-6 animate-overlay-in">
          <p
            className={`text-lg sm:text-2xl text-[#F7E3A2] text-center ${
              isAr ? 'font-editorial-ar tracking-[0.06em]' : 'font-editorial-en tracking-[0.14em]'
            }`}
          >
            {t.mistFinaleCaption}
          </p>
        </div>
      )}

      {/* Frosted-Glass Start Overlay */}
      {hud.phase === 'TITLE_MENU' && <StartOverlay locale={locale} onBegin={handleBegin} />}

      {/* Frosted-Glass VIP Invitation Victory Card */}
      {hud.phase === 'VICTORY' && (
        <VictoryOverlay locale={locale} counts={hud.counts} onReplay={handleReplay} />
      )}
    </main>
  );
}
