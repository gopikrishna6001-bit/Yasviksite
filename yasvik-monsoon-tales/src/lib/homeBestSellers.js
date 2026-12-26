import { appClient } from '@/api/appClient';
import { supabase } from '@/api/supabaseClient';
import { listSellableVariants } from '@/lib/productVariantUtils';
import { filterOnlineProducts } from '@/lib/productVisibility';
import { products as productsApi } from '@/services/api';
import { fetchAllAppSettings, resolveSetting } from '@/services/settingsService';

export const HOME_BEST_SELLERS_SETTING_KEY = 'home_best_sellers';

/** Fixed homepage favourites. Order does not follow live sales or featured flags. */
export const HOME_FAVOURITE_SLUGS = [
  'organic-foxtail-millet',
  'organic-foxtail-millet-flour',
  'organic-ragi-flour',
  'organic-foxtail-millet-flakes',
  'organic-multi-millet-dosa-mix',
  'organic-sprouted-ragi-malt',
  'organic-foxtail-millet-noodles',
  'organic-kattuyanam-rice',
  'organic-black-rice',
  'cow-ghee',
  'cold-pressed-groundnut-oil',
  'yasvik-17-item-discovery-box',
];

export const HOME_HERO_SLUG = 'handpound-dampudu-biyyam';

// Sales ranking only counts as "reliable" when at least this many distinct
// products sold in the window; otherwise fall back to curated picks.
export const POPULAR_SALES_MIN_PRODUCTS = 4;
export const POPULAR_SALES_DAYS = 90;

/**
 * Ranked product ids from completed POS + website sales over the last N days.
 * Backed by the `get_popular_product_sales` SQL function (excludes pending,
 * cancelled, failed, refunded and best-effort test orders).
 * Returns [] when the RPC is missing or errors, so callers can fall back.
 */
export async function fetchPopularProductSalesIds({
  daysBack = POPULAR_SALES_DAYS,
  maxProducts = 24,
} = {}) {
  try {
    const { data, error } = await supabase.rpc('get_popular_product_sales', {
      days_back: daysBack,
      max_products: maxProducts,
    });
    if (error || !Array.isArray(data)) return [];
    return data
      .map((row) => String(row?.product_id || '').trim())
      .filter(Boolean);
  } catch {
    return [];
  }
}

export function parseBestSellerPicks(value) {
  if (value == null || value === '') return [];

  let raw = value;
  if (typeof value === 'string') {
    try {
      raw = JSON.parse(value);
    } catch {
      return [];
    }
  }

  if (!Array.isArray(raw)) return [];

  return raw
    .map((row, index) => ({
      product_id: String(row?.product_id || row?.productId || '').trim(),
      variant_label: String(row?.variant_label || row?.variantLabel || '').trim(),
      order: Number(row?.order ?? row?.sort ?? index + 1) || index + 1,
    }))
    .filter((row) => row.product_id)
    .sort((a, b) => a.order - b.order || a.product_id.localeCompare(b.product_id));
}

export function resolveBestSellerCarouselItems(picks = [], productsById = new Map()) {
  return picks
    .map((pick) => {
      const product = productsById.get(pick.product_id);
      if (!product) return null;
      return {
        ...product,
        preferredVariantLabel: pick.variant_label || undefined,
      };
    })
    .filter(Boolean);
}

export function picksFromFeaturedProducts(products = []) {
  return products
    .filter((product) => product?.id && product.is_featured)
    .sort((a, b) => (Number(a.sort_order) || 0) - (Number(b.sort_order) || 0))
    .map((product, index) => ({
      product_id: product.id,
      variant_label: '',
      order: index + 1,
    }));
}

export function getBestSellerPicksFromSettings(settings = []) {
  return parseBestSellerPicks(resolveSetting(settings, HOME_BEST_SELLERS_SETTING_KEY, []));
}

async function fetchPublishedProductsByIds(ids = [], limit = 12) {
  if (!ids.length) return [];
  return filterOnlineProducts(await appClient.entities.Product.filter(
    { is_published: true, sell_online: true, id: ids },
    'sort_order',
    Math.max(ids.length, limit),
  ));
}

