import { describe, expect, it } from 'vitest';
import { redactPII } from './index';

const digits = (count: number) =>
  Array.from({ length: count }, () => Math.floor(Math.random() * 10)).join('');
/** Area codes and groups that do not start with 0. */
const group = (count: number) =>
  `${1 + Math.floor(Math.random() * 9)}${digits(count - 1)}`;
const sample = () => `sample-${group(6)}`;

describe('sensitive key names', () => {
  it.each([
    'userPassword',
    'user_password',
    'userpassword',
    'PASSWORD_HASH',
    'stripeToken',
    'stripetoken',
    'refreshTokens',
    'authHeader',
    'auth-header',
    'proxyAuthorization',
    'clientSecret',
    'x-api-key',
    'stripeApiKey',
    'APIKey',
    'privateKey',
    'awsAccessKeyId',
    'dbCredentials',
    'phone',
    'phoneNumber',
    'customerPhone',
    'customer_phone_2',
    'telephone',
    'cardNumberMasked',
    'cardCvc',
  ])('hides %s', (name) => {
    expect(redactPII({ [name]: sample() })).toEqual({
      [name]: '[REDACTED_SECRET]',
    });
  });

  it.each([
    'tokenCount',
    'token_limit',
    'inputTokens',
    'keyboard',
    'monkey',
    'hotkey',
    'author',
    'authored',
    'secretary',
    'microphone',
    'discard',
    'passwordLength',
    'authMethod',
    'primaryKey',
  ])('keeps %s', (name) => {
    const payload = { [name]: Number(group(4)) };
    expect(redactPII(payload)).toEqual(payload);
  });

  it('keeps yes/no answers about a secret', () => {
    const payload = { hasPassword: true, phoneVerified: false };
    expect(redactPII(payload)).toEqual(payload);
  });

  it('works inside nested objects and arrays', () => {
    const value = sample();
    const result = redactPII({ users: [{ id: 1, homePhone: value }] });
    expect(JSON.stringify(result)).not.toContain(value);
  });
});

describe('phone numbers in text', () => {
  it.each([
    ['E.164', () => `+${group(11)}`],
    ['US international', () => `+1 (${group(3)}) ${group(3)}-${digits(4)}`],
    ['grouped by three', () => `+48 ${group(3)} ${digits(3)} ${digits(3)}`],
    [
      'with dots',
      () => `+33.${group(1)}.${[2, 2, 2, 2].map(digits).join('.')}`,
    ],
    [
      'with a trunk zero',
      () => `+44 (0) ${group(2)} ${digits(4)} ${digits(4)}`,
    ],
    ['US national', () => `(${group(3)}) ${group(3)}-${digits(4)}`],
    ['US dashed', () => `${group(3)}-${group(3)}-${digits(4)}`],
    [
      'national with a leading zero',
      () => `0${group(2)} ${digits(3)} ${digits(2)} ${digits(2)}`,
    ],
  ])('hides a number: %s', (_, build) => {
    for (let i = 0; i < 50; i++) {
      const phone = build();
      expect(redactPII(`Call ${phone}, please.`)).toBe(
        'Call [REDACTED_PHONE], please.'
      );
      expect(redactPII(`tel:${phone}`)).toBe('tel:[REDACTED_PHONE]');
    }
  });

  it('hides several numbers in one text', () => {
    const text = `+${group(11)} +${group(12)};(${group(3)}) ${group(3)}-${digits(4)}`;
    expect(redactPII(text)).toBe(
      '[REDACTED_PHONE] [REDACTED_PHONE];[REDACTED_PHONE]'
    );
  });

  it.each([
    ['order id', () => `order ${group(12)}`],
    ['dashed id', () => `INV-${group(4)}-${digits(6)}`],
    [
      'id with a phone-like tail',
      () => `ord-${group(3)}-${group(3)}-${digits(4)}`,
    ],
    ['uuid', () => crypto.randomUUID()],
    ['timestamp', () => `${Date.now()}`],
    ['ISO date', () => new Date().toISOString()],
    ['date with offset', () => '2026-12-24T10:30:00+02:00'],
    ['day-first date and time', () => '05-12-2026 10:30, 05 12 2026 10:30'],
    ['date range', () => '2026-12-24 - 2026-12-31'],
    ['amount', () => `$${group(3)},${digits(3)}.${digits(2)}`],
    [
      'signed amount',
      () => `+${group(2)} ${digits(3)} ${digits(3)}.${digits(2)}`,
    ],
    ['signed amount with currency', () => `+${group(9)} UAH`],
    [
      'grouped amount',
      () => `${group(1)} ${digits(3)} ${digits(3)} ${digits(3)}`,
    ],
    ['IP address', () => '192.168.100.200'],
    ['version', () => 'v10.12.2026'],
    ['card-like groups', () => [4, 4, 4, 4].map(group).join(' ')],
    ['range of numbers', () => '100-200-300'],
  ])('keeps %s', (_, build) => {
    for (let i = 0; i < 50; i++) {
      const text = build();
      expect(redactPII(text)).toBe(text);
    }
  });

  it('stays fast on long digit runs', () => {
    const start = performance.now();
    redactPII('+1 '.repeat(50_000));
    redactPII('1'.repeat(100_000));
    redactPII('(1'.repeat(50_000));
    redactPII('012 '.repeat(25_000));
    expect(performance.now() - start).toBeLessThan(500);
  });
});
