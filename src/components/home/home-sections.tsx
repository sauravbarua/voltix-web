import { connection } from 'next/server';
import { BrandRow } from '@/components/home/brand-row';
import { CategoryTiles } from '@/components/home/category-tiles';
import { ErrorPanel } from '@/components/home/panels';
import { ProductRow } from '@/components/home/product-row';
import { DEALS_PATH, NEW_ARRIVALS_PATH } from '@/features/catalog/paths';
import { getHome, type Home } from '@/features/home/api';
import { ApiError } from '@/lib/api/errors';

export async function HomeSections() {
  // Render per request, so `next build` never calls the API.
  await connection();

  let home: Home;
  try {
    home = await getHome();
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
      <BrandRow brands={home.topBrands} />
    </>
  );
}
