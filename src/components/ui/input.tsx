import * as React from "react";
import { cn } from "@/lib/utils";

export type InputProps = React.InputHTMLAttributes<HTMLInputElement>;

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, type = "text", ...props }, ref) => {
    return (
      <input
        type={type}
        ref={ref}
        className={cn(
          "flex h-9 w-full rounded-xl border border-black/10 dark:border-white/[0.12] bg-white/80 dark:bg-[#25272e]/85 px-3.5 py-1.5 text-xs font-ui font-medium text-slate-900 dark:text-white placeholder:text-slate-400 shadow-2xs transition-[border-color,background-color,box-shadow]",
          "focus:outline-none focus:border-[#021c4d] dark:focus:border-sain-glow focus:bg-white dark:focus:bg-[#2e313a] focus:ring-2 focus:ring-[#021c4d]/15 dark:focus:ring-sain-glow/20",
          "disabled:cursor-not-allowed disabled:opacity-50",
          className
        )}
        {...props}
      />
    );
  }
);
Input.displayName = "Input";
