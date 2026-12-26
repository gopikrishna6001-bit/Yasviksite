import { useEffect, useMemo } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { Heart, Menu, Phone, Search, ShoppingBag } from 'lucide-react';
import { motion } from 'framer-motion';
import { useQuery } from '@tanstack/react-query';
import { useCart } from '@/lib/CartContext';
import YasvikLogo from '@/components/brand/YasvikLogo';
import { YASVIK_SUPPORT_PHONE_TEL, YASVIK_WHATSAPP_NUMBER } from '@/lib/storeLocation';
import { fetchAllAppSettings, resolveSettingsMap, SETTINGS_QUERY_KEYS } from '@/services/settingsService';

const NAV_LINKS = [
  { label: 'Shop', path: '/shop' },
  { label: 'Vethiki Finds', path: '/#vethiki' },
  { label: 'Our Story', path: '/our-roots' },
  { label: 'Visit Store', path: '/store' },
];

function clampNumber(value, fallback, min, max) {
  const numeric = Number(value);
  if (!Number.isFinite(numeric) || numeric <= 0) return fallback;
  return Math.min(Math.max(numeric, min), max);
}

function HeaderIconButton({ as: Component = 'button', children, className = '', ...props }) {
  return (
    <Component
      className={`relative inline-flex h-11 w-11 items-center justify-center rounded-full text-deep-forest transition-colors hover:bg-deep-forest/5 active:scale-95 ${className}`}
      {...props}
    >
      {children}
    </Component>
  );
}

function syncHeaderHeight() {
  const utilityPx = window.innerWidth >= 768 ? 36 : 32;
  const mainPx = window.innerWidth >= 768 ? 80 : 60;
  const total = utilityPx + mainPx;
  const breathing = window.innerWidth >= 768 ? 8 : 8;
  document.documentElement.style.setProperty('--yasvik-site-header-h', `${total}px`);
  document.documentElement.style.setProperty('--yasvik-nav-top', `${total}px`);
  document.documentElement.style.setProperty('--yasvik-content-top', `${total + breathing}px`);
  document.documentElement.style.setProperty('--yasvik-content-top-no-nav', `${total}px`);
}

