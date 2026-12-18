import { connection } from 'next/server';
import { BrandRow } from '@/components/home/brand-row';
import { CategoryTiles } from '@/components/home/category-tiles';
import { ErrorPanel } from '@/components/home/panels';
import { ProductRow } from '@/components/home/product-row';
import { getListing } from '@/features/catalog/api';
import { DEALS_PATH, NEW_ARRIVALS_PATH, TOP_RATED_PATH } from '@/features/catalog/paths';
import type { ProductCardData } from '@/features/catalog/schemas';
import { getHome, type Home } from '@/features/home/api';
import { ApiError } from '@/lib/api/errors';

const TOP_RATED_QUERY = { sort: 'rating_desc', minRating: '4', pageSize: '8' };

/** The row is a bonus: when this request fails, the rest of the home page still shows. */
async function getTopRated(): Promise<ProductCardData[]> {
  try {
    return (await getListing(TOP_RATED_QUERY)).items;
  } catch (error) {
    if (!(error instanceof ApiError)) throw error;
    console.error(`[home] top-rated request failed: ${error.code} (status ${error.status})`);
    return [];
  }
}

export async function HomeSections() {
  // Render per request, so `next build` never calls the API.
  await connection();

  let home: Home;
  let topRated: ProductCardData[];
  try {
    [home, topRated] = await Promise.all([getHome(), getTopRated()]);
  } catch (error) {
    if (!(error instanceof ApiError)) throw error;
    console.error(`[home] API request failed: ${error.code} (status ${error.status})`);
    return (
      <ErrorPanel
        title="Impossible de charger les produits"
        text="Un problème est survenu. Vos autres pages restent accessibles."
      />
    );
  }

  return (
    <>
      <CategoryTiles categories={home.categories} />
      <ProductRow
        id="h-new"
        title="Nouveautés"
        href={NEW_ARRIVALS_PATH}
        products={home.newArrivals}
      />
      <ProductRow id="h-promo" title="Promotions" href={DEALS_PATH} products={home.deals} />
      {topRated.length > 0 && (
        <ProductRow id="h-top" title="Les mieux notés" href={TOP_RATED_PATH} products={topRated} />
      )}
      <BrandRow brands={home.topBrands} />
    </>
  );
}
