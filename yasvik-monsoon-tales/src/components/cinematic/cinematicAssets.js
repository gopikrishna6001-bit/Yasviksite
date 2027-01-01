/**
 * Cinematic homepage asset slots (Stage 1).
 *
 * Every path here is optional. Drop the Higgsfield exports into
 * public/media/cinematic/ with these names and set the path; until then the
 * homepage falls back to real product photos from the catalogue, so nothing
 * on the page is invented.
 *
 * Hero ingredients should be transparent WebP/PNG cut-outs, about 600px on the
 * long side, matching the style frame described in the build prompt doc.
 */
export const CINEMATIC_HERO_INGREDIENTS = [
  { key: 'chilli', label: 'Red chilli', src: null },
  { key: 'turmeric', label: 'Turmeric root', src: null },
  { key: 'rice', label: 'Heritage rice grains', src: null },
  { key: 'millet', label: 'Millet ear', src: null },
  { key: 'honey', label: 'Honey dipper', src: null },
  { key: 'ghee', label: 'Spoon of ghee', src: null },
  { key: 'cashew', label: 'Cashew', src: null },
  { key: 'curry-leaf', label: 'Curry leaf sprig', src: null },
];

/** One still per scroll chapter (Stage 3 swaps these for scroll-scrubbed video). */
export const CINEMATIC_CHAPTER_STILLS = {
  spices: null,
  grains: null,
  fats: null,
  honey: null,
  home: null,
  more: null,
};

/**
 * Scroll chapters. `match` lists root category slugs (public or DB form) and
 * name keywords; a product joins the first chapter whose match fits its root
 * category. Copy is kept to plain, checkable statements: no sourcing,
 * farmer or certification claims.
 */
export const CINEMATIC_CHAPTERS = [
  {
    key: 'spices',
    title: 'Spices & podis',
    line: 'Powders, podis and spices for the everyday kitchen.',
    accent: '#A3271C',
    tint: '#F7E6DF',
    match: ['spices-powders-podis', 'spices', 'podi', 'masala'],
  },
  {
    key: 'grains',
    title: 'Rice & millets',
    line: 'Heritage rice, millets, millet flours and quick millet foods.',
    accent: '#3F6B2A',
    tint: '#E8EEDB',
    match: ['heritage-rice', 'millets-millet-foods', 'rice', 'millet'],
  },
  {
    key: 'fats',
    title: 'Oils, ghee & jaggery',
    line: 'Cold pressed oils, ghee and jaggery for daily cooking.',
    accent: '#A8721A',
    tint: '#F6ECD6',
    match: ['cold-pressed-oils', 'ghee', 'jaggery', 'oil'],
  },
  {
    key: 'honey',
    title: 'Honey',
    line: 'Honey, chosen jar by jar.',
    accent: '#B0650F',
    tint: '#F8E9D2',
    match: ['honey'],
  },
  {
    key: 'home',
    title: 'Made at home',
    line: 'Pickles, snacks and sweets from home kitchens.',
    accent: '#B8501A',
    tint: '#F8E4D6',
    match: ['homemade-pickles', 'homemade-snacks-sweets', 'pickle', 'snack', 'sweet'],
  },
  {
    key: 'more',
    title: 'Nuts, seeds & more',
    line: 'Dry fruits, nuts and seeds, with pooja and natural care essentials.',
    accent: '#6B4A2B',
    tint: '#EFE6DA',
    match: ['dry-fruits-nuts-seeds', 'dry-fruit', 'nuts', 'seeds', 'pooja', 'natural-care', 'natural care'],
  },
];
