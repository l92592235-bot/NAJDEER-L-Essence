import { BRAND_CONFIG, type Locale, type NoteKind } from '../config/brandConfig';
import { CrestMark, NoteMiniIcon } from './CrestMark';

interface StartOverlayProps {
  locale: Locale;
  onBegin: () => void;
}

const NOTE_ORDER: NoteKind[] = ['oud', 'saffron', 'rose', 'mist'];

export function StartOverlay({ locale, onBegin }: StartOverlayProps) {
  const t = BRAND_CONFIG.copy[locale];
  const isAr = locale === 'ar';

  return (
    <div
      dir={isAr ? 'rtl' : 'ltr'}
      className="fixed inset-0 z-20 safe-overlay-pad overflow-y-auto overflow-x-hidden flex flex-col items-center pointer-events-none"
    >
      <div className="pointer-events-auto animate-overlay-in glass-surface rounded-[26px] w-full max-w-[392px] sm:max-w-[440px] mx-auto my-auto px-5 py-6 sm:px-8 sm:py-8 text-center shrink-0">
        {/* Minimalist Crest */}
        <div className="flex justify-center mb-2.5">
          <CrestMark className="w-10 h-10 sm:w-11 sm:h-11" />
        </div>

        {/* Quiet Editorial Eyebrow */}
        <p
          className={`text-[11px] sm:text-xs text-[#E8D292]/90 mb-2 ${
            isAr ? 'font-body-ar font-normal tracking-[0.03em]' : 'font-body-en tracking-[0.2em]'
          }`}
        >
          {t.eyebrow}
        </p>

        {/* Bilingual Haute Parfumerie Title */}
        <h1 className="flex flex-col items-center gap-0.5 mb-3 text-balance">
          <span className="font-editorial-en text-[30px] sm:text-[38px] font-medium tracking-[0.2em] text-[#FBF5E9] leading-tight ps-[0.2em]">
            {BRAND_CONFIG.brandNameEn}
          </span>
          <span
            className="font-editorial-ar text-[24px] sm:text-[28px] font-normal tracking-[0.12em] text-[#EAD38C] leading-snug"
            lang="ar"
          >
            {BRAND_CONFIG.brandNameAr}
          </span>
        </h1>

        {/* Hairline decorative divider */}
        <div
          className="mx-auto mb-3.5 h-px w-16"
          style={{
            background:
              'linear-gradient(90deg, rgba(212,175,55,0) 0%, rgba(232,207,135,0.65) 50%, rgba(212,175,55,0) 100%)',
          }}
        />

        {/* Editorial Subtitle */}
        <p
          className={`text-[13.5px] sm:text-[14.5px] text-[#F2E9D8]/85 leading-relaxed max-w-[320px] mx-auto mb-5 ${
            isAr ? 'font-body-ar font-light' : 'font-body-en font-light tracking-[0.01em]'
          }`}
        >
          {t.subtitle}
        </p>

        {/* Subtle Unboxed Botanical Note Key (Zero Pills) */}
        <div className="border-t border-b border-[rgba(232,198,102,0.18)] py-3 mb-6 grid grid-cols-2 sm:grid-cols-4 gap-x-2 gap-y-2.5 text-center">
          {NOTE_ORDER.map((kind) => {
            const spec = BRAND_CONFIG.notes[kind];
            return (
              <div key={kind} className="flex flex-col items-center gap-0.5 min-w-0">
                <div className="flex items-center gap-1">
                  <NoteMiniIcon kind={kind} />
                  <span
                    className={`font-editorial-en text-sm tabular-nums ${
                      kind === 'mist' ? 'text-[#B2B8C2]' : 'text-[#F6DE98]'
                    }`}
                  >
                    {spec.delta > 0 ? `+${spec.delta}%` : `${spec.delta}%`}
                  </span>
                </div>
                <span
                  className={`text-[11px] text-[#ECE3D4]/75 whitespace-nowrap ${
                    isAr ? 'font-body-ar' : 'font-body-en text-[10px] tracking-[0.03em]'
                  }`}
                >
                  {spec.label[locale]}
                </span>
              </div>
            );
          })}
        </div>

        {/* Refined Champagne-Gold Glass Primary Button (48px mobile touch target) */}
        <button
          type="button"
          onClick={onBegin}
          className={`glass-gold-btn w-full sm:w-auto sm:min-w-[220px] min-h-[48px] px-8 rounded-full text-sm font-medium cursor-pointer whitespace-nowrap ${
            isAr ? 'font-body-ar tracking-[0.03em]' : 'font-body-en tracking-[0.14em]'
          }`}
        >
          {t.beginButton}
        </button>
      </div>
    </div>
  );
}
