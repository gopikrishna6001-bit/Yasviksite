import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Heart } from 'lucide-react';
import { useCart } from '@/lib/CartContext';
import { useWishlist } from '@/lib/WishlistContext';
import { fetchShopCatalogueBundles } from '@/services/productRelationsApi';
import { getDefaultOptionChoice, getComboCartKey } from '@/lib/comboV2Utils';
import { getParentComboTitle } from '@/lib/comboVisualUtils';
import { formatNetWeightLabel } from '@/lib/productBundleUtils';
import {
  HOME_GOOGLE_REVIEWS_SETTING_KEY,
  parseGoogleReviews,
} from '@/lib/homeGoogleReviews';
import { resolveSetting } from '@/services/settingsService';
import { YASVIK_SUPPORT_PHONE_DISPLAY } from '@/lib/storeLocation';
import OptimizedImage from '@/components/ui/OptimizedImage';
import { getProductPath } from '@/lib/productUrls';
import { formatDisplayTitle } from '@/lib/formatDisplayTitle';
import { productPrimaryImageUrl } from '@/lib/mediaUrl';
import { listSellableVariants } from '@/lib/productVariantUtils';
import { reviews as reviewsApi } from '@/services/api';
import {
  YASVIK_GOOGLE_MAPS_URL,
  YASVIK_STORE_ADDRESS_LINES,
  YASVIK_SUPPORT_PHONE_TEL,
  YASVIK_WHATSAPP_NUMBER,
} from '@/lib/storeLocation';
import { whatsappHref } from '@/lib/whatsappOrder';

const HERO_MOBILE = '/media/heroes/home-hero-mobile.webp';
const HERO_DESKTOP = '/media/heroes/home-hero-desktop.webp';

const NEEDS = [
  { label: 'Homemade taste', href: '/shop/homemade-pickles', note: 'Pickles and podis for everyday meals.' },
  { label: 'Monthly pantry', href: '/shop/dals-and-pulses', note: 'Dals and staples for the month.' },
  { label: 'Evening snacks', href: '/shop/homemade-snacks-sweets', note: 'Snacks and sweets for the evening.' },
  { label: 'Festival and gifting', href: '/shop/dry-fruits-nuts-seeds', note: 'Dry fruits and sweets for sharing.' },
];

const JOURNEYS = [
  {
    label: 'Everyday Pantry',
    note: 'Rice, pulses, flours, honey, ghee, jaggery, and spices.',
    links: [
      { label: 'Rice', href: '/shop/heritage-rice' },
      { label: 'Pulses', href: '/shop/dals-and-pulses' },
      { label: 'Millets', href: '/shop/millets-millet-foods' },
      { label: 'Honey', href: '/shop/honey' },
      { label: 'Ghee', href: '/shop/ghee' },
      { label: 'Jaggery', href: '/shop/jaggery' },
      { label: 'Spices', href: '/shop/spices-powders-podis' },
    ],
  },
  {
    label: 'Discover India / Vethiki Finds',
    note: 'Snacks, pickles, sweets, and dry fruits already on the Yasvik shelf.',
    links: [
      { label: 'Snacks', href: '/shop/homemade-snacks-sweets' },
      { label: 'Pickles', href: '/shop/homemade-pickles' },
      { label: 'Dry fruits', href: '/shop/dry-fruits-nuts-seeds' },
    ],
  },
];

const COLLECTIONS = [
  { label: 'Vethiki Finds', href: '/shop/dry-fruits-nuts-seeds' },
  { label: 'Rice & Grains', href: '/shop/heritage-rice' },
  { label: 'Spices / Podis', href: '/shop/spices-powders-podis' },
  { label: 'Snacks', href: '/shop/homemade-snacks-sweets' },
  { label: 'Pickles', href: '/shop/homemade-pickles' },
  { label: 'Pantry Essentials', href: '/shop/dals-and-pulses' },
  { label: 'Discovery Boxes', href: '/shop/combos' },
];

