import * as React from 'react';
import { Slot } from '@radix-ui/react-slot';

import { cn } from '@/lib/utils';

type ButtonVariant = 'default' | 'secondary' | 'outline' | 'ghost' | 'destructive';
type ButtonSize = 'default' | 'sm' | 'lg' | 'icon';

const buttonVariants = {
  variant: {
    default: 'bg-slate-950 text-white shadow-sm hover:bg-slate-800',
    secondary: 'bg-emerald-500 text-white shadow-sm hover:bg-emerald-400',
    outline: 'border border-slate-200 bg-white text-slate-950 hover:bg-slate-50',
    ghost: 'text-slate-700 hover:bg-slate-100 hover:text-slate-950',
    destructive: 'bg-rose-600 text-white shadow-sm hover:bg-rose-500',
  },
  size: {
    default: 'h-11 px-4 py-2',
    sm: 'h-9 rounded-xl px-3',
    lg: 'h-12 rounded-2xl px-6',
    icon: 'size-10',
  },
};

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  asChild?: boolean;
  variant?: ButtonVariant;
  size?: ButtonSize;
}

export function Button({ className, variant = 'default', size = 'default', asChild = false, ...props }: ButtonProps) {
  const Comp = asChild ? Slot : 'button';

  return (
    <Comp
      className={cn(
        'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-2xl text-sm font-semibold transition-all disabled:pointer-events-none disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400/70',
        buttonVariants.variant[variant],
        buttonVariants.size[size],
        className,
      )}
      {...props}
    />
  );
}
