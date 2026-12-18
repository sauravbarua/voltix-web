import { formatRating } from '@/lib/format';

const STAR_PATH = 'M12 2l3.1 6.3 6.9 1-5 4.9 1.2 6.8L12 17.8 5.8 21l1.2-6.8-5-4.9 6.9-1z';
const STARS = [0, 1, 2, 3, 4] as const;

function Stars() {
  return (
    <>
      {STARS.map((index) => (
        <svg
          key={index}
          viewBox="0 0 24 24"
          className="size-4 shrink-0 fill-current"
          aria-hidden="true"
        >
          <path d={STAR_PATH} />
        </svg>
      ))}
    </>
  );
}

interface RatingProps {
  average: number | null;
  count: number;
}

export function Rating({ average, count }: RatingProps) {
  if (average === null || count === 0) {
    return <p className="text-[13px] text-muted">Pas encore d’avis</p>;
  }

  const label = formatRating(average);
  const filled = Math.min(100, Math.max(0, (average / 5) * 100));

  return (
    <div className="flex items-center gap-1.5" data-component="rating">
      <span
        className="relative inline-flex text-ink/20"
        role="img"
        aria-label={`Note moyenne : ${label} sur 5`}
      >
        <Stars />
        <span
          className="absolute inset-y-0 left-0 inline-flex overflow-hidden text-amber-600"
          style={{ width: `${filled}%` }}
        >
          <Stars />
        </span>
      </span>
      <span className="text-[13px] font-bold">{label}</span>
      <span className="text-[13px] text-muted">({count})</span>
    </div>
  );
}
