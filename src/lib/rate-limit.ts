type Bucket = { count: number; reset: number };

const buckets = new Map<string, Bucket>();
const WINDOW_MS = 15 * 60 * 1000;

function prune(now: number) {
  if (buckets.size < 2000) return;
  for (const [key, bucket] of buckets) {
    if (bucket.reset <= now) buckets.delete(key);
  }
}

export function takeRateLimit(key: string, limit: number, windowMs = WINDOW_MS) {
  const now = Date.now();
  prune(now);
  const bucket = buckets.get(key);
  if (!bucket || bucket.reset <= now) {
    buckets.set(key, { count: 1, reset: now + windowMs });
    return { ok: true as const, retryAfter: 0 };
  }
  if (bucket.count >= limit) {
    return {
      ok: false as const,
      retryAfter: Math.max(1, Math.ceil((bucket.reset - now) / 1000)),
    };
  }
  bucket.count += 1;
  return { ok: true as const, retryAfter: 0 };
}

export function requestAddress(req: Request) {
  const forwarded = req.headers.get("x-forwarded-for");
  const first = forwarded?.split(",")[0]?.trim() || req.headers.get("x-real-ip")?.trim() || "unknown";
  return first.slice(0, 64);
}

export function limitedResponse(retryAfter: number) {
  return Response.json(
    { success: false, error: "Too many attempts. Wait and try again." },
    { status: 429, headers: { "Retry-After": String(retryAfter) } },
  );
}
