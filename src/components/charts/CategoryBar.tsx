import * as React from "react";
import { useState } from "react";
import { cn } from "@/lib/utils";
import {
  BAR_VERTICAL_SHEEN,
  CHART_TOKENS,
  resolveChartColor,
  type ChartTheme,
  type ThemedColor,
} from "@/lib/chartTokens";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";

export interface CategoryBarSegment {
  key: string;
  label?: string;
  value: number;
  color: string | ThemedColor;
}

export interface CategoryBarProps {
  segments: CategoryBarSegment[];
  fillWidthPct?: number;
  theme?: ChartTheme;
  showSheen?: boolean;
  tooltip?: React.ReactNode;
  className?: string;
}

/**
 * Crisp Apple Storage / Tremor-inspired multi-segment horizontal bar.
 * Segments are physically separated by a sharp 2px gap with zero horizontal
 * color bleeding so every data boundary reads instantaneously.
 */
export const CategoryBar: React.FC<CategoryBarProps> = ({
  segments,
  fillWidthPct = 100,
  theme = "light",
  showSheen = true,
  tooltip,
  className,
}) => {
  const [hoveredKey, setHoveredKey] = useState<string | null>(null);

  const activeSegments = segments.filter((seg) => seg.value > 0);
  const clampedFill = Number.isFinite(fillWidthPct)
    ? Math.max(0, Math.min(100, fillWidthPct))
    : 100;

  const track = (
    <div
      className={cn(
        "relative w-full overflow-hidden rounded-full",
        CHART_TOKENS.bar.heightClass,
        CHART_TOKENS.bar.trackClass,
        className
      )}
    >
      {activeSegments.length > 0 && clampedFill > 0 && (
        <div
          className={cn(
            "h-full flex items-stretch overflow-hidden rounded-full transition-[width] duration-300 ease-out",
            CHART_TOKENS.bar.segmentGapClass
          )}
          style={{
            width: `${clampedFill}%`,
            minWidth:
              clampedFill < 100 ? `${CHART_TOKENS.bar.minVisibleWidthPx + 4}px` : undefined,
          }}
        >
          {activeSegments.map((seg) => {
            const bg = resolveChartColor(seg.color, theme);
            const isDimmed = hoveredKey !== null && hoveredKey !== seg.key;
            const isHovered = hoveredKey === seg.key;

            return (
              <div
                key={seg.key}
                onMouseEnter={() => setHoveredKey(seg.key)}
                onMouseLeave={() => setHoveredKey(null)}
                className={cn(
                  "h-full transition-opacity duration-150 first:rounded-l-full last:rounded-r-full",
                  isDimmed && "opacity-55",
                  isHovered && "brightness-110"
                )}
                style={{
                  flexGrow: seg.value,
                  flexBasis: 0,
                  minWidth: "3px",
                  backgroundColor: bg,
                  backgroundImage: showSheen ? BAR_VERTICAL_SHEEN : undefined,
                }}
              />
            );
          })}
        </div>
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
