import { lazy, Suspense } from 'react';
import { useQuery } from '@tanstack/react-query';
import { products as productsApi } from '@/services/api';
import HomepagePhase1 from '@/components/home/HomepagePhase1';
import { fetchHomeBestSellerProducts } from '@/lib/homeBestSellers';
import { isEditorialStorefrontPublicEnabled } from '@/lib/editorialStorefront';
import {
  fetchAllAppSettings,
  getCachedSetting,
  resolveSettingsMap,
  SETTINGS_QUERY_KEYS,
} from '@/services/settingsService';

const EditorialHomepage = lazy(() => import('@/components/editorial/EditorialHomepage'));

function cachedEditorialPublic() {
  const raw = String(getCachedSetting('editorial_storefront_public', 'false') ?? 'false').trim().toLowerCase();
  return raw === 'true' || raw === '1' || raw === 'yes';
}

function LegacyHome() {
  const { data: settings = [] } = useQuery({
    queryKey: SETTINGS_QUERY_KEYS.home,
    queryFn: fetchAllAppSettings,
    staleTime: 10 * 60 * 1000,
  });
  const { data: bestSellers = [] } = useQuery({
    queryKey: ['home-best-sellers', resolveSettingsMap(settings).home_best_sellers],
    queryFn: () => fetchHomeBestSellerProducts({ settings }),
    staleTime: 3 * 60 * 1000,
  });
  const { data: products = [] } = useQuery({
    queryKey: ['home-diaspora-products'],
    queryFn: () => productsApi.listPublished('sort_order', 24),
    staleTime: 3 * 60 * 1000,
  });
  const favourites = (bestSellers.filter(Boolean).length ? bestSellers : products).filter(Boolean);

  return <HomepagePhase1 products={favourites} />;
}

/**
 * Public homepage. When editorial_storefront_public is true, renders EditorialHomepage
 * (published Stories only). Flag remains false until launch gates pass + owner activation.
 */
export default function Home() {
  const { data: editorialPublic = cachedEditorialPublic() } = useQuery({
    queryKey: ['editorial-storefront-public'],
    queryFn: isEditorialStorefrontPublicEnabled,
    staleTime: 60 * 1000,
    placeholderData: cachedEditorialPublic(),
  });

  if (editorialPublic) {
    return (
      <Suspense fallback={<LegacyHome />}>
        <EditorialHomepage includeDraftStories={false} showChrome={false} />
      </Suspense>
    );
  }

  return <LegacyHome />;
}
