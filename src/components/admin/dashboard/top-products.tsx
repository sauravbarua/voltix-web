import Link from 'next/link';
import { adminProductPath } from '@/features/admin/products/paths';
import { formatPrice } from '@/features/admin/products/format';
import type { TopEntry } from '@/features/admin/dashboard/schemas';

export function TopProducts({ products }: { products: TopEntry[] }) {
  if (products.length === 0) {
    return <p className="p-5 text-sm text-muted">Aucune vente sur la période.</p>;
  }
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[420px] text-left">
        <caption className="sr-only">Produits les plus vendus</caption>
        <thead className="border-b border-line bg-page/60">
          <tr>
            <th scope="col" className="h-11 px-4 text-[13px] font-bold text-muted">
              Produit
            </th>
            <th scope="col" className="h-11 px-4 text-right text-[13px] font-bold text-muted">
              Unités
            </th>
            <th scope="col" className="h-11 px-4 text-right text-[13px] font-bold text-muted">
              Chiffre d’affaires
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {products.map((product) => (
            <tr key={product.id} className="h-14">
              <th scope="row" className="px-4 text-sm font-bold">
                <Link href={adminProductPath(product.id)} className="line-clamp-2 hover:underline">
                  {product.name}
                </Link>
              </th>
              <td className="px-4 text-right">{product.units}</td>
              <td className="px-4 text-right font-bold">{formatPrice(product.revenueCents)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
