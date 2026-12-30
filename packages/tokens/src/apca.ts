export interface RgbColor {
  r: number;
  g: number;
  b: number;
}

export type ApcaPolarity = 'BoW' | 'WoB' | 'none';

export type ApcaTier = 'gold' | 'silver' | 'bronze' | 'large' | 'spot' | 'fail';

export interface ApcaResult {
  lc: number;
  absLc: number;
  polarity: ApcaPolarity;
  tier: ApcaTier;
  label: string;
}

export interface MinFontSizes {
  w400: number | null;
  w600: number | null;
  w700: number | null;
}

export interface UclCssAuditPair {
  id: string;
  fgVar: string;
  bgVar: string;
  fgHex: string;
  bgHex: string;
  targetLc: number;
  lc: number;
  absLc: number;
  polarity: ApcaPolarity;
  passed: boolean;
}

export interface UclCssAuditReport {
  pairs: UclCssAuditPair[];
  passedCount: number;
  totalCount: number;
  failedCount: number;
  allPassed: boolean;
}

// APCA-W3 0.0.98G-4g constants
const MAIN_TRC = 2.4;
const S_R_CO = 0.2126729;
const S_G_CO = 0.7151522;
const S_B_CO = 0.072175;

const BLK_THRS = 0.022;
const BLK_CLMP = Math.SQRT2;
const DELTA_Y_MIN = 0.0005;
const LO_CLIP = 0.1;

const NORM_BG = 0.56;
const NORM_TXT = 0.57;
const SCALE_BOW = 1.14;
const LO_BOW_OFFSET = 0.027;

const REV_BG = 0.65;
const REV_TXT = 0.62;
const SCALE_WOB = 1.14;
const LO_WOB_OFFSET = 0.027;

