import { lazy, Suspense } from 'react';
import { useQuery } from '@tanstack/react-query';
import HomepagePhase1 from '@/components/home/HomepagePhase1';
import { fetchStableHomeFavourites } from '@/lib/homeBestSellers';
import { useStorefrontCategories } from '@/hooks/useStorefrontCategories';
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
  const { data: settings = [], isFetched: settingsFetched } = useQuery({
    queryKey: SETTINGS_QUERY_KEYS.home,
    queryFn: fetchAllAppSettings,
    staleTime: 10 * 60 * 1000,
  });
  const { data: categories = [] } = useStorefrontCategories();
  const { data: favourites = [] } = useQuery({
    queryKey: ['home-favourites', resolveSettingsMap(settings).home_best_sellers],
    queryFn: () => fetchStableHomeFavourites({ settings, limit: 12 }),
    enabled: settingsFetched,
    staleTime: 10 * 60 * 1000,
  });
  const categoryNameById = new Map(categories.map((category) => [category.id, category.name || category.emotional_title]));
  const namedFavourites = favourites.filter(Boolean).map((product) => ({
    ...product,
    category_name: product.category_name || categoryNameById.get(product.category_id) || '',
  }));

  return <HomepagePhase1 products={namedFavourites} settings={settings} />;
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
