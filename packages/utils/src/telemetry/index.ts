/**
 * Privacy-First Telemetry & Analytics Module
 *
 * Provides client and server-safe telemetry with strict PII masking,
 * Do-Not-Track compliance, and conversion funnel tracking.
 */

export interface TelemetryEvent {
  name: string;
  properties: Record<string, unknown>;
  timestamp: string;
  appId?: string;
}

export interface TelemetryOptions {
  /** Explicit enable flag. Defaults to true in production, false otherwise. Do Not Track wins over it. */
  enabled?: boolean;
  /** Application or environment identifier. */
  appId?: string;
  /** Log telemetry dispatches to console when in debug mode. */
  debug?: boolean;
  /** Respect browser Do-Not-Track header (navigator.doNotTrack === '1'). Defaults to true. */
  respectDoNotTrack?: boolean;
  /** Custom subscriber callback (e.g. PostHog, Plausible, or Google Analytics). */
  onEvent?: (event: TelemetryEvent) => void;
}

const TOKEN_REGEX =
  /(bearer\s+[a-zA-Z0-9._-]+|ghp_[a-zA-Z0-9]+|eyJ[a-zA-Z0-9_-]+)/gi;
const SENSITIVE_KEYS = new Set([
  'password',
  'token',
  'secret',
  'apikey',
  'api_key',
  'auth',
  'authorization',
  'accesstoken',
  'access_token',
  'refreshtoken',
  'refresh_token',
  'creditcard',
  'cardnumber',
  'cvv',
]);

/** Matched against single words of a key: `userPassword` is `user` + `password`. */
const SENSITIVE_WORDS = new Set([
  'auth',
  'authorization',
  'credential',
  'credentials',
  'cvc',
  'cvv',
  'passcode',
  'passphrase',
  'passwd',
  'phone',
  'phones',
  'pwd',
  'secrets',
  'telephone',
  'tokens',
]);
/** For compounds without a visible word border, such as `stripetoken`. */
const SENSITIVE_WORD_ENDINGS = ['password', 'passwords', 'secret', 'token'];
/** Matched against the whole key without separators. */
const SENSITIVE_COMPOUNDS = [
  'accesskey',
  'apikey',
  'authheader',
  'cardnumber',
  'creditcard',
  'encryptionkey',
  'phonenumber',
  'privatekey',
  'signingkey',
];
/** `tokenCount` or `authMethod` describe a secret but do not contain it. */
const HARMLESS_LAST_WORDS = new Set([
  'budget',
  'count',
  'length',
  'limit',
  'method',
  'provider',
  'status',
  'strength',
  'type',
  'usage',
]);

function isSensitiveKey(key: string, value: unknown): boolean {
  if (SENSITIVE_KEYS.has(key.toLowerCase())) return true;
  // hasPassword: true, phoneVerified: false
  if (typeof value === 'boolean') return false;

  const words = (key.match(/[A-Z]+(?![a-z])|[A-Z]?[a-z]+/g) ?? []).map((word) =>
    word.toLowerCase()
  );
  const lastWord = words[words.length - 1];
  if (lastWord === undefined || HARMLESS_LAST_WORDS.has(lastWord)) return false;
  // inputTokens: 1200 is usage, refreshTokens: ['...'] is not
  if (lastWord === 'tokens' && typeof value === 'number') return false;

  const compound = words.join('');
  return (
    words.some(
      (word) =>
        SENSITIVE_WORDS.has(word) ||
        SENSITIVE_WORD_ENDINGS.some((ending) => word.endsWith(ending))
    ) || SENSITIVE_COMPOUNDS.some((part) => compound.includes(part))
  );
}

// No lookbehind in these patterns: older Safari cannot parse it.
const NOT_CONTINUED = String.raw`(?!-?\w|[.,:]\d)`;
const INTERNATIONAL_PHONE = new RegExp(
  String.raw`(^|[^\w+])(\+\d(?:[ ().-]{0,3}\d){7,14}(?:,\d{1,2})?)${NOT_CONTINUED}`,
  'g'
);
const NATIONAL_PHONE = new RegExp(
  String.raw`(^|[^\w.+-])(${[
    // (555) 010-0199
    String.raw`\(\d{2,5}\)[ .-]?\d{2,4}(?:[ .-]\d{2,4}){1,3}`,
    // 555-010-0199
    String.raw`[1-9]\d{2}(?<a>[ .-])\d{3}\k<a>\d{4}`,
    // 050 123 45 67
    String.raw`0[1-9]\d{0,2}(?<b>[ -])\d{2,4}(?:\k<b>\d{2,4}){2}`,
  ].join('|')})${NOT_CONTINUED}`,
  'g'
);
const SIGNED_AMOUNT = /^\+(?:\d{1,9}|\d{1,3}(?:[ .]\d{3})+)[.,]\d{1,2}$/;
const CURRENCY_NEXT =
  /^\s?(?:[$€£¥₴₽%]|(?:USD|EUR|GBP|UAH|PLN|CHF|JPY|CAD|AUD|RUB|BTC|ETH)\b)/;

