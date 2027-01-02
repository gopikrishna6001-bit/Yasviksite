import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from 'framer-motion';
import { ArrowRight, MapPin, MessageCircle } from 'lucide-react';
import { products as productsApi } from '@/services/api';
import { useAllActiveCategories, useStorefrontCategories } from '@/hooks/useStorefrontCategories';
import ProductCard from '@/components/products/ProductCard';
import OptimizedImage from '@/components/ui/OptimizedImage';
import { productPrimaryImageUrl } from '@/lib/mediaUrl';
import { categoryShopPath, canonicalCategoryPublicSlug } from '@/lib/seoEntity';
import { DELIVERY_OFFER_LINE } from '@/lib/commerceCopy';
import { buildCartWhatsAppMessage, whatsappHref } from '@/lib/whatsappOrder';
import { useCart } from '@/lib/CartContext';
import {
  YASVIK_GOOGLE_MAPS_URL,
  YASVIK_STORE_ADDRESS_LINES,
} from '@/lib/storeLocation';
import homeBootstrap from '@/data/homeBootstrap.json';
import CinematicIntro from './CinematicIntro';
import CinematicChapterMoment from './CinematicChapterMoment';
import {
  CINEMATIC_CHAPTERS,
  CINEMATIC_CHAPTER_STILLS,
  CINEMATIC_HERO_INGREDIENTS,
} from './cinematicAssets';

const CREAM = '#FAF7EF';
const INK = '#1F3D2B';
const BROWN = '#4B2D22';
const GRID_PAGE = 12;
/* Visible keyboard focus on every control (Stage 4). */
const FOCUS = 'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1F3D2B]';
const FOCUS_LIGHT = 'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white';

/* Floating positions for the 8 hero items, as % of the hero box. */
/* Kept to the left and right edges so the headline and buttons stay clear. */
const HERO_SLOTS = [
  { left: 2, top: 14, size: 132, depth: 0.9, rotate: -14, duration: 6.2 },
  { left: 85, top: 10, size: 140, depth: 1, rotate: 12, duration: 7.9 },
  { left: 9, top: 46, size: 100, depth: 0.5, rotate: 10, duration: 7.4 },
  { left: 90, top: 44, size: 104, depth: 0.45, rotate: -18, duration: 6.1 },
  { left: 3, top: 72, size: 120, depth: 0.7, rotate: -8, duration: 6.8 },
  { left: 83, top: 72, size: 124, depth: 0.7, rotate: 8, duration: 6.6 },
  { left: 15, top: 28, size: 78, depth: 0.3, rotate: 20, duration: 8.3 },
  { left: 78, top: 32, size: 78, depth: 0.25, rotate: -4, duration: 5.9 },
];

const WHATSAPP_GENERAL = "Hi Yasvik! I'd like to place an order from yasvik.com. Please help me with availability and delivery.";

function normalize(value = '') {
  return String(value || '').toLowerCase().trim();
}

function rootCategoryOf(categoryId, categoriesById) {
  let current = categoriesById.get(categoryId);
  const seen = new Set();
  while (current?.parent_id && categoriesById.has(current.parent_id) && !seen.has(current.id)) {
    seen.add(current.id);
    current = categoriesById.get(current.parent_id);
  }
  return current || null;
}

function chapterForCategory(category) {
  if (!category) return null;
  const slug = normalize(canonicalCategoryPublicSlug(category) || category.slug);
  const name = normalize(category.name || category.emotional_title);
  return (
    CINEMATIC_CHAPTERS.find((chapter) => chapter.match.some((m) => slug === m)) ||
    CINEMATIC_CHAPTERS.find((chapter) => chapter.match.some((m) => slug.includes(m) || name.includes(m))) ||
    null
  );
}

function productImage(product) {
  return productPrimaryImageUrl(product) || product?.hero_image || product?.featured_image_url || '';
}

function useFinePointer() {
  const [fine, setFine] = useState(false);
  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return undefined;
    const query = window.matchMedia('(hover: hover) and (pointer: fine)');
    const update = () => setFine(query.matches);
    update();
    query.addEventListener?.('change', update);
    return () => query.removeEventListener?.('change', update);
  }, []);
  return fine;
}

/* ------------------------------------------------------------------ */
/* Hero                                                                */
/* ------------------------------------------------------------------ */

