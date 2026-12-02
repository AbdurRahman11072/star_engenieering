import * as React from 'react';
import { cva } from 'class-variance-authority';
import { cn } from '@/lib/utils';

const badgeVariants = cva(
  'inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1 text-xs font-bold uppercase tracking-widest transition-colors',
  {
    variants: {
      variant: {
        default: 'border-transparent bg-primary text-primary-foreground shadow-sm',
        secondary: 'border-border bg-secondary text-secondary-foreground',
        emerald: 'border-emerald-500/30 bg-emerald-500/10 text-[#0d5c3a]',
        cobalt: 'border-blue-600/25 bg-blue-600/10 text-[#1e40af]',
        amber: 'border-amber-500/35 bg-amber-500/10 text-amber-800',
        dark: 'border-emerald-400/30 bg-emerald-400/15 text-emerald-300 backdrop-blur-md',
        outline: 'border-border bg-white/80 text-foreground backdrop-blur-sm',
      },
    },
    defaultVariants: {
      variant: 'emerald',
    },
  }
);

function Badge({ className, variant, ...props }) {
  return <div className={cn(badgeVariants({ variant }), className)} {...props} />;
}

export { Badge, badgeVariants };
