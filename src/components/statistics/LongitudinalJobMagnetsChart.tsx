import React, { useState, useMemo } from "react";
import type { LongitudinalCohortData, LongitudinalJobMagnet, Organization } from "@/types/ecosystem";
import { buildOrgLookupMaps, resolveCanonicalOrganization } from "@/lib/orgResolver";
import { SquareArrowRightUpBoldIcon, ArrowRightBoldIcon } from "../icons";
import { CHART_TOKENS, resolveChartColor, type ChartTheme } from "@/lib/chartTokens";
import { SegmentedControl } from "@/components/ui/segmented-control";
import {
  ChartFooter,
  ChartHeaderBar,
  ChartInsightBox,
  ChartLegendItem,
} from "@/components/charts";
import { cn } from "@/lib/utils";

interface LongitudinalJobMagnetsChartProps {
  data?: LongitudinalCohortData;
  allOrganizations?: Organization[];
  onSelectOrganization?: (org: Organization) => void;
  rankingType?: "absolute" | "percentage";
  theme?: ChartTheme;
}

const DEFAULT_NEWCOMERS: LongitudinalJobMagnet[] = [
  {
    name: "NEM Energy",
    founded: 2019,
    count2018: 0,
    count2022: 0,
    count2026: 27,
    growth: 27,
    growthPct: 100.0,
    city: "Zoeterwoude",
    profile: "nieuwkomer",
    characteristic: "Snelste nieuwkomer (+27 professionals in energieopwek & stoomketels)",
    matchedOrgId: "ECO-NEMENERGY",
  },
  {
    name: "Siemens Energy",
    founded: 2020,
    count2018: 9,
    count2022: 21,
    count2026: 15,
    growth: 6,
    growthPct: 66.7,
    city: "Zoeterwoude",
    profile: "nieuwkomer",
    characteristic: "Beursgenoteerde spin-off (opgericht 2020, energietransitie & turbines)",
    matchedOrgId: "ECO-SIEMENSENERGY",
  },
  {
    name: "ABB E-mobility",
    founded: 2020,
    count2018: 0,
    count2022: 7,
    count2026: 10,
    growth: 10,
    growthPct: 100.0,
    city: "Delft",
    profile: "nieuwkomer",
    characteristic: "Verzelfstandigde EV-laadinfrastructuur R&D campus TU Delft",
    matchedOrgId: "ECO-ABBEMOBILITY",
  },
  {
    name: "Bosch Building Technologies Europe",
    founded: 2020,
    count2018: 0,
    count2022: 0,
    count2026: 10,
    growth: 10,
    growthPct: 100.0,
    city: "Rotterdam",
    profile: "nieuwkomer",
    characteristic: "Nieuwe energie- & gebouwentechnologie divisie",
    matchedOrgId: "NK-0025",
  },
  {
    name: "Evos",
    founded: 2019,
    count2018: 1,
    count2022: 3,
    count2026: 8,
    growth: 7,
    growthPct: 700.0,
    city: "Rotterdam",
    profile: "nieuwkomer",
    characteristic: "Opgericht in 2019 als duurzame vloeibare energiedragers terminal",
    matchedOrgId: "ECO-EVOS",
  },
  {
    name: "DeWarmte",
    founded: 2019,
    count2018: 0,
    count2022: 1,
    count2026: 7,
    growth: 7,
    growthPct: 100.0,
    city: "Den Haag",
    profile: "nieuwkomer",
    characteristic: "Delftse scale-up (opgericht 2019, warmteterugwinning & warmtepompen)",
    matchedOrgId: "ECO-DEWARMTE",
  },
  {
    name: "ONYX Power",
    founded: 2019,
    count2018: 1,
    count2022: 3,
    count2026: 7,
    growth: 6,
    growthPct: 600.0,
    city: "Rotterdam",
    profile: "nieuwkomer",
    characteristic: "Opgericht in 2019 (energieproductie & decarbonisatie Rotterdam)",
    matchedOrgId: "NK-0051",
  },
  {
    name: "Gradyent",
    founded: 2019,
    count2018: 0,
    count2022: 5,
    count2026: 7,
    growth: 7,
    growthPct: 100.0,
    city: "Rotterdam",
    profile: "nieuwkomer",
    characteristic: "Digital twin & AI voor stadsverwarming (Rotterdam)",
    matchedOrgId: "ECO-GRADYENT",
  },
  {
    name: "Everllence",
    founded: 2025,
    count2018: 0,
    count2022: 0,
    count2026: 6,
    growth: 6,
    growthPct: 100.0,
    city: "Rotterdam",
    profile: "nieuwkomer",
    characteristic: "Nieuw opgericht in 2025 (cleantech engineering)",
    matchedOrgId: "NK-0046",
  },
  {
    name: "Battolyser Systems",
    founded: 2020,
    count2018: 0,
    count2022: 0,
    count2026: 6,
    growth: 6,
    growthPct: 100.0,
    city: "Schiedam",
    profile: "nieuwkomer",
    characteristic: "Waterstof-electrolyser & batterijopslag fabriek Schiedam",
    matchedOrgId: "ECO-BATTOLYSER",
  },
  {
    name: "Steeds advies B.V.",
    founded: 2021,
    count2018: 2,
    count2022: 5,
    count2026: 5,
    growth: 3,
    growthPct: 150.0,
    city: "Delft",
    profile: "nieuwkomer",
    characteristic: "Opgericht 2021 (duurzaamheidsadvies & energieprestatie)",
    matchedOrgId: "ECO-STEEDSADVIES",
  },
  {
    name: "QphoX",
    founded: 2021,
    count2018: 0,
    count2022: 2,
    count2026: 5,
    growth: 5,
    growthPct: 100.0,
    city: "Delft",
    profile: "nieuwkomer",
    characteristic: "Quantum/fotonica hardware spin-off TU Delft (opgericht 2021)",
    matchedOrgId: "ECO-QPHOX",
  },
  {
    name: "Tenaz Energy",
    founded: 2021,
    count2018: 0,
    count2022: 0,
    count2026: 4,
    growth: 4,
    growthPct: 100.0,
    city: "Rotterdam",
    profile: "nieuwkomer",
    characteristic: "Opgericht 2021 (overname offshore gas/energie-assets)",
    matchedOrgId: "NK-0218",
  },
  {
    name: "NetVerder",
    founded: 2019,
    count2018: 0,
    count2022: 1,
    count2026: 4,
    growth: 4,
    growthPct: 100.0,
    city: "Rotterdam",
    profile: "nieuwkomer",
    characteristic: "Opgericht 2019 als dochteronderneming Stedin voor open netten",
    matchedOrgId: "NK-0064",
  },
  {
    name: "ROCSYS",
    founded: 2019,
    count2018: 0,
    count2022: 3,
    count2026: 4,
    growth: 4,
    growthPct: 100.0,
    city: "Rijswijk",
    profile: "nieuwkomer",
    characteristic: "Autonomous EV fast-charging robotics (Rijswijk/Delft)",
    matchedOrgId: "ECO-ROCSYS",
  },
  {
    name: "Flying Fish",
    founded: 2018,
    count2018: 2,
    count2022: 3,
    count2026: 4,
    growth: 2,
    growthPct: 100.0,
    city: "Delft",
    profile: "nieuwkomer",
    characteristic: "Elektrische & hydrofoil maritieme aandrijvingen Delft",
    matchedOrgId: "ECO-FLYINGFISH",
  },
];

