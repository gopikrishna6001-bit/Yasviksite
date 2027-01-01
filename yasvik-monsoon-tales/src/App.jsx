import React, { lazy, Suspense, useEffect } from 'react';
import { Toaster } from "@/components/ui/toaster"
import { QueryClientProvider, useQuery } from '@tanstack/react-query'
import { queryClientInstance } from '@/lib/query-client'
import { BrowserRouter as Router, Route, Routes, Navigate, useLocation } from 'react-router-dom';
import PageNotFound from './lib/PageNotFound';
import { AuthProvider, useAuth } from '@/lib/AuthContext';
import UserNotRegisteredError from '@/components/UserNotRegisteredError';
import { CartProvider } from '@/lib/CartContext';
import { WishlistProvider } from '@/lib/WishlistContext';
import { RecentlyViewedProvider } from '@/lib/RecentlyViewedContext';
import { TrendingProvider } from '@/lib/TrendingContext';
import { UserAffinityProvider } from '@/lib/UserAffinityContext';
import SplashLoader from '@/components/SplashLoader';
import { AnimatePresence } from 'framer-motion';
import {
  fetchAllAppSettings,
  getCachedSetting,
  resolveSetting,
  SETTINGS_QUERY_KEYS,
} from '@/services/settingsService';
import { BRAND_LOGO_HORIZONTAL } from '@/lib/brandAssets';
import { optimizeMediaUrl } from '@/lib/mediaUrl';

const CURRENT_ADMIN_LOGO_URL = BRAND_LOGO_HORIZONTAL;

import AppLayout from './components/AppLayout';
import Home from './pages/Home';
import EditorialHomepage from './components/editorial/EditorialHomepage';

import Shop from './pages/Shop';
import ProductDetail from './pages/ProductDetail';
import Contact from './pages/Contact';
import Store from './pages/Store';
import CheckoutSummary from './pages/CheckoutSummary';

