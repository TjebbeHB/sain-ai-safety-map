import React from "react";
import { Area, AreaChart, CartesianGrid, XAxis, YAxis } from "recharts";
import type { SwitchesTrendRow } from "../../types/ecosystem";
import {
  CHART_TOKENS,
  resolveChartColor,
  type ChartTheme,
} from "@/lib/chartTokens";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart";
import { ChartFooter, ChartHeaderBar, ChartLegendItem } from "@/components/charts";

interface MobilityTrendChartProps {
  data: SwitchesTrendRow[];
  theme?: ChartTheme;
}

export const MobilityTrendChart: React.FC<MobilityTrendChartProps> = ({
  data,
  theme = "light",
}) => {
  const jobColor = resolveChartColor(CHART_TOKENS.mobilitySeries.jobSwitches, theme);
  const coColor = resolveChartColor(CHART_TOKENS.mobilitySeries.companySwitches, theme);

  const chartConfig: ChartConfig = {
    jobSwitches: {
      label: "Baanwissels",
      theme: CHART_TOKENS.mobilitySeries.jobSwitches,
    },
    companySwitches: {
      label: "Bedrijfswissels",
      theme: CHART_TOKENS.mobilitySeries.companySwitches,
    },
  };

  return (
    <div className="flex flex-col h-full select-none">
      {/* Legend & Peak indicator */}
      <ChartHeaderBar
        className="mb-2"
        left={
          <div className="flex items-center gap-4">
            <ChartLegendItem color={jobColor} theme={theme} label="Baanwissels" boldLabel />
            <ChartLegendItem color={coColor} theme={theme} label="Bedrijfswissels" boldLabel />
          </div>
        }
        right={
          <span className="text-[10px] font-bold text-emerald-700 dark:text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 rounded-full">
            Piek 2022–2023 (4.900 wissels)
          </span>
        }
      />

      {/* Explicit non-zero height wrapper so Recharts ResponsiveContainer never collapses */}
      <div className="flex-1 min-h-[210px] h-[220px] w-full">
        <ChartContainer config={chartConfig} theme={theme} className="h-full w-full">
          <AreaChart
            data={data}
            margin={{ top: 12, right: 12, left: -10, bottom: 4 }}
          >
            <defs>
              <linearGradient id="mobilityJobFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor={jobColor} stopOpacity={0.28} />
                <stop offset="95%" stopColor={jobColor} stopOpacity={0.0} />
              </linearGradient>
              <linearGradient id="mobilityCoFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor={coColor} stopOpacity={0.24} />
                <stop offset="95%" stopColor={coColor} stopOpacity={0.0} />
              </linearGradient>
            </defs>

            <CartesianGrid vertical={false} strokeDasharray="4 4" />
            <XAxis
              dataKey="period"
              tickLine={false}
              axisLine={false}
              tickMargin={8}
              tick={{ fontSize: 10.5 }}
            />
            <YAxis
              tickLine={false}
              axisLine={false}
              width={48}
              tick={{ fontSize: 10 }}
              tickFormatter={(v: number) => v.toLocaleString("nl-NL")}
              domain={[0, (dataMax: number) => Math.ceil((dataMax * 1.12) / 500) * 500]}
            />
            <ChartTooltip
              cursor={{
                stroke: theme === "dark" ? "rgba(255,255,255,0.22)" : "rgba(2, 28, 77,0.25)",
                strokeDasharray: "3 3",
              }}
              content={
                <ChartTooltipContent
                  indicator="dot"
                  labelFormatter={(label) => `Tijdvak ${String(label)}`}
                />
              }
            />
            <Area
              type="monotone"
              dataKey="jobSwitches"
              name="Baanwissels"
              stroke={jobColor}
              strokeWidth={2.5}
              fill="url(#mobilityJobFill)"
              activeDot={{ r: 5, strokeWidth: 2, stroke: theme === "dark" ? "#25272e" : "#ffffff" }}
            />
            <Area
              type="monotone"
              dataKey="companySwitches"
              name="Bedrijfswissels"
              stroke={coColor}
              strokeWidth={2.5}
              fill="url(#mobilityCoFill)"
              activeDot={{ r: 5, strokeWidth: 2, stroke: theme === "dark" ? "#25272e" : "#ffffff" }}
            />
          </AreaChart>
        </ChartContainer>
      </div>

      {/* Footer Info */}
      <ChartFooter
        left="Geregistreerde switches in loopbaanhistorie (2014–2025)"
        right="Piekjaar 2022–2023"
      />
    </div>
  );
};
