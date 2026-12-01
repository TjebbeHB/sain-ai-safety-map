import React, { useMemo, useState } from "react";
import type { LongitudinalCohortData } from "@/types/ecosystem";
import {
  CHART_TOKENS,
  liftColorForTheme,
  resolveChartColor,
  type ChartTheme,
  type ThemedColor,
} from "@/lib/chartTokens";
import {
  BarListBar,
  ChartFooter,
  ChartHeaderBar,
  ChartInsightBox,
} from "@/components/charts";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { cn } from "@/lib/utils";

interface LongitudinalArchetypesChartProps {
  data?: LongitudinalCohortData;
  theme?: ChartTheme;
}

type CohortViewMode = "archetypes" | "2018" | "2022" | "2026";
type ClassEvolutionKey = "enabling" | "transition" | "fossil" | "both" | "external";

interface YearClassMeta {
  key: ClassEvolutionKey;
  label: string;
  color: ThemedColor;
  desc: string;
}

const EXTERNAL_COLOR: ThemedColor = { light: "#64748b", dark: "#94a3b8" };

const YEAR_CLASS_META: YearClassMeta[] = [
  {
    key: "enabling",
    label: "Enabling (netten, advies & techniek)",
    color: CHART_TOKENS.energyClasses.enabling,
    desc: "Organisaties in netbeheer, engineering, installatietechniek en beleidsondersteuning die de energietransitie mogelijk maken.",
  },
  {
    key: "transition",
    label: "Transitie (hernieuwbaar & schoon)",
    color: CHART_TOKENS.energyClasses.transition,
    desc: "Organisaties gericht op duurzame opwekking, waterstof, warmte, batterijopslag en circulaire energieoplossingen.",
  },
  {
    key: "fossil",
    label: "Fossiel & conventioneel",
    color: CHART_TOKENS.energyClasses.fossil,
    desc: "Traditionele olie-, gas- en raffinagebedrijven binnen het Zuid-Hollandse energiecluster.",
  },
  {
    key: "both",
    label: "Hybride (fossiel + transitie)",
    color: CHART_TOKENS.energyClasses.both,
    desc: "Grote energie- en maritieme spelers die zowel conventionele als hernieuwbare activiteiten combineren.",
  },
  {
    key: "external",
    label: "Buiten energiesector / Overig",
    color: EXTERNAL_COLOR,
    desc: "Professionals uit dit vaste cohort die in dit peiljaar (nog) buiten het energiecluster of in een aanpalende sector werkten.",
  },
];

