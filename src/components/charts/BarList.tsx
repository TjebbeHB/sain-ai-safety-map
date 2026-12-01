import * as React from "react";
import { cn } from "@/lib/utils";
import {
  BAR_VERTICAL_SHEEN,
  CHART_TOKENS,
  resolveChartColor,
  type ChartTheme,
  type ThemedColor,
} from "@/lib/chartTokens";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";

export interface BarListBarProps {
  percent: number;
  color: string | ThemedColor;
  theme?: ChartTheme;
  benchmarkPct?: number;
  benchmarkTitle?: string;
  showSheen?: boolean;
  tooltip?: React.ReactNode;
  className?: string;
}

/**
 * Crisp single-series horizontal bar following the unified 12px capsule geometry,
 * honest 0..max scaling, optional benchmark reference tick, and whisper-subtle
 * vertical specular sheen (0% horizontal blur).
 */
export const BarListBar: React.FC<BarListBarProps> = ({
  percent,
  color,
  theme = "light",
  benchmarkPct,
  benchmarkTitle,
  showSheen = true,
  tooltip,
  className,
}) => {
  const clampedPct = Number.isFinite(percent)
    ? Math.max(0, Math.min(100, percent))
    : 0;
  const clampedBench =
    benchmarkPct !== undefined && Number.isFinite(benchmarkPct)
      ? Math.max(0, Math.min(100, benchmarkPct))
      : undefined;
  const resolvedColor = resolveChartColor(color, theme);

  const track = (
    <div
      className={cn(
        "relative w-full overflow-hidden rounded-full",
        CHART_TOKENS.bar.heightClass,
        CHART_TOKENS.bar.trackClass,
        className
      )}
    >
      {clampedBench !== undefined && (
        <div
          className="absolute top-0 bottom-0 w-[2px] bg-slate-700/80 dark:bg-white/85 z-10 pointer-events-none"
          style={{ left: `${clampedBench}%` }}
          title={benchmarkTitle}
        />
      )}
      {clampedPct > 0 && (
        <div
          className="h-full rounded-full transition-[width] duration-300 ease-out"
          style={{
            width: `${clampedPct}%`,
            minWidth: `${CHART_TOKENS.bar.minVisibleWidthPx}px`,
            backgroundColor: resolvedColor,
            backgroundImage: showSheen ? BAR_VERTICAL_SHEEN : undefined,
          }}
        />
      )}
    </div>
  );

  if (!tooltip) {
    return track;
  }

  return (
    <Tooltip>
      <TooltipTrigger asChild>{track}</TooltipTrigger>
      <TooltipContent side="top">{tooltip}</TooltipContent>
    </Tooltip>
  );
};