const SHELVES = [
  { label: 'Podis & Pickles', links: [{ label: 'Podis', href: '/shop/spices-powders-podis' }, { label: 'Pickles', href: '/shop/homemade-pickles' }] },
  { label: 'Fresh Telugu Snacks', links: [{ label: 'Snacks and sweets', href: '/shop/homemade-snacks-sweets' }] },
  { label: 'Trust Staples', links: [{ label: 'Oils', href: '/shop/cold-pressed-oils' }, { label: 'Ghee', href: '/shop/ghee' }, { label: 'Honey', href: '/shop/honey' }] },
  { label: 'Rice & Millet Essentials', links: [{ label: 'Rice', href: '/shop/heritage-rice' }, { label: 'Millets', href: '/shop/millets-millet-foods' }] },
  { label: 'Vethiki Finds & Gifting', links: [{ label: 'Dry fruits', href: '/shop/dry-fruits-nuts-seeds' }, { label: 'Jaggery', href: '/shop/jaggery' }] },
];

function productTitle(product) {
  return formatDisplayTitle(product?.title || product?.name, 'Yasvik product');
}

function productPrice(product) {
  const price = Number(product?.price);
  return Number.isFinite(price) ? price : null;
}

function FavouriteCard({ product }) {
  const { addItem, storeOffline } = useCart();
  const { toggle, isWishlisted } = useWishlist();
  const title = productTitle(product);
  const variants = listSellableVariants(product);
  const variant = variants[0] || null;
  const wishlisted = isWishlisted(product.id);
  const price = productPrice({ price: variant?.price ?? product?.price });
  const pack = variant?.label || product?.unit || product?.weight || product?.pack_size || '';
  const image = productPrimaryImageUrl(product, variant);
  const why = String(product?.category_name || product?.category || '').trim();
  const shelfLife = String(product?.shelf_life_text || '').trim();

  return (
    <article className="flex h-full flex-col border border-soft-border bg-white">
      <div className="relative">
        <Link to={getProductPath(product)} className="block aspect-square overflow-hidden bg-raw-oatmeal">
          {image ? (
            <OptimizedImage src={image} alt={title} preset="card" className="h-full w-full object-cover" />
          ) : null}
        </Link>
        <button
          type="button"
          aria-label={wishlisted ? `Remove ${title} from wishlist` : `Save ${title} to wishlist`}
          onClick={() => toggle(product.id)}
          className="absolute right-2 top-2 inline-flex h-9 w-9 items-center justify-center rounded-full bg-white text-deep-forest"
        >
          <Heart className={`h-4 w-4 ${wishlisted ? 'fill-current' : ''}`} strokeWidth={1.7} />
        </button>
      </div>
      <div className="flex flex-1 flex-col p-3 sm:p-4">
        <h3 className="min-h-[2.6rem] font-cormorant text-lg font-semibold leading-tight text-deep-forest sm:text-xl">
          <Link to={getProductPath(product)}>{title}</Link>
        </h3>
        {why ? <p className="mt-1 font-inter text-xs text-deep-forest/75 sm:text-sm">{why}</p> : null}
        {pack ? <p className="mt-2 font-inter text-sm text-deep-forest">{pack}</p> : null}
        {price != null ? <p className="mt-1 font-inter text-base font-bold text-deep-forest">₹{price}</p> : null}
        {shelfLife ? <p className="mt-1 font-inter text-xs text-deep-forest/70">{shelfLife}</p> : null}
        <button
          type="button"
          disabled={storeOffline || product?.isFallback}
          onClick={() => addItem({
            id: product.id,
            title,
            price: price || 0,
            hero_image: variant?.image_url || product.hero_image || product.featured_image_url || product.image_url,
            unit: pack,
            sku: variant?.sku || product.sku,
          }, variant)}
          className="mt-auto inline-flex min-h-11 self-start items-center justify-center bg-deep-forest px-4 font-inter text-sm font-bold text-warm-cream disabled:opacity-50"
        >
          Add
        </button>
      </div>
    </article>
  );
}

function HomeReviews({ settings = [] }) {
  const { data: reviews = [] } = useQuery({
    queryKey: ['home-testimonials'],
    queryFn: () => reviewsApi.filter({ is_approved: true }, '-created_date', 6),
    staleTime: 5 * 60 * 1000,
  });
  const approved = reviews.filter((review) => review.review_text || review.title).slice(0, 3);
  const googleReviews = parseGoogleReviews(resolveSetting(settings, HOME_GOOGLE_REVIEWS_SETTING_KEY, [])).slice(0, 3);
  const items = approved.length
    ? approved.map((review) => ({
      id: review.id,
      text: review.review_text || review.title,
      name: review.display_name || review.author_name || '',
    }))
    : googleReviews.map((review) => ({ id: review.id, text: review.text, name: review.name }));
  if (!items.length) return null;

  return (
    <section className="border-t border-soft-border bg-white px-4 py-8 pb-24 md:px-8">
      <div className="mx-auto max-w-[1400px]">
        <h2 className="font-cormorant text-3xl font-semibold text-deep-forest">What customers said</h2>
        <div className="mt-4 grid gap-4 md:grid-cols-3">
          {items.map((review) => (
            <blockquote key={review.id} className="border border-soft-border bg-warm-cream p-5">
              <p className="font-inter text-sm leading-6 text-deep-forest">{review.text}</p>
              {review.name ? <footer className="mt-3 font-inter text-xs font-bold text-deep-forest">{review.name}</footer> : null}
            </blockquote>
          ))}
        </div>
      </div>
    </section>
  );
}

