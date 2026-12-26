import { lazy, Suspense } from 'react';
import { useQuery } from '@tanstack/react-query';
import HomepagePhase1 from '@/components/home/HomepagePhase1';
import { fetchFixedHomeFavourites, fetchHomeHeroProduct, HOME_HERO_SLUG } from '@/lib/homeBestSellers';
import homeBootstrap from '@/data/homeBootstrap.json';
import { useAllActiveCategories } from '@/hooks/useStorefrontCategories';
import { isEditorialStorefrontPublicEnabled } from '@/lib/editorialStorefront';
import {
  fetchAllAppSettings,
  getCachedSetting,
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
  const { data: categories = [] } = useAllActiveCategories();
  const bootstrapProducts = Array.isArray(homeBootstrap?.products) ? homeBootstrap.products : [];
  const bootstrapHero = bootstrapProducts.find((product) => product.slug === HOME_HERO_SLUG) || null;
  const bootstrapFavourites = bootstrapProducts.filter((product) => product.slug !== HOME_HERO_SLUG);
  const { data: favourites = bootstrapFavourites, isFetched: favouritesFetched } = useQuery({
    queryKey: ['home-favourites-fixed'],
    queryFn: fetchFixedHomeFavourites,
    staleTime: 10 * 60 * 1000,
    initialData: bootstrapFavourites.length ? bootstrapFavourites : undefined,
  });
  const { data: heroProduct = bootstrapHero, isFetched: heroFetched } = useQuery({
    queryKey: ['home-hero-mallige'],
    queryFn: fetchHomeHeroProduct,
    staleTime: 10 * 60 * 1000,
    initialData: bootstrapHero || undefined,
  });
  const categoryNameById = new Map(categories.map((category) => [category.id, category.name || category.emotional_title]));
  const namedFavourites = favourites.filter(Boolean).map((product) => ({
    ...product,
    category_name: product.category_name || categoryNameById.get(product.category_id) || '',
  }));

  return (
    <HomepagePhase1
      products={namedFavourites}
      favouritesReady={favouritesFetched}
      heroProduct={heroProduct}
      heroReady={heroFetched}
      settings={settings}
      settingsReady={settingsFetched}
    />
  );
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