export function hexToRgb(hex: string): RgbColor | null {
  const cleaned = hex.trim().replace(/^#/, '');
  if (/^[0-9a-fA-F]{3}$/.test(cleaned)) {
    const rChar = cleaned.charAt(0);
    const gChar = cleaned.charAt(1);
    const bChar = cleaned.charAt(2);
    return {
      r: Number.parseInt(rChar + rChar, 16),
      g: Number.parseInt(gChar + gChar, 16),
      b: Number.parseInt(bChar + bChar, 16),
    };
  }
  if (/^[0-9a-fA-F]{6}$/.test(cleaned)) {
    return {
      r: Number.parseInt(cleaned.slice(0, 2), 16),
      g: Number.parseInt(cleaned.slice(2, 4), 16),
      b: Number.parseInt(cleaned.slice(4, 6), 16),
    };
  }
  return null;
}

export function rgbToHex(rgb: RgbColor): string {
  const clamp = (n: number) => Math.max(0, Math.min(255, Math.round(n)));
  const toHex = (n: number) => clamp(n).toString(16).padStart(2, '0');
  return `#${toHex(rgb.r)}${toHex(rgb.g)}${toHex(rgb.b)}`;
}

function srgbToY(rgb: RgbColor): number {
  const lin = (channel: number) => (channel / 255) ** MAIN_TRC;
  return S_R_CO * lin(rgb.r) + S_G_CO * lin(rgb.g) + S_B_CO * lin(rgb.b);
}

function softClampY(y: number): number {
  const clamped = Math.max(y, 0);
  return clamped > BLK_THRS
    ? clamped
    : clamped + (BLK_THRS - clamped) ** BLK_CLMP;
}

export function getApcaConformance(absLc: number): {
  tier: ApcaTier;
  label: string;
} {
  if (absLc >= 90) return { tier: 'gold', label: 'Gold (Preferred body)' };
  if (absLc >= 75) return { tier: 'silver', label: 'Silver (Body text)' };
  if (absLc >= 60) return { tier: 'bronze', label: 'Bronze (Content / UI)' };
  if (absLc >= 45) return { tier: 'large', label: 'Large (Headlines / Bold)' };
  if (absLc >= 30)
    return { tier: 'spot', label: 'Spot (Placeholders / Icons)' };
  return { tier: 'fail', label: 'Fail (Insufficient contrast)' };
}

export function getMinFontSizes(absLc: number): MinFontSizes {
  if (absLc >= 90) return { w400: 14, w600: 12, w700: 12 };
  if (absLc >= 75) return { w400: 16, w600: 14, w700: 14 };
  if (absLc >= 60) return { w400: 18, w600: 16, w700: 15 };
  if (absLc >= 45) return { w400: 24, w600: 20, w700: 18 };
  if (absLc >= 30) return { w400: null, w600: null, w700: 28 };
  return { w400: null, w600: null, w700: null };
}

export function calcAPCA(textHex: string, bgHex: string): ApcaResult {
  const txtRgb = hexToRgb(textHex);
  const bgRgb = hexToRgb(bgHex);
  if (!txtRgb || !bgRgb) {
    return {
      lc: 0,
      absLc: 0,
      polarity: 'none',
      tier: 'fail',
      label: 'Invalid hex color',
    };
  }

  const yTxt = softClampY(srgbToY(txtRgb));
  const yBg = softClampY(srgbToY(bgRgb));

  if (Math.abs(yBg - yTxt) < DELTA_Y_MIN) {
    const conf = getApcaConformance(0);
    return {
      lc: 0,
      absLc: 0,
      polarity: 'none',
      tier: conf.tier,
      label: conf.label,
    };
  }

  let sapc = 0;
  let outputContrast = 0;
  let polarity: ApcaPolarity = 'none';

  if (yBg > yTxt) {
    polarity = 'BoW';
    sapc = (yBg ** NORM_BG - yTxt ** NORM_TXT) * SCALE_BOW;
    outputContrast = sapc < LO_CLIP ? 0 : sapc - LO_BOW_OFFSET;
  } else {
    polarity = 'WoB';
    sapc = (yBg ** REV_BG - yTxt ** REV_TXT) * SCALE_WOB;
    outputContrast = sapc > -LO_CLIP ? 0 : sapc + LO_WOB_OFFSET;
  }

  const lc = Number((outputContrast * 100).toFixed(2));
  const absLc = Math.abs(lc);
  const conf = getApcaConformance(absLc);

  return {
    lc,
    absLc,
    polarity: lc === 0 ? 'none' : polarity,
    tier: conf.tier,
    label: conf.label,
  };
}

function interpolateRgb(a: RgbColor, b: RgbColor, t: number): RgbColor {
  return {
    r: a.r + (b.r - a.r) * t,
    g: a.g + (b.g - a.g) * t,
    b: a.b + (b.b - a.b) * t,
  };
}

export function autofixForApca(
  textHex: string,
  bgHex: string,
  targetAbsLc: number
): string {
  const initial = calcAPCA(textHex, bgHex);
  if (initial.absLc >= targetAbsLc) {
    return textHex;
  }

  const txtRgb = hexToRgb(textHex);
  const bgRgb = hexToRgb(bgHex);
  if (!txtRgb || !bgRgb) {
    return textHex;
  }

  const black: RgbColor = { r: 0, g: 0, b: 0 };
  const white: RgbColor = { r: 255, g: 255, b: 255 };
  const blackLc = calcAPCA('#000000', bgHex).absLc;
  const whiteLc = calcAPCA('#ffffff', bgHex).absLc;
  const targetRgb = blackLc >= whiteLc ? black : white;

  let low = 0;
  let high = 1;
  let bestHex = rgbToHex(targetRgb);

  for (let i = 0; i < 20; i++) {
    const mid = (low + high) / 2;
    const candidateHex = rgbToHex(interpolateRgb(txtRgb, targetRgb, mid));
    const res = calcAPCA(candidateHex, bgHex);
    if (res.absLc >= targetAbsLc) {
      bestHex = candidateHex;
      high = mid;
    } else {
      low = mid;
    }
  }

  return bestHex;
}

const UCL_PAIR_RULES = [
  {
    id: 'foreground-background',
    fgVar: '--ucl-color-foreground',
    bgVar: '--ucl-color-background',
    targetLc: 75,
  },
  {
    id: 'muted-foreground-background',
    fgVar: '--ucl-color-muted-foreground',
    bgVar: '--ucl-color-background',
    targetLc: 60,
  },
  {
    id: 'primary-button',
    fgVar: '--ucl-color-primary-foreground',
    bgVar: '--ucl-color-primary',
    targetLc: 60,
  },
  {
    id: 'error-background',
    fgVar: '--ucl-color-error',
    bgVar: '--ucl-color-background',
    targetLc: 60,
  },
  {
    id: 'success-background',
    fgVar: '--ucl-color-success',
    bgVar: '--ucl-color-background',
    targetLc: 60,
  },
] as const;

export function auditUclThemeCss(css: string): UclCssAuditReport {
  const vars = new Map<string, string>();
  const regex = /(--ucl-color-[a-z-]+)\s*:\s*(#[0-9a-fA-F]{3,6})\b/g;
  for (const match of css.matchAll(regex)) {
    const varName = match[1];
    const hex = match[2];
    if (varName && hex) {
      vars.set(varName, hex);
    }
  }

  const pairs: UclCssAuditPair[] = [];
  for (const rule of UCL_PAIR_RULES) {
    const fgHex = vars.get(rule.fgVar);
    const bgHex = vars.get(rule.bgVar);
    if (!fgHex || !bgHex) continue;
    const res = calcAPCA(fgHex, bgHex);
    pairs.push({
      id: rule.id,
      fgVar: rule.fgVar,
      bgVar: rule.bgVar,
      fgHex,
      bgHex,
      targetLc: rule.targetLc,
      lc: res.lc,
      absLc: res.absLc,
      polarity: res.polarity,
      passed: res.absLc >= rule.targetLc,
    });
  }

  const passedCount = pairs.filter((p) => p.passed).length;
  const totalCount = pairs.length;
  const failedCount = totalCount - passedCount;

  return {
    pairs,
    passedCount,
    totalCount,
    failedCount,
    allPassed: totalCount > 0 && failedCount === 0,
  };
}
