import * as React from 'react';

import { cn } from '@/lib/utils';

export function Select(props: React.SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select
      {...props}
      className={cn(
        'flex h-11 w-full rounded-2xl border border-slate-200 bg-white px-4 py-2 text-sm text-slate-950 shadow-sm outline-none transition focus:border-emerald-400 focus:ring-2 focus:ring-emerald-200',
        props.className,
      )}
    />
  );
}
