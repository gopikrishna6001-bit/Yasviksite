import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { useCart } from '@/lib/CartContext';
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
  const title = productTitle(product);
  const variants = listSellableVariants(product);
  const preferred = String(product?.preferredVariantLabel || '').trim();
  const variant = variants.find((row) => row.label === preferred) || variants[0] || null;
  const price = productPrice({ price: variant?.price ?? product?.price });
  const pack = variant?.label || product?.unit || product?.weight || product?.pack_size || '';
  const image = productPrimaryImageUrl(product, variant);
  const why = product?.category_name || product?.category || 'Selected for the Yasvik shelf';
  const shelfLife = String(product?.shelf_life_text || '').trim();

  return (
    <article className="flex h-full flex-col border border-soft-border bg-white">
      <Link to={getProductPath(product)} className="block aspect-square overflow-hidden bg-raw-oatmeal">
        {image ? (
          <OptimizedImage src={image} alt={title} preset="card" className="h-full w-full object-cover" />
        ) : null}
      </Link>
      <div className="flex flex-1 flex-col p-3 sm:p-4">
        <h3 className="font-cormorant text-lg font-semibold leading-tight text-deep-forest sm:text-xl">
          <Link to={getProductPath(product)}>{title}</Link>
        </h3>
        <p className="mt-1 font-inter text-xs text-deep-forest/75 sm:text-sm">{why}</p>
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
          className="mt-4 inline-flex min-h-11 items-center justify-center bg-deep-forest px-4 font-inter text-sm font-bold text-warm-cream disabled:opacity-50"
        >
          Add
        </button>
      </div>
    </article>
  );
}

function HomeReviews() {
  const { data: reviews = [] } = useQuery({
    queryKey: ['home-testimonials'],
    queryFn: () => reviewsApi.filter({ is_approved: true }, '-created_date', 6),
    staleTime: 5 * 60 * 1000,
  });
  const items = reviews.filter((review) => review.review_text || review.title).slice(0, 3);
  if (!items.length) return null;

  return (
    <section className="border-t border-soft-border bg-white px-4 py-12 md:px-8 md:pr-20">
      <div className="mx-auto max-w-[1400px]">
        <h2 className="font-cormorant text-3xl font-semibold text-deep-forest">What customers said</h2>
        <div className="mt-6 grid gap-4 md:grid-cols-3">
          {items.map((review) => (
            <blockquote key={review.id} className="border border-soft-border bg-warm-cream p-5">
              <p className="font-inter text-sm leading-6 text-deep-forest">{review.review_text || review.title}</p>
              <footer className="mt-3 font-inter text-xs font-bold text-deep-forest">
                {review.display_name || review.author_name || 'Yasvik customer'}
              </footer>
            </blockquote>
          ))}
        </div>
      </div>
    </section>
  );
}

export default function HomepagePhase1({ products = [] }) {
  const favourites = products.filter((product) => product?.id).slice(0, 12);
  const orderHref = whatsappHref('Hi Yasvik, I want to order. Please help me choose.');
  const findHref = whatsappHref('Hi Yasvik, I want to ask about the Vethiki Find of the Month and whether a tasting or pre-booking is possible.');

  return (
    <div className="bg-warm-cream text-deep-forest">
      <section className="relative isolate -mr-16 min-h-[min(78svh,640px)] overflow-hidden bg-raw-oatmeal md:mr-0 md:min-h-[min(72vh,620px)]">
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

      <section id="vethiki" className="scroll-mt-28 border-b border-soft-border bg-white px-4 py-12 md:px-8 md:pr-20">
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

      <section id="favourites" className="scroll-mt-28 px-4 py-12 md:px-8 md:pr-20">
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

      <section className="border-y border-soft-border bg-white px-4 py-12 md:px-8 md:pr-20">
        <div className="mx-auto max-w-[1400px]">
          <h2 className="font-cormorant text-3xl font-semibold text-deep-forest">Shop by need</h2>
          <div className="mt-6 grid gap-4 md:grid-cols-2">
            {NEEDS.map((need) => (
              <Link key={need.label} to={need.href} className="border border-soft-border bg-warm-cream p-5">
                <h3 className="font-cormorant text-2xl font-semibold text-deep-forest">{need.label}</h3>
                <p className="mt-2 font-inter text-sm text-deep-forest/75">{need.note}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="px-4 py-12 md:px-8 md:pr-20">
        <div className="mx-auto max-w-[1400px]">
          <h2 className="font-cormorant text-3xl font-semibold text-deep-forest">Five shelves</h2>
          <div className="mt-6 divide-y divide-soft-border border-y border-soft-border">
            {SHELVES.map((shelf) => (
              <div key={shelf.label} className="flex flex-col gap-3 py-5 md:flex-row md:items-center md:justify-between">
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

      <section className="bg-deep-forest px-4 py-12 text-warm-cream md:px-8 md:pr-20">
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

      <section className="px-4 py-12 md:px-8 md:pr-20">
        <div className="mx-auto max-w-[1400px]">
          <h2 className="font-cormorant text-3xl font-semibold text-deep-forest">Visit the store</h2>
          <p className="mt-3 font-inter text-base text-deep-forest">Chanda Nagar is open. Kondapur is opening soon.</p>
          <address className="mt-3 not-italic font-inter text-sm leading-6 text-deep-forest/80">
            {YASVIK_STORE_ADDRESS_LINES.map((line) => <span key={line} className="block">{line}</span>)}
          </address>
          <div className="mt-4 flex flex-wrap gap-4 font-inter text-sm font-bold">
            <a href={YASVIK_GOOGLE_MAPS_URL} target="_blank" rel="noreferrer" className="underline underline-offset-4">Open map</a>
            <a href={`tel:${YASVIK_SUPPORT_PHONE_TEL}`} className="underline underline-offset-4">Call</a>
            <a href={`https://wa.me/${YASVIK_WHATSAPP_NUMBER}`} target="_blank" rel="noreferrer" className="underline underline-offset-4">WhatsApp</a>
            <Link to="/store" className="underline underline-offset-4">Store details</Link>
          </div>
        </div>
      </section>

      <HomeReviews />
    </div>
  );
}