/**
 * "Popular at Yasvik" products, in order of preference:
 * 1. Real completed sales across POS + website (last 90 days) when reliable.
 * 2. Manually curated picks from the `home_best_sellers` setting.
 * 3. Featured products as the last resort.
 */
export async function fetchHomeBestSellerProducts({ settings = null, featuredLimit = 12 } = {}) {
  const salesIds = await fetchPopularProductSalesIds({ maxProducts: featuredLimit * 2 });
  if (salesIds.length >= POPULAR_SALES_MIN_PRODUCTS) {
    const products = await fetchPublishedProductsByIds(salesIds, featuredLimit);
    const byId = new Map(products.map((product) => [product.id, product]));
    const ranked = salesIds.map((id) => byId.get(id)).filter(Boolean);
    if (ranked.length >= POPULAR_SALES_MIN_PRODUCTS) return ranked.slice(0, featuredLimit);
  }

  const rows = settings || await fetchAllAppSettings();
  const picks = getBestSellerPicksFromSettings(rows);

  if (picks.length > 0) {
    const ids = [...new Set(picks.map((pick) => pick.product_id))];
    const products = await fetchPublishedProductsByIds(ids, featuredLimit);
    const byId = new Map(products.map((product) => [product.id, product]));
    const resolved = resolveBestSellerCarouselItems(picks, byId);
    if (resolved.length > 0) return resolved.slice(0, featuredLimit);
  }

  return productsApi.listFeatured(featuredLimit);
}

function sortStableProducts(products = []) {
  return [...products].sort((a, b) => (
    (Number(a?.sort_order) || 0) - (Number(b?.sort_order) || 0)
    || String(a?.id || '').localeCompare(String(b?.id || ''))
  ));
}

/**
 * Homepage favourites stay fixed between loads.
 * Use the owner-curated home_best_sellers list when it has products.
 * Otherwise fill from featured products, then published products, by sort order and id.
 * Live sales ranking is not used here because it changes as orders arrive.
 * Pack and price always follow the shop default variant.
 */
export async function fetchStableHomeFavourites({ settings = null, limit = 12 } = {}) {
  const rows = settings || await fetchAllAppSettings();
  const picks = getBestSellerPicksFromSettings(rows);
  const selected = [];
  const seen = new Set();

  if (picks.length > 0) {
    const ids = [...new Set(picks.map((pick) => pick.product_id))];
    const products = await fetchPublishedProductsByIds(ids, Math.max(ids.length, limit));
    const byId = new Map(products.map((product) => [product.id, product]));
    picks.forEach((pick) => {
      const product = byId.get(pick.product_id);
      if (!product || seen.has(product.id) || selected.length >= limit) return;
      seen.add(product.id);
      selected.push(product);
    });
  }

  if (selected.length < limit) {
    const featured = sortStableProducts(await productsApi.listFeatured(limit * 2));
    featured.forEach((product) => {
      if (!product?.id || seen.has(product.id) || selected.length >= limit) return;
      seen.add(product.id);
      selected.push(product);
    });
  }

  if (selected.length < limit) {
    const published = sortStableProducts(await productsApi.listPublished('sort_order', 48));
    published.forEach((product) => {
      if (!product?.id || seen.has(product.id) || selected.length >= limit) return;
      seen.add(product.id);
      selected.push(product);
    });
  }

  return selected.slice(0, limit);
}

export function variantOptionsForProduct(product = {}) {
  return listSellableVariants(product);
}

async function fetchPublishedProductsBySlugs(slugs = []) {
  const wanted = [...new Set(slugs.map((slug) => String(slug || '').trim()).filter(Boolean))];
  if (!wanted.length) return [];
  const rows = filterOnlineProducts(await appClient.entities.Product.filter(
    { is_published: true, sell_online: true, slug: wanted },
    'sort_order',
    wanted.length,
  ));
  const bySlug = new Map(rows.map((row) => [row.slug, row]));
  return wanted.map((slug) => bySlug.get(slug)).filter(Boolean);
}

/** Homepage favourites stay the same 12 products, in this order, on every load. */
export async function fetchFixedHomeFavourites() {
  return fetchPublishedProductsBySlugs(HOME_FAVOURITE_SLUGS);
}

export async function fetchHomeHeroProduct() {
  const [product] = await fetchPublishedProductsBySlugs([HOME_HERO_SLUG]);
  return product || null;
}
