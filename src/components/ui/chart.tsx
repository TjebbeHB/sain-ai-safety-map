import * as React from "react";
import * as RechartsPrimitive from "recharts";
import { cn } from "@/lib/utils";
import type { ChartTheme } from "@/lib/chartTokens";

export type ChartSeriesConfig = {
  label?: React.ReactNode;
  color?: string;
  theme?: Record<ChartTheme, string>;
};

export type ChartConfig = Record<string, ChartSeriesConfig>;

interface ChartContextValue {
  config: ChartConfig;
  theme: ChartTheme;
}

const ChartContext = React.createContext<ChartContextValue | null>(null);

export function useChart() {
  const ctx = React.useContext(ChartContext);
  if (!ctx) {
    throw new Error("useChart must be used within a <ChartContainer />");
  }
  return ctx;
}

export interface ChartContainerProps extends React.ComponentProps<"div"> {
  config: ChartConfig;
  theme?: ChartTheme;
  children: React.ComponentProps<
    typeof RechartsPrimitive.ResponsiveContainer
  >["children"];
}

export const ChartContainer = React.forwardRef<HTMLDivElement, ChartContainerProps>(
  ({ id, className, children, config, theme = "light", style, ...props }, ref) => {
    const uniqueId = React.useId();
    const chartId = `chart-${id || uniqueId.replace(/:/g, "")}`;

    const cssVars = React.useMemo(() => {
      const vars: Record<string, string> = {};
      for (const [key, item] of Object.entries(config)) {
        const resolved = item.theme?.[theme] || item.color;
        if (resolved) {
          vars[`--color-${key}`] = resolved;
        }
      }
      return vars as React.CSSProperties;
    }, [config, theme]);

    return (
      <ChartContext.Provider value={{ config, theme }}>
        <div
          ref={ref}
          data-chart={chartId}
          style={{ ...cssVars, ...style }}
          className={cn(
            "flex w-full justify-center text-xs",
            "[&_.recharts-cartesian-axis-tick_text]:fill-slate-500 dark:[&_.recharts-cartesian-axis-tick_text]:fill-slate-400",
            "[&_.recharts-cartesian-grid_line[stroke='#ccc']]:stroke-slate-200/80 dark:[&_.recharts-cartesian-grid_line[stroke='#ccc']]:stroke-white/[0.07]",
            "[&_.recharts-tooltip-cursor]:fill-black/[0.04] dark:[&_.recharts-tooltip-cursor]:fill-white/[0.05]",
            "[&_.recharts-layer]:outline-none [&_.recharts-surface]:outline-none",
            className
          )}
          {...props}
        >
          <RechartsPrimitive.ResponsiveContainer width="100%" height="100%">
            {children}
          </RechartsPrimitive.ResponsiveContainer>
        </div>
      </ChartContext.Provider>
    );
  }
);
ChartContainer.displayName = "ChartContainer";

export const ChartTooltip = RechartsPrimitive.Tooltip;
export const ChartLegend = RechartsPrimitive.Legend;

export interface ChartTooltipPayloadItem {
  name?: string | number;
  value?: number | string | Array<number | string>;
  dataKey?: string | number;
  color?: string;
  payload?: Record<string, unknown>;
}

export interface ChartTooltipContentProps extends React.ComponentProps<"div"> {
  active?: boolean;
  payload?: ChartTooltipPayloadItem[];
  label?: React.ReactNode;
  hideLabel?: boolean;
  hideIndicator?: boolean;
  indicator?: "line" | "dot";
  labelFormatter?: (
    label: React.ReactNode,
    payload: ChartTooltipPayloadItem[]
  ) => React.ReactNode;
  valueFormatter?: (
    value: unknown,
    name: string,
    item: ChartTooltipPayloadItem
  ) => React.ReactNode;
  footer?: (payload: ChartTooltipPayloadItem[]) => React.ReactNode;
}

export const ChartTooltipContent = React.forwardRef<
  HTMLDivElement,
  ChartTooltipContentProps
>(
  (
    {
      active,
      payload,
      className,
      hideLabel = false,
      hideIndicator = false,
      indicator = "dot",
      label,
      labelFormatter,
      valueFormatter,
      footer,
    },
    ref
  ) => {
    const { config, theme } = useChart();

    if (!active || !payload?.length) {
      return null;
    }

    const formattedLabel = labelFormatter ? labelFormatter(label, payload) : label;

    return (
      <div
        ref={ref}
        className={cn(
          "min-w-[185px] max-w-[320px] rounded-xl bg-[#021c4d]/95 dark:bg-[#1f2128]/95 border border-white/15 px-3 py-2 text-xs text-white shadow-xl shadow-black/35 backdrop-blur-xl",
          className
        )}
      >
        {!hideLabel && formattedLabel !== undefined && formattedLabel !== null && (
          <div className="mb-1.5 border-b border-white/[0.12] pb-1 font-ui font-bold text-slate-100">
            {formattedLabel}
          </div>
        )}
        <div className="space-y-1">
          {payload.map((item, idx) => {
            const key = String(item.dataKey ?? item.name ?? idx);
            const itemConfig = config[key];
            const color =
              itemConfig?.theme?.[theme] || itemConfig?.color || item.color || "#38bdf8";
            const itemLabel = itemConfig?.label || item.name || key;
            const formattedVal = valueFormatter
              ? valueFormatter(item.value, String(itemLabel), item)
              : typeof item.value === "number"
              ? item.value.toLocaleString()
              : String(item.value ?? "");

            return (
              <div
                key={key}
                className="flex items-center justify-between gap-4 text-[11px] font-ui"
              >
                <span className="flex items-center gap-1.5 text-slate-200 truncate">
                  {!hideIndicator && (
                    <span
                      className={cn(
                        "shrink-0 border border-white/30",
                        indicator === "dot" ? "h-2 w-2 rounded-full" : "h-2.5 w-1 rounded-sm"
                      )}
                      style={{ backgroundColor: color }}
                    />
                  )}
                  <span className="truncate">{itemLabel}</span>
                </span>
                <span className="font-mono font-bold tabular-nums text-white shrink-0">
                  {formattedVal}
                </span>
              </div>
            );
          })}
        </div>
        {footer ? (
          <div className="mt-1.5 border-t border-white/10 pt-1 text-[10px] text-slate-300">
            {footer(payload)}
          </div>
        ) : null}
      </div>
    );
  }
);
ChartTooltipContent.displayName = "ChartTooltipContent";
