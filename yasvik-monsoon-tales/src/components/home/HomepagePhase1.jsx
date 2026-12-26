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
import OptimizedImage from '@/components/ui/OptimizedImage';
import { getProductPath } from '@/lib/productUrls';
import { formatDisplayTitle } from '@/lib/formatDisplayTitle';
import { productPrimaryImageUrl } from '@/lib/mediaUrl';
import { listSellableVariants } from '@/lib/productVariantUtils';
import { DELIVERY_OFFER_LINE } from '@/lib/commerceCopy';
import { YASVIK_FSSAI_LICENSE } from '@/lib/yasvikSeznikLabelLayout';
import {
  YASVIK_GOOGLE_MAPS_URL,
  YASVIK_STORE_ADDRESS_LINES,
  YASVIK_SUPPORT_PHONE_DISPLAY,
  YASVIK_SUPPORT_PHONE_TEL,
  YASVIK_WHATSAPP_NUMBER,
} from '@/lib/storeLocation';
import { whatsappHref } from '@/lib/whatsappOrder';

const STORE_HOURS = '9:00 AM – 9:00 PM · Open daily';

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
  { label: 'Podis and pickles', href: '/shop/spices-powders-podis' },
  { label: 'Snacks', href: '/shop/homemade-snacks-sweets' },
  { label: 'Pickles', href: '/shop/homemade-pickles' },
  { label: 'Ghee', href: '/shop/ghee' },
  { label: 'Oils', href: '/shop/cold-pressed-oils' },
  { label: 'Honey', href: '/shop/honey' },
  { label: 'Rice', href: '/shop/heritage-rice' },
  { label: 'Millets', href: '/shop/millets-millet-foods' },
];

const HERO_CHIPS = [
  { label: 'Mysore Mallige rice', href: '/product/handpound-dampudu-biyyam' },
  { label: 'Podis and pickles', href: '/shop/spices-powders-podis' },
  { label: 'Snacks', href: '/shop/homemade-snacks-sweets' },
  { label: 'Ghee, oils, honey', href: '/shop/ghee' },
  { label: 'Rice and millets', href: '/shop/heritage-rice' },
];

function productTitle(product) {
  return formatDisplayTitle(product?.title || product?.name, 'Yasvik product');
}

function defaultVariant(product) {
  return listSellableVariants(product)[0] || null;
}

function productPrice(product) {
  const variant = defaultVariant(product);
  const price = Number(variant?.price ?? product?.price);
  return Number.isFinite(price) && price > 0 ? price : null;
}

function productPack(product) {
  const variant = defaultVariant(product);
  return variant?.label || product?.unit || product?.weight || product?.pack_size || '';
}

function whySelected(product) {
  const text = String(product?.short_description || product?.category_name || '').trim();
  if (!text) return '';
  const sentence = text.split(/(?<=\.)\s/)[0];
  return sentence.length > 120 ? `${sentence.slice(0, 117).trim()}…` : sentence;
}

function reviewText(text) {
  return String(text || '')
    .replace('reminded me my childhood', 'reminded me of my childhood')
    .replace('I highly recommended', 'I highly recommend');
}

function bundleContents(bundle) {
  const fromProducts = (bundle?.products || [])
    .map((product) => formatDisplayTitle(product?.title || product?.name, ''))
    .filter(Boolean);
  if (fromProducts.length) return fromProducts;
  return (bundle?.items || [])
    .map((item) => String(item?.component_title_snapshot || '').trim())
    .filter(Boolean);
}

function FavouriteCard({ product }) {
  const { addItem, storeOffline } = useCart();
  const { toggle, isWishlisted } = useWishlist();
  const title = productTitle(product);
  const variant = defaultVariant(product);
  const wishlisted = isWishlisted(product.id);
  const price = productPrice(product);
  const pack = productPack(product);
  const image = productPrimaryImageUrl(product, variant);
  const why = whySelected(product);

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
        {why ? <p className="mt-1 font-inter text-xs leading-5 text-deep-forest/80 sm:text-sm">{why}</p> : null}
        {pack ? <p className="mt-2 font-inter text-sm text-deep-forest">{pack}</p> : null}
        {price != null ? <p className="mt-1 font-inter text-base font-bold text-deep-forest">₹{price}</p> : null}
        <button
          type="button"
          disabled={storeOffline || !variant}
          onClick={() => addItem({
            id: product.id,
            title,
            price: price || 0,
            hero_image: variant?.image_url || product.hero_image || product.featured_image_url || product.image_url,
            unit: pack,
            sku: variant?.sku || product.sku,
          }, variant)}
          className="mt-auto inline-flex min-h-11 w-full items-center justify-center bg-deep-forest px-4 font-inter text-sm font-bold text-warm-cream disabled:opacity-50"
        >
          Add
        </button>
      </div>
    </article>
  );
}

