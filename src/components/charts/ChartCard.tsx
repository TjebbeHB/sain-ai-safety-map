import * as React from "react";
import { Suspense } from "react";
import { cn } from "@/lib/utils";
import { Card } from "@/components/ui/card";
import { resolveChartColor, type ChartTheme, type ThemedColor } from "@/lib/chartTokens";

export interface ChartCardProps {
  title: string;
  subtitle: string;
  accentDotClass?: string;
  colSpanClass?: string;
  minHeightClass?: string;
  bodyMinHeightClass?: string;
  skeletonHeightClass?: string;
  headerRight?: React.ReactNode;
  children: React.ReactNode;
}

export const ChartCard: React.FC<ChartCardProps> = ({
  title,
  subtitle,
  accentDotClass,
  colSpanClass,
  minHeightClass,
  bodyMinHeightClass,
  skeletonHeightClass = "h-64",
  headerRight,
  children,
}) => {
  return (
    <Card
      variant="surface"
      className={cn(
        "p-5 flex flex-col hover:shadow-card-hover transition-shadow duration-200",
        colSpanClass,
        minHeightClass
      )}
    >
      <div className="mb-3 flex items-start justify-between gap-3">
        <div className="min-w-0">
          {accentDotClass ? (
            <div className="flex items-center gap-2">
              <span className={cn("h-2 w-2 rounded-full shrink-0", accentDotClass)} />
              <h3 className="font-heading font-semibold text-base text-[#021c4d] dark:text-white truncate">
                {title}
              </h3>
            </div>
          ) : (
            <h3 className="font-heading font-semibold text-base text-[#021c4d] dark:text-white">
              {title}
            </h3>
          )}
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 leading-relaxed">
            {subtitle}
          </p>
        </div>
        {headerRight ? <div className="shrink-0">{headerRight}</div> : null}
      </div>

      <div className={cn("flex-1 flex flex-col justify-between", bodyMinHeightClass)}>
        <Suspense
          fallback={
            <div
              className={cn(
                "animate-pulse bg-slate-200/60 dark:bg-white/[0.06] rounded-xl",
                skeletonHeightClass
              )}
            />
          }
        >
          {children}
        </Suspense>
      </div>
    </Card>
  );
};

export interface ChartHeaderBarProps {
  left: React.ReactNode;
  right?: React.ReactNode;
  className?: string;
}

export const ChartHeaderBar: React.FC<ChartHeaderBarProps> = ({
  left,
  right,
  className,
}) => (
  <div
    className={cn(
      "flex flex-wrap items-center justify-between gap-2 text-xs mb-3 pb-2 border-b border-black/[0.06] dark:border-white/10",
      className
    )}
  >
    {left}
    {right}
  </div>
);

export interface ChartLegendItemProps {
  color: string | ThemedColor;
  theme?: ChartTheme;
  label: React.ReactNode;
  boldLabel?: boolean;
}

export const ChartLegendItem: React.FC<ChartLegendItemProps> = ({
  color,
  theme = "light",
  label,
  boldLabel = false,
}) => (
  <span className="inline-flex items-center gap-1.5 text-[11px] font-ui">
    <span
      className="h-2.5 w-2.5 rounded-full shrink-0 border border-black/10 dark:border-white/20"
      style={{ backgroundColor: resolveChartColor(color, theme) }}
    />
    <span
      className={
        boldLabel
          ? "font-semibold text-slate-800 dark:text-white"
          : "font-medium text-slate-600 dark:text-slate-300"
      }
    >
      {label}
    </span>
  </span>
);

export interface ChartInsightBoxProps {
  children: React.ReactNode;
  className?: string;
}

export const ChartInsightBox: React.FC<ChartInsightBoxProps> = ({
  children,
  className,
}) => (
  <div
    className={cn(
      "mt-3 p-2.5 rounded-xl bg-slate-100/75 dark:bg-white/[0.05] border border-black/[0.05] dark:border-white/[0.08] text-xs font-ui",
      className
    )}
  >
    {children}
  </div>
);

export interface ChartFooterProps {
  left: React.ReactNode;
  right?: React.ReactNode;
  className?: string;
}

export const ChartFooter: React.FC<ChartFooterProps> = ({
  left,
  right,
  className,
}) => (
  <div
    className={cn(
      "mt-2.5 pt-2 border-t border-black/[0.06] dark:border-white/10 flex flex-wrap items-center justify-between gap-2 text-[10.5px] text-slate-500 dark:text-slate-400",
      className
    )}
  >
    <span>{left}</span>
    {right ? (
      <span className="text-slate-400 dark:text-slate-500">{right}</span>
    ) : null}
  </div>
);
