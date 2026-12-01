import * as React from "react";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { Tooltip, TooltipContent, TooltipTrigger } from "./tooltip";

export interface SegmentedControlOption<T extends string> {
  id: T;
  label: React.ReactNode;
  icon?: React.ReactNode;
  tooltip?: React.ReactNode;
  activeBg?: string;
  activeText?: string;
}

export interface SegmentedControlProps<T extends string> {
  options: ReadonlyArray<SegmentedControlOption<T>>;
  value: T;
  onChange: (value: T) => void;
  size?: "xs" | "compact" | "sm" | "md";
  variant?: "sain" | "subtle" | "glass";
  layout?: "fit" | "equal";
  deferChange?: boolean;
  ariaLabel?: string;
  className?: string;
}

/**
 * Apple-grade sliding capsule switcher across the entire app:
 * - Optimistic local state starts the GPU glide on frame 0
 * - React.startTransition keeps heavy view re-renders from blocking the slide
 * - Single persistent ResizeObserver (never recreated per click)
 * - GPU-composited translateX without permanent will-change (zero scroll-jiggle)
 * - Unified rounded-full pill geometry across every size (Keuze 2A)
 */
function SegmentedControlInner<T extends string>({
  options,
  value,
  onChange,
  size = "sm",
  variant = "subtle",
  layout = "fit",
  deferChange = true,
  ariaLabel,
  className,
}: SegmentedControlProps<T>) {
  const containerRef = useRef<HTMLDivElement>(null);
  const buttonRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const hasMeasuredRef = useRef(false);

  const [localValue, setLocalValue] = useState<T>(value);
  useEffect(() => {
    setLocalValue(value);
  }, [value]);

  const activeIndex = Math.max(
    0,
    options.findIndex((o) => o.id === localValue)
  );
  const activeIndexRef = useRef(activeIndex);
  activeIndexRef.current = activeIndex;

  const activeOption = options[activeIndex];
  const padPx = size === "xs" || size === "compact" ? 2 : 4;
  const count = Math.max(1, options.length);

  const [pillRect, setPillRect] = useState<{ left: number; width: number } | null>(null);
  const [enableTransition, setEnableTransition] = useState(false);

  const measureActive = useCallback(() => {
    const btn = buttonRefs.current[activeIndexRef.current];
    if (!btn) return;
    const left = btn.offsetLeft;
    const width = btn.offsetWidth;
    if (width <= 0) return;

    setPillRect((prev) => {
      if (prev && prev.left === left && prev.width === width) {
        return prev;
      }
      return { left, width };
    });

    if (!hasMeasuredRef.current) {
      hasMeasuredRef.current = true;
      requestAnimationFrame(() => {
        setEnableTransition(true);
      });
    }
  }, []);

  const optionsSignature = options
    .map((o) => `${o.id}:${typeof o.label === "string" ? o.label : ""}`)
    .join("|");

  // Re-measure active pill position synchronously before paint when index or options change
  useLayoutEffect(() => {
    measureActive();
  }, [activeIndex, optionsSignature, size, layout, measureActive]);

  // Single persistent ResizeObserver — never torn down on click
  useEffect(() => {
    const container = containerRef.current;
    if (!container || typeof ResizeObserver === "undefined") return;

    const ro = new ResizeObserver(() => {
      measureActive();
    });
    ro.observe(container);
    return () => ro.disconnect();
  }, [measureActive]);

  const handleSelect = (optId: T) => {
    if (optId === localValue) return;
    setLocalValue(optId);
    if (deferChange) {
      React.startTransition(() => {
        onChange(optId);
      });
    } else {
      onChange(optId);
    }
  };

  const containerHeight =
    size === "xs"
      ? "h-7"
      : size === "compact"
      ? "h-8"
      : size === "md"
      ? "h-10"
      : "h-9";

  // Unified rounded-full pill hierarchy across all switcher sizes
  const containerRadius = "rounded-full";
  const pillRadius = "rounded-full";

  const buttonPadding =
    size === "xs"
      ? "px-1.5 text-[10.5px] tracking-tight leading-none"
      : size === "compact"
      ? "px-2.5 text-[11px] tracking-[0.02em]"
      : size === "md"
      ? "px-3.5 text-xs tracking-[0.01em]"
      : "px-3 text-xs tracking-[0.01em]";

  // Avoid backdrop-blur on controls that live inside frosted/scrolling panels (prevents nested blur & scroll lag)
  const containerSurface =
    variant === "sain"
      ? "bg-white/95 dark:bg-[#25272e]/95 border border-black/[0.08] dark:border-white/[0.12] shadow-xs"
      : variant === "glass"
      ? "bg-white/75 dark:bg-[#1c1c1e]/80 border border-black/10 dark:border-white/[0.12] shadow-2xs"
      : "bg-slate-200/75 dark:bg-white/[0.08] border border-black/[0.05] dark:border-white/10";

  const pillSurface =
    variant === "sain"
      ? "bg-[#021c4d] dark:bg-[#25427a] shadow-xs border border-white/15"
      : "bg-white dark:bg-[#2e313a] shadow-xs border border-black/[0.06] dark:border-white/15";

  const transitionClass = !enableTransition
    ? ""
    : layout === "equal"
    ? "transition-[transform,background-color] duration-250 ease-capsule"
    : "transition-[transform,width,background-color] duration-250 ease-capsule";

  return (
    <div
      ref={containerRef}
      role="group"
      aria-label={ariaLabel}
      className={cn(
        "relative items-center select-none font-ui box-border",
        layout === "equal" ? "grid" : "inline-flex",
        containerHeight,
        containerRadius,
        containerSurface,
        className
      )}
      style={{
        padding: `${padPx}px`,
        ...(layout === "equal"
          ? { gridTemplateColumns: `repeat(${count}, minmax(0, 1fr))` }
          : undefined),
      }}
    >
      {/* Active capsule animated via GPU transform: translateX(...) */}
      {pillRect && pillRect.width > 0 && (
        <div
          aria-hidden="true"
          className={cn(
            "absolute left-0 pointer-events-none",
            pillRadius,
            pillSurface,
            transitionClass
          )}
          style={{
            top: `${padPx}px`,
            bottom: `${padPx}px`,
            width: `${pillRect.width}px`,
            transform: `translateX(${pillRect.left}px)`,
            backgroundColor: activeOption?.activeBg,
          }}
        />
      )}

      {options.map((opt, idx) => {
        const isActive = opt.id === localValue;
        const activeTextClass =
          variant === "sain"
            ? "text-white font-semibold"
            : "text-slate-900 dark:text-white font-semibold";
        const inactiveTextClass =
          "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white font-medium";

        const buttonEl = (
          <button
            key={opt.id}
            ref={(el) => {
              buttonRefs.current[idx] = el;
            }}
            type="button"
            aria-pressed={isActive}
            onClick={() => handleSelect(opt.id)}
            className={cn(
              "relative z-10 h-full flex items-center justify-center gap-1 transition-colors duration-150 cursor-pointer select-none",
              layout === "equal" ? "w-full min-w-0" : "flex-auto shrink-0",
              buttonPadding,
              pillRadius,
              isActive ? activeTextClass : inactiveTextClass
            )}
            style={isActive && opt.activeText ? { color: opt.activeText } : undefined}
          >
            {opt.icon}
            <span className="truncate whitespace-nowrap min-w-0">{opt.label}</span>
          </button>
        );

        if (opt.tooltip) {
          return (
            <Tooltip key={opt.id}>
              <TooltipTrigger asChild>{buttonEl}</TooltipTrigger>
              <TooltipContent side="bottom">{opt.tooltip}</TooltipContent>
            </Tooltip>
          );
        }

        return buttonEl;
      })}
    </div>
  );
}

export const SegmentedControl = React.memo(SegmentedControlInner) as typeof SegmentedControlInner;