function HomeReviews({ settings = [], settingsReady = false }) {
  const googleReviews = parseGoogleReviews(resolveSetting(settings, HOME_GOOGLE_REVIEWS_SETTING_KEY, []));
  if (!settingsReady || !googleReviews.length) return null;

  return (
    <section className="border-t border-soft-border bg-white px-4 py-8 md:px-8">
      <div className="mx-auto max-w-[1400px]">
        <h2 className="font-cormorant text-3xl font-semibold text-deep-forest">What customers said</h2>
        <p className="mt-2 font-inter text-sm text-deep-forest/75">Google reviews saved for the Yasvik store. Review dates and a public review link are not in this list.</p>
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          {googleReviews.slice(0, 3).map((review) => (
            <blockquote key={review.id} className="border border-soft-border bg-warm-cream p-5">
              <p className="font-inter text-xs font-bold uppercase tracking-wide text-deep-forest">Google review · {review.rating} out of 5</p>
              <p className="mt-2 font-inter text-sm leading-6 text-deep-forest">{reviewText(review.text)}</p>
              <footer className="mt-3 font-inter text-xs font-bold text-deep-forest">{review.name}</footer>
            </blockquote>
          ))}
        </div>
      </div>
    </section>
  );
}

function HomeCombos() {
  const { addItem, storeOffline } = useCart();
  const { data: bundles = [], isFetched } = useQuery({
    queryKey: ['home-catalogue-bundles'],
    queryFn: () => fetchShopCatalogueBundles({ limit: 8 }),
    staleTime: 5 * 60 * 1000,
  });
  const sellable = bundles.filter((bundle) => {
    const product = bundle?.parent_product;
    return product?.id && Number(product.price) > 0 && bundleContents(bundle).length > 0;
  });

  if (!isFetched) {
    return <section className="min-h-[12rem] px-4 py-8 md:px-8" aria-hidden="true" />;
  }
  if (!sellable.length) return null;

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
            const contents = bundleContents(bundle);
            const image = productPrimaryImageUrl(product);
            const choice = getDefaultOptionChoice(bundle);
            const comboKey = choice ? getComboCartKey(product.id, choice) : null;
            return (
              <article key={bundle.id} className="grid grid-cols-[5.5rem_1fr] gap-3 border border-soft-border bg-white p-3">
                <Link to={getProductPath(product)} className="block aspect-square overflow-hidden bg-raw-oatmeal">
                  {image ? <OptimizedImage src={image} alt={title} preset="card" className="h-full w-full object-cover" /> : null}
                </Link>
                <div>
                  <Link to={getProductPath(product)}>
                    <h3 className="font-cormorant text-xl font-semibold text-deep-forest">{title}</h3>
                  </Link>
                  <p className="mt-1 font-inter text-xs leading-5 text-deep-forest/80">{contents.join(', ')}</p>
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
              </article>
            );
          })}
        </div>
        <Link to="/shop/combos" className="mt-4 inline-flex font-inter text-sm font-bold text-deep-forest underline underline-offset-4">See all combos</Link>
      </div>
    </section>
  );
}

