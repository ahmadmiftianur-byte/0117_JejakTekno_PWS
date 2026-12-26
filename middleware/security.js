function securityHeaders(req, res, next) {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'no-referrer');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  return next();
}

function makeAuthRateLimiter() {
  const buckets = new Map();
  const configuredLimit = Number(process.env.AUTH_RATE_LIMIT || 30);
  const configuredWindow = Number(process.env.AUTH_RATE_WINDOW_MS || 900000);
  const limit = Number.isInteger(configuredLimit) && configuredLimit > 0 ? configuredLimit : 30;
  const windowMs = Number.isInteger(configuredWindow) && configuredWindow > 0 ? configuredWindow : 900000;

  return (req, res, next) => {
    const now = Date.now();
    const key = req.ip || req.socket.remoteAddress || 'unknown';
    let bucket = buckets.get(key);
    if (!bucket || bucket.resetAt <= now) {
      bucket = { count: 0, resetAt: now + windowMs };
      buckets.set(key, bucket);
    }

    bucket.count += 1;
    res.setHeader('RateLimit-Limit', String(limit));
    res.setHeader('RateLimit-Remaining', String(Math.max(0, limit - bucket.count)));
    res.setHeader('RateLimit-Reset', String(Math.ceil(bucket.resetAt / 1000)));
    if (bucket.count > limit) {
      res.setHeader('Retry-After', String(Math.max(1, Math.ceil((bucket.resetAt - now) / 1000))));
      return res.status(429).json({ message: 'Terlalu banyak percobaan autentikasi. Coba lagi setelah beberapa saat.' });
    }

    if (buckets.size > 5000) {
      for (const [address, entry] of buckets) if (entry.resetAt <= now) buckets.delete(address);
    }
    return next();
  };
}

const authRateLimit = makeAuthRateLimiter();

module.exports = { securityHeaders, authRateLimit };