const JourneyDetail = lazy(() => import('./pages/JourneyDetail'));
const Stories = lazy(() => import('./pages/Stories'));
const StoryDetail = lazy(() => import('./pages/StoryDetail'));
const BundleDetail = lazy(() => import('./pages/BundleDetail'));
const CinematicHomepage = lazy(() => import('./components/cinematic/CinematicHomepage'));
const People = lazy(() => import('./pages/People'));
const PersonDetail = lazy(() => import('./pages/PersonDetail'));
const PosScan = lazy(() => import('./pages/PosScan'));
const Privacy = lazy(() => import('./pages/Privacy'));
const Terms = lazy(() => import('./pages/Terms'));
const DeliveryPolicy = lazy(() => import('./pages/DeliveryPolicy'));
const Wishlist = lazy(() => import('./pages/Wishlist'));
const FarmingCycle = lazy(() => import('./pages/FarmingCycle'));
const OurRoots = lazy(() => import('./pages/OurRoots'));
const Profile = lazy(() => import('./pages/Profile'));
const Catalogue = lazy(() => import('./pages/Catalogue'));
const OrderTracking = lazy(() => import('./pages/OrderTracking'));
const PublicInvoice = lazy(() => import('./pages/PublicInvoice'));
const Login = lazy(() => import('./pages/Login'));
const Register = lazy(() => import('./pages/Register'));
const ForgotPassword = lazy(() => import('./pages/ForgotPassword'));
const ResetPassword = lazy(() => import('./pages/ResetPassword'));
const AdminLogin = lazy(() => import('./pages/AdminLogin'));
const AdminLayout = lazy(() => import('./components/admin/AdminLayout'));
const AdminPathGuard = lazy(() => import('./components/admin/AdminPathGuard'));
const AdminOverview = lazy(() => import('./pages/admin/AdminOverview'));
const AdminProducts = lazy(() => import('./pages/admin/AdminProducts.jsx'));
const AdminJourneys = lazy(() => import('./pages/admin/AdminJourneys'));
const AdminStories = lazy(() => import('./pages/admin/AdminStories'));
const AdminPeople = lazy(() => import('./pages/admin/AdminPeople'));
const AdminCategories = lazy(() => import('./pages/admin/AdminCategories'));
const AdminMedia = lazy(() => import('./pages/admin/AdminMedia'));
const AdminOrders = lazy(() => import('./pages/admin/AdminOrders'));
const AdminPOS = lazy(() => import('./pages/admin/AdminPOS'));
const AdminPricingStrategy = lazy(() => import('./pages/admin/AdminPricingStrategy'));
const AdminPackaging = lazy(() => import('./pages/admin/AdminPackaging'));
const AdminOperations = lazy(() => import('./pages/admin/AdminOperations'));
const AdminCoupons = lazy(() => import('./pages/admin/AdminCoupons'));
const AdminCustomers = lazy(() => import('./pages/admin/AdminCustomers'));
const AdminCustomerDetail = lazy(() => import('./pages/admin/AdminCustomerDetail'));
const AdminRetention = lazy(() => import('./pages/admin/AdminRetention'));
const AdminBonus = lazy(() => import('./pages/admin/AdminBonus'));
const AdminCampaigns = lazy(() => import('./pages/admin/AdminCampaigns'));
const AdminInventory = lazy(() => import('./pages/admin/AdminInventory'));
const AdminDelivery = lazy(() => import('./pages/admin/AdminDelivery'));
const AdminPageVisibility = lazy(() => import('./pages/admin/AdminPageVisibility'));
const AdminStaff = lazy(() => import('./pages/admin/AdminStaff'));
const AdminCatalogues = lazy(() => import('./pages/admin/AdminCatalogues'));
const AdminCatalogueManager = lazy(() => import('./pages/admin/AdminCatalogueManager'));
const AdminMerchandisingReview = lazy(() => import('./pages/admin/AdminMerchandisingReview'));
const AdminSEO = lazy(() => import('./pages/admin/AdminSEO'));
const AdminSettings = lazy(() => import('./pages/admin/AdminSettings'));
const AdminIllustrations = lazy(() => import('./pages/admin/AdminIllustrations'));
const AdminCombos = lazy(() => import('./pages/admin/AdminCombos'));
const AdminLabelGenerator = lazy(() => import('./pages/admin/AdminLabelGenerator'));
const AdminStorefrontPreviewEditorial = lazy(() => import('./pages/admin/AdminStorefrontPreviewEditorial'));
const AdminStorefrontStories = lazy(() => import('./pages/admin/AdminStorefrontStories'));
const AdminEditorialStorefront = lazy(() => import('./pages/admin/AdminEditorialStorefront'));

import ProtectedRoute from './components/ProtectedRoute';
import SeoMetaManager from './components/SeoMetaManager';
import GoogleAnalytics from './components/GoogleAnalytics';
import ThemeVariables from './components/ThemeVariables';
import AppErrorBoundary from './components/AppErrorBoundary';

function RouteScrollManager() {
  const { pathname, search, hash } = useLocation();

  useEffect(() => {
    if ('scrollRestoration' in window.history) {
      window.history.scrollRestoration = 'manual';
    }
  }, []);

  useEffect(() => {
    if (hash) return;
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
    requestAnimationFrame(() => {
      window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
    });
  }, [pathname, search, hash]);

  useEffect(() => {
    if (!hash) return;
    const id = hash.replace('#', '');
    const scrollToAnchor = () => {
      const target = document.getElementById(id);
      if (!target) return false;
      target.scrollIntoView({ behavior: 'auto', block: 'start' });
      return true;
    };

    if (scrollToAnchor()) return;
    const t1 = window.setTimeout(scrollToAnchor, 120);
    const t2 = window.setTimeout(scrollToAnchor, 320);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
  }, [pathname, hash]);

  return null;
}

