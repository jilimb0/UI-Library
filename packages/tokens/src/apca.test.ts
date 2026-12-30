import { describe, expect, it } from 'vitest';
import {
  auditUclThemeCss,
  autofixForApca,
  calcAPCA,
  getApcaConformance,
  getMinFontSizes,
  hexToRgb,
  rgbToHex,
} from './apca';

describe('hexToRgb / rgbToHex', () => {
  it('parses 3-digit and 6-digit hex and rejects invalid strings', () => {
    expect(hexToRgb('#000000')).toEqual({ r: 0, g: 0, b: 0 });
    expect(hexToRgb('f0a')).toEqual({ r: 255, g: 0, b: 170 });
    expect(hexToRgb('not-hex')).toBeNull();
    expect(rgbToHex({ r: 15, g: 23, b: 42 })).toBe('#0f172a');
  });
});

describe('calcAPCA (W3 0.0.98G-4g)', () => {
  it('computes canonical BoW and WoB vectors', () => {
    const bow = calcAPCA('#000000', '#FFFFFF');
    expect(bow.polarity).toBe('BoW');
    expect(bow.lc).toBeCloseTo(106.04, 1);

    const wob = calcAPCA('#FFFFFF', '#000000');
    expect(wob.polarity).toBe('WoB');
    expect(wob.lc).toBeCloseTo(-107.88, 1);
  });

  it('clips identical and sub-loClip colors to 0', () => {
    expect(calcAPCA('#3b82f6', '#3b82f6').lc).toBe(0);
    expect(calcAPCA('#fefefe', '#ffffff').lc).toBe(0);
  });

  it('captures polarity asymmetry on #888888', () => {
    const onWhite = calcAPCA('#888888', '#FFFFFF');
    const onBlack = calcAPCA('#888888', '#000000');
    expect(Math.abs(onWhite.absLc - onBlack.absLc)).toBeGreaterThan(20);
  });
});

describe('getApcaConformance & getMinFontSizes', () => {
  it('maps Lc thresholds to tiers and font sizes', () => {
    expect(getApcaConformance(92).tier).toBe('gold');
    expect(getApcaConformance(76).tier).toBe('silver');
    expect(getApcaConformance(62).tier).toBe('bronze');
    expect(getApcaConformance(48).tier).toBe('large');
    expect(getApcaConformance(31).tier).toBe('spot');
    expect(getApcaConformance(18).tier).toBe('fail');
    expect(getMinFontSizes(75)).toEqual({ w400: 16, w600: 14, w700: 14 });
  });
});

describe('autofixForApca', () => {
  it('minimally adjusts failing colors on light and dark backgrounds', () => {
    expect(autofixForApca('#0f172a', '#ffffff', 75)).toBe('#0f172a');
    const fixedLight = autofixForApca('#94a3b8', '#ffffff', 75);
    expect(calcAPCA(fixedLight, '#ffffff').absLc).toBeGreaterThanOrEqual(75);
    const fixedDark = autofixForApca('#475569', '#0f172a', 75);
    expect(calcAPCA(fixedDark, '#0f172a').absLc).toBeGreaterThanOrEqual(75);
  });
});

describe('auditUclThemeCss', () => {
  it('passes compliant --ucl-color-* CSS variables', () => {
    const css = `
      [data-theme="light"] {
        --ucl-color-background: #ffffff;
        --ucl-color-foreground: #09090b;
        --ucl-color-muted-foreground: #52525b;
        --ucl-color-primary: #1d4ed8;
        --ucl-color-primary-foreground: #ffffff;
        --ucl-color-error: #b91c1c;
        --ucl-color-success: #15803d;
      }
    `;
    const report = auditUclThemeCss(css);
    expect(report.allPassed).toBe(true);
    expect(report.passedCount).toBe(report.totalCount);
  });

  it('flags low-contrast --ucl-color-* CSS variables', () => {
    const css = `
      [data-theme="light"] {
        --ucl-color-background: #ffffff;
        --ucl-color-foreground: #94a3b8;
        --ucl-color-muted-foreground: #cbd5e1;
        --ucl-color-primary: #38bdf8;
        --ucl-color-primary-foreground: #ffffff;
      }
    `;
    const report = auditUclThemeCss(css);
    expect(report.allPassed).toBe(false);
    expect(report.failedCount).toBeGreaterThan(0);
  });
});