export const LongitudinalJobMagnetsChart: React.FC<LongitudinalJobMagnetsChartProps> = ({
  data,
  allOrganizations = [],
  onSelectOrganization,
  rankingType = "absolute",
  theme = "light",
}) => {
  const [filterProfile, setFilterProfile] = useState<"all" | "magnets" | "newcomers">("all");
  const [viewMode, setViewMode] = useState<"growth" | "timeline">("growth");
  const [selectedEmployer, setSelectedEmployer] = useState<LongitudinalJobMagnet | null>(null);

  const rawMagnets = data?.jobMagnets || [];
  const rawNewcomers = data?.newcomers || DEFAULT_NEWCOMERS;

  const orgLookup = useMemo(() => buildOrgLookupMaps(allOrganizations), [allOrganizations]);

  const allUniqueEmployers = useMemo(() => {
    const map = new Map<string, LongitudinalJobMagnet>();
    for (const item of [...rawMagnets, ...rawNewcomers]) {
      const existing = map.get(item.name);
      if (!existing || item.count2026 > existing.count2026) {
        map.set(item.name, item);
      }
    }
    return Array.from(map.values());
  }, [rawMagnets, rawNewcomers]);

  const handleOpenOrg = (emp: LongitudinalJobMagnet) => {
    if (!onSelectOrganization) return;
    const resolved = resolveCanonicalOrganization(
      {
        matchedOrgId: emp.matchedOrgId,
        id: emp.matchedOrgId || `ORG-MAGNET-${emp.name.replace(/[^a-zA-Z0-9]/g, "-")}`,
        name: emp.name,
      },
      orgLookup,
      {
        type: "corporate",
        pillar: "Cross-cutting",
        phase: emp.profile === "nieuwkomer" ? "growth" : "mature",
        city: emp.city || "Zuid-Holland",
        fteEnergyEstimate: emp.count2026,
        founded: emp.founded,
        description: `${emp.name} is een ${
          emp.profile === "nieuwkomer"
            ? "snelgroeiende nieuwkomer ontstaan na 2018"
            : "belangrijke banenmagneet"
        } in het Zuid-Hollandse energiecluster met ${emp.count2026} geregistreerde professionals in 2026 (${emp.characteristic}).`,
      },
    );
    onSelectOrganization(resolved);
  };

  const filteredList = useMemo(() => {
    let list = allUniqueEmployers;
    if (filterProfile === "magnets") {
      list = list.filter((emp) => emp.profile !== "nieuwkomer");
    } else if (filterProfile === "newcomers") {
      list = list.filter((emp) => emp.profile === "nieuwkomer");
    }

    if (rankingType === "percentage") {
      return [...list]
        .sort((a, b) => {
          // If viewing newcomers only, sort pure newcomers by absolute growth when growthPct is similar
          if (filterProfile === "newcomers") {
            if (b.growthPct !== a.growthPct) return b.growthPct - a.growthPct;
            return b.growth - a.growth;
          }
          if (b.growthPct !== a.growthPct) return b.growthPct - a.growthPct;
          return b.growth - a.growth;
        })
        .slice(0, 10);
    }

    // Default "absolute":
    return [...list]
      .sort((a, b) => {
        if (b.growth !== a.growth) return b.growth - a.growth;
        return b.growthPct - a.growthPct;
      })
      .slice(0, 10);
  }, [allUniqueEmployers, filterProfile, rankingType]);

  const maxGrowth = useMemo(() => {
    return Math.max(...filteredList.map((e) => e.growth), 1);
  }, [filteredList]);

  const maxGrowthPct = useMemo(() => {
    return Math.max(...filteredList.map((e) => e.growthPct), 100);
  }, [filteredList]);

  const maxCount2026 = useMemo(() => {
    return Math.max(...filteredList.map((e) => e.count2026), 1);
  }, [filteredList]);

  if (!data && rawNewcomers.length === 0) return null;

  return (
    <div className="flex flex-col h-full font-ui">
      {/* 1. Header Toolbar (Filter Pills & View Mode) */}
      <ChartHeaderBar
        left={
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
              Overzicht:
            </span>
            <SegmentedControl
              ariaLabel="Werkgeversprofiel filter"
              size="xs"
              variant="subtle"
              value={filterProfile}
              onChange={setFilterProfile}
              options={[
                {
                  id: "all" as const,
                  label:
                    rankingType === "percentage"
                      ? "Alle topgroeiers (%)"
                      : "Alle topgroeiers (+fte)",
                },
                { id: "magnets" as const, label: "Gevestigd" },
                { id: "newcomers" as const, label: "Nieuwkomers ('18+)" },
              ]}
            />
          </div>
        }
        right={
          <SegmentedControl
            ariaLabel="Weergave werkgeversgroei"
            size="xs"
            variant="subtle"
            value={viewMode}
            onChange={setViewMode}
            options={[
              {
                id: "growth" as const,
                label:
                  rankingType === "percentage"
                    ? "%-Groei ('18→'26)"
                    : "FTE-Groei ('18→'26)",
              },
              { id: "timeline" as const, label: "3 Peiljaren ('18•'22•'26)" },
            ]}
          />
        }
      />

      {viewMode === "timeline" && (
        <div className="flex flex-wrap items-center gap-3.5 mb-2.5 text-[11px]">
          <ChartLegendItem
            color={CHART_TOKENS.timelinePeriods.base2018}
            theme={theme}
            label="Basis 2018"
          />
          <ChartLegendItem
            color={CHART_TOKENS.timelinePeriods.growth18to22}
            theme={theme}
            label="Aanwas '18–'22"
          />
          <ChartLegendItem
            color={CHART_TOKENS.timelinePeriods.growth22to26}
            theme={theme}
            label="Aanwas '22–'26"
          />
        </div>
      )}

      {/* 2. Interactive Employers List */}
      <div className="space-y-2.5 flex-1 overflow-y-auto pr-1">
        {filteredList.map((emp, rankIdx) => {
          const isSelected = selectedEmployer?.name === emp.name;
          const isNewcomer = emp.profile === "nieuwkomer";

          const barPercent =
            rankingType === "percentage"
              ? (emp.growthPct / maxGrowthPct) * 100
              : (emp.growth / maxGrowth) * 100;

          const toneColor =
            rankingType === "percentage"
              ? CHART_TOKENS.growthTones.percentage
              : isNewcomer
              ? CHART_TOKENS.growthTones.newcomer
              : CHART_TOKENS.growthTones.established;

          const seg2018 = Math.min(emp.count2018, emp.count2026);
          const seg18to22 = Math.max(0, Math.min(emp.count2022, emp.count2026) - seg2018);
          const seg22to26 = Math.max(0, emp.count2026 - seg2018 - seg18to22);
          const timelineSegments =
            seg2018 + seg18to22 + seg22to26 > 0
              ? [
                  {
                    key: "base2018",
                    label: "Basis 2018",
                    value: seg2018,
                    color: CHART_TOKENS.timelinePeriods.base2018,
                  },
                  {
                    key: "growth18to22",
                    label: "Aanwas '18–'22",
                    value: seg18to22,
                    color: CHART_TOKENS.timelinePeriods.growth18to22,
                  },
                  {
                    key: "growth22to26",
                    label: "Aanwas '22–'26",
                    value: seg22to26,
                    color: CHART_TOKENS.timelinePeriods.growth22to26,
                  },
                ]
              : [
                  {
                    key: "growth22to26",
                    label: "2026",
                    value: Math.max(1, emp.count2026),
                    color: CHART_TOKENS.timelinePeriods.growth22to26,
                  },
                ];

          const timelineFillWidthPct = (emp.count2026 / maxCount2026) * 100;

          return (
            <div
              key={emp.name}
              onClick={() => {
                setSelectedEmployer(emp);
                handleOpenOrg(emp);
              }}
              className={cn(
                "p-2.5 rounded-xl border transition-[border-color,background-color,box-shadow] duration-200 ease-apple cursor-pointer group/row",
                isSelected
                  ? "bg-[#021c4d]/[0.06] dark:bg-white/[0.1] border-[#021c4d]/35 dark:border-amber-400/40 shadow-xs"
                  : "bg-white/75 dark:bg-white/[0.04] border-black/[0.06] dark:border-white/[0.08] hover:border-[#021c4d]/30 dark:hover:border-amber-400/35 hover:shadow-xs"
              )}
              title="Klik om het bedrijfsprofiel en details te openen"
            >
              {/* Row Header */}
              <div className="flex items-center justify-between gap-2 mb-1.5">
                <div className="flex items-center gap-2 min-w-0">
                  <span
                    className={cn(
                      "h-5 w-5 rounded-md flex items-center justify-center font-mono font-bold text-[10px] shrink-0 tabular-nums",
                      rankIdx === 0
                        ? "bg-[#ff8a5c] text-neutral-900 shadow-2xs"
                        : rankIdx === 1
                        ? "bg-slate-200 text-slate-800 dark:bg-slate-600 dark:text-white"
                        : rankIdx === 2
                        ? "bg-amber-600/20 text-amber-700 dark:text-amber-300"
                        : "bg-black/5 dark:bg-white/[0.08] text-slate-600 dark:text-slate-300"
                    )}
                  >
                    #{rankIdx + 1}
                  </span>
                  <span className="font-semibold text-xs text-slate-800 dark:text-slate-200 group-hover/row:text-[#0284c7] dark:group-hover/row:text-amber-300 transition-colors truncate">
                    {emp.name}
                  </span>
                  <span
                    className={cn(
                      "text-[9.5px] font-bold px-2 py-0.5 rounded-full shrink-0",
                      isNewcomer
                        ? "bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-500/20"
                        : "bg-slate-100 dark:bg-white/10 text-slate-600 dark:text-slate-300"
                    )}
                  >
                    {isNewcomer
                      ? emp.founded
                        ? `Opgericht ${emp.founded}`
                        : "Nieuw na 2018"
                      : "Gevestigd"}
                  </span>
                  {emp.city && (
                    <span className="text-[10px] text-slate-400 truncate hidden sm:inline">
                      • {emp.city}
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-2 shrink-0 tabular-nums">
                  {viewMode === "growth" ? (
                    <>
                      <span className="font-mono text-[10.5px] text-slate-400">
                        {emp.count2018} →{" "}
                        <strong className="text-slate-900 dark:text-white font-bold">
                          {emp.count2026}
                        </strong>
                      </span>
                      <span
                        className={cn(
                          "font-mono font-bold text-[10.5px]",
                          rankingType === "percentage"
                            ? "text-[#0284c7] dark:text-sky-400"
                            : "text-emerald-600 dark:text-emerald-400"
                        )}
                      >
                        {rankingType === "percentage" ? `+${emp.growthPct}%` : `+${emp.growth}`}
                      </span>
                    </>
                  ) : (
                    <>
                      <span className="text-[10px] text-slate-400 font-mono">
                        '18: {emp.count2018} • '22: {emp.count2022}
                      </span>
                      <span className="font-mono font-bold text-[10.5px] text-[#021c4d] dark:text-amber-400">
                        '26: {emp.count2026}
                      </span>
                      <span className="text-[10px] font-mono font-semibold text-emerald-600 dark:text-emerald-400">
                        ({rankingType === "percentage" ? `+${emp.growthPct}%` : `+${emp.growth}`})
                      </span>
                    </>
                  )}

                  {/* Quick Action Button to open company menu */}
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedEmployer(emp);
                      handleOpenOrg(emp);
                    }}
                    className="p-1 rounded-md text-slate-400 hover:text-[#021c4d] dark:hover:text-amber-400 hover:bg-black/5 dark:hover:bg-white/10 transition cursor-pointer"
                    title="Open bedrijvenmenu"
                  >
                    <SquareArrowRightUpBoldIcon className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* Crisp Data-Ink Bar Track with prominent visible growth figures inside the bars */}
              {viewMode === "growth" ? (
                <div className="relative w-full h-5 rounded-full overflow-hidden bg-slate-100 dark:bg-white/[0.08] flex items-center">
                  <div
                    className="h-full rounded-full transition-[width] duration-300 ease-out flex items-center px-2 min-w-[28px]"
                    style={{
                      width: `${Math.max(10, barPercent)}%`,
                      backgroundColor: resolveChartColor(toneColor, theme),
                    }}
                  >
                    {barPercent >= 24 && (
                      <span className="text-[10px] font-mono font-bold text-white whitespace-nowrap drop-shadow-2xs">
                        {rankingType === "percentage" ? `+${emp.growthPct}%` : `+${emp.growth} fte`}
                      </span>
                    )}
                  </div>
                  {barPercent < 24 && (
                    <span className="text-[10px] font-mono font-bold text-slate-700 dark:text-slate-200 ml-1.5 whitespace-nowrap">
                      {rankingType === "percentage" ? `+${emp.growthPct}%` : `+${emp.growth} fte`}
                    </span>
                  )}
                </div>
              ) : (
                <div className="relative w-full h-5 rounded-full overflow-hidden bg-slate-100 dark:bg-white/[0.08] flex items-center p-0.5">
                  <div
                    className="h-full rounded-full overflow-hidden flex transition-[width] duration-300 ease-out"
                    style={{ width: `${Math.max(25, timelineFillWidthPct)}%` }}
                  >
                    {timelineSegments.map((seg) => {
                      const totalSeg = seg2018 + seg18to22 + seg22to26;
                      const segWidthPct = totalSeg > 0 ? (seg.value / totalSeg) * 100 : 0;
                      if (segWidthPct <= 0) return null;
                      return (
                        <div
                          key={seg.key}
                          style={{ width: `${segWidthPct}%`, backgroundColor: resolveChartColor(seg.color, theme) }}
                          className="h-full flex items-center justify-center px-1 text-[9.5px] font-mono font-bold text-white truncate drop-shadow-2xs"
                          title={`${seg.label}: ${seg.value}`}
                        >
                          {segWidthPct >= 18 ? seg.value : ""}
                        </div>
                      );
                    })}
                  </div>
                  <span className="text-[10px] font-mono font-bold text-emerald-600 dark:text-emerald-400 ml-2 whitespace-nowrap">
                    Netto +{emp.growth} ({rankingType === "percentage" ? `+${emp.growthPct}%` : `fte`})
                  </span>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* 3. Deep-Dive Detail Insight & Direct Button */}
      <ChartInsightBox>
        {selectedEmployer ? (
          <div className="flex items-center justify-between text-[11px] gap-2">
            <div className="min-w-0">
              <span className="font-bold text-slate-900 dark:text-white truncate">
                {selectedEmployer.name}:{" "}
              </span>
              <span className="text-slate-600 dark:text-slate-300">
                {selectedEmployer.characteristic}
              </span>
            </div>
            <button
              type="button"
              onClick={() => handleOpenOrg(selectedEmployer)}
              className="inline-flex items-center gap-1 text-[11px] font-bold text-[#0284c7] dark:text-sky-400 hover:underline shrink-0 cursor-pointer"
            >
              <span>Bekijk menu</span>
              <ArrowRightBoldIcon className="w-3 h-3" />
            </button>
          </div>
        ) : (
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 text-[11px] gap-2">
            <span>Klik op een werkgever om direct het bedrijvenmenu en profiel te openen</span>
            <span className="font-medium text-emerald-600 dark:text-emerald-400 shrink-0">
              {rankingType === "percentage"
                ? "dsm-firmenich & Evos hoogste % toename"
                : "Stedin & Shell grootste fte groei"}
            </span>
          </div>
        )}
      </ChartInsightBox>

      {/* Footer Provenance */}
      <ChartFooter
        left={
          <>
            Peiljaren: <strong>2018 vs. 2022 vs. 2026</strong>
          </>
        }
        right="Bron: Geregistreerde werkgeversexpansie (cohort 7.275 professionals)"
      />
    </div>
  );
};
