'use client';

import { useFormStatus } from 'react-dom';

import { cn } from '@/lib/utils';

interface SubmitButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  pendingText?: string;
}

export function SubmitButton({ children, pendingText = 'Saving…', className, ...props }: SubmitButtonProps) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending} className={cn(className, pending ? 'opacity-70 cursor-not-allowed' : '')} {...props}>
      {pending ? pendingText : children}
    </button>
  );
}
