import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-1.5 whitespace-nowrap font-ui font-semibold tracking-[0.01em] transition-[transform,opacity,background-color,border-color,color] duration-200 cursor-pointer select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#021c4d] dark:focus-visible:ring-sain-glow disabled:pointer-events-none disabled:opacity-45 active:scale-[0.98]",
  {
    variants: {
      variant: {
        default:
          "bg-[#021c4d] text-white hover:bg-[#1e1754] dark:bg-[#25427a] dark:hover:bg-[#463e9e] shadow-sm",
        sainAccent:
          "bg-gradient-to-r from-[#ff6025] to-[#ff8a5c] text-white hover:opacity-95 shadow-sm",
        glass:
          "liquid-glass text-[#021c4d] dark:text-slate-100 hover:bg-white/95 dark:hover:bg-[#2e313a]/90",
        secondary:
          "border border-[#021c4d]/15 dark:border-white/10 bg-neutral-100 hover:bg-[#021c4d] hover:text-white dark:bg-[#2e313a] dark:hover:bg-[#383b46] text-[#021c4d] dark:text-white shadow-2xs",
        outline:
          "border border-black/10 dark:border-white/[0.12] bg-white/80 dark:bg-[#25272e]/80 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-[#2e313a]",
        ghost:
          "text-slate-600 dark:text-slate-300 hover:bg-black/5 dark:hover:bg-white/10 hover:text-slate-900 dark:hover:text-white",
      },
      size: {
        xs: "h-7 rounded-lg px-2.5 text-[11px]",
        sm: "h-8 rounded-xl px-3 text-xs",
        default: "h-9 rounded-xl px-4 text-xs",
        lg: "h-10 rounded-xl px-5 text-xs",
        icon: "h-9 w-9 rounded-full p-0",
        "icon-sm": "h-8 w-8 rounded-full p-0",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, type = "button", ...props }, ref) => {
    return (
      <button
        ref={ref}
        type={type}
        className={cn(buttonVariants({ variant, size, className }))}
        {...props}
      />
    );
  }
);
Button.displayName = "Button";

export { buttonVariants };