function HomeCombos() {
  const { addItem, storeOffline } = useCart();
  const { data: bundles = [] } = useQuery({
    queryKey: ['home-catalogue-bundles'],
    queryFn: () => fetchShopCatalogueBundles({ limit: 8 }),
    staleTime: 5 * 60 * 1000,
  });
  const sellable = bundles.filter((bundle) => bundle?.parent_product?.id && Number(bundle.parent_product.price) > 0);
  if (!sellable.length) {
    return (
      <section className="px-4 py-8 md:px-8">
        <div className="mx-auto max-w-[1400px]">
          <h2 className="font-cormorant text-3xl font-semibold text-deep-forest">Discovery box</h2>
          <p className="mt-2 font-inter text-sm text-deep-forest/80">Ask on WhatsApp if a first-order box is available. Contents and price are confirmed only when a real box is listed.</p>
          <a href={whatsappHref('Hi Yasvik, I want to ask if a discovery or first-order box is available.')} target="_blank" rel="noreferrer" className="mt-4 inline-flex min-h-11 items-center bg-deep-forest px-5 font-inter text-sm font-bold text-warm-cream">Ask on WhatsApp</a>
        </div>
      </section>
    );
  }

  return (
    <section className="px-4 py-8 md:px-8">
      <div className="mx-auto max-w-[1400px]">
        <h2 className="font-cormorant text-3xl font-semibold text-deep-forest">Combos and discovery boxes</h2>
        <div className="mt-4 grid gap-3 md:grid-cols-2">
          {sellable.slice(0, 4).map((bundle) => {
            const product = bundle.parent_product;
            const title = getParentComboTitle(product, bundle) || 'Yasvik combo';
            const price = Number(product.price);
            const pack = formatNetWeightLabel(product.bundle_net_weight_g || bundle.total_net_weight_g);
            const choice = getDefaultOptionChoice(bundle);
            const comboKey = choice ? getComboCartKey(product.id, choice) : null;
            return (
              <div key={bundle.id} className="border border-soft-border bg-white p-4">
                <Link to={getProductPath(product)}>
                  <h3 className="font-cormorant text-xl font-semibold text-deep-forest">{title}</h3>
                </Link>
                {pack ? <p className="mt-1 font-inter text-sm text-deep-forest">{pack}</p> : null}
                {Number.isFinite(price) && price > 0 ? <p className="mt-1 font-inter text-sm font-bold text-deep-forest">₹{price}</p> : null}
                <button
                  type="button"
                  disabled={storeOffline}
                  onClick={() => addItem(product, null, 1, comboKey, { bundle, choice })}
                  className="mt-3 inline-flex min-h-11 items-center bg-deep-forest px-4 font-inter text-sm font-bold text-warm-cream disabled:opacity-50"
                >
                  Add bundle
                </button>
              </div>
            );
          })}
        </div>
        <Link to="/shop/combos" className="mt-4 inline-flex font-inter text-sm font-bold text-deep-forest underline underline-offset-4">See all combos</Link>
      </div>
    </section>
  );
}

