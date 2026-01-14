type CachePolicy = {
  statsTtlMs: number;
  documentsTtlMs: number;
};

const DEFAULT_POLICY: CachePolicy = {
  statsTtlMs: 5 * 60 * 1000,
  documentsTtlMs: 2 * 60 * 1000,
};

export function getCachePolicy(): CachePolicy {
  return DEFAULT_POLICY;
}

export function isExpired(timestamp: number | null | undefined, ttlMs: number) {
  if (!timestamp) {
    return true;
  }
  return Date.now() - timestamp > ttlMs;
}
