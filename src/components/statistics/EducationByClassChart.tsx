import React, { useState } from "react";
import type { EducationByClassRow } from "../../types/ecosystem";
import { CHART_TOKENS, type ChartTheme } from "@/lib/chartTokens";
import { SegmentedControl } from "@/components/ui/segmented-control";
import {
  CategoryBar,
  ChartFooter,
  ChartHeaderBar,
  ChartLegendItem,
  type CategoryBarSegment,
} from "@/components/charts";

interface EducationByClassChartProps {
  data: EducationByClassRow[];
  theme?: ChartTheme;
}

export const EducationByClassChart: React.FC<EducationByClassChartProps> = ({
  data,
  theme = "light",
}) => {
  const [hoveredLevel, setHoveredLevel] = useState<string | null>(null);
  const [scaleMode, setScaleMode] = useState<"volume" | "share">("volume");

  const maxTotal = Math.max(...data.map((d) => d.total), 1);
  const cls = CHART_TOKENS.energyClasses;

  return (
    <div className="flex flex-col h-full">
      {/* Unified Legend + Volume / 100% Scale Toggle */}
      <ChartHeaderBar
        left={
          <div className="flex flex-wrap items-center gap-3.5">
            <ChartLegendItem color={cls.enabling} theme={theme} label={cls.enabling.label} />
            <ChartLegendItem color={cls.transition} theme={theme} label={cls.transition.label} />
            <ChartLegendItem color={cls.both} theme={theme} label={cls.both.label} />
            <ChartLegendItem color={cls.fossil} theme={theme} label={cls.fossil.label} />
          </div>
        }
        right={
          <div className="flex items-center gap-3">
            <span className="text-[10px] font-semibold text-slate-400 hidden sm:inline">
              WO &amp; HBO domineren
            </span>
            <SegmentedControl
              ariaLabel="Schaalweergave opleidingsniveau"
              size="xs"
              layout="fit"
              variant="subtle"
              options={[
                { id: "volume" as const, label: "Volume" },
                { id: "share" as const, label: "100%" },
              ]}
              value={scaleMode}
              onChange={setScaleMode}
            />
          </div>
        }
      />

      {/* Crisp Apple Storage-style Rows */}
      <div className="space-y-2 flex-1 overflow-y-auto pr-1">
        {data.map((row) => {
          const safeTotal = Math.max(1, row.total);
          const enablingPct = Math.round((row.enabling / safeTotal) * 100);
          const transitionPct = Math.round((row.transition / safeTotal) * 100);
          const bothPct = Math.round((row.both / safeTotal) * 100);
          const fossilPct = Math.round((row.fossil / safeTotal) * 100);
          const fillWidthPct = scaleMode === "share" ? 100 : (row.total / maxTotal) * 100;
          const isHovered = hoveredLevel === row.level;

          const segments: CategoryBarSegment[] = [
            { key: "enabling", label: cls.enabling.label, value: row.enabling, color: cls.enabling },
            {
              key: "transition",
              label: cls.transition.label,
              value: row.transition,
              color: cls.transition,
            },
            { key: "both", label: cls.both.label, value: row.both, color: cls.both },
            { key: "fossil", label: cls.fossil.label, value: row.fossil, color: cls.fossil },
          ];

          const breakdown = [
            {
              label: cls.enabling.label,
              count: row.enabling,
              pct: enablingPct,
              color: theme === "dark" ? cls.enabling.dark : cls.enabling.light,
            },
            {
              label: cls.transition.label,
              count: row.transition,
              pct: transitionPct,
              color: theme === "dark" ? cls.transition.dark : cls.transition.light,
            },
            {
              label: cls.both.label,
              count: row.both,
              pct: bothPct,
              color: theme === "dark" ? cls.both.dark : cls.both.light,
            },
            {
              label: cls.fossil.label,
              count: row.fossil,
              pct: fossilPct,
              color: theme === "dark" ? cls.fossil.dark : cls.fossil.light,
            },
          ];

          return (
            <div
              key={row.level}
              onMouseEnter={() => setHoveredLevel(row.level)}
              onMouseLeave={() => setHoveredLevel(null)}
              className={`p-2 rounded-xl transition-colors cursor-default ${
                isHovered ? "bg-slate-100/80 dark:bg-white/[0.06]" : ""
              }`}
            >
              <div className="flex items-center justify-between text-xs font-ui mb-1.5">
                <div className="flex items-center gap-2">
                  <span className="font-bold text-slate-900 dark:text-white">
                    {row.level}
                  </span>
                  <span className="text-[11px] text-slate-400 tabular-nums">
                    ({row.share}% van cohort)
                  </span>
                </div>
                <span className="text-xs font-mono font-bold text-slate-700 dark:text-slate-300 tabular-nums">
                  {row.total.toLocaleString("nl-NL")} professionals
                </span>
              </div>

              <CategoryBar
                segments={segments}
                fillWidthPct={fillWidthPct}
                theme={theme}
                tooltip={
                  <div className="space-y-1 text-[11px]">
                    <div className="font-bold text-slate-100 mb-1">
                      {row.level} ({row.total.toLocaleString("nl-NL")} professionals)
                    </div>
                    {breakdown.map((b) => (
                      <div key={b.label} className="flex items-center justify-between gap-4">
                        <span className="flex items-center gap-1.5 text-slate-200">
                          <span
                            className="h-2 w-2 rounded-full border border-white/30"
                            style={{ backgroundColor: b.color }}
                          />
                          <span>{b.label}</span>
                        </span>
                        <span className="font-mono font-bold text-sky-200 tabular-nums">
                          {b.count.toLocaleString("nl-NL")} ({b.pct}%)
                        </span>
                      </div>
                    ))}
                  </div>
                }
              />
            </div>
          );
        })}
      </div>

      {/* Footer Insight */}
      <ChartFooter
        left={
          <span className="text-sain-navy dark:text-amber-400 font-medium">
            MBO is voor 50,4% actief in Enabling (netbeheer &amp; installatie)
          </span>
        }
        right="Niveau o.b.v. hoogste voltooide opleiding"
      />
    </div>
  );
};
