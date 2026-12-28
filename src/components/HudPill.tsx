import { Volume2, VolumeX } from 'lucide-react';
import { BRAND_CONFIG, type Locale } from '../config/brandConfig';

interface HudPillProps {
  locale: Locale;
  purity: number;
  muted: boolean;
  showPurity: boolean;
  onToggleMute: () => void;
  onToggleLocale: () => void;
}

export function HudPill({
  locale,
  purity,
  muted,
  showPurity,
  onToggleMute,
  onToggleLocale,
}: HudPillProps) {
  const t = BRAND_CONFIG.copy[locale];
  const isAr = locale === 'ar';

  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-30 safe-hud-pad flex items-center justify-between gap-2 max-w-full">
      {/* Corner Bilingual Toggle */}
      <button
        type="button"
        onClick={onToggleLocale}
        aria-label={t.ariaLangSwitch}
        className="pointer-events-auto glass-pill h-10 min-w-[48px] px-3.5 rounded-full text-[11px] font-medium tracking-[0.12em] text-[#F2E8D6] hover:text-[#FFF8E6] hover:border-[rgba(238,212,142,0.58)] transition-colors cursor-pointer whitespace-nowrap shrink-0 flex items-center justify-center"
      >
        <span className={isAr ? 'font-body-en' : 'font-body-ar'}>{t.langSwitch}</span>
      </button>

      {/* Slim Floating Glass Pill HUD for Essence Purity % */}
      {showPurity ? (
        <div
          className="pointer-events-auto glass-pill rounded-full px-3.5 sm:px-5 h-10 flex items-center gap-2.5 sm:gap-4 flex-1 min-w-0 max-w-[330px] mx-auto"
          role="status"
          aria-live="polite"
        >
          <span
            className={`text-[11px] text-[#EFE5D4] whitespace-nowrap shrink-0 ${
              isAr
                ? 'font-body-ar font-normal'
                : 'font-body-en tracking-[0.1em] uppercase text-[10px]'
            }`}
          >
            {t.purityLabel}
          </span>

          {/* Delicate hair-thin gold progress track */}
          <div className="relative h-[2px] flex-1 bg-[rgba(255,248,224,0.16)] rounded-full overflow-hidden min-w-[36px]">
            <div
              className="absolute inset-y-0 rounded-full transition-[width] duration-300 ease-out"
              style={{
                width: `${Math.max(0, Math.min(100, purity))}%`,
                [isAr ? 'right' : 'left']: 0,
                background:
                  'linear-gradient(90deg, rgba(202,154,50,0.85) 0%, #F4E0A2 55%, #D4AF37 100%)',
                boxShadow: '0 0 10px rgba(232, 207, 135, 0.72)',
              }}
            />
          </div>

          <span className="font-editorial-en text-base font-medium text-[#F5DE98] tabular-nums leading-none whitespace-nowrap shrink-0 min-w-[38px] text-center">
            {purity}%
          </span>

          <button
            type="button"
            onClick={onToggleMute}
            aria-label={muted ? t.soundUnmute : t.soundMute}
            className="text-[#EAE0CC]/85 hover:text-[#FFF4D2] transition-colors p-1 cursor-pointer shrink-0 flex items-center justify-center min-w-[28px] min-h-[28px]"
          >
            {muted ? (
              <VolumeX className="w-4 h-4 stroke-[1.5]" />
            ) : (
              <Volume2 className="w-4 h-4 stroke-[1.5]" />
            )}
          </button>
        </div>
      ) : (
        <div className="flex-1" />
      )}

      {/* Corner Sound Button when Purity Pill is hidden (Start / Victory) */}
      {!showPurity && (
        <button
          type="button"
          onClick={onToggleMute}
          aria-label={muted ? t.soundUnmute : t.soundMute}
          className="pointer-events-auto glass-pill h-10 w-10 rounded-full text-[#F2E8D6]/90 hover:text-[#FFF8E6] hover:border-[rgba(238,212,142,0.58)] transition-colors cursor-pointer flex items-center justify-center shrink-0"
        >
          {muted ? (
            <VolumeX className="w-4 h-4 stroke-[1.5]" />
          ) : (
            <Volume2 className="w-4 h-4 stroke-[1.5]" />
          )}
        </button>
      )}
    </header>
  );
}
