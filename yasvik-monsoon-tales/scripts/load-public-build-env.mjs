/**
 * CI fallback for the public storefront build env.
 * Reads the Supabase URL and anon key already shipped in the live browser bundle.
 * Does not print the key.
 */
import fs from 'node:fs';

const ORIGIN = 'https://yasvik.pages.dev';

function mask(value) {
  if (process.env.GITHUB_ACTIONS === 'true' && value) {
    console.log(`::add-mask::${value}`);
  }
}

async function get(url) {
  const res = await fetch(url, { headers: { 'user-agent': 'Mozilla/5.0' } });
  if (!res.ok) throw new Error(`fetch failed ${res.status}`);
  return res.text();
}

function extract(text) {
  const url = text.match(/https:\/\/[a-z0-9]+\.supabase\.co/)?.[0] || '';
  const keys = [...new Set(text.match(/eyJ[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+/g) || [])];
  return { url, keys };
}

if (process.env.VITE_SUPABASE_URL && process.env.VITE_SUPABASE_ANON_KEY) {
  console.log('[ci-build-env] Using configured build env.');
  process.exit(0);
}

const envFile = process.env.GITHUB_ENV;
const pagesEnvFile = process.env.CF_PAGES ? '.env.production' : '';
if (!envFile && !pagesEnvFile) {
  console.error('[ci-build-env] GITHUB_ENV is not set.');
  process.exit(1);
}

let url = '';
const keys = new Set();
try {
  const html = await get(`${ORIGIN}/`);
  const htmlHit = extract(html);
  if (htmlHit.url) url = htmlHit.url;
  for (const key of htmlHit.keys) keys.add(key);
  const scripts = [...html.matchAll(/src="(\/assets\/[^"]+\.js)"/g)].map((match) => match[1]);
  for (const src of scripts) {
    const hit = extract(await get(`${ORIGIN}${src}`));
    if (hit.url) url = hit.url;
    for (const key of hit.keys) keys.add(key);
  }
} catch {
  console.error('[ci-build-env] Could not read the public storefront bundle.');
  process.exit(1);
}

if (!url || keys.size !== 1) {
  console.error('[ci-build-env] Public storefront build env was not found.');
  process.exit(1);
}

const key = [...keys][0];
mask(key);
const lines = [];
if (!process.env.VITE_SUPABASE_URL) lines.push(`VITE_SUPABASE_URL=${url}`);
if (!process.env.VITE_SUPABASE_ANON_KEY) lines.push(`VITE_SUPABASE_ANON_KEY=${key}`);
if (envFile) fs.appendFileSync(envFile, `${lines.join('\n')}\n`);
if (pagesEnvFile) fs.writeFileSync(pagesEnvFile, `${lines.join('\n')}\n`);
console.log('[ci-build-env] Loaded public storefront build env.');
