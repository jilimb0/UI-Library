export interface TelegramThemeParams {
  bg_color?: string;
  text_color?: string;
  hint_color?: string;
  link_color?: string;
  button_color?: string;
  button_text_color?: string;
  secondary_bg_color?: string;
}

export interface TelegramWebAppLike {
  themeParams?: TelegramThemeParams;
  HapticFeedback?: {
    impactOccurred?: (
      style: 'light' | 'medium' | 'heavy' | 'rigid' | 'soft'
    ) => void;
    notificationOccurred?: (type: 'error' | 'success' | 'warning') => void;
    selectionChanged?: () => void;
  };
}

export function mapTelegramThemeToUclVars(
  themeParams: TelegramThemeParams = {}
): Record<string, string> {
  const vars: Record<string, string> = {};
  if (themeParams.bg_color) vars['--ucl-background'] = themeParams.bg_color;
  if (themeParams.text_color) vars['--ucl-foreground'] = themeParams.text_color;
  if (themeParams.hint_color)
    vars['--ucl-muted-foreground'] = themeParams.hint_color;
  if (themeParams.button_color)
    vars['--ucl-color-primary'] = themeParams.button_color;
  if (themeParams.button_text_color) {
    vars['--ucl-color-primary-foreground'] = themeParams.button_text_color;
  }
  if (themeParams.secondary_bg_color)
    vars['--ucl-surface'] = themeParams.secondary_bg_color;
  return vars;
}

export function applyTelegramTheme(
  root?: { style?: { setProperty: (k: string, v: string) => void } } | null,
  webApp?: TelegramWebAppLike | null
): Record<string, string> {
  if (typeof window === 'undefined' && !root) {
    return {};
  }
  const targetWebApp =
    webApp ??
    (typeof window !== 'undefined'
      ? (window as unknown as { Telegram?: { WebApp?: TelegramWebAppLike } })
          .Telegram?.WebApp
      : undefined);

  const vars = mapTelegramThemeToUclVars(targetWebApp?.themeParams);
  const styleTarget =
    root?.style ??
    (typeof document !== 'undefined'
      ? document.documentElement?.style
      : undefined);
  if (styleTarget) {
    for (const [k, v] of Object.entries(vars)) {
      styleTarget.setProperty(k, v);
    }
  }
  return vars;
}

export type HapticKind =
  | { type: 'impact'; style?: 'light' | 'medium' | 'heavy' | 'rigid' | 'soft' }
  | { type: 'notification'; level: 'error' | 'success' | 'warning' }
  | { type: 'selection' };

export function triggerTelegramHaptic(
  kind: HapticKind,
  webApp?: TelegramWebAppLike | null
): boolean {
  if (typeof window === 'undefined' && !webApp) {
    return false;
  }
  const targetWebApp =
    webApp ??
    (typeof window !== 'undefined'
      ? (window as unknown as { Telegram?: { WebApp?: TelegramWebAppLike } })
          .Telegram?.WebApp
      : undefined);
  const haptic = targetWebApp?.HapticFeedback;
  if (!haptic) return false;

  if (kind.type === 'impact') {
    haptic.impactOccurred?.(kind.style ?? 'medium');
    return true;
  }
  if (kind.type === 'notification') {
    haptic.notificationOccurred?.(kind.level);
    return true;
  }
  haptic.selectionChanged?.();
  return true;
}