const AuthenticatedApp = () => {
  const location = useLocation();
  const { isLoadingAuth, isLoadingPublicSettings, authError, navigateToLogin } = useAuth();

  const { data: appSettings = [] } = useQuery({
    queryKey: SETTINGS_QUERY_KEYS.splash,
    queryFn: fetchAllAppSettings,
    staleTime: 10 * 60 * 1000,
  });

  const cachedSplashLogo = getCachedSetting('brand_logo_horizontal_url', CURRENT_ADMIN_LOGO_URL);
  const heroLogoUrl = optimizeMediaUrl(String(resolveSetting(appSettings, 'brand_logo_horizontal_url', cachedSplashLogo)), 'logo');
  const heroLogoWidth = Math.min(Math.max(Number(resolveSetting(appSettings, 'brand_logo_splash_width', getCachedSetting('brand_logo_splash_width', 220))), 160), 360);
  const heroLogoHeight = Math.min(Math.max(Number(resolveSetting(appSettings, 'brand_logo_splash_height', getCachedSetting('brand_logo_splash_height', 78))), 48), 120);

  const isPrivateGate = /^\/(admin|admin-login|login|register|forgot-password|reset-password|profile|checkout)(\/|$)/.test(location.pathname);
  const showSplash = isPrivateGate && (isLoadingPublicSettings || isLoadingAuth);

  if (showSplash) {
    return (
      <AnimatePresence>
        <SplashLoader 
          logoUrl={heroLogoUrl} 
          logoWidth={heroLogoWidth} 
          logoHeight={heroLogoHeight}
        />
      </AnimatePresence>
    );
  }

  if (authError) {
    if (authError.type === 'user_not_registered') {
      return <UserNotRegisteredError />;
    } else if (authError.type === 'auth_required') {
      const isProtectedRoute = /^\/(admin|profile|checkout)(\/|$)/.test(location.pathname);
      if (isProtectedRoute) {
        navigateToLogin();
        return null;
      }
    }
  }

  return (
    <Suspense fallback={<div className="min-h-[40vh] bg-warm-cream" />}>
    <Routes>
      {/* Auth pages */}
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/reset-password" element={<ResetPassword />} />
      <Route path="/admin-login" element={<AdminLogin />} />
      <Route path="/pos-scan" element={<PosScan />} />
      {import.meta.env.DEV ? (
        <Route path="/__editorial-admin-cms" element={<AdminEditorialStorefront />} />
      ) : null}

      {/* Public site */}
      <Route element={<AppLayout />}>
        <Route path="/" element={<Home />} />
        {import.meta.env.DEV ? (
          <Route path="/__editorial-preview" element={<EditorialHomepage includeDraftStories showChrome={false} />} />
        ) : null}
        {/* Cinematic homepage preview (Stage 1). Not linked or indexed; swap into "/" after review. */}
        <Route path="/home-preview" element={<CinematicHomepage />} />
        <Route path="/shop" element={<Shop />} />
        <Route path="/shop/:categorySlug" element={<Shop />} />
        <Route path="/store" element={<Store />} />
        <Route path="/our-roots" element={<OurRoots />} />
        <Route path="/journeys" element={<Navigate to="/our-roots#roads" replace />} />
        <Route path="/journeys/:id" element={<JourneyDetail />} />
        <Route path="/stories" element={<Stories />} />
        <Route path="/stories/:id" element={<StoryDetail />} />
        <Route path="/product/:id" element={<ProductDetail />} />
        <Route path="/bundles/:slug" element={<BundleDetail />} />
        <Route path="/farmers" element={<People />} />
        <Route path="/farmers/:id" element={<PersonDetail />} />
        <Route path="/people" element={<Navigate to="/farmers" replace />} />
        <Route path="/people/:id" element={<PersonDetail />} />
        <Route path="/producers" element={<Navigate to="/farmers" replace />} />
        <Route path="/producers/:id" element={<PersonDetail />} />
        <Route path="/checkout" element={<CheckoutSummary />} />
        <Route path="/profile" element={<Profile />} />

        <Route path="/farming-cycle" element={<FarmingCycle />} />
        <Route path="/about" element={<Navigate to="/our-roots#philosophy" replace />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/privacy" element={<Privacy />} />
        <Route path="/terms" element={<Terms />} />
        <Route path="/delivery-policy" element={<DeliveryPolicy />} />
        <Route path="/wishlist" element={<Wishlist />} />
        <Route path="/catalogue" element={<Catalogue />} />
        <Route path="/catalogue/latest" element={<Catalogue />} />
        <Route path="/orders/:orderId/track" element={<OrderTracking />} />
        <Route path="/invoice/:orderRef" element={<PublicInvoice />} />
      </Route>

      {/* Admin CMS (requires login) */}
      <Route
        element={
          <ProtectedRoute
            unauthenticatedElement={<Navigate to="/admin-login" replace />}
            requiredRoles={['admin', 'manager', 'cashier']}
            forbiddenElement={<Navigate to="/admin-login" replace />}
          />
        }
      >
        <Route path="/admin" element={<AdminLayout />}>
          <Route element={<AdminPathGuard />}>
            <Route index element={<AdminOverview />} />
            <Route path="products" element={<AdminProducts />} />
            <Route path="catalogue-manager" element={<AdminCatalogueManager />} />
            <Route path="labels" element={<AdminLabelGenerator />} />
            <Route path="journeys" element={<AdminJourneys />} />
            <Route path="stories" element={<AdminStories />} />
            <Route path="people" element={<AdminPeople />} />
            <Route path="categories" element={<AdminCategories />} />
            <Route path="media" element={<AdminMedia />} />
            <Route path="seo" element={<AdminSEO />} />
            <Route path="settings" element={<AdminSettings />} />
            <Route path="staff" element={<AdminStaff />} />
            <Route path="illustrations" element={<AdminIllustrations />} />
            <Route path="orders" element={<AdminOrders />} />
            <Route path="delivery" element={<AdminDelivery />} />
            <Route path="inventory" element={<AdminInventory />} />
            <Route path="pos" element={<AdminPOS />} />
            <Route path="pricing" element={<AdminPricingStrategy />} />
            <Route path="packaging" element={<AdminPackaging />} />
            <Route path="operations" element={<AdminOperations />} />
            <Route path="coupons" element={<AdminCoupons />} />
            <Route path="customers" element={<AdminCustomers />} />
            <Route path="customers/:id" element={<AdminCustomerDetail />} />
            <Route path="retention" element={<AdminRetention />} />
            <Route path="bonus" element={<AdminBonus />} />
            <Route path="campaigns" element={<AdminCampaigns />} />
            <Route path="marketing/catalogues" element={<AdminCatalogues />} />
            <Route path="catalogues" element={<AdminCatalogues />} />
            <Route path="merchandising-review" element={<AdminMerchandisingReview />} />
            <Route path="editorial-storefront" element={<AdminEditorialStorefront />} />
            <Route path="storefront-preview/editorial" element={<AdminStorefrontPreviewEditorial />} />
            <Route path="storefront-stories" element={<AdminStorefrontStories />} />
            <Route path="benchmark-pricing" element={<Navigate to="/admin/pricing" replace />} />
            <Route path="combos" element={<AdminCombos />} />
            <Route path="regions" element={<Navigate to="/admin/settings" replace />} />
            <Route path="page-heroes" element={<Navigate to="/admin/illustrations" replace />} />
            <Route path="page-visibility" element={<AdminPageVisibility />} />
            <Route path="collections" element={<Navigate to="/admin/settings" replace />} />
            <Route path="homepage" element={<Navigate to="/admin/settings" replace />} />
            <Route path="hero" element={<Navigate to="/admin/illustrations" replace />} />
            <Route path="pages" element={<Navigate to="/admin/settings" replace />} />
          </Route>
        </Route>
      </Route>

      <Route path="*" element={<PageNotFound />} />
    </Routes>
    </Suspense>
  );
};

function App() {
  return (
    <AppErrorBoundary>
    <AuthProvider>
      <QueryClientProvider client={queryClientInstance}>
        <CartProvider>
          <WishlistProvider>
            <TrendingProvider>
            <UserAffinityProvider>
            <RecentlyViewedProvider>
              <Router>
                <RouteScrollManager />
                <ThemeVariables />
                <SeoMetaManager />
                <GoogleAnalytics />
                <AuthenticatedApp />
                <Toaster />
              </Router>
            </RecentlyViewedProvider>
            </UserAffinityProvider>
            </TrendingProvider>
          </WishlistProvider>
        </CartProvider>
      </QueryClientProvider>
    </AuthProvider>
    </AppErrorBoundary>
  )
}

export default App