export default function HomepagePhase1({ products = [], settings = [] }) {
  const favourites = products.filter((product) => product?.id).slice(0, 12);
  const orderHref = whatsappHref('Hi Yasvik, I want to order. Please help me choose.');
  const findHref = whatsappHref('Hi Yasvik, I want to ask about the Vethiki Find of the Month and whether a tasting or pre-booking is possible.');

  return (
    <div className="bg-warm-cream text-deep-forest">
      <section className="relative isolate min-h-[min(78svh,640px)] overflow-hidden bg-raw-oatmeal md:min-h-[min(72vh,620px)]">
        <img
          src={HERO_MOBILE}
          alt="Yasvik ghee, oil, pickle and honey on a wooden shelf"
          className="absolute inset-0 h-full w-full object-cover md:hidden"
          width="900"
          height="1000"
          fetchPriority="high"
          decoding="async"
        />
        <img
          src={HERO_DESKTOP}
          alt="Yasvik ghee, oil, pickle and honey arranged on a wooden table"
          className="absolute inset-0 hidden h-full w-full object-cover md:block"
          width="1600"
          height="534"
          fetchPriority="high"
          decoding="async"
        />
        <div className="relative z-10 mx-auto flex min-h-[min(78svh,640px)] max-w-[1400px] flex-col justify-end px-4 pb-8 pt-28 md:min-h-[min(72vh,620px)] md:justify-center md:px-8">
          <div className="max-w-xl bg-warm-cream/90 p-5 md:p-7">
            <h1 className="font-cormorant text-4xl font-semibold leading-[1.05] text-deep-forest md:text-6xl">
              Better Food.
              <br />
              Found.
            </h1>
            <p className="mt-4 max-w-prose font-inter text-base leading-7 text-deep-forest">
              We partner with homemakers and producers committed to quality and authenticity, and keep food in its true form.
            </p>
            <div className="mt-5 flex flex-col gap-3 sm:flex-row">
              <a href="#favourites" className="inline-flex min-h-11 items-center justify-center bg-deep-forest px-5 font-inter text-sm font-bold text-warm-cream">
                Shop favourites
              </a>
              <a href={orderHref} target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center justify-center border border-deep-forest px-5 font-inter text-sm font-bold text-deep-forest">
                Order on WhatsApp
              </a>
            </div>
            <p className="mt-4 font-inter text-sm text-deep-forest">
              Chanda Nagar store is open. Free store pickup. Home delivery from ₹499.
            </p>
          </div>
        </div>
      </section>

      <section id="vethiki" className="scroll-mt-28 border-b border-soft-border bg-white px-4 py-8 md:px-8">
        <div className="mx-auto max-w-[1400px]">
          <h2 className="font-cormorant text-3xl font-semibold text-deep-forest md:text-4xl">Vethiki Find of the Month</h2>
          <p className="mt-3 font-cormorant text-2xl text-deep-forest">One find. One month. Only at Yasvik.</p>
          <p className="mt-3 max-w-2xl font-inter text-base leading-7 text-deep-forest/80">
            Ask on WhatsApp about this month’s find, including tasting or pre-booking. We will share only what we can confirm.
          </p>
          <a href={findHref} target="_blank" rel="noreferrer" className="mt-5 inline-flex min-h-11 items-center bg-deep-forest px-5 font-inter text-sm font-bold text-warm-cream">
            Ask on WhatsApp
          </a>
        </div>
      </section>

      <section id="favourites" className="scroll-mt-28 px-4 py-8 md:px-8">
        <div className="mx-auto max-w-[1400px]">
          <h2 className="font-cormorant text-3xl font-semibold text-deep-forest md:text-4xl">Yasvik favourites</h2>
          <p className="mt-2 font-inter text-base text-deep-forest/80">Start with what families reorder.</p>
          {favourites.length ? (
            <div className="mt-6 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
              {favourites.map((product) => <FavouriteCard key={product.id} product={product} />)}
            </div>
          ) : (
            <p className="mt-6 font-inter text-sm text-deep-forest/70">Favourites will appear here when the shelf is ready.</p>
          )}
        </div>
      </section>

      <section className="border-y border-soft-border bg-white px-4 py-8 md:px-8">
        <div className="mx-auto max-w-[1400px]">
          <h2 className="font-cormorant text-3xl font-semibold text-deep-forest">Two ways to shop</h2>
          <div className="mt-4 grid gap-3 md:grid-cols-2">
            {JOURNEYS.map((journey) => (
              <div key={journey.label} className="border border-soft-border bg-warm-cream p-4">
                <h3 className="font-cormorant text-2xl font-semibold text-deep-forest">{journey.label}</h3>
                <p className="mt-1 font-inter text-sm text-deep-forest/75">{journey.note}</p>
                <div className="mt-3 flex flex-wrap gap-3">
                  {journey.links.map((link) => (
                    <Link key={link.href} to={link.href} className="font-inter text-sm font-bold text-deep-forest underline underline-offset-4">{link.label}</Link>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="collections" className="px-4 py-8 md:px-8">
        <div className="mx-auto max-w-[1400px]">
          <h2 className="font-cormorant text-3xl font-semibold text-deep-forest">Collections</h2>
          <div className="mt-4 flex flex-wrap gap-3">
            {COLLECTIONS.map((collection) => (
              <Link key={collection.label} to={collection.href} className="border border-soft-border bg-white px-4 py-3 font-inter text-sm font-bold text-deep-forest">
                {collection.label}
              </Link>
            ))}
          </div>
        </div>
      </section>

      <HomeCombos />

      <section className="border-y border-soft-border bg-white px-4 py-8 md:px-8">
        <div className="mx-auto max-w-[1400px]">
          <h2 className="font-cormorant text-3xl font-semibold text-deep-forest">Shop by need</h2>
          <div className="mt-4 grid gap-3 md:grid-cols-2">
            {NEEDS.map((need) => (
              <Link key={need.label} to={need.href} className="border border-soft-border bg-warm-cream p-5">
                <h3 className="font-cormorant text-2xl font-semibold text-deep-forest">{need.label}</h3>
                <p className="mt-2 font-inter text-sm text-deep-forest/75">{need.note}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="px-4 py-8 md:px-8">
        <div className="mx-auto max-w-[1400px]">
          <h2 className="font-cormorant text-3xl font-semibold text-deep-forest">Five shelves</h2>
          <div className="mt-4 divide-y divide-soft-border border-y border-soft-border">
            {SHELVES.map((shelf) => (
              <div key={shelf.label} className="flex flex-col gap-2 py-3 md:flex-row md:items-center md:justify-between">
                <h3 className="font-cormorant text-2xl font-semibold text-deep-forest">{shelf.label}</h3>
                <div className="flex flex-wrap gap-3">
                  {shelf.links.map((link) => (
                    <Link key={link.href} to={link.href} className="font-inter text-sm font-bold text-deep-forest underline decoration-deep-forest/30 underline-offset-4">
                      {link.label}
                    </Link>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-deep-forest px-4 py-8 text-warm-cream md:px-8">
        <div className="mx-auto grid max-w-[1400px] gap-8 md:grid-cols-2">
          <div>
            <h2 className="font-cormorant text-3xl font-semibold">We don’t sell like every other store</h2>
            <p className="mt-4 font-inter text-base leading-7 text-warm-cream/90">
              You are paying for food in its true form: original, and sometimes rare. We go looking for it. The price is the price. We do not build the offer around an inflated MRP, a discount badge, or packaging drama.
            </p>
          </div>
          <div>
            <h2 className="font-cormorant text-3xl font-semibold">How we choose</h2>
            <ol className="mt-4 space-y-2 font-inter text-base leading-7 text-warm-cream/90">
              <li>We go looking.</li>
              <li>We taste and question.</li>
              <li>We reject more than we select.</li>
              <li>We stand behind what stays.</li>
            </ol>
          </div>
        </div>
      </section>

      <section className="px-4 py-8 md:px-8">
        <div className="mx-auto max-w-[1400px]">
          <h2 className="font-cormorant text-3xl font-semibold text-deep-forest">Visit the store</h2>
          <p className="mt-3 font-inter text-base text-deep-forest">Chanda Nagar is open. Kondapur is opening soon.</p>
          <address className="mt-3 not-italic font-inter text-sm leading-6 text-deep-forest/80">
            {YASVIK_STORE_ADDRESS_LINES.map((line) => <span key={line} className="block">{line}</span>)}
          </address>
          <p className="mt-2 font-inter text-sm font-bold text-deep-forest">{YASVIK_SUPPORT_PHONE_DISPLAY}</p>
          <div className="mt-4 flex flex-wrap gap-4 font-inter text-sm font-bold">
            <a href={YASVIK_GOOGLE_MAPS_URL} target="_blank" rel="noreferrer" className="underline underline-offset-4">Open map</a>
            <a href={`tel:${YASVIK_SUPPORT_PHONE_TEL}`} className="underline underline-offset-4">Call {YASVIK_SUPPORT_PHONE_DISPLAY}</a>
            <a href={`https://wa.me/${YASVIK_WHATSAPP_NUMBER}`} target="_blank" rel="noreferrer" className="underline underline-offset-4">WhatsApp</a>
            <Link to="/store" className="underline underline-offset-4">Store details</Link>
          </div>
        </div>
      </section>

      <HomeReviews settings={settings} />
    </div>
  );
}
