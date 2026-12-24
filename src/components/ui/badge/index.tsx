import type { HTMLAttributes } from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

const badgeVariants = cva('inline-flex w-fit items-center whitespace-nowrap rounded-[7px] px-2 py-px text-sm font-semibold', {
  variants: {
    variant: {
      default: 'bg-chosen text-chosen-foreground',
      secondary: 'bg-secondary text-muted-foreground',
      destructive: 'bg-critical-wash text-destructive',
      outline: 'text-foreground shadow-raised',
      success: 'bg-signed-wash text-signed',
      warning: 'bg-caution-wash text-caution',
    },
  },
  defaultVariants: { variant: 'default' },
});

export interface BadgeProps
  extends HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

export function Badge({ className, variant, ...props }: BadgeProps) {
  return <span className={cn(badgeVariants({ variant }), className)} {...props} />;
}