export const LongitudinalArchetypesChart: React.FC<LongitudinalArchetypesChartProps> = ({
  data,
  theme = "light",
}) => {
  const [activeView, setActiveView] = useState<CohortViewMode>("archetypes");
  const [selectedArchetypeId, setSelectedArchetypeId] = useState<string | null>("recent_entry");
  const [selectedClassKey, setSelectedClassKey] = useState<ClassEvolutionKey | null>(null);

  const selectedYearNum = activeView === "archetypes" ? null : Number(activeView);

  const base2018Row = useMemo(
    () => data?.classEvolution?.find((c) => c.year === 2018) ?? null,
    [data]
  );

  const activeYearRow = useMemo(
    () =>
      selectedYearNum !== null
        ? data?.classEvolution?.find((c) => c.year === selectedYearNum) ?? null
        : null,
    [data, selectedYearNum]
  );

  const activeStatusRow = useMemo(
    () =>
      selectedYearNum !== null
        ? data?.yearlyStatus?.find((y) => y.year === selectedYearNum) ?? null
        : null,
    [data, selectedYearNum]
  );

  // Use a common max across all 3 years so clicking 2018 → 2022 → 2026 shows real bar growth
  const maxClassCountAcrossYears = useMemo(() => {
    if (!data?.classEvolution || data.classEvolution.length === 0) return 1;
    let maxVal = 1;
    for (const row of data.classEvolution) {
      maxVal = Math.max(
        maxVal,
        row.enabling,
        row.transition,
        row.fossil,
        row.both,
        row.external
      );
    }
    return maxVal;
  }, [data]);

  if (!data) return null;

  const total = data.totalCohort;
  const activeArchetype = selectedArchetypeId
    ? data.archetypes.find((a) => a.id === selectedArchetypeId)
    : null;
  const maxShare = Math.max(...data.archetypes.map((a) => a.share), 1);

  const handleToggleYear = (year: number) => {
    const yearKey = String(year) as CohortViewMode;
    setSelectedClassKey(null);
    setActiveView((prev) => (prev === yearKey ? "archetypes" : yearKey));
  };

  const activeYearClasses =
    activeYearRow !== null
      ? YEAR_CLASS_META.map((meta) => {
          const count = activeYearRow[meta.key] ?? 0;
          const baseCount = base2018Row ? base2018Row[meta.key] ?? 0 : count;
          const deltaVs2018 = count - baseCount;
          const share = Math.round((count / Math.max(1, total)) * 1000) / 10;
          return {
            ...meta,
            count,
            share,
            deltaVs2018,
            resolvedColor: resolveChartColor(meta.color, theme),
          };
        })
      : [];

  const activeClassDetail =
    selectedClassKey !== null
      ? activeYearClasses.find((c) => c.key === selectedClassKey) ?? null
      : null;

  const yearOptions = [
    { id: "archetypes" as CohortViewMode, label: "8-jaars trajecten" },
    ...(data.yearlyStatus || []).map((s) => ({
      id: String(s.year) as CohortViewMode,
      label: `'${String(s.year).slice(-2)}`,
    })),
  ];

  return (
    <div className="flex flex-col h-full font-ui">
      {/* 0. Compact Mode Bar (synchronized with clicking the 3 Peiljaar cards below) */}
      <ChartHeaderBar
        className="mb-2.5"
        left={
          <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
            {selectedYearNum !== null
              ? `Energieklassen in peiljaar ${selectedYearNum} (klik nogmaals voor trajecten)`
              : "Klik op een peiljaar om de verdeling van dat jaar te bekijken"}
          </span>
        }
        right={
          <SegmentedControl
            ariaLabel="Weergave cohort per peiljaar of traject"
            size="xs"
            layout="fit"
            variant="subtle"
            options={yearOptions}
            value={activeView}
            onChange={(next) => {
              setSelectedClassKey(null);
              setActiveView(next);
            }}
          />
        }
      />

      {/* 1. Interactive 3-Year Macro Timeline Capsule */}
      <div className="grid grid-cols-3 gap-2 p-2 rounded-2xl bg-slate-100/80 dark:bg-white/[0.04] border border-black/[0.06] dark:border-white/10 mb-3">
        {data.yearlyStatus.map((s, idx) => {
          const yearKey = String(s.year) as CohortViewMode;
          const isSelectedYear = activeView === yearKey;
          const isLatestDefault = activeView === "archetypes" && s.year === 2026;
          return (
            <button
              key={s.year}
              type="button"
              aria-pressed={isSelectedYear}
              onClick={() => handleToggleYear(s.year)}
              className={cn(
                "p-2 rounded-xl text-center transition-[background-color,border-color,box-shadow] duration-150 cursor-pointer border",
                isSelectedYear
                  ? "bg-white dark:bg-white/[0.14] border-[#021c4d]/45 dark:border-amber-400/50 ring-1 ring-[#021c4d]/20 dark:ring-amber-400/25 shadow-sm"
                  : isLatestDefault
                  ? "bg-white/75 dark:bg-white/[0.08] border-[#021c4d]/15 dark:border-white/15 hover:bg-white dark:hover:bg-white/[0.12] hover:border-[#021c4d]/35"
                  : "bg-transparent border-transparent hover:bg-white/70 dark:hover:bg-white/[0.08] hover:border-black/[0.08] dark:hover:border-white/[0.12]"
              )}
              title={`Klik om de samenstelling van peiljaar ${s.year} te bekijken`}
            >
              <div className="flex items-center justify-center gap-1.5 text-[10.5px] font-bold text-slate-500 dark:text-slate-400">
                <span className={isSelectedYear ? "text-[#021c4d] dark:text-amber-400" : ""}>
                  Peiljaar {s.year}
                </span>
                {idx > 0 && (
                  <span className="text-emerald-600 dark:text-emerald-400 font-mono text-[9.5px]">
                    +{idx === 1 ? "28%" : "46%"}
                  </span>
                )}
              </div>
              <div className="font-heading font-bold text-base sm:text-lg text-slate-900 dark:text-white leading-tight mt-0.5 tabular-nums">
                {s.energyCount.toLocaleString("nl-NL")}
              </div>
              <div className="text-[10px] text-slate-500 dark:text-slate-400 tabular-nums">
                {s.share}% actief in energie
              </div>
            </button>
          );
        })}
      </div>

      {/* 2. Interactive List: Either 8-Year Archetypes OR Selected Peiljaar Class Breakdown */}
      {selectedYearNum === null ? (
        <div className="space-y-2 flex-1 overflow-y-auto pr-1">
          {data.archetypes.map((item) => {
            const isSelected = selectedArchetypeId === item.id;
            const liftedColor = liftColorForTheme(item.color, theme);
            const barPercent = (item.share / maxShare) * 100;

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setSelectedArchetypeId(isSelected ? null : item.id)}
                className={cn(
                  "w-full text-left p-2.5 rounded-xl border transition-colors duration-150 cursor-pointer",
                  isSelected
                    ? "bg-[#021c4d]/[0.06] dark:bg-white/[0.1] border-[#021c4d]/35 dark:border-amber-400/40 shadow-xs"
                    : "bg-white/75 dark:bg-white/[0.04] border-black/[0.06] dark:border-white/[0.08] hover:border-black/15 dark:hover:border-white/20"
                )}
              >
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      className="w-2.5 h-2.5 rounded-full shrink-0 border border-black/10 dark:border-white/20"
                      style={{ backgroundColor: liftedColor }}
                    />
                    <span className="font-semibold text-xs text-slate-800 dark:text-slate-200 truncate">
                      {item.label}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 shrink-0 tabular-nums">
                    <span className="font-heading font-bold text-xs text-slate-900 dark:text-white">
                      {item.count.toLocaleString("nl-NL")}
                    </span>
                    <span className="text-[10.5px] font-mono text-slate-500 dark:text-slate-400 w-12 text-right">
                      {item.share}%
                    </span>
                  </div>
                </div>

                <BarListBar
                  percent={barPercent}
                  color={liftedColor}
                  theme={theme}
                  tooltip={
                    <span>
                      <strong>{item.label}</strong>: {item.count.toLocaleString("nl-NL")} professionals ({item.share}%)
                    </span>
                  }
                />
              </button>
            );
          })}
        </div>
      ) : (
        <div className="space-y-2 flex-1 overflow-y-auto pr-1">
          {activeYearClasses.map((cls) => {
            const isSelected = selectedClassKey === cls.key;
            const barPercent = (cls.count / maxClassCountAcrossYears) * 100;
            const showDelta = selectedYearNum > 2018 && cls.deltaVs2018 !== 0;

            return (
              <button
                key={cls.key}
                type="button"
                onClick={() => setSelectedClassKey(isSelected ? null : cls.key)}
                className={cn(
                  "w-full text-left p-2.5 rounded-xl border transition-colors duration-150 cursor-pointer",
                  isSelected
                    ? "bg-[#021c4d]/[0.06] dark:bg-white/[0.1] border-[#021c4d]/35 dark:border-amber-400/40 shadow-xs"
                    : "bg-white/75 dark:bg-white/[0.04] border-black/[0.06] dark:border-white/[0.08] hover:border-black/15 dark:hover:border-white/20"
                )}
              >
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      className="w-2.5 h-2.5 rounded-full shrink-0 border border-black/10 dark:border-white/20"
                      style={{ backgroundColor: cls.resolvedColor }}
                    />
                    <span className="font-semibold text-xs text-slate-800 dark:text-slate-200 truncate">
                      {cls.label}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 shrink-0 tabular-nums">
                    {showDelta && (
                      <span
                        className={cn(
                          "text-[10px] font-mono font-semibold",
                          cls.key === "external"
                            ? cls.deltaVs2018 < 0
                              ? "text-emerald-600 dark:text-emerald-400"
                              : "text-slate-400"
                            : cls.deltaVs2018 > 0
                            ? "text-emerald-600 dark:text-emerald-400"
                            : "text-rose-600 dark:text-rose-400"
                        )}
                        title="Verschil t.o.v. peiljaar 2018"
                      >
                        {cls.deltaVs2018 > 0 ? `+${cls.deltaVs2018.toLocaleString("nl-NL")}` : cls.deltaVs2018.toLocaleString("nl-NL")}
                      </span>
                    )}
                    <span className="font-heading font-bold text-xs text-slate-900 dark:text-white">
                      {cls.count.toLocaleString("nl-NL")}
                    </span>
                    <span className="text-[10.5px] font-mono text-slate-500 dark:text-slate-400 w-12 text-right">
                      {cls.share}%
                    </span>
                  </div>
                </div>

                <BarListBar
                  percent={barPercent}
                  color={cls.color}
                  theme={theme}
                  tooltip={
                    <span>
                      <strong>{cls.label} ({selectedYearNum})</strong>:{" "}
                      {cls.count.toLocaleString("nl-NL")} professionals ({cls.share}% van cohort)
                    </span>
                  }
                />
              </button>
            );
          })}
        </div>
      )}

      {/* 3. Deep-Dive Insight Box (stable min-height) */}
      <ChartInsightBox className="min-h-[62px] flex flex-col justify-center">
        {selectedYearNum !== null ? (
          activeClassDetail ? (
            <div>
              <div className="flex items-center justify-between text-[11px] mb-1 gap-2">
                <span className="font-bold text-[#021c4d] dark:text-amber-400 truncate">
                  {activeClassDetail.label} — Peiljaar {selectedYearNum}
                </span>
                <span className="text-slate-500 dark:text-slate-400 text-[10.5px] font-mono shrink-0 tabular-nums">
                  {activeClassDetail.count.toLocaleString("nl-NL")} ({activeClassDetail.share}%)
                </span>
              </div>
              <p className="text-[11px] text-slate-600 dark:text-slate-300 leading-relaxed">
                {activeClassDetail.desc}
              </p>
            </div>
          ) : activeStatusRow ? (
            <div>
              <div className="flex items-center justify-between text-[11px] mb-1 gap-2">
                <span className="font-bold text-[#021c4d] dark:text-amber-400">
                  Peiljaar {selectedYearNum}: {activeStatusRow.energyCount.toLocaleString("nl-NL")} actief in energie ({activeStatusRow.share}%)
                </span>
                <span className="text-slate-500 dark:text-slate-400 text-[10px] font-mono shrink-0 tabular-nums">
                  {activeStatusRow.nonEnergyCount.toLocaleString("nl-NL")} buiten energie
                </span>
              </div>
              <p className="text-[11px] text-slate-600 dark:text-slate-300 leading-relaxed">
                {selectedYearNum === 2018
                  ? "Startmeting van het vaste cohort: 41,7% werkte toen al binnen het Zuid-Hollandse energiecluster; ruim de helft stroomde later in."
                  : selectedYearNum === 2022
                  ? "Tussenmeting: +867 netto instroom t.o.v. 2018 (+28%), gedreven door groei in Enabling (+570) en Transitie (+410)."
                  : "Actuele stand 2026: 78,4% van het vaste cohort is actief in energie (+2.664 t.o.v. 2018); de groep buiten energie daalde van 3.518 naar 347."}
              </p>
            </div>
          ) : null
        ) : activeArchetype ? (
          <div>
            <div className="flex items-center justify-between text-[11px] mb-1">
              <span className="font-bold text-[#021c4d] dark:text-amber-400">
                {activeArchetype.label} ({activeArchetype.count.toLocaleString("nl-NL")} professionals)
              </span>
              <span className="text-slate-400 text-[10px] tabular-nums">
                {activeArchetype.share}% van cohort
              </span>
            </div>
            <p className="text-[11px] text-slate-600 dark:text-slate-300 leading-relaxed">
              {activeArchetype.desc}
            </p>
          </div>
        ) : (
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 text-[11px] gap-2">
            <span>Klik op een peiljaar of loopbaan-archetype voor analyse en beleidsduiding</span>
            <span className="font-medium text-emerald-600 dark:text-emerald-400 tabular-nums shrink-0">
              Netto aanwas: +{data.nettoGrowth.toLocaleString("nl-NL")} (+{data.nettoGrowthPct}%)
            </span>
          </div>
        )}
      </ChartInsightBox>

      {/* Footer Provenance */}
      <ChartFooter
        left={
          <>
            Longitudinaal cohort: <strong>{total.toLocaleString("nl-NL")} professionals</strong> (2018 → 2022 → 2026)
          </>
        }
        right={
          <>
            Totale uitstroom: <strong>&lt; 0,5%</strong> (zeer hoge retentie)
          </>
        }
      />
    </div>
  );
};