export default function SiteHeader({ onMenuOpen, onCartOpen, onSearchOpen }) {
  const { totalItems } = useCart();

  const { data: settings = [] } = useQuery({
    queryKey: SETTINGS_QUERY_KEYS.public,
    queryFn: fetchAllAppSettings,
    staleTime: 10 * 60 * 1000,
  });
  const settingsMap = useMemo(() => resolveSettingsMap(settings), [settings]);
  const logoScale = clampNumber(settingsMap.brand_logo_header_scale, 1, 0.55, 1.35);
  const desktopLogoMaxHeight = Math.round(
    clampNumber(
      clampNumber(settingsMap.brand_logo_header_max_height_desktop, 46, 38, 52) * logoScale,
      46,
      38,
      52,
    ),
  );
  const mobileLogoMaxHeight = Math.round(
    clampNumber(
      clampNumber(settingsMap.brand_logo_header_max_height_mobile, 52, 48, 56) * logoScale,
      52,
      48,
      56,
    ),
  );
  const logoImageStyle = (maxHeightPx, { fixedHeight = false } = {}) => ({
    ...(fixedHeight ? { height: `${maxHeightPx}px` } : { maxHeight: `${maxHeightPx}px` }),
    width: 'auto',
    objectFit: 'contain',
    display: 'block',
  });

  useEffect(() => {
    syncHeaderHeight();
    window.addEventListener('resize', syncHeaderHeight, { passive: true });
    return () => window.removeEventListener('resize', syncHeaderHeight);
  }, []);

  const cartBadge =
    totalItems > 0 ? (
      <motion.span
        key={totalItems}
        initial={{ scale: 0.5, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="absolute -right-0.5 -top-0.5 flex h-5 min-w-[20px] items-center justify-center rounded-full bg-neon-paddy px-1 font-inter text-[10px] font-bold text-white"
      >
        {totalItems > 99 ? '99+' : totalItems}
      </motion.span>
    ) : null;

  return (
    <header className="fixed inset-x-0 top-0 z-50 bg-white shadow-[0_1px_0_rgba(31,61,43,0.06)]">
      <div className="border-b border-deep-forest/10 bg-deep-forest text-warm-cream">
        <p className="mx-auto flex h-8 max-w-[1400px] items-center overflow-x-auto px-4 font-inter text-[11px] font-medium text-warm-cream md:h-9 md:justify-center md:px-6 md:text-xs">
          Hyderabad · Chanda Nagar · Kondapur opening soon · Free store pickup · Home delivery from ₹499, charges extra
        </p>
      </div>

      <div className="border-b border-soft-border/80 bg-white">
        {/* Mobile */}
        <div className="relative mx-auto flex h-[3.75rem] max-w-[1400px] items-center justify-between px-4 md:hidden">
          <HeaderIconButton type="button" onClick={onMenuOpen} aria-label="Open menu">
            <Menu className="h-6 w-6" strokeWidth={1.75} />
          </HeaderIconButton>
          <Link to="/" aria-label="Yasvik Home" className="absolute left-1/2 top-1/2 flex -translate-x-1/2 -translate-y-1/2 items-center justify-center">
            <YasvikLogo
              variant="horizontal"
              imageStyle={logoImageStyle(mobileLogoMaxHeight, { fixedHeight: true })}
            />
          </Link>
          <div className="flex items-center">
            <Link to="/wishlist" aria-label="Wishlist" className="inline-flex h-11 w-11 items-center justify-center rounded-full text-deep-forest">
              <Heart className="h-5 w-5" strokeWidth={1.75} />
            </Link>
            <HeaderIconButton type="button" onClick={onSearchOpen} aria-label="Search">
              <Search className="h-6 w-6" strokeWidth={1.75} />
            </HeaderIconButton>
          </div>
        </div>

        {/* Desktop */}
        <div className="mx-auto hidden h-20 max-w-[1400px] grid-cols-[auto_1fr_auto] items-center gap-4 px-6 md:grid lg:px-8">
          <Link to="/" aria-label="Yasvik Home" className="flex max-h-12 flex-shrink-0 items-center overflow-hidden pr-2">
            <YasvikLogo
              variant="horizontal"
              imageStyle={logoImageStyle(desktopLogoMaxHeight)}
            />
          </Link>

          <nav aria-label="Primary" className="hidden justify-center md:flex">
            <div className="flex items-center gap-0.5">
              {NAV_LINKS.map((item) => (
                <NavLink
                  key={item.path}
                  to={item.path}
                  className={({ isActive }) =>
                    `whitespace-nowrap rounded-md px-2.5 py-2.5 font-inter text-sm font-bold transition-colors ${
                      isActive
                        ? 'text-deep-forest underline decoration-deep-forest decoration-2 underline-offset-4'
                        : 'text-deep-forest/65 hover:text-deep-forest'
                    }`
                  }
                >
                  {item.label}
                </NavLink>
              ))}
            </div>
          </nav>

          <div className="flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={onSearchOpen}
              className="hidden min-w-[14rem] max-w-[18rem] flex-1 items-center gap-2.5 rounded-full border border-soft-border bg-warm-cream/60 px-4 py-2.5 text-left font-inter text-sm text-deep-forest/45 transition-colors hover:border-deep-forest/20 hover:text-deep-forest/60 lg:flex xl:min-w-[16rem]"
              aria-label="Search products"
            >
              <Search className="h-5 w-5 flex-shrink-0" strokeWidth={1.75} />
              <span className="truncate">Search for products...</span>
            </button>
            <HeaderIconButton type="button" onClick={onSearchOpen} aria-label="Search" className="lg:hidden">
              <Search className="h-6 w-6" strokeWidth={1.75} />
            </HeaderIconButton>
            <a
              href={`https://wa.me/${YASVIK_WHATSAPP_NUMBER}`}
              target="_blank"
              rel="noreferrer"
              className="hidden rounded-full px-3 py-2 font-inter text-sm font-semibold text-deep-forest/75 hover:bg-deep-forest/5 lg:inline-flex"
            >
              WhatsApp
            </a>
            <a
              href={`tel:${YASVIK_SUPPORT_PHONE_TEL}`}
              className="hidden items-center gap-1 rounded-full px-3 py-2 font-inter text-sm font-semibold text-deep-forest/75 hover:bg-deep-forest/5 lg:inline-flex"
            >
              <Phone className="h-4 w-4" aria-hidden="true" />
              Call
            </a>
            <Link
              to="/wishlist"
              aria-label="Wishlist"
              className="inline-flex h-11 w-11 items-center justify-center rounded-full text-deep-forest hover:bg-deep-forest/5"
            >
              <Heart className="h-5 w-5" strokeWidth={1.75} />
            </Link>
            <button
              type="button"
              onClick={onCartOpen}
              className="relative inline-flex items-center gap-2 rounded-full px-3 py-2 font-inter text-sm font-semibold text-deep-forest/75 transition-colors hover:bg-deep-forest/5"
              aria-label="Open cart"
            >
              <ShoppingBag className="h-5 w-5" strokeWidth={1.75} />
              <span className="hidden xl:inline">My cart</span>
              {cartBadge}
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
