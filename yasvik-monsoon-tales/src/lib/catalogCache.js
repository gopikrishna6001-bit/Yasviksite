const STORAGE_KEY = 'yasvik_catalog_cache_v1';
export const CATALOG_CACHE_MAX_AGE_MS = 5 * 60 * 1000;
const MAX_AGE_MS = CATALOG_CACHE_MAX_AGE_MS;

function canUseStorage() {
  return typeof window !== 'undefined' && typeof window.localStorage !== 'undefined';
}

function readStore() {
  if (!canUseStorage()) return {};
  try {
    const parsed = JSON.parse(window.localStorage.getItem(STORAGE_KEY) || '{}');
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

export function readCachedCatalog(kind) {
  const row = readStore()?.[kind];
  if (!row || !Array.isArray(row.data)) return undefined;
  if (Date.now() - Number(row.at || 0) > MAX_AGE_MS) return undefined;
  return row.data;
}

export function writeCachedCatalog(kind, data) {
  if (!canUseStorage() || !Array.isArray(data)) return;
  try {
    const next = readStore();
    next[kind] = { at: Date.now(), data };
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Private mode / quota — live fetch remains source of truth.
  }
}
