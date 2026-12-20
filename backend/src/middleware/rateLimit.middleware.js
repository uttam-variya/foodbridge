/**
 * Simple in-memory sliding-window rate limiter.
 *
 * Usage:
 *   router.post("/register", rateLimit({ windowMs: 60_000, max: 5 }), register);
 *
 * Options:
 *   windowMs  – time window in milliseconds (default: 1 minute)
 *   max       – max requests per window per key (default: 5)
 *   message   – error message returned when the limit is hit
 *   keyFn     – function(req) => string  (default: IP address)
 */
function rateLimit(options = {}) {
  const {
    windowMs  = 60 * 1000,  // 1 minute
    max       = 5,
    message   = "Too many requests, please try again later.",
    keyFn     = (req) => req.ip || req.socket?.remoteAddress || "unknown",
  } = options;

  // Map<key, { count, resetAt }>
  const store = new Map();

  // Periodic cleanup so memory doesn't grow forever
  const cleanup = setInterval(() => {
    const now = Date.now();
    for (const [key, entry] of store) {
      if (now > entry.resetAt) store.delete(key);
    }
  }, windowMs * 2);
  cleanup.unref(); // don't keep the process alive just for cleanup

  return function rateLimitMiddleware(req, res, next) {
    const key   = keyFn(req);
    const now   = Date.now();
    const entry = store.get(key);

    if (!entry || now > entry.resetAt) {
      // First request in this window (or window expired)
      store.set(key, { count: 1, resetAt: now + windowMs });
      return next();
    }

    entry.count += 1;

    // Set standard rate-limit headers so clients can see their quota
    const remaining = Math.max(0, max - entry.count);
    const retryAfter = Math.ceil((entry.resetAt - now) / 1000);
    res.set("RateLimit-Limit",     String(max));
    res.set("RateLimit-Remaining", String(remaining));
    res.set("RateLimit-Reset",     String(retryAfter));

    if (entry.count > max) {
      res.set("Retry-After", String(retryAfter));
      return res.status(429).json({ success: false, message });
    }

    next();
  };
}

module.exports = rateLimit;
