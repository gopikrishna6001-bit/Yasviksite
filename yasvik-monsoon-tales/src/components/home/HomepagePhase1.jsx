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

function presentableImage(url) {
  const value = String(url || '');
  if (!value) return '';
  if (/chatgpt-image/i.test(value)) return '';
  if (/yasvik-rice-millets-and-grains-cover/i.test(value)) return '';
  return value;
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

function reviewText(text) {
  return String(text || '')
    .replace('reminded me my childhood', 'reminded me of my childhood')
    .replace('I highly recommended', 'I highly recommend');
}

function bundleContents(bundle) {
  const items = bundle?.items || [];
  if (items.length) {
    return items.map((item) => {
      const title = formatDisplayTitle(item?.component_title_snapshot || '', '');
      const qty = Number(item?.quantity_value);
      const unit = String(item?.quantity_unit || '').trim();
      if (!title) return '';
      return Number.isFinite(qty) && qty > 0 ? `${title} ${qty}${unit ? ` ${unit}` : ''}` : title;
    }).filter(Boolean);
  }
  return (bundle?.products || [])
    .map((product) => formatDisplayTitle(product?.title || product?.name, ''))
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
  const image = presentableImage(productPrimaryImageUrl(product, variant));
  const why = String(product?.category_name || '').trim();
  const comboPack = formatNetWeightLabel(product?.bundle_net_weight_g);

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
        {(pack || comboPack) ? <p className="mt-2 font-inter text-sm text-deep-forest">{pack || comboPack}</p> : null}
        {price != null ? <p className="mt-1 font-inter text-base font-bold text-deep-forest">₹{price}</p> : null}
        <button
          type="button"
          disabled={storeOffline || price == null}
          onClick={() => addItem({
            id: product.id,
            title,
            price: price || 0,
            hero_image: variant?.image_url || product.hero_image || product.featured_image_url || product.image_url,
            unit: pack || comboPack,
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
            const image = presentableImage(productPrimaryImageUrl(product));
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
  heroProduct = null,
  settings = [],
  settingsReady = false,
}) {
  const { addItem, storeOffline } = useCart();
  const favourites = products.filter((product) => product?.id).slice(0, 12);
  const heroImage = presentableImage(productPrimaryImageUrl(heroProduct) || heroProduct?.featured_image_url || '');
  const heroTitle = heroProduct ? productTitle(heroProduct) : 'Handpound Mysore Mallige rice';
  const heroVariants = heroProduct ? listSellableVariants(heroProduct) : [];
  const oneKg = heroVariants.find((variant) => /1\s*kg/i.test(variant.label)) || heroVariants[0] || null;
  const fiveKg = heroVariants.find((variant) => /5\s*kg/i.test(variant.label)) || null;
  const heroPack = oneKg?.label || (heroProduct ? productPack(heroProduct) : '1 kg');
  const heroPrice = Number(oneKg?.price ?? heroProduct?.price);
  const findHref = whatsappHref(`Hi Yasvik, I want to order or pre-book ${heroTitle}${heroPack ? ` (${heroPack})` : ''}.`);
  const storageNote = String(heroProduct?.storage_note || '').trim();

  return (
    <div className="bg-warm-cream text-deep-forest">
      <section className="relative isolate overflow-hidden bg-deep-forest">
        {heroImage ? (
          <img
            src={heroImage}
            alt={heroTitle}
            className="absolute inset-0 h-full w-full object-cover"
            width="1200"
            height="900"
            fetchPriority="high"
            decoding="async"
          />
        ) : null}
        <div className="relative z-10 mx-auto flex max-w-[1400px] flex-col px-4 pb-8 pt-8 md:px-8 md:pb-10">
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
            {heroTitle}, collected from Kurmagram, a Vedic village in Srikakulam.
            {Number.isFinite(heroPrice) && heroPrice > 0 ? ` ${heroPack} ₹${heroPrice}.` : ''}
            {fiveKg?.price ? ` 5 kg ₹${fiveKg.price}.` : ''}
          </p>
          {!heroImage ? (
            <p className="mt-2 max-w-xl font-inter text-sm text-warm-cream">A real Mysore Mallige rice photo is still needed.</p>
          ) : null}
          <div className="mt-5 flex flex-col gap-3 sm:flex-row">
            {heroProduct && oneKg ? (
              <button
                type="button"
                disabled={storeOffline}
                onClick={() => addItem({
                  id: heroProduct.id,
                  title: heroTitle,
                  price: Number(oneKg.price) || 0,
                  hero_image: heroImage,
                  unit: oneKg.label,
                  sku: oneKg.sku || heroProduct.sku,
                }, oneKg)}
                className="inline-flex min-h-11 items-center justify-center bg-warm-cream px-5 font-inter text-sm font-bold text-deep-forest disabled:opacity-50"
              >
                Add {oneKg.label} to cart
              </button>
            ) : null}
            {heroProduct && fiveKg ? (
              <button
                type="button"
                disabled={storeOffline}
                onClick={() => addItem({
                  id: heroProduct.id,
                  title: heroTitle,
                  price: Number(fiveKg.price) || 0,
                  hero_image: heroImage,
                  unit: fiveKg.label,
                  sku: fiveKg.sku || heroProduct.sku,
                }, fiveKg)}
                className="inline-flex min-h-11 items-center justify-center border border-warm-cream px-5 font-inter text-sm font-bold text-warm-cream disabled:opacity-50"
              >
                Add 5 kg · ₹{fiveKg.price}
              </button>
            ) : null}
            <a href={findHref} target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center justify-center border border-warm-cream px-5 font-inter text-sm font-bold text-warm-cream">
              Order on WhatsApp
            </a>
          </div>
          <p className="mt-3 max-w-xl font-inter text-sm leading-6 text-warm-cream">
            Chanda Nagar open. Kondapur soon. Hyderabad delivery from ₹499, charges extra. Pickup free. Time confirmed with the order.
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            {HERO_CHIPS.map((chip) => (
              <Link key={chip.href} to={chip.href} className="border border-warm-cream/70 px-3 py-2 font-inter text-xs font-bold text-warm-cream">
                {chip.label}
              </Link>
            ))}
          </div>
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
        </div>
      </section>

      <section id="vethiki" className="scroll-mt-28 border-b border-soft-border bg-white px-4 py-6 md:px-8">
        <div className="mx-auto max-w-[1400px]">
          <p className="font-inter text-xs font-bold uppercase tracking-[0.16em] text-deep-forest/70">Vethiki Find</p>
          <h2 className="mt-2 font-cormorant text-3xl font-semibold text-deep-forest">{heroTitle}</h2>
          <p className="mt-3 max-w-2xl font-inter text-base leading-7 text-deep-forest">
            The catalogue describes a satisfying, slightly chewy bite after cooking.
            {storageNote ? ` ${storageNote}` : ''}
          </p>
          {heroProduct ? (
            <Link to={getProductPath(heroProduct)} className="mt-3 inline-flex font-inter text-sm font-bold underline underline-offset-4">
              View rice
            </Link>
          ) : null}
        </div>
      </section>

      <section id="favourites" className="scroll-mt-28 px-4 py-8 md:px-8">
        <div className="mx-auto max-w-[1400px]">
          <h2 className="font-cormorant text-3xl font-semibold text-deep-forest md:text-4xl">Yasvik favourites</h2>
          <p className="mt-2 font-inter text-base text-deep-forest/80">Twelve foods families reorder. Pack and price are the shop default.</p>
          {favourites.length ? (
            <div className="mt-6 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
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
