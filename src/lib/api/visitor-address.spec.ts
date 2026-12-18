import { describe, expect, it } from 'vitest';
import { getVisitorAddress } from './visitor-address';

describe('getVisitorAddress', () => {
  it('reads a single X-Forwarded-For entry', () => {
    const headers = new Headers({ 'x-forwarded-for': '203.0.113.7' });

    expect(getVisitorAddress(headers)).toBe('203.0.113.7');
  });

  it('takes the last entry, which our own proxy wrote, not a client-supplied first one', () => {
    const headers = new Headers({ 'x-forwarded-for': '1.1.1.1, 203.0.113.7' });

    expect(getVisitorAddress(headers)).toBe('203.0.113.7');
  });

  it('falls back to X-Real-IP when X-Forwarded-For has no valid address', () => {
    const headers = new Headers({ 'x-forwarded-for': 'unknown', 'x-real-ip': '198.51.100.4' });

    expect(getVisitorAddress(headers)).toBe('198.51.100.4');
  });

  it('rejects values that are not IP addresses', () => {
    const headers = new Headers({ 'x-forwarded-for': 'evil, <script>', 'x-real-ip': 'nope' });

    expect(getVisitorAddress(headers)).toBeUndefined();
  });

  it('accepts IPv6 addresses', () => {
    const headers = new Headers({ 'x-forwarded-for': '2001:db8::1' });

    expect(getVisitorAddress(headers)).toBe('2001:db8::1');
  });

  it('returns undefined when no proxy header is present', () => {
    expect(getVisitorAddress(new Headers())).toBeUndefined();
  });
});