function FloatingItem({ item, slot, index, pointerX, pointerY, fall, reduceMotion }) {
  const depthX = useTransform(pointerX, (v) => v * 46 * slot.depth);
  const depthY = useTransform(pointerY, (v) => v * 34 * slot.depth);
  const x = useSpring(depthX, { stiffness: 60, damping: 18, mass: 0.6 });
  const y = useSpring(depthY, { stiffness: 60, damping: 18, mass: 0.6 });
  // Gravity: fall distance grows with the square of scroll progress.
  const fallY = useTransform(fall, (p) => p * p * (520 + slot.depth * 380));
  const fallRotate = useTransform(fall, (p) => p * (slot.rotate > 0 ? 70 : -70));

  const isCutout = Boolean(item.cutout);

  return (
    <motion.div
      className="pointer-events-none absolute"
      style={{
        left: `${slot.left}%`,
        top: `${slot.top}%`,
        width: slot.size,
        height: slot.size,
        x: reduceMotion ? 0 : x,
        y: reduceMotion ? 0 : y,
        zIndex: slot.depth > 0.6 ? 3 : 1,
      }}
    >
      <motion.div style={{ y: reduceMotion ? 0 : fallY, rotate: reduceMotion ? slot.rotate : fallRotate }} className="h-full w-full">
        <motion.div
          className="h-full w-full"
          initial={reduceMotion ? false : { opacity: 0, scale: 0.6 }}
          animate={
            reduceMotion
              ? { opacity: 1, scale: 1, rotate: slot.rotate }
              : {
                  opacity: 1,
                  scale: 1,
                  y: [0, -14, 0, 10, 0],
                  rotate: [slot.rotate, slot.rotate + 6, slot.rotate - 4, slot.rotate],
                }
          }
          transition={
            reduceMotion
              ? { duration: 0 }
              : {
                  opacity: { duration: 0.8, delay: 0.15 + index * 0.07 },
                  scale: { duration: 0.9, delay: 0.15 + index * 0.07, ease: [0.2, 0.8, 0.2, 1] },
                  y: { duration: slot.duration, repeat: Infinity, ease: 'easeInOut' },
                  rotate: { duration: slot.duration * 1.3, repeat: Infinity, ease: 'easeInOut' },
                }
          }
        >
          {isCutout ? (
            <img
              src={item.cutout}
              alt=""
              aria-hidden="true"
              className="h-full w-full object-contain drop-shadow-[0_18px_24px_rgba(75,45,34,0.18)]"
              loading={index < 4 ? 'eager' : 'lazy'}
              decoding="async"
            />
          ) : (
            <div className="h-full w-full overflow-hidden rounded-full border-4 border-white bg-white shadow-[0_18px_40px_rgba(75,45,34,0.18)]">
              <OptimizedImage src={item.photo} alt="" aria-hidden="true" preset="thumb" eager={index < 4} className="h-full w-full object-cover" />
            </div>
          )}
        </motion.div>
      </motion.div>
    </motion.div>
  );
}

