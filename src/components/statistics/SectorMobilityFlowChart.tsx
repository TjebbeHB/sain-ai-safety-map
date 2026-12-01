import React, { useMemo, useState } from "react";
import { Bar, BarChart, CartesianGrid, Cell, ReferenceLine, XAxis, YAxis } from "recharts";
import type { SectorMobilityData } from "../../types/ecosystem";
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
import {
  ChartFooter,
  ChartHeaderBar,
  ChartInsightBox,
  ChartLegendItem,
} from "@/components/charts";

interface SectorMobilityFlowChartProps {
  data?: SectorMobilityData;
  theme?: ChartTheme;
}

interface SectorBalanceItem {
  sector: string;
  inCount: number;
  outCount: number;
  saldo: number;
  retained: number;
  total2018: number;
  total2026: number;
  color: string;
  topSources: { sector: string; count: number }[];
  topDestinations: { sector: string; count: number }[];
}

const RAW_TRANSITIONS = [
  { from: "Olie, Gas & Raffinage", to: "Olie, Gas & Raffinage", count: 632 },
  { from: "Olie, Gas & Raffinage", to: "Offshore & Maritiem", count: 2 },
  { from: "Olie, Gas & Raffinage", to: "Netbeheer & Netten", count: 6 },
  { from: "Olie, Gas & Raffinage", to: "Energieopwek & Levering", count: 27 },
  { from: "Olie, Gas & Raffinage", to: "Installatietechniek", count: 2 },
  { from: "Olie, Gas & Raffinage", to: "Engineering & Advies", count: 2 },
  { from: "Olie, Gas & Raffinage", to: "Zakelijke Diensten", count: 14 },
  { from: "Olie, Gas & Raffinage", to: "Overig & Innovatie", count: 10 },
  { from: "Offshore & Maritiem", to: "Olie, Gas & Raffinage", count: 3 },
  { from: "Offshore & Maritiem", to: "Offshore & Maritiem", count: 334 },
  { from: "Offshore & Maritiem", to: "Netbeheer & Netten", count: 4 },
  { from: "Offshore & Maritiem", to: "Energieopwek & Levering", count: 6 },
  { from: "Offshore & Maritiem", to: "Installatietechniek", count: 5 },
  { from: "Offshore & Maritiem", to: "Engineering & Advies", count: 10 },
  { from: "Offshore & Maritiem", to: "Zakelijke Diensten", count: 13 },
  { from: "Offshore & Maritiem", to: "Overig & Innovatie", count: 11 },
  { from: "Netbeheer & Netten", to: "Olie, Gas & Raffinage", count: 2 },
  { from: "Netbeheer & Netten", to: "Netbeheer & Netten", count: 212 },
  { from: "Netbeheer & Netten", to: "Energieopwek & Levering", count: 1 },
  { from: "Netbeheer & Netten", to: "Installatietechniek", count: 1 },
  { from: "Netbeheer & Netten", to: "Engineering & Advies", count: 1 },
  { from: "Netbeheer & Netten", to: "Zakelijke Diensten", count: 3 },
  { from: "Netbeheer & Netten", to: "Overig & Innovatie", count: 4 },
  { from: "Energieopwek & Levering", to: "Olie, Gas & Raffinage", count: 6 },
  { from: "Energieopwek & Levering", to: "Offshore & Maritiem", count: 6 },
  { from: "Energieopwek & Levering", to: "Netbeheer & Netten", count: 8 },
  { from: "Energieopwek & Levering", to: "Energieopwek & Levering", count: 217 },
  { from: "Energieopwek & Levering", to: "Installatietechniek", count: 2 },
  { from: "Energieopwek & Levering", to: "Engineering & Advies", count: 2 },
  { from: "Energieopwek & Levering", to: "Zakelijke Diensten", count: 6 },
  { from: "Energieopwek & Levering", to: "Overig & Innovatie", count: 4 },
  { from: "Installatietechniek", to: "Offshore & Maritiem", count: 3 },
  { from: "Installatietechniek", to: "Netbeheer & Netten", count: 2 },
  { from: "Installatietechniek", to: "Energieopwek & Levering", count: 3 },
  { from: "Installatietechniek", to: "Installatietechniek", count: 302 },
  { from: "Installatietechniek", to: "Engineering & Advies", count: 3 },
  { from: "Installatietechniek", to: "Zakelijke Diensten", count: 2 },
  { from: "Installatietechniek", to: "Overig & Innovatie", count: 7 },
  { from: "Engineering & Advies", to: "Olie, Gas & Raffinage", count: 7 },
  { from: "Engineering & Advies", to: "Offshore & Maritiem", count: 15 },
  { from: "Engineering & Advies", to: "Netbeheer & Netten", count: 8 },
  { from: "Engineering & Advies", to: "Energieopwek & Levering", count: 4 },
  { from: "Engineering & Advies", to: "Installatietechniek", count: 1 },
  { from: "Engineering & Advies", to: "Engineering & Advies", count: 140 },
  { from: "Engineering & Advies", to: "Zakelijke Diensten", count: 9 },
  { from: "Engineering & Advies", to: "Overig & Innovatie", count: 1 },
  { from: "Zakelijke Diensten", to: "Olie, Gas & Raffinage", count: 17 },
  { from: "Zakelijke Diensten", to: "Offshore & Maritiem", count: 16 },
  { from: "Zakelijke Diensten", to: "Netbeheer & Netten", count: 16 },
  { from: "Zakelijke Diensten", to: "Energieopwek & Levering", count: 15 },
  { from: "Zakelijke Diensten", to: "Installatietechniek", count: 15 },
  { from: "Zakelijke Diensten", to: "Zakelijke Diensten", count: 231 },
  { from: "Zakelijke Diensten", to: "Overig & Innovatie", count: 10 },
  { from: "Overig & Innovatie", to: "Olie, Gas & Raffinage", count: 11 },
  { from: "Overig & Innovatie", to: "Offshore & Maritiem", count: 19 },
  { from: "Overig & Innovatie", to: "Netbeheer & Netten", count: 28 },
  { from: "Overig & Innovatie", to: "Energieopwek & Levering", count: 40 },
  { from: "Overig & Innovatie", to: "Installatietechniek", count: 21 },
  { from: "Overig & Innovatie", to: "Engineering & Advies", count: 10 },
  { from: "Overig & Innovatie", to: "Zakelijke Diensten", count: 23 },
  { from: "Overig & Innovatie", to: "Overig & Innovatie", count: 835 },
];

