export interface IdempotencyCacheEntry {
  requestNumber: string;
  customerName: string;
  serviceCategory: string;
  createdAt: string;
  attachmentsCount: number;
  expiresAt: number;
}

const idempotencyMemoryCache = new Map<string, IdempotencyCacheEntry>();

export function getCachedIdempotentReceipt(
  key: string
): IdempotencyCacheEntry | null {
  const entry = idempotencyMemoryCache.get(key);
  if (!entry) return null;
  if (entry.expiresAt <= Date.now()) {
    idempotencyMemoryCache.delete(key);
    return null;
  }
  return entry;
}

export function setCachedIdempotentReceipt(
  key: string,
  entry: Omit<IdempotencyCacheEntry, "expiresAt">,
  ttlMs: number
): void {
  if (idempotencyMemoryCache.size > 500) {
    const now = Date.now();
    for (const [k, v] of idempotencyMemoryCache.entries()) {
      if (v.expiresAt <= now) idempotencyMemoryCache.delete(k);
    }
    if (idempotencyMemoryCache.size > 500) {
      const oldest = idempotencyMemoryCache.keys().next().value;
      if (oldest) idempotencyMemoryCache.delete(oldest);
    }
  }
  idempotencyMemoryCache.set(key, { ...entry, expiresAt: Date.now() + ttlMs });
}

export function __resetServiceRequestRuntimeCachesForTests(): void {
  idempotencyMemoryCache.clear();
}
