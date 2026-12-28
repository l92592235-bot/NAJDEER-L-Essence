export type Locale = 'ar' | 'en';

export type NoteKind = 'oud' | 'saffron' | 'rose' | 'mist';

export interface NoteSpec {
  kind: NoteKind;
  delta: number;
  accentHex: string;
  glowRgba: string;
  label: {
    ar: string;
    en: string;
  };
  descriptor: {
    ar: string;
    en: string;
  };
}

/**
 * White-Label Brand Configuration
 * Customize these values to re-brand this luxury advergame for any perfumery house.
 */
export const BRAND_CONFIG = {
  brandNameEn: 'NAJDEER',
  brandNameAr: 'نَـجْـدِيـر',
  collectionLabelEn: "L'Essence de NAJDEER",
  collectionLabelAr: 'خلاصة نَـجْـدِيـر',
  bottleLabelSubEn: 'EXTRAIT DE PARFUM',
  promoCode: 'NAJDEER20',
  discountPercent: 20,
  ctaUrl: 'https://najdeer.example.com/collection',
  palette: {
    accentGold: '#E0BC52',
    accentGoldSoft: '#F2DB96',
    accentAmber: '#D49435',
    obsidianTop: '#26111D',
    obsidianBottom: '#1A1221',
    crimsonSaffron: '#D84E55',
    blushRose: '#E8B2B6',
    coolMist: '#9BA0AA',
  },
  notes: {
    oud: {
      kind: 'oud',
      delta: 15,
      accentHex: '#D4AF37',
      glowRgba: 'rgba(212, 175, 55, 0.42)',
      label: { ar: 'عود ملكي', en: 'Royal Oud' },
      descriptor: { ar: 'نفحة راتنجية دافئة', en: 'Warm resinous heart' },
    },
    saffron: {
      kind: 'saffron',
      delta: 20,
      accentHex: '#D65A52',
      glowRgba: 'rgba(214, 90, 82, 0.38)',
      label: { ar: 'زعفران', en: 'Red Gold Saffron' },
      descriptor: { ar: 'خيوط قرمزية نادرة', en: 'Rare crimson threads' },
    },
    rose: {
      kind: 'rose',
      delta: 12,
      accentHex: '#E0AEB0',
      glowRgba: 'rgba(224, 174, 176, 0.38)',
      label: { ar: 'ورد طائفي', en: 'Taif Rose' },
      descriptor: { ar: 'بتلات مخملية ندية', en: 'Velvety blush petals' },
    },
    mist: {
      kind: 'mist',
      delta: -15,
      accentHex: '#8E939B',
      glowRgba: 'rgba(142, 147, 155, 0.28)',
      label: { ar: 'رذاذ باهت', en: 'Synthetic Mist' },
      descriptor: { ar: 'يخفت بريق الخلاصة', en: 'Dims essence clarity' },
    },
  } satisfies Record<NoteKind, NoteSpec>,
  copy: {
    ar: {
      eyebrow: 'دار العطور العربية الراقية',
      subtitle: 'ابتكر توليفتك العطرية الخاصة واحصل على امتياز حصري',
      beginButton: 'ابدأ التجربة',
      purityLabel: 'نقاء الخلاصة',
      dragHint: 'حرّك القارورة لالتقاط النفحات النادرة وتجنّب الرذاذ الباهت',
      victoryEyebrow: 'دعوة خاصة لكبار الشخصيات',
      victoryTitle: 'توليفتك الملكية مكتملة',
      victoryDescription:
        'استمتع بامتياز حصري بخصم ٢٠٪ على اقتنائك الأول من مجموعة نَـجْـدِيـر الفاخرة.',
      codeLabel: 'رمز الامتياز الحصري',
      copyButton: 'نسخ الرمز',
      copiedButton: 'تم النسخ برقي',
      exploreButton: 'اكتشف المجموعة',
      replayButton: 'إعادة التجربة',
      soundMute: 'كتم الصوت',
      soundUnmute: 'تفعيل الصوت',
      langSwitch: 'EN',
      ariaLangSwitch: 'التبديل إلى اللغة الإنجليزية',
      composeSummaryPrefix: 'النفحات المختارة',
      mistFinaleCaption: 'خلاصة صافية بنسبة ١٠٠٪',
    },
    en: {
      eyebrow: 'Arabian Haute Parfumerie',
      subtitle: 'Compose your bespoke fragrance & unlock an exclusive privilege',
      beginButton: 'Begin Experience',
      purityLabel: 'Essence Purity',
      dragHint: 'Glide the flacon to capture rare notes and avoid synthetic mist',
      victoryEyebrow: 'Private VIP Invitation',
      victoryTitle: 'Your Bespoke Blend Is Complete',
      victoryDescription:
        'Enjoy an exclusive 20% privilege on your first acquisition from the NAJDEER collection.',
      codeLabel: 'Exclusive Privilege Code',
      copyButton: 'Copy Code',
      copiedButton: 'Copied',
      exploreButton: 'Explore Collection',
      replayButton: 'Replay',
      soundMute: 'Mute audio',
      soundUnmute: 'Enable audio',
      langSwitch: 'عربي',
      ariaLangSwitch: 'Switch to Arabic',
      composeSummaryPrefix: 'Captured Accord',
      mistFinaleCaption: '100% Pure Extrait',
    },
  },
} as const;
