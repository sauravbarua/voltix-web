import { Slot } from '@radix-ui/react-slot';
import { cva, type VariantProps } from 'class-variance-authority';
import type { ComponentProps } from 'react';
import { cn } from '@/lib/utils';

export const buttonVariants = cva(
  'inline-flex items-center justify-center gap-2 rounded-full font-bold transition duration-150 hover:-translate-y-px motion-reduce:transition-none motion-reduce:hover:translate-y-0 disabled:pointer-events-none disabled:opacity-60',
  {
    variants: {
      variant: {
        primary: 'bg-accent text-white hover:bg-accent-dark',
        dark: 'bg-ink text-page hover:bg-black',
        outline: 'border-[1.5px] border-ink text-ink hover:bg-ink hover:text-page',
        ghost: 'text-ink hover:bg-soft',
        danger: 'border-[1.5px] border-accent text-accent hover:bg-accent hover:text-white',
      },
      size: {
        md: 'min-h-12 px-6 text-base',
        sm: 'min-h-11 px-4 text-sm',
      },
    },
    defaultVariants: { variant: 'primary', size: 'md' },
  },
);

export interface ButtonProps extends ComponentProps<'button'>, VariantProps<typeof buttonVariants> {
  /** Render the single child element (a Link, an anchor) with the button look. */
  asChild?: boolean;
  /** Disables the button, sets aria-busy and shows a spinner. */
  loading?: boolean;
}

export function Button({
  className,
  variant,
  size,
  asChild = false,
  loading = false,
  disabled,
  type,
  children,
  ...props
}: ButtonProps) {
  const Comp = asChild ? Slot : 'button';
  return (
    <Comp
      data-slot="button"
      {...props}
      type={asChild ? undefined : (type ?? 'button')}
      className={cn(buttonVariants({ variant, size }), className)}
      disabled={asChild ? disabled : disabled || loading}
      aria-busy={loading || undefined}
    >
      {asChild ? (
        children
      ) : (
        <>
          {loading ? (
            <span
              className="size-4 shrink-0 animate-spin rounded-full border-2 border-current border-t-transparent motion-reduce:animate-none"
              aria-hidden="true"
            />
          ) : null}
          {children}
        </>
      )}
    </Comp>
  );
}
