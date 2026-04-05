import * as React from 'react';

import { cn } from '@/lib/utils';

export function Badge({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        'inline-flex items-center rounded-full bg-white/78 px-3 py-1 text-xs font-medium text-slate-700 ring-1 ring-slate-200/80 backdrop-blur',
        className,
      )}
      {...props}
    />
  );
}
