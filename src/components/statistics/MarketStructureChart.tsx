import React from "react";
import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts";
import type { CompanySizeRow } from "../../types/ecosystem";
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

interface MarketStructureChartProps {
  data: CompanySizeRow[];
  theme?: ChartTheme;
}

export const MarketStructureChart: React.FC<MarketStructureChartProps> = ({
  data,
  theme = "light",
}) => {
  const orgColor = resolveChartColor(CHART_TOKENS.marketStructure.orgPct, theme);
  const talentColor = resolveChartColor(CHART_TOKENS.marketStructure.talentPct, theme);

  const chartConfig: ChartConfig = {
    orgPct: {
      label: "% van Organisaties",
      theme: CHART_TOKENS.marketStructure.orgPct,
    },
    talentPct: {
      label: "% van Professionals",
      theme: CHART_TOKENS.marketStructure.talentPct,
    },
  };

  return (
    <div className="flex flex-col h-full">
      {/* Legend */}
      <ChartHeaderBar
        left={
          <div className="flex flex-wrap items-center gap-4">
            <ChartLegendItem color={orgColor} theme={theme} label="% van Organisaties" />
            <ChartLegendItem
              color={talentColor}
              theme={theme}
              label="% van Professionals"
              boldLabel
            />
          </div>
        }
        right={
          <span className="text-[10px] font-semibold text-amber-600 dark:text-amber-400">
            Hoge concentratie
          </span>
        }
      />

      {/* Paired horizontal Recharts BarChart on shared 0..100% scale */}
      <div className="flex-1 min-h-[225px] h-[235px] w-full">
        <ChartContainer config={chartConfig} theme={theme} className="h-full w-full">
          <BarChart
            data={data}
            layout="vertical"
            margin={{ top: 4, right: 18, left: 4, bottom: 2 }}
            barGap={3}
            barCategoryGap="24%"
          >
            <CartesianGrid horizontal={false} strokeDasharray="3 3" />
            <XAxis
              type="number"
              domain={[0, 80]}
              tickLine={false}
              axisLine={false}
              tick={{ fontSize: 10 }}
              tickFormatter={(v: number) => `${v}%`}
            />
            <YAxis
              type="category"
              dataKey="sizeClass"
              tickLine={false}
              axisLine={false}
              width={118}
              tick={{ fontSize: 11, fontWeight: 600 }}
            />
            <ChartTooltip
              cursor={{
                fill: theme === "dark" ? "rgba(255,255,255,0.05)" : "rgba(2, 28, 77,0.04)",
              }}
              content={
                <ChartTooltipContent
                  valueFormatter={(value, _name, item) => {
                    const row = item.payload as unknown as CompanySizeRow | undefined;
                    const count =
                      item.dataKey === "orgPct"
                        ? row?.orgCount.toLocaleString("nl-NL")
                        : row?.talentCount.toLocaleString("nl-NL");
                    return `${value}%${count ? ` (${count})` : ""}`;
                  }}
                  footer={(payload) => {
                    const row = payload[0]?.payload as unknown as CompanySizeRow | undefined;
                    if (!row) return null;
                    const ratio = (row.talentPct / Math.max(row.orgPct, 0.1)).toFixed(1);
                    return (
                      <div className="flex items-center justify-between gap-4">
                        <span>Gem. {row.avgTalent}/bedrijf</span>
                        <span className="font-semibold text-amber-300">
                          Concentratie: {ratio}x
                        </span>
                      </div>
                    );
                  }}
                />
              }
            />
            <Bar
              dataKey="orgPct"
              name="% van Organisaties"
              fill={orgColor}
              radius={[0, 6, 6, 0]}
              barSize={9}
            />
            <Bar
              dataKey="talentPct"
              name="% van Professionals"
              fill={talentColor}
              radius={[0, 6, 6, 0]}
              barSize={9}
            />
          </BarChart>
        </ChartContainer>
      </div>

      <ChartFooter
        left={
          <span className="text-amber-600 dark:text-amber-400 font-medium">
            Kerninzicht: 8 zeer grote bedrijven (0,6%) dragen 31,6% van de professionals.
          </span>
        }
        right="Totaal 1.433 orgs"
      />
    </div>
  );
};