function CinematicHero({ heroImages, productCount }) {
  const heroRef = useRef(null);
  const reduceMotion = useReducedMotion();
  const finePointer = useFinePointer();
  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);
  const { scrollYProgress } = useScroll({ target: heroRef, offset: ['start start', 'end start'] });
  const headlineOpacity = useTransform(scrollYProgress, [0, 0.45], [1, 0]);
  const headlineY = useTransform(scrollYProgress, [0, 0.45], [0, -40]);

  const items = useMemo(
    () =>
      CINEMATIC_HERO_INGREDIENTS.map((ingredient, index) => ({
        key: ingredient.key,
        cutout: ingredient.src,
        photo: ingredient.src ? null : heroImages[index] || null,
      })).filter((item) => item.cutout || item.photo),
    [heroImages],
  );

  const handlePointerMove = (event) => {
    if (!finePointer || reduceMotion) return;
    const rect = event.currentTarget.getBoundingClientRect();
    pointerX.set(((event.clientX - rect.left) / rect.width - 0.5) * 2);
    pointerY.set(((event.clientY - rect.top) / rect.height - 0.5) * 2);
  };

  const handlePointerLeave = () => {
    pointerX.set(0);
    pointerY.set(0);
  };

  return (
    <section
      ref={heroRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className="relative isolate flex min-h-[88svh] items-center justify-center overflow-hidden px-5 md:min-h-[calc(100svh-var(--yasvik-content-top,102px))]"
      style={{ backgroundColor: CREAM }}
      aria-labelledby="cinematic-hero-title"
    >
      <motion.div
        className="relative z-[2] mx-auto max-w-5xl text-center"
        style={reduceMotion ? undefined : { opacity: headlineOpacity, y: headlineY }}
      >
        <p className="font-inter text-[11px] font-bold uppercase tracking-[0.28em]" style={{ color: BROWN }}>
          We go looking
        </p>
        <h1
          id="cinematic-hero-title"
          className="mt-4 font-cormorant text-[15vw] font-bold uppercase leading-[0.86] tracking-[-0.02em] md:text-[9.5rem] lg:text-[11rem]"
          style={{ color: INK }}
        >
          Better food.
          <br />
          Found.
        </h1>
        <p className="mx-auto mt-6 max-w-xl font-inter text-base leading-7 md:text-lg" style={{ color: '#5C6B58' }}>
          {productCount > 0
            ? `${productCount} everyday foods from producers and homemakers across India.`
            : 'Everyday foods from producers and homemakers across India.'}
        </p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Link
            to="/shop"
            className={`inline-flex items-center gap-2 rounded-full px-7 py-3 font-inter text-sm font-bold text-white transition-transform hover:-translate-y-0.5 ${FOCUS}`}
            style={{ backgroundColor: INK }}
          >
            Shop all <ArrowRight className="h-4 w-4" />
          </Link>
          <a
            href={whatsappHref(WHATSAPP_GENERAL)}
            target="_blank"
            rel="noopener noreferrer"
            className={`inline-flex items-center gap-2 rounded-full border px-7 py-3 font-inter text-sm font-bold transition-transform hover:-translate-y-0.5 ${FOCUS}`}
            style={{ borderColor: INK, color: INK }}
          >
            <MessageCircle className="h-4 w-4" /> Order on WhatsApp
          </a>
        </div>
      </motion.div>

      <div className="absolute inset-0 z-[1] hidden sm:block" aria-hidden="true">
        {items.map((item, index) => (
          <FloatingItem
            key={item.key}
            item={item}
            slot={HERO_SLOTS[index % HERO_SLOTS.length]}
            index={index}
            pointerX={pointerX}
            pointerY={pointerY}
            fall={scrollYProgress}
            reduceMotion={reduceMotion}
          />
        ))}
      </div>
      {/* Phones: fewer, smaller items along the edges so the headline stays readable. */}
      <div className="absolute inset-0 z-[1] sm:hidden" aria-hidden="true">
        {items.slice(0, 4).map((item, index) => (
          <FloatingItem
            key={item.key}
            item={item}
            slot={{ ...[HERO_SLOTS[0], HERO_SLOTS[4], HERO_SLOTS[1], HERO_SLOTS[5]][index], size: 72 }}
            index={index}
            pointerX={pointerX}
            pointerY={pointerY}
            fall={scrollYProgress}
            reduceMotion={reduceMotion}
          />
        ))}
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Category chapters                                                   */
/* ------------------------------------------------------------------ */

function ChapterScene({ chapter, products, index, categoryLinks, momentImages }) {
  const reduceMotion = useReducedMotion();
  const still = CINEMATIC_CHAPTER_STILLS[chapter.key];
  const links = categoryLinks.slice(0, 3);

  return (
    <>
      {momentImages.length ? <CinematicChapterMoment chapter={chapter} index={index} images={momentImages} /> : null}
      <section
        id={`chapter-${chapter.key}`}
        className="relative overflow-hidden px-4 py-14 md:px-8 md:py-20"
        style={{ backgroundColor: CREAM }}
        aria-labelledby={`chapter-${chapter.key}-title`}
      >
        <div className="mx-auto max-w-[1400px]">
          <motion.div
            initial={reduceMotion ? false : { opacity: 0, y: 30 }}
            whileInView={reduceMotion ? undefined : { opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.7, ease: [0.2, 0.8, 0.2, 1] }}
            className="flex flex-wrap items-end justify-between gap-6"
          >
            <div className="max-w-2xl">
              <p className="font-inter text-[11px] font-bold uppercase tracking-[0.24em]" style={{ color: chapter.accent }}>
                Chapter {index + 1}
              </p>
              <h2 id={`chapter-${chapter.key}-title`} className="mt-2 font-cormorant text-4xl font-bold leading-[0.95] md:text-6xl" style={{ color: INK }}>
                {chapter.title}
              </h2>
              <p className="mt-3 font-inter text-base leading-7" style={{ color: '#5C6B58' }}>
                {chapter.line}
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              {links.map((link) => (
                <Link
                  key={link.href}
                  to={link.href}
                  className={`inline-flex items-center gap-1.5 rounded-full border bg-white/70 px-4 py-2 font-inter text-xs font-bold transition-colors hover:bg-white ${FOCUS}`}
                  style={{ borderColor: `${chapter.accent}55`, color: chapter.accent }}
                >
                  See all {link.label} <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              ))}
            </div>
          </motion.div>

          {still ? (
            <div className="mt-8 aspect-[21/9] w-full overflow-hidden rounded-[32px]">
              <OptimizedImage src={still} alt={chapter.title} preset="banner" className="h-full w-full object-cover" />
            </div>
          ) : null}

          <div className="mt-8 grid grid-cols-2 gap-3 md:gap-4 lg:grid-cols-4">
            {products.slice(0, 4).map((product, cardIndex) => (
              <motion.div
                key={product.id}
                initial={reduceMotion ? false : { opacity: 0, y: -60, rotate: cardIndex % 2 ? 4 : -4 }}
                whileInView={reduceMotion ? undefined : { opacity: 1, y: 0, rotate: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ type: 'spring', stiffness: 120, damping: 14, delay: cardIndex * 0.08 }}
              >
                <ProductCard product={product} index={cardIndex} variant="homepage" />
              </motion.div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}

/* ------------------------------------------------------------------ */
/* Shop all grid                                                       */
/* ------------------------------------------------------------------ */

function ShopAllGrid({ products, rootCategories, rootIdByProductId }) {
  const [active, setActive] = useState('all');
  const [visible, setVisible] = useState(GRID_PAGE);

  const tabs = useMemo(
    () => rootCategories.filter((category) => products.some((product) => rootIdByProductId.get(product.id) === category.id)),
    [rootCategories, products, rootIdByProductId],
  );

  const filtered = useMemo(
    () => (active === 'all' ? products : products.filter((product) => rootIdByProductId.get(product.id) === active)),
    [active, products, rootIdByProductId],
  );

  const activeCategory = tabs.find((category) => category.id === active);

  return (
    <section id="shop-all" className="scroll-mt-32 px-4 py-16 md:px-8 md:py-24" style={{ backgroundColor: '#FFFFFF' }} aria-labelledby="shop-all-title">
      <div className="mx-auto max-w-[1400px]">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="font-inter text-[11px] font-bold uppercase tracking-[0.24em]" style={{ color: BROWN }}>
              The price is the price
            </p>
            <h2 id="shop-all-title" className="mt-2 font-cormorant text-5xl font-bold leading-none md:text-6xl" style={{ color: INK }}>
              Shop all
            </h2>
          </div>
          <Link to={activeCategory ? categoryShopPath(activeCategory) : '/shop'} className={`inline-flex items-center gap-2 font-inter text-sm font-bold ${FOCUS}`} style={{ color: INK }}>
            {activeCategory ? `Open ${activeCategory.name} in the shop` : 'Open the full shop'} <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="hide-scrollbar mt-7 flex gap-2 overflow-x-auto pb-2" role="group" aria-label="Filter products by category">
          {[{ id: 'all', name: 'All' }, ...tabs].map((tab) => {
            const selected = active === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                aria-pressed={selected}
                onClick={() => {
                  setActive(tab.id);
                  setVisible(GRID_PAGE);
                }}
                className={`flex-shrink-0 rounded-full border px-4 py-2 font-inter text-sm font-semibold transition-colors ${FOCUS}`}
                style={selected ? { backgroundColor: INK, borderColor: INK, color: '#FFFFFF' } : { borderColor: '#E8E1D5', color: INK }}
              >
                {tab.name || tab.emotional_title}
              </button>
            );
          })}
        </div>

        <p className="sr-only" aria-live="polite">{`${filtered.length} products shown`}</p>
        <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6">
          {filtered.slice(0, visible).map((product, index) => (
            <ProductCard key={product.id} product={product} index={index} variant="homepage" />
          ))}
        </div>

        {filtered.length > visible ? (
          <div className="mt-8 text-center">
            <button
              type="button"
              onClick={() => setVisible((count) => count + GRID_PAGE)}
              className={`rounded-full border px-7 py-3 font-inter text-sm font-bold transition-colors hover:bg-[#FAF7EF] ${FOCUS}`}
              style={{ borderColor: INK, color: INK }}
            >
              Show more ({filtered.length - visible} left)
            </button>
          </div>
        ) : null}
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Order & visit                                                       */
/* ------------------------------------------------------------------ */

function OrderAndVisit() {
  const { items = [], totalItems = 0, totalPrice = 0 } = useCart() || {};
  const hasCart = totalItems > 0;
  const orderHref = hasCart ? whatsappHref(buildCartWhatsAppMessage(items, totalPrice)) : whatsappHref(WHATSAPP_GENERAL);
  return (
    <section className="px-4 py-16 md:px-8 md:py-24" style={{ backgroundColor: INK }} aria-labelledby="order-visit-title">
      <div className="mx-auto grid max-w-[1400px] gap-10 text-white md:grid-cols-2">
        <div>
          <p className="font-inter text-[11px] font-bold uppercase tracking-[0.24em] text-white/70">No packaging drama, no discount drama</p>
          <h2 id="order-visit-title" className="mt-3 font-cormorant text-5xl font-bold leading-[0.95] md:text-6xl" style={{ color: '#FFFFFF' }}>
            Order on WhatsApp, or come by the store.
          </h2>
          <p className="mt-5 max-w-md font-inter text-base leading-7 text-white/80">{DELIVERY_OFFER_LINE}</p>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <a
              href={orderHref}
              target="_blank"
              rel="noopener noreferrer"
              className={`inline-flex items-center gap-2 rounded-full bg-white px-7 py-3 font-inter text-sm font-bold transition-transform hover:-translate-y-0.5 ${FOCUS_LIGHT}`}
              style={{ color: INK }}
            >
              <MessageCircle className="h-4 w-4" />
              {hasCart ? `Send my cart on WhatsApp (${totalItems} ${totalItems === 1 ? 'item' : 'items'}, ₹${Math.round(totalPrice)})` : 'Order on WhatsApp'}
            </a>
            {hasCart ? (
              <Link to="/checkout" className={`inline-flex items-center gap-2 rounded-full border border-white/40 px-6 py-3 font-inter text-sm font-bold text-white transition-colors hover:bg-white/10 ${FOCUS_LIGHT}`}>
                Check out online <ArrowRight className="h-4 w-4" />
              </Link>
            ) : null}
          </div>
          {hasCart ? <p className="mt-3 font-inter text-xs text-white/60">WhatsApp opens with your cart typed out. You can edit it before sending.</p> : null}
        </div>
        <div className="rounded-[32px] border border-white/15 bg-white/5 p-7 md:p-9">
          <h3 className="font-cormorant text-3xl font-semibold" style={{ color: '#FFFFFF' }}>Chanda Nagar store</h3>
          <address className="mt-4 not-italic font-inter text-sm leading-7 text-white/80">
            {YASVIK_STORE_ADDRESS_LINES.map((line) => (
              <span key={line} className="block">{line}</span>
            ))}
          </address>
          <p className="mt-3 font-inter text-sm text-white/80">Open daily, 9 AM to 9 PM. Kondapur store opening soon.</p>
          <div className="mt-6 flex flex-wrap gap-3">
            <a
              href={YASVIK_GOOGLE_MAPS_URL}
              target="_blank"
              rel="noopener noreferrer"
              className={`inline-flex items-center gap-2 rounded-full border border-white/40 px-5 py-2.5 font-inter text-sm font-bold text-white transition-colors hover:bg-white/10 ${FOCUS_LIGHT}`}
            >
              <MapPin className="h-4 w-4" /> Directions
            </a>
            <Link to="/store" className={`inline-flex items-center gap-2 rounded-full border border-white/40 px-5 py-2.5 font-inter text-sm font-bold text-white transition-colors hover:bg-white/10 ${FOCUS_LIGHT}`}>
              Store details <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Page                                                                */
/* ------------------------------------------------------------------ */

const BOOTSTRAP_PRODUCTS = Array.isArray(homeBootstrap?.products) ? homeBootstrap.products : [];

/**
 * Cinematic homepage. Stage 1: brand system, floating hero with mouse
 * parallax and a gravity fall on scroll, a filterable grid of every published
 * product, and WhatsApp/store ordering. Stage 2: intro video (or built-in
 * spice burst) and cloud-to-hero reveal. Stage 3: a sticky, scroll-driven
 * moment per category chapter, followed by that chapter's products. Reuses the storefront's ProductCard, so add-to-cart, variants,
 * wishlist and checkout behave exactly as on the current homepage.
 */
export default function CinematicHomepage() {
  const { data: liveProducts } = useQuery({
    queryKey: ['cinematic-home-products'],
    queryFn: () => productsApi.listPublished('sort_order', 500),
    staleTime: 3 * 60 * 1000,
  });
  const { data: allCategories = [] } = useAllActiveCategories();
  const { data: storefrontRoots = [] } = useStorefrontCategories();

  const products = useMemo(
    () => (Array.isArray(liveProducts) && liveProducts.length ? liveProducts : BOOTSTRAP_PRODUCTS),
    [liveProducts],
  );

  const categoriesById = useMemo(() => new Map((allCategories || []).map((category) => [category.id, category])), [allCategories]);

  const rootIdByProductId = useMemo(() => {
    const map = new Map();
    products.forEach((product) => {
      const root = rootCategoryOf(product.category_id, categoriesById);
      if (root) map.set(product.id, root.id);
    });
    return map;
  }, [products, categoriesById]);

  const chapters = useMemo(() => {
    const buckets = new Map(CINEMATIC_CHAPTERS.map((chapter) => [chapter.key, { products: [], categories: new Map() }]));
    products.forEach((product) => {
      const root = categoriesById.get(rootIdByProductId.get(product.id));
      const chapter = chapterForCategory(root);
      if (!chapter) return;
      const bucket = buckets.get(chapter.key);
      bucket.products.push(product);
      if (root && !bucket.categories.has(root.id)) bucket.categories.set(root.id, root);
    });
    return CINEMATIC_CHAPTERS.map((chapter) => {
      const bucket = buckets.get(chapter.key);
      const withPhotos = bucket.products.filter((product) => productImage(product));
      const seen = new Set();
      const momentImages = [];
      withPhotos.forEach((product) => {
        const url = productImage(product);
        if (!seen.has(url)) {
          seen.add(url);
          momentImages.push(url);
        }
      });
      return {
        chapter,
        momentImages,
        products: [...withPhotos, ...bucket.products.filter((product) => !productImage(product))],
        categoryLinks: [...bucket.categories.values()].map((category) => ({
          href: categoryShopPath(category),
          label: (category.name || category.emotional_title || '').toLowerCase(),
        })),
      };
    }).filter((entry) => entry.products.length > 0);
  }, [products, categoriesById, rootIdByProductId]);

  const rootCategories = useMemo(() => {
    const roots = storefrontRoots?.length ? storefrontRoots : (allCategories || []).filter((category) => !category.parent_id);
    return roots;
  }, [storefrontRoots, allCategories]);

  const productCount = Array.isArray(liveProducts) ? liveProducts.length : 0;

  // Hero: one distinct photo per chapter first, then other distinct photos.
  const heroImages = useMemo(() => {
    const picked = [];
    const add = (url) => {
      if (url && !picked.includes(url)) picked.push(url);
    };
    chapters.forEach((entry) => add(entry.momentImages[0]));
    chapters.forEach((entry) => add(entry.momentImages[1]));
    products.forEach((product) => add(productImage(product)));
    return picked.slice(0, CINEMATIC_HERO_INGREDIENTS.length);
  }, [chapters, products]);

  return (
    <div className="cinematic-home" style={{ backgroundColor: CREAM }}>
      <CinematicIntro />
      <CinematicHero heroImages={heroImages} productCount={productCount} />
      {chapters.map((entry, index) => (
        <ChapterScene key={entry.chapter.key} chapter={entry.chapter} products={entry.products} index={index} categoryLinks={entry.categoryLinks} momentImages={entry.momentImages} />
      ))}
      <ShopAllGrid products={products} rootCategories={rootCategories} rootIdByProductId={rootIdByProductId} />
      <OrderAndVisit />
    </div>
  );
}
