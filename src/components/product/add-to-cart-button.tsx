'use client';

import { ShoppingCart } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { cartErrorMessage } from '@/features/cart/errors';
import { addItem } from '@/features/cart/store';

interface AddToCartButtonProps {
  variantId: string;
  quantity: number;
  inStock: boolean;
  className?: string;
}

export function AddToCartButton({ variantId, quantity, inStock, className }: AddToCartButtonProps) {
  const [pending, setPending] = useState(false);

  async function add() {
    setPending(true);
    try {
      await addItem(variantId, quantity);
      toast.success('Ajouté au panier.');
    } catch (error) {
      toast.error(cartErrorMessage(error));
    } finally {
      setPending(false);
    }
  }

  return (
    <Button
      type="button"
      className={className}
      loading={pending}
      disabled={!inStock}
      onClick={() => void add()}
    >
      <ShoppingCart className="size-5" aria-hidden="true" />
      {inStock ? 'Ajouter au panier' : 'Indisponible'}
    </Button>
  );
}