export default function HomepagePhase1({
  products = [],
  favouritesReady = false,
  heroProduct = null,
  heroReady = false,
  settings = [],
  settingsReady = false,
}) {
  const { addItem, storeOffline } = useCart();
  const favourites = products.filter((product) => product?.id).slice(0, 12);
  const orderHref = whatsappHref('Hi Yasvik, I want to order. Please help me choose.');
  const heroImage = productPrimaryImageUrl(heroProduct) || heroProduct?.featured_image_url || '';
  const heroTitle = heroProduct ? productTitle(heroProduct) : 'Mysore Mallige rice';
  const heroPack = heroProduct ? productPack(heroProduct) : '';
  const heroPrice = heroProduct ? productPrice(heroProduct) : null;
  const heroVariant = heroProduct ? defaultVariant(heroProduct) : null;
  const findHref = whatsappHref(`Hi Yasvik, I want to order or pre-book ${heroTitle}${heroPack ? ` (${heroPack})` : ''}.`);

  return (
    <div className="bg-warm-cream text-deep-forest">
      <section className="relative isolate min-h-[min(88svh,720px)] overflow-hidden bg-deep-forest md:min-h-[min(78vh,680px)]">
        {heroImage ? (
          <img
            src={heroImage}
            alt="Catalogue image currently used for Handpound Mysore Mallige rice"
            className="absolute inset-0 h-full w-full object-cover"
            width="1200"
            height="900"
            fetchPriority="high"
            decoding="async"
          />
        ) : null}
        <div className="absolute inset-0 bg-gradient-to-t from-deep-forest via-deep-forest/55 to-deep-forest/10" />
        <div className="relative z-10 mx-auto flex min-h-[min(88svh,720px)] max-w-[1400px] flex-col justify-end px-4 pb-8 pt-24 md:min-h-[min(78vh,680px)] md:justify-center md:px-8">
          <p className="font-inter text-xs font-bold uppercase tracking-[0.16em] text-warm-cream">Yasvik · Hyderabad · Vethiki hunt</p>
          <h1 className="mt-3 font-cormorant text-4xl font-semibold leading-[1.05] text-warm-cream md:text-6xl">
            Better Food.
            <br />
            Found.
          </h1>
          <p className="mt-4 max-w-xl font-inter text-base leading-7 text-warm-cream">
            Original regional foods, hunted from homemakers and producers. No packaging drama and no discount drama.
          </p>
          <p className="mt-3 max-w-xl font-inter text-sm leading-6 text-warm-cream">
            This find: {heroTitle}
            {heroPack ? ` · ${heroPack}` : ''}
            {heroPrice != null ? ` · ₹${heroPrice}` : ''}
            . Collected from Kurmagram, a Vedic village in Srikakulam.
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            {HERO_CHIPS.map((chip) => (
              <Link key={chip.href} to={chip.href} className="border border-warm-cream/70 px-3 py-2 font-inter text-xs font-bold text-warm-cream">
                {chip.label}
              </Link>
            ))}
          </div>
          <div className="mt-5 flex flex-col gap-3 sm:flex-row">
            <a href="#favourites" className="inline-flex min-h-11 items-center justify-center bg-warm-cream px-5 font-inter text-sm font-bold text-deep-forest">
              Shop favourites
            </a>
            <a href={orderHref} target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center justify-center border border-warm-cream px-5 font-inter text-sm font-bold text-warm-cream">
              Order on WhatsApp
            </a>
          </div>
          <p className="mt-4 max-w-xl font-inter text-sm leading-6 text-warm-cream">
            Chanda Nagar store is open. Kondapur is opening soon. {DELIVERY_OFFER_LINE}. Delivery across Hyderabad.
          </p>
        </div>
      </section>

      <section className="border-b border-soft-border bg-white px-4 py-4 md:px-8">
        <div className="mx-auto grid max-w-[1400px] gap-2 font-inter text-sm text-deep-forest md:grid-cols-4">
          <p>{YASVIK_STORE_ADDRESS_LINES.join(', ')}</p>
          <p>
            <a href={`tel:${YASVIK_SUPPORT_PHONE_TEL}`} className="font-bold underline underline-offset-4">{YASVIK_SUPPORT_PHONE_DISPLAY}</a>
            <span className="mt-1 block">{STORE_HOURS}</span>
          </p>
          <p>FSSAI Lic. No. {YASVIK_FSSAI_LICENSE}</p>
          <p>Google rating and review count: [owner to confirm]</p>
        </div>
      </section>

      <section id="vethiki" className="scroll-mt-28 border-b border-soft-border bg-white px-4 py-8 md:px-8">
        <div className="mx-auto grid max-w-[1400px] gap-6 md:grid-cols-[minmax(0,18rem)_1fr] md:items-center">
          <div className="aspect-square overflow-hidden bg-raw-oatmeal">
            {heroImage ? (
              <img src={heroImage} alt={heroTitle} className="h-full w-full object-cover" width="720" height="720" />
            ) : null}
          </div>
          <div>
            <p className="font-inter text-xs font-bold uppercase tracking-[0.16em] text-deep-forest/70">Vethiki Find No. 1 candidate</p>
            <h2 className="mt-2 font-cormorant text-3xl font-semibold text-deep-forest md:text-4xl">{heroTitle}</h2>
            <p className="mt-3 max-w-2xl font-inter text-base leading-7 text-deep-forest">
              Handpound Mysore Mallige rice, collected from Kurmagram, a Vedic village in Srikakulam. The catalogue describes a satisfying, slightly chewy bite after cooking.
            </p>
            {heroReady && heroProduct ? (
              <p className="mt-3 font-inter text-base font-bold text-deep-forest">
                {heroPack ? `${heroPack} · ` : ''}{heroPrice != null ? `₹${heroPrice}` : 'Price on the product page'}
              </p>
            ) : null}
            <p className="mt-2 font-inter text-sm text-deep-forest/75">Batch size is not confirmed, so this is not shown as a limited drop.</p>
            <div className="mt-5 flex flex-col gap-3 sm:flex-row">
              {heroProduct && heroVariant ? (
                <button
                  type="button"
                  disabled={storeOffline}
                  onClick={() => addItem({
                    id: heroProduct.id,
                    title: heroTitle,
                    price: heroPrice || 0,
                    hero_image: heroImage,
                    unit: heroPack,
                    sku: heroVariant?.sku || heroProduct.sku,
                  }, heroVariant)}
                  className="inline-flex min-h-11 items-center justify-center bg-deep-forest px-5 font-inter text-sm font-bold text-warm-cream disabled:opacity-50"
                >
                  Add to cart
                </button>
              ) : null}
              <a href={findHref} target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center justify-center border border-deep-forest px-5 font-inter text-sm font-bold text-deep-forest">
                Order or pre-book on WhatsApp
              </a>
              {heroProduct ? (
                <Link to={getProductPath(heroProduct)} className="inline-flex min-h-11 items-center font-inter text-sm font-bold underline underline-offset-4">
                  View rice
                </Link>
              ) : null}
            </div>
          </div>
        </div>
      </section>

      <section id="favourites" className="scroll-mt-28 px-4 py-8 md:px-8">
        <div className="mx-auto max-w-[1400px]">
          <h2 className="font-cormorant text-3xl font-semibold text-deep-forest md:text-4xl">Yasvik favourites</h2>
          <p className="mt-2 font-inter text-base text-deep-forest/80">Twelve foods families reorder. Pack and price are the shop default.</p>
          {!favouritesReady ? (
            <div className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4" aria-hidden="true">
              {Array.from({ length: 12 }).map((_, index) => (
                <div key={index} className="aspect-[3/4] border border-soft-border bg-white" />
              ))}
            </div>
          ) : favourites.length ? (
            <div className="mt-6 grid grid-cols-2 gap-3 pr-14 sm:gap-4 md:pr-0 lg:grid-cols-4">
              {favourites.map((product) => <FavouriteCard key={product.id} product={product} />)}
            </div>
          ) : null}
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

      <section className="bg-deep-forest px-4 py-8 text-warm-cream md:px-8">
        <div className="mx-auto max-w-[1400px]">
          <h2 className="font-cormorant text-3xl font-semibold">Why Yasvik</h2>
          <div className="mt-5 grid gap-5 md:grid-cols-3">
            <div>
              <h3 className="font-cormorant text-2xl font-semibold">We go looking</h3>
              <p className="mt-2 font-inter text-sm leading-6 text-warm-cream">Yasvik hunts food at the source. This month that includes Mysore Mallige rice from Kurmagram in Srikakulam.</p>
            </div>
            <div>
              <h3 className="font-cormorant text-2xl font-semibold">The price is the price</h3>
              <p className="mt-2 font-inter text-sm leading-6 text-warm-cream">You pay for the food itself. The offer is not built around an inflated MRP, a discount badge, or packaging drama.</p>
            </div>
            <div>
              <h3 className="font-cormorant text-2xl font-semibold">A Hyderabad store you can visit</h3>
              <p className="mt-2 font-inter text-sm leading-6 text-warm-cream">The Chanda Nagar store is open {STORE_HOURS}. Pickup is free. Call {YASVIK_SUPPORT_PHONE_DISPLAY}.</p>
            </div>
          </div>
        </div>
      </section>

      <section className="px-4 py-8 md:px-8">
        <div className="mx-auto max-w-[1400px]">
          <h2 className="font-cormorant text-3xl font-semibold text-deep-forest">Visit the store</h2>
          <p className="mt-3 font-inter text-base text-deep-forest">Chanda Nagar is open. Kondapur is opening soon.</p>
          <p className="mt-2 font-inter text-sm text-deep-forest">{STORE_HOURS}</p>
          <address className="mt-3 not-italic font-inter text-sm leading-6 text-deep-forest">
            {YASVIK_STORE_ADDRESS_LINES.map((line) => <span key={line} className="block">{line}</span>)}
          </address>
          <p className="mt-2 font-inter text-sm font-bold text-deep-forest">{YASVIK_SUPPORT_PHONE_DISPLAY}</p>
          <p className="mt-2 font-inter text-sm text-deep-forest">FSSAI Lic. No. {YASVIK_FSSAI_LICENSE}</p>
          <p className="mt-2 font-inter text-sm text-deep-forest">{DELIVERY_OFFER_LINE}</p>
          <div className="mt-4 flex flex-wrap gap-4 font-inter text-sm font-bold">
            <a href={YASVIK_GOOGLE_MAPS_URL} target="_blank" rel="noreferrer" className="underline underline-offset-4">Open map</a>
            <a href={`tel:${YASVIK_SUPPORT_PHONE_TEL}`} className="underline underline-offset-4">Call {YASVIK_SUPPORT_PHONE_DISPLAY}</a>
            <a href={`https://wa.me/${YASVIK_WHATSAPP_NUMBER}`} target="_blank" rel="noreferrer" className="underline underline-offset-4">WhatsApp</a>
            <Link to="/store" className="underline underline-offset-4">Store details</Link>
            <Link to="/our-roots" className="underline underline-offset-4">Our Story</Link>
          </div>
        </div>
      </section>

      <HomeReviews settings={settings} settingsReady={settingsReady} />
    </div>
  );
}
