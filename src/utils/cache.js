const cache = new Map();
const TTL = 5 * 60 * 1000; // 5 minutes

export function getCache(key) {
  const entry = cache.get(key);
  if (!entry) return null;

  const { value, expiry } = entry;

  if (Date.now() > expiry) {
    cache.delete(key);
    return null;
  }

  return value;
}

export function setCache(key, value) {
  cache.set(key, {
    value,
    expiry: Date.now() + TTL
  });
}