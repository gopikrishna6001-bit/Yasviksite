import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { CATALOG_CACHE_MAX_AGE_MS } from '../src/lib/catalogCache.js';

describe('catalog cache', () => {
  it('expires cached catalogue rows after five minutes', () => {
    assert.equal(CATALOG_CACHE_MAX_AGE_MS, 5 * 60 * 1000);
  });
});