const SECTORS = [
  "Energieopwek & Levering",
  "Netbeheer & Netten",
  "Installatietechniek",
  "Offshore & Maritiem",
  "Olie, Gas & Raffinage",
  "Engineering & Advies",
  "Zakelijke Diensten",
  "Overig & Innovatie",
];

export const SectorMobilityFlowChart: React.FC<SectorMobilityFlowChartProps> = ({
  data,
  theme = "light",
}) => {
  const [selectedSector, setSelectedSector] = useState<string | null>(null);

  const positiveColor = resolveChartColor(CHART_TOKENS.mobilityBalance.positive, theme);
  const negativeColor = resolveChartColor(CHART_TOKENS.mobilityBalance.negative, theme);

  const transitions =
    data && data.transitions && data.transitions.length > 0
      ? data.transitions
      : RAW_TRANSITIONS;

  const items: SectorBalanceItem[] = useMemo(
    () =>
      SECTORS.map((sec) => {
        const inTransitions = transitions.filter((t) => t.to === sec && t.from !== sec);
        const outTransitions = transitions.filter((t) => t.from === sec && t.to !== sec);
        const retainedItem = transitions.find((t) => t.from === sec && t.to === sec);

        const inCount = inTransitions.reduce((sum, t) => sum + t.count, 0);
        const outCount = outTransitions.reduce((sum, t) => sum + t.count, 0);
        const retained = retainedItem ? retainedItem.count : 0;
        const saldo = inCount - outCount;

        const topSources = [...inTransitions]
          .sort((a, b) => b.count - a.count)
          .slice(0, 3)
          .map((t) => ({ sector: t.from, count: t.count }));

        const topDestinations = [...outTransitions]
          .sort((a, b) => b.count - a.count)
          .slice(0, 3)
          .map((t) => ({ sector: t.to, count: t.count }));

        const themed = CHART_TOKENS.sectorMobility[sec];
        const color = themed
          ? resolveChartColor(themed, theme)
          : theme === "dark"
          ? "#818cf8"
          : "#021c4d";

        return {
          sector: sec,
          inCount,
          outCount,
          saldo,
          retained,
          total2018: retained + outCount,
          total2026: retained + inCount,
          color,
          topSources,
          topDestinations,
        };
      }).sort((a, b) => b.saldo - a.saldo),
    [transitions, theme]
  );

  const maxAbs = Math.max(...items.map((i) => Math.abs(i.saldo)), 80);
  const axisBound = Math.ceil((maxAbs * 1.15) / 20) * 20;

  const activeItem = selectedSector
    ? items.find((i) => i.sector === selectedSector) ?? null
    : null;

  const chartConfig: ChartConfig = {
    saldo: { label: "Netto saldo" },
  };

  return (
    <div className="flex flex-col h-full">
      {/* Header Info */}
      <ChartHeaderBar
        left={
          <div className="flex flex-wrap items-center gap-3">
            <ChartLegendItem color={positiveColor} theme={theme} label="Netto instroom (+)" />
            <ChartLegendItem color={negativeColor} theme={theme} label="Netto uitstroom (-)" />
          </div>
        }
        right={
          <span className="text-[10px] font-bold text-slate-500 dark:text-slate-300 rounded-md bg-black/[0.05] dark:bg-white/10 px-2 py-0.5">
            467 overstappers &bull; 3.370 profs
          </span>
        }
      />

      {/* Diverging Horizontal Recharts BarChart (click any row to inspect flows) */}
      <div className="flex-1 min-h-[250px] h-[255px] w-full">
        <ChartContainer config={chartConfig} theme={theme} className="h-full w-full">
          <BarChart
            data={items}
            layout="vertical"
            margin={{ top: 4, right: 20, left: 6, bottom: 2 }}
            onClick={(chartState) => {
              const label = chartState?.activeLabel;
              if (typeof label === "string") {
                setSelectedSector((prev) => (prev === label ? null : label));
              }
            }}
            className="cursor-pointer"
          >
            <CartesianGrid horizontal={false} strokeDasharray="3 3" />
            <XAxis
              type="number"
              domain={[-axisBound, axisBound]}
              tickLine={false}
              axisLine={false}
              tick={{ fontSize: 10 }}
              tickFormatter={(v: number) => (v > 0 ? `+${v}` : String(v))}
            />
            <YAxis
              type="category"
              dataKey="sector"
              tickLine={false}
              axisLine={false}
              width={142}
              tick={{ fontSize: 11, fontWeight: 600 }}
            />
            <ReferenceLine
              x={0}
              stroke={theme === "dark" ? "rgba(255,255,255,0.28)" : "rgba(15,23,42,0.25)"}
              strokeWidth={1.5}
            />
            <ChartTooltip
              cursor={{
                fill: theme === "dark" ? "rgba(255,255,255,0.05)" : "rgba(2, 28, 77,0.04)",
              }}
              content={
                <ChartTooltipContent
                  hideIndicator
                  valueFormatter={(value, _name, item) => {
                    const num = Number(value);
                    const row = item.payload as unknown as SectorBalanceItem | undefined;
                    return `${num >= 0 ? `+${num}` : num} netto${
                      row ? ` (+${row.inCount} in / -${row.outCount} uit)` : ""
                    }`;
                  }}
                  footer={(payload) => {
                    const row = payload[0]?.payload as unknown as SectorBalanceItem | undefined;
                    if (!row) return null;
                    return (
                      <span>
                        {row.retained.toLocaleString("nl-NL")} blijvers ({row.total2018} in 2018
                        &rarr; {row.total2026} in 2026) &bull; klik voor detail
                      </span>
                    );
                  }}
                />
              }
            />
            <Bar dataKey="saldo" name="Netto balans" barSize={12} radius={4}>
              {items.map((item) => {
                const isSelected = selectedSector === item.sector;
                const fill = item.saldo >= 0 ? positiveColor : negativeColor;
                const opacity = selectedSector && !isSelected ? 0.35 : 1;
                return (
                  <Cell
                    key={item.sector}
                    fill={fill}
                    fillOpacity={opacity}
                  />
                );
              })}
            </Bar>
          </BarChart>
        </ChartContainer>
      </div>

      {/* Dynamic Clickable Flow Detail Panel or Default Insight */}
      <ChartInsightBox>
        {activeItem ? (
          <div className="space-y-2">
            <div className="flex items-center justify-between text-[11px]">
              <span className="font-bold text-slate-800 dark:text-white flex items-center gap-1.5">
                <span
                  className="h-2.5 w-2.5 rounded-full shrink-0"
                  style={{ backgroundColor: activeItem.color }}
                />
                <span>
                  {activeItem.sector}: {activeItem.retained} blijvers ({activeItem.total2018} in
                  2018 &rarr; {activeItem.total2026} in 2026)
                </span>
              </span>
              <button
                type="button"
                onClick={() => setSelectedSector(null)}
                className="text-[10px] font-semibold text-slate-400 hover:text-slate-700 dark:hover:text-white cursor-pointer"
              >
                Sluit &times;
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px]">
              <div className="p-2 rounded-lg bg-emerald-500/10 border border-emerald-500/15">
                <span className="font-bold text-emerald-800 dark:text-emerald-300 block mb-1">
                  Top instroombronnen (+{activeItem.inCount}):
                </span>
                <ul className="space-y-0.5 text-slate-600 dark:text-slate-300 text-[10px]">
                  {activeItem.topSources.map((s) => (
                    <li key={s.sector} className="flex justify-between">
                      <span className="truncate pr-1">{s.sector}</span>
                      <strong>+{s.count}</strong>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="p-2 rounded-lg bg-rose-500/10 border border-rose-500/15">
                <span className="font-bold text-rose-800 dark:text-rose-300 block mb-1">
                  Top uitstroombestemmingen (-{activeItem.outCount}):
                </span>
                <ul className="space-y-0.5 text-slate-600 dark:text-slate-300 text-[10px]">
                  {activeItem.topDestinations.map((d) => (
                    <li key={d.sector} className="flex justify-between">
                      <span className="truncate pr-1">{d.sector}</span>
                      <strong>-{d.count}</strong>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        ) : (
          <div className="flex items-center justify-between gap-2 text-slate-500 dark:text-slate-400 text-[11px]">
            <span>Klik op een sectorbalk voor toeleverende en ontvangende deelsectoren</span>
            <span className="font-medium text-emerald-600 dark:text-emerald-400 shrink-0">
              Energieopwek (+62) &amp; Netbeheer (+60) sterkste aantrekkers
            </span>
          </div>
        )}
      </ChartInsightBox>

      {/* Footer Provenance */}
      <ChartFooter
        left={
          <>
            Periode: <strong>2018 – 2026</strong>
          </>
        }
        right="Bron: Longitudinaal cohort van 3.370 professionals"
      />
    </div>
  );
};
