export type StockChangeBody =
  | { type: 'RECEIPT'; quantity: number; reason: string }
  | { type: 'ADJUSTMENT'; delta: number; reason: string };

export interface StockValues {
  delta: string;
  reason: string;
}

export interface StockErrors {
  delta?: string;
  reason?: string;
}

const MAX_QUANTITY = 1_000_000;

/** A positive quantity is a receipt, a negative one an adjustment. The reason is always required. */
export function readStockChange(values: StockValues): {
  body: StockChangeBody | null;
  errors: StockErrors;
} {
  const errors: StockErrors = {};
  const raw = values.delta.trim();
  const reason = values.reason.trim();
  let delta = 0;

  if (!/^[+-]?\d+$/.test(raw)) {
    errors.delta = 'Saisissez une quantité entière, positive ou négative.';
  } else {
    delta = Number(raw);
    if (delta === 0) errors.delta = 'La variation ne peut pas être 0.';
    else if (Math.abs(delta) > MAX_QUANTITY)
      errors.delta = 'La variation ne peut pas dépasser 1 000 000.';
  }

  if (reason.length === 0) errors.reason = 'Le motif est obligatoire.';
  else if (reason.length > 200) errors.reason = 'Le motif ne doit pas dépasser 200 caractères.';

  if (errors.delta || errors.reason) return { body: null, errors };
  return {
    body:
      delta > 0
        ? { type: 'RECEIPT', quantity: delta, reason }
        : { type: 'ADJUSTMENT', delta, reason },
    errors,
  };
}
