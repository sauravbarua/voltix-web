import { afterEach, describe, expect, it, vi } from 'vitest';

import { apiCommand, onSessionExpired } from './request';

function answer(status: number): void {
  vi.spyOn(globalThis, 'fetch').mockImplementation(() =>
    Promise.resolve(
      new Response(JSON.stringify({ statusCode: status, message: 'x' }), {
        status,
        headers: { 'content-type': 'application/json' },
      }),
    ),
  );
}

const stops: Array<() => void> = [];
function listen(): ReturnType<typeof vi.fn> {
  const listener = vi.fn();
  stops.push(onSessionExpired(listener));
  return listener;
}

afterEach(() => {
  for (const stop of stops.splice(0)) stop();
});

describe('onSessionExpired', () => {
  it('fires on a 401 outside /auth and still rejects', async () => {
    answer(401);
    const listener = listen();
    await expect(apiCommand('/orders')).rejects.toBeDefined();
    expect(listener).toHaveBeenCalledTimes(1);
  });

  it('ignores a 401 from /auth and other errors', async () => {
    const listener = listen();
    answer(401);
    await expect(apiCommand('/auth/login', { method: 'POST' })).rejects.toBeDefined();
    answer(403);
    await expect(apiCommand('/orders')).rejects.toBeDefined();
    expect(listener).not.toHaveBeenCalled();
  });

  it('stops calling a listener once it unsubscribed', async () => {
    answer(401);
    const listener = vi.fn();
    const stop = onSessionExpired(listener);
    stop();
    await expect(apiCommand('/orders')).rejects.toBeDefined();
    expect(listener).not.toHaveBeenCalled();
  });
});
