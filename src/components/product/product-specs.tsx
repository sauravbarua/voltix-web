import type { ProductDetail } from '@/features/catalog/product-schemas';

export function ProductSpecs({ groups }: { groups: ProductDetail['specGroups'] }) {
  if (groups.length === 0) return null;

  return (
    <section id="caracteristiques" className="scroll-mt-40" aria-labelledby="h-spec">
      <h2 id="h-spec" className="mb-4 text-3xl font-bold">
        Caractéristiques
      </h2>
      <div className="flex max-w-3xl flex-col gap-6">
        {groups.map((group) => (
          <div key={group.label}>
            <h3 className="mb-2 font-display text-xl font-bold">{group.label}</h3>
            <dl className="divide-y divide-line rounded-2xl border border-line bg-white">
              {group.items.map((item) => (
                <div
                  key={item.label}
                  className="grid grid-cols-2 gap-4 p-4 text-sm sm:grid-cols-[1fr_2fr]"
                >
                  <dt className="font-bold">{item.label}</dt>
                  <dd className="text-muted">
                    {item.value}
                    {item.unit ? ` ${item.unit}` : ''}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        ))}
      </div>
    </section>
  );
}
