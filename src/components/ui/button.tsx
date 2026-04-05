import * as React from 'react';
import { Slot } from '@radix-ui/react-slot';

import { cn } from '@/lib/utils';

type ButtonVariant = 'default' | 'secondary' | 'outline' | 'ghost' | 'destructive';
type ButtonSize = 'default' | 'sm' | 'lg' | 'icon';

const buttonVariants = {
  variant: {
    default: 'bg-slate-950 text-white shadow-[0_12px_30px_-18px_rgba(15,23,42,0.8)] hover:bg-slate-800',
    secondary: 'bg-emerald-500 text-white shadow-[0_12px_30px_-18px_rgba(16,185,129,0.85)] hover:bg-emerald-400',
    outline: 'bg-white/80 text-slate-950 ring-1 ring-slate-200/80 hover:bg-white',
    ghost: 'text-slate-700 hover:bg-white/80 hover:text-slate-950',
    destructive: 'bg-rose-600 text-white shadow-[0_12px_30px_-18px_rgba(225,29,72,0.85)] hover:bg-rose-500',
  },
  size: {
    default: 'h-11 px-4 py-2',
    sm: 'h-9 rounded-full px-3.5',
    lg: 'h-12 rounded-full px-6',
    icon: 'size-10 rounded-full',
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
        'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full text-sm font-semibold transition-all duration-200 disabled:pointer-events-none disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400/70',
        buttonVariants.variant[variant],
        buttonVariants.size[size],
        className,
      )}
      {...props}
    />
  );
}
