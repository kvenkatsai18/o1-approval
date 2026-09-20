type Options = { perWindow: number; windowMs: number; perDay: number; globalPerDay: number };

const DAY = 24 * 60 * 60 * 1000;

/** In-memory limiter. Per server instance, so treat it as best effort and pair it with a firewall rule. */
export function createLimiter({ perWindow, windowMs, perDay, globalPerDay }: Options) {
  const hits = new Map<string, number[]>();
  let globalDay = { start: Date.now(), count: 0 };

  return function check(ip: string, now = Date.now()): { ok: true } | { ok: false; retryAfter: number } {
    if (now - globalDay.start >= DAY) globalDay = { start: now, count: 0 };
    if (globalDay.count >= globalPerDay) {
      return { ok: false, retryAfter: Math.ceil((globalDay.start + DAY - now) / 1000) };
    }

    const recent = (hits.get(ip) ?? []).filter((t) => now - t < DAY);
    const inWindow = recent.filter((t) => now - t < windowMs);
    if (inWindow.length >= perWindow) {
      return { ok: false, retryAfter: Math.ceil((inWindow[0] + windowMs - now) / 1000) };
    }
    if (recent.length >= perDay) {
      return { ok: false, retryAfter: Math.ceil((recent[0] + DAY - now) / 1000) };
    }

    recent.push(now);
    hits.set(ip, recent);
    globalDay.count++;

    if (hits.size > 5000) {
      for (const [key, times] of hits) if (now - times[times.length - 1] >= DAY) hits.delete(key);
    }
    return { ok: true };
  };
}

const num = (v: string | undefined, fallback: number) => (v && Number(v) > 0 ? Number(v) : fallback);

export const checkRate = createLimiter({
  perWindow: num(process.env.RATE_LIMIT_PER_10MIN, 5),
  windowMs: 10 * 60 * 1000,
  perDay: num(process.env.RATE_LIMIT_PER_DAY, 25),
  globalPerDay: num(process.env.RATE_LIMIT_GLOBAL_PER_DAY, 1000),
});
