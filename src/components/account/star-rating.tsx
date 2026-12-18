import { Star } from 'lucide-react';

const STARS = [1, 2, 3, 4, 5] as const;

/** A read-only rating, as five stars. */
export function StarRating({ value }: { value: number }) {
  return (
    <span role="img" aria-label={`Note : ${value} sur 5`} className="inline-flex gap-0.5">
      {STARS.map((star) => (
        <Star
          key={star}
          aria-hidden="true"
          className={`size-4 ${star <= value ? 'fill-accent text-accent' : 'text-line'}`}
        />
      ))}
    </span>
  );
}

interface StarPickerProps {
  name: string;
  value: number;
  onChange: (value: number) => void;
  error?: string | undefined;
}

/** Five radio buttons drawn as stars. */
export function StarPicker({ name, value, onChange, error }: StarPickerProps) {
  return (
    <fieldset className="flex flex-col gap-1.5">
      <legend className="mb-1.5 text-sm font-bold">Votre note</legend>
      <div className="flex gap-1">
        {STARS.map((star) => (
          <label key={star} className="cursor-pointer">
            <input
              type="radio"
              name={name}
              value={star}
              checked={value === star}
              onChange={() => onChange(star)}
              className="peer sr-only"
            />
            <span className="flex size-11 items-center justify-center rounded-full peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-accent hover:bg-soft">
              <Star
                aria-hidden="true"
                className={`size-6 ${star <= value ? 'fill-accent text-accent' : 'text-ink/30'}`}
              />
              <span className="sr-only">{star} sur 5</span>
            </span>
          </label>
        ))}
      </div>
      {error ? (
        <p aria-live="polite" className="text-sm font-bold text-accent">
          {error}
        </p>
      ) : null}
    </fieldset>
  );
}
