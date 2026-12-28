import { useState } from 'react';
import { ArrowUpRight, Check, Copy } from 'lucide-react';
import { perfumeAudio } from '../audio/perfumeAudio';
import { BRAND_CONFIG, type Locale } from '../config/brandConfig';
import type { CaughtCounts } from '../game/types';
import { CrestMark } from './CrestMark';

interface VictoryOverlayProps {
  locale: Locale;
  counts: CaughtCounts;
  onReplay: () => void;
}

export function VictoryOverlay({ locale, counts, onReplay }: VictoryOverlayProps) {
  const [copied, setCopied] = useState(false);
  const t = BRAND_CONFIG.copy[locale];
  const isAr = locale === 'ar';

  const handleCopy = async () => {
    const code = BRAND_CONFIG.promoCode;
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(code);
      } else {
        fallbackCopy(code);
      }
    } catch {
      fallbackCopy(code);
    }
    perfumeAudio.playCopyTick();
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2600);
  };

  const accordItems = [
    { label: BRAND_CONFIG.notes.oud.label[locale], count: counts.oud },
    { label: BRAND_CONFIG.notes.saffron.label[locale], count: counts.saffron },
    { label: BRAND_CONFIG.notes.rose.label[locale], count: counts.rose },
  ].filter((item) => item.count > 0);

  return (
    <div
      dir={isAr ? 'rtl' : 'ltr'}
      className="fixed inset-0 z-20 safe-overlay-pad overflow-y-auto overflow-x-hidden flex flex-col items-center pointer-events-none"
    >
      <div className="pointer-events-auto animate-overlay-in glass-surface rounded-[28px] w-full max-w-[388px] sm:max-w-[432px] mx-auto my-auto px-5 py-6 sm:px-8 sm:py-8 text-center shrink-0">
        {/* Crest */}
        <div className="flex justify-center mb-2.5">
          <CrestMark className="w-10 h-10" />
        </div>

        {/* Eyebrow */}
        <p
          className={`text-[11px] text-[#EAD494]/90 mb-1.5 ${
            isAr ? 'font-body-ar tracking-[0.03em]' : 'font-body-en tracking-[0.18em]'
          }`}
        >
          {t.victoryEyebrow}
        </p>

        {/* Headline */}
        <h2
          className={`text-[23px] sm:text-[29px] font-medium text-[#FAF3E6] mb-2.5 leading-snug text-balance ${
            isAr ? 'font-editorial-ar' : 'font-editorial-en tracking-[0.03em]'
          }`}
        >
          {t.victoryTitle}
        </h2>

        {/* Description */}
        <p
          className={`text-[13px] sm:text-[14px] text-[#F1E8D7]/84 leading-relaxed max-w-[310px] mx-auto mb-4 ${
            isAr ? 'font-body-ar font-light' : 'font-body-en font-light'
          }`}
        >
          {t.victoryDescription}
        </p>

        {/* Quiet unboxed accord composition summary */}
        {accordItems.length > 0 && (
          <div
            className={`flex flex-wrap items-center justify-center gap-x-2 gap-y-1 text-[11.5px] text-[#EED794]/82 mb-4 ${
              isAr ? 'font-body-ar' : 'font-body-en tracking-[0.04em]'
            }`}
          >
            {accordItems.map((item, idx) => (
              <span key={item.label} className="inline-flex items-center gap-2 whitespace-nowrap">
                {idx > 0 && (
                  <span aria-hidden="true" className="text-[#E0BC52]/50">
                    ·
                  </span>
                )}
                <span>
                  {item.label}{' '}
                  <span className="font-editorial-en tabular-nums text-[13px]">×{item.count}</span>
                </span>
              </span>
            ))}
          </div>
        )}

        {/* Exclusive Code Glass Chamber (centered vertical stack prevents collision at any mobile width) */}
        <div className="glass-chamber rounded-2xl px-4 py-4 mb-5 flex flex-col items-center gap-3">
          <div
            className={`text-[10.5px] text-[#E6D5A4]/78 ${
              isAr ? 'font-body-ar tracking-[0.03em]' : 'font-body-en tracking-[0.16em]'
            }`}
          >
            {t.codeLabel}
          </div>

          <span
            className="font-editorial-en text-[28px] sm:text-[32px] font-semibold tracking-[0.18em] text-[#F8E4A0] select-text leading-none ps-[0.18em]"
            dir="ltr"
          >
            {BRAND_CONFIG.promoCode}
          </span>

          <button
            type="button"
            onClick={handleCopy}
            className={`glass-ghost-btn min-h-[42px] w-full px-5 rounded-full text-xs font-medium inline-flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap ${
              isAr ? 'font-body-ar' : 'font-body-en tracking-[0.08em]'
            }`}
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 text-[#F2DA8E] stroke-[2]" />
                <span className="text-[#FAF0C2]">{t.copiedButton}</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5 stroke-[1.6]" />
                <span>{t.copyButton}</span>
              </>
            )}
          </button>
        </div>

        {/* Primary CTA Anchor (48px mobile touch target, no window.open) */}
        <a
          href={BRAND_CONFIG.ctaUrl}
          target="_blank"
          rel="noopener noreferrer"
          className={`glass-gold-btn min-h-[48px] px-7 rounded-full text-sm font-medium w-full inline-flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap ${
            isAr ? 'font-body-ar tracking-[0.03em]' : 'font-body-en tracking-[0.12em]'
          }`}
        >
          <span>{t.exploreButton}</span>
          <ArrowUpRight className="w-4 h-4 stroke-[1.6] shrink-0" />
        </a>

        {/* Subtle Replay Text Link (44px touch target height) */}
        <div className="mt-2.5">
          <button
            type="button"
            onClick={onReplay}
            className={`text-xs text-[#E8DECC]/76 hover:text-[#F8E4A0] transition-colors cursor-pointer underline-offset-4 hover:underline min-h-[40px] px-4 ${
              isAr ? 'font-body-ar' : 'font-body-en tracking-[0.1em]'
            }`}
          >
            {t.replayButton}
          </button>
        </div>
      </div>
    </div>
  );
}

function fallbackCopy(text: string): void {
  const textarea = document.createElement('textarea');
  textarea.value = text;
  textarea.setAttribute('readonly', '');
  textarea.style.position = 'fixed';
  textarea.style.opacity = '0';
  document.body.appendChild(textarea);
  textarea.select();
  try {
    document.execCommand('copy');
  } finally {
    document.body.removeChild(textarea);
  }
}