/**
 * Redacts phone numbers written with a plus or in a common national grouping.
 * Bare digit runs stay: they cannot be told apart from ids and timestamps.
 */
function redactPhones(input: string): string {
  return input
    .replace(
      INTERNATIONAL_PHONE,
      (match: string, before: string, phone: string, offset: number) => {
        const next = input.slice(
          offset + match.length,
          offset + match.length + 5
        );
        return SIGNED_AMOUNT.test(phone) || CURRENCY_NEXT.test(next)
          ? match
          : `${before}[REDACTED_PHONE]`;
      }
    )
    .replace(NATIONAL_PHONE, (match: string, before: string, phone: string) => {
      const digitCount = phone.replace(/\D/g, '').length;
      return digitCount >= 9 && digitCount <= 12
        ? `${before}[REDACTED_PHONE]`
        : match;
    });
}

function isAsciiLetter(code: number): boolean {
  return (code >= 65 && code <= 90) || (code >= 97 && code <= 122);
}

function isAsciiDigit(code: number): boolean {
  return code >= 48 && code <= 57;
}

function isLocalEmailChar(code: number): boolean {
  return (
    isAsciiLetter(code) ||
    isAsciiDigit(code) ||
    code === 46 || // .
    code === 95 || // _
    code === 37 || // %
    code === 43 || // +
    code === 45 // -
  );
}

function isDomainEmailChar(code: number): boolean {
  return (
    isAsciiLetter(code) ||
    isAsciiDigit(code) ||
    code === 46 || // .
    code === 45 // -
  );
}

function isValidDomain(domain: string): boolean {
  const parts = domain.split('.');
  if (parts.length < 2) {
    return false;
  }
  for (const part of parts) {
    if (part.length === 0) {
      return false;
    }
  }
  const tld = parts[parts.length - 1];
  if (tld.length < 2) {
    return false;
  }
  for (let i = 0; i < tld.length; i++) {
    if (!isAsciiLetter(tld.charCodeAt(i))) {
      return false;
    }
  }
  return true;
}

/**
 * Redacts email addresses in deterministic O(n) linear time to avoid ReDoS.
 */
function redactEmails(input: string): string {
  if (!input.includes('@')) {
    return input;
  }

  let out = '';
  let cursor = 0;
  let searchFrom = 0;

  while (searchFrom < input.length) {
    const at = input.indexOf('@', searchFrom);
    if (at === -1) {
      break;
    }

    let localStart = at;
    while (
      localStart > cursor &&
      isLocalEmailChar(input.charCodeAt(localStart - 1))
    ) {
      localStart--;
    }

    let domainEnd = at + 1;
    while (
      domainEnd < input.length &&
      isDomainEmailChar(input.charCodeAt(domainEnd))
    ) {
      domainEnd++;
    }
    while (domainEnd > at + 1 && input.charCodeAt(domainEnd - 1) === 46) {
      domainEnd--;
    }

    const hasLocal = localStart < at;
    const hasDomain = domainEnd > at + 1;
    if (
      hasLocal &&
      hasDomain &&
      isValidDomain(input.slice(at + 1, domainEnd))
    ) {
      out += input.slice(cursor, localStart);
      out += '[REDACTED_EMAIL]';
      cursor = domainEnd;
      searchFrom = domainEnd;
    } else {
      searchFrom = at + 1;
    }
  }

  if (cursor === 0) {
    return input;
  }
  return out + input.slice(cursor);
}

/** Deeper levels are cut, so DOM nodes and framework objects stay cheap. */
const MAX_REDACT_DEPTH = 10;

/**
 * Recursively redacts PII and sensitive parameters from event payloads.
 * Circular references and levels deeper than 10 become placeholders.
 */
export function redactPII<T>(value: T): T {
  return redactValue(value, new WeakMap(), 0);
}

