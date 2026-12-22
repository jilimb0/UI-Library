import { describe, expect, it, vi } from 'vitest';
import {
  applyTelegramTheme,
  mapTelegramThemeToUclVars,
  triggerTelegramHaptic,
} from '../index.js';

describe('@ui-construction-library/tma', () => {
  it('maps Telegram themeParams to --ucl-* CSS custom properties', () => {
    const vars = mapTelegramThemeToUclVars({
      bg_color: '#111827',
      text_color: '#f9fafb',
      button_color: '#2563eb',
      button_text_color: '#ffffff',
    });

    expect(vars).toEqual({
      '--ucl-background': '#111827',
      '--ucl-foreground': '#f9fafb',
      '--ucl-color-primary': '#2563eb',
      '--ucl-color-primary-foreground': '#ffffff',
    });
  });

  it('applies theme vars to target style and triggers haptic feedback safely', () => {
    const setProperty = vi.fn();
    const impactOccurred = vi.fn();
    const notificationOccurred = vi.fn();

    const applied = applyTelegramTheme(
      { style: { setProperty } },
      { themeParams: { bg_color: '#000000' } }
    );
    expect(applied['--ucl-background']).toBe('#000000');
    expect(setProperty).toHaveBeenCalledWith('--ucl-background', '#000000');

    expect(
      triggerTelegramHaptic(
        { type: 'impact', style: 'light' },
        { HapticFeedback: { impactOccurred, notificationOccurred } }
      )
    ).toBe(true);
    expect(impactOccurred).toHaveBeenCalledWith('light');
    expect(triggerTelegramHaptic({ type: 'selection' }, {})).toBe(false);
  });
});
