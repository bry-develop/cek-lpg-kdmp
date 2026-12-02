import { NextRequest } from 'next/server';

interface RateLimitEntry {
  count: number;
  resetAt: number;
}

const WINDOW_MS = 60 * 1000; // 1 menit
const MAX_REQUESTS_PER_WINDOW = 20;
const MAX_STORE_ENTRIES = 1000;
const IP_PATTERN = /^[0-9a-fA-F:.]{3,45}$/;

const globalStore = globalThis as typeof globalThis & {
  __cekLpgRateLimitStore?: Map<string, RateLimitEntry>;
};

function getStore(): Map<string, RateLimitEntry> {
  if (!globalStore.__cekLpgRateLimitStore) {
    globalStore.__cekLpgRateLimitStore = new Map<string, RateLimitEntry>();
  }
  return globalStore.__cekLpgRateLimitStore;
}

function sanitizeIpCandidate(candidate: string | null | undefined): string | null {
  if (!candidate) return null;
  const trimmed = candidate.trim();
  // Tangani format IPv4 dengan port (misal "1.2.3.4:12345")
  const withoutPort =
    trimmed.includes('.') && trimmed.includes(':')
      ? trimmed.split(':')[0]
      : trimmed;

  if (!withoutPort || !IP_PATTERN.test(withoutPort)) {
    return null;
  }
  return withoutPort.toLowerCase();
}

/**
 * Mengambil alamat IP client secara aman dari header proxy/edge terpercaya
 * dengan validasi panjang & karakter untuk mencegah spoofing key berukuran besar.
 */
export function getClientIp(request: NextRequest): string {
  const vercelIp = sanitizeIpCandidate(
    request.headers.get('x-vercel-forwarded-for')?.split(',')[0]
  );
  if (vercelIp) return vercelIp;

  const realIp = sanitizeIpCandidate(request.headers.get('x-real-ip'));
  if (realIp) return realIp;

  const forwardedFor = request.headers.get('x-forwarded-for');
  if (forwardedFor) {
    const firstIp = sanitizeIpCandidate(forwardedFor.split(',')[0]);
    if (firstIp) return firstIp;
  }

  return 'unknown';
}

export interface RateLimitResult {
  allowed: boolean;
  limit: number;
  remaining: number;
  resetInSeconds: number;
}

/**
 * Rate limiter per IP (maksimal 20 permintaan per menit) untuk mencegah scraping data.
 */
export function checkRateLimit(ip: string, now: number = Date.now()): RateLimitResult {
  const store = getStore();

  // Bersihkan entri kedaluwarsa dan batasi ukuran maksimum map agar aman dari memory exhaustion
  if (store.size >= MAX_STORE_ENTRIES) {
    store.forEach((entry, key) => {
      if (entry.resetAt <= now) {
        store.delete(key);
      }
    });

    if (store.size >= MAX_STORE_ENTRIES) {
      const oldestKey = store.keys().next().value;
      if (oldestKey !== undefined) {
        store.delete(oldestKey);
      }
    }
  }

  const existing = store.get(ip);

  if (!existing || existing.resetAt <= now) {
    const resetAt = now + WINDOW_MS;
    store.set(ip, { count: 1, resetAt });
    return {
      allowed: true,
      limit: MAX_REQUESTS_PER_WINDOW,
      remaining: MAX_REQUESTS_PER_WINDOW - 1,
      resetInSeconds: Math.ceil(WINDOW_MS / 1000),
    };
  }

  if (existing.count >= MAX_REQUESTS_PER_WINDOW) {
    return {
      allowed: false,
      limit: MAX_REQUESTS_PER_WINDOW,
      remaining: 0,
      resetInSeconds: Math.max(1, Math.ceil((existing.resetAt - now) / 1000)),
    };
  }

  existing.count += 1;
  store.set(ip, existing);

  return {
    allowed: true,
    limit: MAX_REQUESTS_PER_WINDOW,
    remaining: Math.max(0, MAX_REQUESTS_PER_WINDOW - existing.count),
    resetInSeconds: Math.max(1, Math.ceil((existing.resetAt - now) / 1000)),
  };
}