/** `seen` maps an object to its finished copy, or to null while in progress. */
function redactValue<T>(
  value: T,
  seen: WeakMap<object, unknown>,
  depth: number
): T {
  if (typeof value === 'string') {
    return redactPhones(
      redactEmails(value).replace(TOKEN_REGEX, '[REDACTED_TOKEN]')
    ) as unknown as T;
  }

  if (value !== null && typeof value === 'object') {
    const known = seen.get(value);
    if (known !== undefined) return (known ?? '[CIRCULAR]') as T;
    if (depth >= MAX_REDACT_DEPTH) return '[TRUNCATED]' as T;
    seen.set(value, null);

    if (Array.isArray(value)) {
      const items = value.map((item) => redactValue(item, seen, depth + 1));
      seen.set(value, items);
      return items as T;
    }

    const copy: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      if (isSensitiveKey(k, v)) {
        copy[k] = '[REDACTED_SECRET]';
      } else {
        copy[k] = redactValue(v, seen, depth + 1);
      }
    }
    seen.set(value, copy);
    return copy as T;
  }

  return value;
}

class TelemetryManager {
  private options: TelemetryOptions = {
    enabled: false,
    respectDoNotTrack: true,
  };
  private subscribers: Array<(event: TelemetryEvent) => void> = [];
  private unsubscribeInit?: () => void;

  public init(options: TelemetryOptions = {}): void {
    const isBrowser = typeof window !== 'undefined';
    const globalProcess =
      typeof globalThis !== 'undefined'
        ? (
            globalThis as unknown as {
              process?: { env?: { NODE_ENV?: string } };
            }
          ).process
        : undefined;
    const isProd = globalProcess?.env?.NODE_ENV === 'production';

    const dnt =
      isBrowser &&
      (window.navigator as unknown as { doNotTrack?: string })?.doNotTrack ===
        '1';

    const isBlockedByDnt = options.respectDoNotTrack !== false && dnt;
    const enabled = (options.enabled ?? isProd) && !isBlockedByDnt;

    this.options = {
      ...options,
      enabled,
      respectDoNotTrack: options.respectDoNotTrack ?? true,
    };

    if (options.onEvent) {
      this.unsubscribeInit?.();
      this.unsubscribeInit = this.subscribe(options.onEvent);
    }
  }

  public isEnabled(): boolean {
    return Boolean(this.options.enabled);
  }

  public subscribe(handler: (event: TelemetryEvent) => void): () => void {
    this.subscribers.push(handler);
    return () => {
      this.subscribers = this.subscribers.filter((s) => s !== handler);
    };
  }

  public track(
    name: string,
    rawProperties: Record<string, unknown> = {}
  ): void {
    if (!this.isEnabled()) {
      if (this.options.debug) {
        console.debug(`[Telemetry:Disabled] ${name}`, rawProperties);
      }
      return;
    }

    let properties: Record<string, unknown>;
    try {
      properties = redactPII(rawProperties);
    } catch (err) {
      // Never send a payload that could not be redacted, nor break the caller.
      if (this.options.debug) {
        console.error('[Telemetry:RedactionError]', err);
      }
      return;
    }

    const event: TelemetryEvent = {
      name,
      properties,
      timestamp: new Date().toISOString(),
      appId: this.options.appId,
    };

    if (this.options.debug) {
      console.info(`[Telemetry:Track] ${name}`, event);
    }

    for (const subscriber of this.subscribers) {
      try {
        subscriber(event);
      } catch (err) {
        if (this.options.debug) {
          console.error('[Telemetry:SubscriberError]', err);
        }
      }
    }
  }

  public trackPageView(path?: string, title?: string): void {
    const isBrowser = typeof window !== 'undefined';
    const pagePath = path ?? (isBrowser ? window.location.pathname : '/');
    const pageTitle = title ?? (isBrowser ? document.title : '');

    this.track('page_view', {
      path: redactPII(pagePath),
      title: redactPII(pageTitle),
    });
  }

  public trackFunnelStep(
    funnelName: string,
    stepName: string,
    stepIndex: number,
    metadata: Record<string, unknown> = {}
  ): void {
    this.track('funnel_step', {
      funnel: funnelName,
      step: stepName,
      stepIndex,
      ...metadata,
    });
  }

  public trackComponentInteraction(
    componentName: string,
    action: string,
    metadata: Record<string, unknown> = {}
  ): void {
    this.track('component_interacted', {
      component: componentName,
      action,
      ...metadata,
    });
  }

  public reset(): void {
    this.options = { enabled: false, respectDoNotTrack: true };
    this.subscribers = [];
    this.unsubscribeInit = undefined;
  }
}

export const telemetry = new TelemetryManager();

export function initTelemetry(options?: TelemetryOptions): void {
  telemetry.init(options);
}

export function trackEvent(
  name: string,
  properties?: Record<string, unknown>
): void {
  telemetry.track(name, properties);
}

export function trackPageView(path?: string, title?: string): void {
  telemetry.trackPageView(path, title);
}

export function trackFunnelStep(
  funnelName: string,
  stepName: string,
  stepIndex: number,
  metadata?: Record<string, unknown>
): void {
  telemetry.trackFunnelStep(funnelName, stepName, stepIndex, metadata);
}
