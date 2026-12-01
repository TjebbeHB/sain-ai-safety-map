import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center gap-1 rounded-full font-ui font-semibold transition-colors select-none",
  {
    variants: {
      variant: {
        default:
          "bg-[#021c4d]/10 text-[#021c4d] border border-[#021c4d]/15 dark:bg-[#25427a]/35 dark:text-sky-200 dark:border-white/10",
        neutral:
          "bg-black/5 text-slate-600 dark:bg-[#2e313a] dark:text-slate-300 border border-transparent dark:border-white/[0.06]",
        glass:
          "bg-white/75 dark:bg-white/[0.08] border border-black/[0.08] dark:border-white/[0.12] text-slate-700 dark:text-slate-200 shadow-2xs",
        success:
          "bg-emerald-500/[0.12] text-emerald-700 border border-emerald-500/25 dark:bg-emerald-500/20 dark:text-emerald-300",
        sky:
          "bg-sky-500/[0.12] text-sky-700 border border-sky-500/25 dark:bg-sky-500/20 dark:text-sky-300",
        rose:
          "bg-rose-500/[0.12] text-[#ff6025] border border-rose-500/25 dark:bg-rose-500/20 dark:text-rose-300",
        amber:
          "bg-amber-500/[0.12] text-amber-700 border border-amber-500/30 dark:bg-amber-500/20 dark:text-amber-300",
      },
      size: {
        xs: "px-2 py-0.5 text-[10px]",
        sm: "px-2.5 py-0.5 text-[11px]",
        md: "px-3 py-1 text-xs",
      },
    },
    defaultVariants: {
      variant: "neutral",
      size: "xs",
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

export function Badge({ className, variant, size, ...props }: BadgeProps) {
  return <span className={cn(badgeVariants({ variant, size }), className)} {...props} />;
}

export { badgeVariants };
