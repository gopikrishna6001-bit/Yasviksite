/**
 * Writes the fixed homepage products so the first paint can show the same shelf.
 * Does not print secrets.
 */
import fs from 'node:fs';
import path from 'node:path';

const SLUGS = [
  'handpound-dampudu-biyyam',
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

function readEnvFile(filePath) {
  if (!fs.existsSync(filePath)) return {};
  const out = {};
  for (const line of fs.readFileSync(filePath, 'utf8').split('\n')) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const idx = trimmed.indexOf('=');
    if (idx === -1) continue;
    out[trimmed.slice(0, idx).trim()] = trimmed.slice(idx + 1).trim();
  }
  return out;
}

const root = process.cwd();
const local = { ...readEnvFile(path.join(root, '.env.production')), ...readEnvFile(path.join(root, '.env.local')) };
const url = process.env.VITE_SUPABASE_URL || local.VITE_SUPABASE_URL;
const key = process.env.VITE_SUPABASE_ANON_KEY || local.VITE_SUPABASE_ANON_KEY;
if (!url || !key) {
  console.error('[home-bootstrap] Missing public Supabase build env.');
  process.exit(1);
}

const query = new URLSearchParams({
  select: 'id,name,slug,price,featured_image_url,short_description,category_id,quick_variants,bundle_net_weight_g,storage_note,sku,is_published,sell_online',
  slug: `in.(${SLUGS.join(',')})`,
  is_published: 'eq.true',
  sell_online: 'eq.true',
});
const response = await fetch(`${url.replace(/\/$/, '')}/rest/v1/products?${query}`, {
  headers: { apikey: key, Authorization: `Bearer ${key}` },
});
if (!response.ok) {
  console.error(`[home-bootstrap] Product fetch failed: ${response.status}`);
  process.exit(1);
}
const rows = await response.json();
const bySlug = new Map(rows.map((row) => [row.slug, row]));
const products = SLUGS.map((slug) => bySlug.get(slug)).filter(Boolean).map((row) => ({
  ...row,
  title: row.name,
  hero_image: row.featured_image_url || '',
}));
const outPath = path.join(root, 'src/data/homeBootstrap.json');
fs.mkdirSync(path.dirname(outPath), { recursive: true });
fs.writeFileSync(outPath, `${JSON.stringify({ products }, null, 2)}\n`);
console.log(`[home-bootstrap] wrote ${products.length} products`);
