const QUERY_SYNONYMS = {
  ghee: ['ghee'],
  'cow ghee': ['cow ghee', 'pure cow ghee'],
  'buffalo ghee': ['buffalo ghee', 'pure buffalo ghee'],
  buffalo: ['buffalo', 'buffalo ghee'],
  honey: ['honey'],
};

function normalize(value = '') {
  return String(value || '')
    .toLowerCase()
    .replace(/[^a-z0-9\u0c00-\u0c7f]+/g, ' ')
    .trim();
}

export function expandSearchTerms(query = '') {
  const normalized = normalize(query);
  if (!normalized) return [];
  const synonyms = QUERY_SYNONYMS[normalized] || [];
  return [...new Set([normalized, ...synonyms.map(normalize)].filter(Boolean))];
}

function productTitle(product = {}) {
  return normalize(product.title || product.name || '');
}

function productCategory(product = {}) {
  return normalize(
    product.category_name
      || product.category
      || product.product_group
      || product.category_slug
      || '',
  );
}

function productHaystack(product = {}) {
  return normalize([
    productTitle(product),
    productCategory(product),
    product.short_description,
    product.local_name,
    product.slug,
    ...(Array.isArray(product.tags) ? product.tags : []),
  ].filter(Boolean).join(' '));
}

export function scoreProductSearch(product, query = '') {
  const terms = expandSearchTerms(query);
  if (!terms.length) return 0;
  const title = productTitle(product);
  const category = productCategory(product);
  const haystack = productHaystack(product);
  let best = 0;

  terms.forEach((term, index) => {
    const exactBoost = index === 0 ? 8 : 0;
    if (title === term) best = Math.max(best, 100 + exactBoost);
    else if (title.startsWith(term) || title.includes(` ${term}`) || title.includes(term)) {
      best = Math.max(best, 80 + exactBoost);
    } else if (category === term || category.includes(term)) {
      best = Math.max(best, 60 + exactBoost);
    } else if (haystack.includes(term)) {
      best = Math.max(best, 25);
    }
  });

  return best;
}

export function rankSellableProducts(products = [], query = '', { limit = 8 } = {}) {
  const needle = normalize(query);
  if (!needle) return [];
  const ranked = (Array.isArray(products) ? products : [])
    .map((product) => ({ product, score: scoreProductSearch(product, needle) }))
    .filter((row) => row.score > 0)
    .sort((a, b) => b.score - a.score || productTitle(a.product).localeCompare(productTitle(b.product)));
  const strong = ranked.filter((row) => row.score >= 60);
  return (strong.length ? strong : ranked)
    .slice(0, limit)
    .map((row) => row.product);
}
