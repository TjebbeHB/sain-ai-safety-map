import React, { useState, useMemo, useDeferredValue } from "react";
import {
  ArrowRightBoldIcon,
  LineChartBoldIcon,
  MagnifierBoldIcon,
  MapPointBoldIcon,
  MedalRibbonBoldIcon,
  UsersGroupRoundedBoldIcon,
} from "../icons";
import type { Organization, Person } from "../../types/ecosystem";
import { colorForPillar, getContrastTextColor } from "../../lib/colors";
import { CHART_TOKENS, type ChartTheme } from "@/lib/chartTokens";
import { useTranslation, translatePillar } from "../../lib/i18n";
import { useStatisticsSummary } from "../../hooks/useStatisticsSummary";
import { TopCollaborationsLeaderboard } from "../statistics/TopCollaborationsLeaderboard";
import { CategoryBar, ChartLegendItem, type CategoryBarSegment } from "@/components/charts";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { CompanyLogo } from "../common/CompanyLogo";
import { CityScopeBadge } from "../common/CityScopeBadge";
import { getLogicalOrgName } from "../../lib/rationaleUtils";
import {
  CHAPTER_REGIONS,
  getChapterRegion,
  getChapterRegionLabel,
  getSubtypeLabel,
  getTierColor,
  getTierLabel,
  type ChapterRegionKey,
} from "../../lib/aiSafety";
import { formatCityName, getOrganizationMetrics } from "../../lib/domUtils";

interface ListViewProps {
  organizations: Organization[];
  allOrganizations?: Organization[];
  onSelectOrganization: (org: Organization) => void;
  onSelectPerson?: (person: Person, org: Organization) => void;
  people?: Person[];
  isVisible?: boolean;
  theme?: ChartTheme;
}

export interface TransitionDNA {
  exFossil: number;
  crossover: number;
  renewable: number;
}

function hashString(str: string): number {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = (hash << 5) - hash + str.charCodeAt(i);
    hash |= 0;
  }
  return Math.abs(hash);
}

// 1. Archetype model when no individual people records are available
export function calculateArchetypeDNA(org: Organization): TransitionDNA {
  const hash = hashString(org.id);
  const p = (org.pillar || "").toLowerCase();
  const t = (org.type || "").toLowerCase();

  let baseFossil = 10;
  let baseCrossover = 35;

  if (
    p.includes("fossil") ||
    p.includes("haven") ||
    p.includes("oil") ||
    p.includes("gas") ||
    p.includes("maritiem")
  ) {
    // 35-55% ex-fossil, 20-30% crossover, 25-35% renewable
    baseFossil = 45;
    baseCrossover = 25;
  } else if (p.includes("waterstof") || p.includes("hydrogen")) {
    // 15-25% ex-fossil, 25-35% crossover, 45-55% renewable
    baseFossil = 20;
    baseCrossover = 30;
  } else if (t === "startup" || t === "scaleup") {
    // 2-5% ex-fossil, 40-50% crossover, 45-55% renewable
    baseFossil = 4;
    baseCrossover = 45;
  } else if (
    p.includes("zon") ||
    p.includes("solar") ||
    p.includes("wind") ||
    p.includes("opslag") ||
    p.includes("storage")
  ) {
    // 5-10% ex-fossil, 25-35% crossover, 55-70% renewable
    baseFossil = 7;
    baseCrossover = 30;
  } else if (p.includes("net") || p.includes("grid") || p.includes("infra")) {
    baseFossil = 14;
    baseCrossover = 38;
  }

  // Deterministic variance: -5% to +5% using org ID hash so no two companies are identical
  const varFossil = (hash % 11) - 5;
  const varCrossover = ((hash >> 3) % 11) - 5;

  let exFossil = Math.max(2, Math.min(75, baseFossil + varFossil));
  let crossover = Math.max(10, Math.min(65, baseCrossover + varCrossover));
  let renewable = Math.max(10, 100 - exFossil - crossover);

  // Normalize so total is always exactly 100%
  const total = exFossil + crossover + renewable;
  exFossil = Math.round((exFossil / total) * 100);
  crossover = Math.round((crossover / total) * 100);
  renewable = 100 - exFossil - crossover;

  return { exFossil, crossover, renewable };
}

// 2. Data-driven calculation based on linked professionals in ecosystem.json
export function calculatePeopleDNA(org: Organization, people: Person[]): TransitionDNA {
  if (people.length === 0) {
    return calculateArchetypeDNA(org);
  }

  const fossilKw =
    /shell|bp|gasunie|exxon|total|vopak|kolen|raffinaderij|refinery|petroleum|oil|gas|esso|nam\b/i;
  const crossoverKw =
    /it\b|software|data|finance|bank|consult|advies|overheid|gemeente|ministerie|bouw|construct|telecom/i;

  let fossilCount = 0;
  let crossoverCount = 0;
  let renewableCount = 0;

  for (const p of people) {
    const pastTexts: string[] = [];
    if (Array.isArray(p.pastEmployers)) {
      pastTexts.push(...p.pastEmployers);
    }
    if (Array.isArray(p.careerHistory)) {
      for (const step of p.careerHistory) {
        if (step.orgId !== org.id || step.toYear !== null) {
          pastTexts.push(step.orgId || "", step.role || "");
        }
      }
    }
    if (Array.isArray(p.expertise)) {
      pastTexts.push(...p.expertise);
    }
    const combinedPast = pastTexts.join(" ");

    const isFossilStatus =
      p.transitionStatus === "fossil_to_clean" ||
      p.transitionStatus === "fossil_to_hybrid" ||
      p.transitionStatus === "fossil_current";

    const hasFossil =
      isFossilStatus ||
      fossilKw.test(combinedPast) ||
      (Array.isArray(p.careerHistory) && p.careerHistory.some((s) => s.sectorClass === "fossil"));

    const hasCrossover =
      crossoverKw.test(combinedPast) ||
      (Array.isArray(p.careerHistory) &&
        p.careerHistory.some(
          (s) => s.sectorClass === "non-energy" || s.sectorClass === "hybrid"
        ));

    if (hasFossil) {
      fossilCount++;
    } else if (hasCrossover) {
      crossoverCount++;
    } else {
      renewableCount++;
    }
  }

  const total = people.length;

  // For small cohorts (< 5 people), blend with archetype for statistical stability
  if (total < 5) {
    const arch = calculateArchetypeDNA(org);
    const weightPeople = total / 5;
    const weightArch = 1 - weightPeople;

    const rawFossil = (fossilCount / total) * 100 * weightPeople + arch.exFossil * weightArch;
    const rawCrossover = (crossoverCount / total) * 100 * weightPeople + arch.crossover * weightArch;

    let exFossil = Math.round(rawFossil);
    let crossover = Math.round(rawCrossover);
    let renewable = 100 - exFossil - crossover;
    if (renewable < 0) {
      renewable = 5;
      crossover = 100 - exFossil - renewable;
    }
    return { exFossil, crossover, renewable };
  }

  let exFossil = Math.round((fossilCount / total) * 100);
  let crossover = Math.round((crossoverCount / total) * 100);
  let renewable = 100 - exFossil - crossover;
  if (renewable < 0) {
    renewable = 0;
    crossover = 100 - exFossil;
  }

  return { exFossil, crossover, renewable };
}

// Master Transition-DNA calculation
export function calculateTransitionDNA(org: Organization, people?: Person[]): TransitionDNA {
  if (people && people.length > 0) {
    return calculatePeopleDNA(org, people);
  }
  return calculateArchetypeDNA(org);
}

export function calculateSuperConnectorScore(org: Organization): number {
  // Number of distinct partners in the map, with betweenness as a tie-breaker (both precomputed in the data build).
  const degree = org.connectionCount ?? 0;
  return degree * 1000 + Math.round((org.betweennessCentrality || 0) * 999);
}

export { getCleanDomain, getCompanyInitials as getInitials } from "../common/CompanyLogo";

// Crisp Apple Storage-style Transition-DNA bar (zero horizontal blur)
function TransitionDNABar({
  dna,
  theme = "light",
}: {
  dna: TransitionDNA;
  theme?: ChartTheme;
}) {
  const { t } = useTranslation();

  const segments: CategoryBarSegment[] = [
    {
      key: "exFossil",
      label: t("exFossil"),
      value: dna.exFossil,
      color: CHART_TOKENS.transitionDna.exFossil,
    },
    {
      key: "crossover",
      label: t("crossover"),
      value: dna.crossover,
      color: CHART_TOKENS.transitionDna.crossover,
    },
    {
      key: "renewable",
      label: t("renewable"),
      value: dna.renewable,
      color: CHART_TOKENS.transitionDna.renewable,
    },
  ];

  return (
    <CategoryBar
      segments={segments}
      theme={theme}
      tooltip={
        <div className="text-center space-y-1">
          <div className="font-bold text-slate-100">{t("transitionDnaDistribution")}</div>
          <div className="flex items-center justify-center gap-2 text-[11px] tabular-nums">
            <span className="text-slate-300 font-bold">
              {dna.exFossil}% {t("exFossil")}
            </span>
            <span className="text-white/40">&bull;</span>
            <span className="text-sky-300 font-bold">
              {dna.crossover}% {t("crossover")}
            </span>
            <span className="text-white/40">&bull;</span>
            <span className="text-emerald-300 font-bold">
              {dna.renewable}% {t("renewable")}
            </span>
          </div>
        </div>
      }
    />
  );
}

type LeaderboardFilter = "all" | "accelerators" | "connectors" | "international";
type RegionFilter = ChapterRegionKey | "all";
export type StatisticsSubView = "leaderboard" | "charts";

export const ListView: React.FC<ListViewProps> = React.memo(({
  organizations,
  allOrganizations,
  onSelectOrganization,
  onSelectPerson,
  people,
  isVisible = true,
  theme = "light",
}) => {
  const { t, language } = useTranslation();
  const [filter, setFilter] = useState<LeaderboardFilter>("all");
  const [region, setRegion] = useState<RegionFilter>("denhaag-delft");
  const [search, setSearch] = useState("");
  const deferredSearch = useDeferredValue(search);
  const [page, setPage] = useState(1);
  const pageSize = 40;
  const numberLocale = language === "nl" ? "nl-NL" : "en-GB";

  // Summary statistics (top collaborations)
  const { data: summaryData } = useStatisticsSummary();
  const fullOrganizations = allOrganizations || organizations;

  const regionCounts = useMemo(() => {
    const counts = new Map<string, number>();
    for (const org of organizations) {
      const key = getChapterRegion(org);
      counts.set(key, (counts.get(key) ?? 0) + 1);
    }
    return counts;
  }, [organizations]);

  const filteredAndSorted = useMemo(() => {
    if (!isVisible || filter === "international") return [];
    let list = organizations;

    if (deferredSearch.trim()) {
      const q = deferredSearch.toLowerCase();
      list = list.filter(
        (o) =>
          o.name.toLowerCase().includes(q) ||
          (o.shortName || "").toLowerCase().includes(q) ||
          (o.location?.city || "").toLowerCase().includes(q) ||
          translatePillar(o.pillar, t).toLowerCase().includes(q)
      );
    }

    if (filter === "connectors") {
      return [...list].sort(
        (a, b) => calculateSuperConnectorScore(b) - calculateSuperConnectorScore(a) || a.name.localeCompare(b.name)
      );
    }

    // Strategic partners: within the chosen chapter region, core partners first
    if (region !== "all") {
      list = list.filter((o) => getChapterRegion(o) === region);
    }
    const tierRank = (o: Organization) => (o.chapterTier ? o.chapterTier : 4);
    return [...list].sort(
      (a, b) =>
        tierRank(a) - tierRank(b) ||
        (b.connectionCount ?? 0) - (a.connectionCount ?? 0) ||
        a.name.localeCompare(b.name)
    );
  }, [isVisible, filter, region, organizations, deferredSearch, t]);

  const visibleOrgs = useMemo(() => filteredAndSorted.slice(0, page * pageSize), [filteredAndSorted, page]);

  const regionOptions = useMemo(
    () => [
      ...CHAPTER_REGIONS.filter((r) => r.key !== "other").map((r) => ({
        id: r.key as RegionFilter,
        label: `${getChapterRegionLabel(r.key, t)} (${regionCounts.get(r.key) ?? 0})`,
      })),
      { id: "other" as RegionFilter, label: `${getChapterRegionLabel("other", t)} (${regionCounts.get("other") ?? 0})` },
      { id: "all" as RegionFilter, label: t("allRegions") },
    ],
    [regionCounts, t]
  );

  return (
    <div className="h-full w-full overflow-y-auto scrollbar-gutter-stable ambient-sain-canvas p-4 sm:p-6">
      <div className="mx-auto max-w-7xl space-y-5">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-3">
          <div className="min-w-0">
            <h1 className="font-heading font-semibold text-2xl tracking-tight text-sain-navy dark:text-white leading-tight">
              {t("viewLeaderboard")}
            </h1>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400 font-medium leading-snug">
              {t("leaderboardSubtitle", { count: organizations.length.toLocaleString(numberLocale) })}
            </p>
          </div>
          <span className="self-start text-[11px] font-ui font-semibold text-slate-500 dark:text-slate-400 liquid-surface rounded-full px-3 py-1">
            {t("dataAsOf")}
          </span>
        </div>

        {/* Toolbar: search + category */}
        <div className="space-y-2 pt-1">
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
            <div className="relative w-full sm:w-72">
              <MagnifierBoldIcon className="absolute left-3.5 top-3 h-3.5 w-3.5 text-slate-400" />
              <input
                className="w-full h-10 rounded-full border border-black/10 dark:border-white/[0.12] bg-white/80 dark:bg-[#25272e]/85 dark:focus:bg-[#2e313a] py-1.5 pl-9 pr-4 text-xs font-ui font-semibold tracking-[0.01em] text-slate-900 placeholder-slate-400 dark:text-white shadow-2xs focus:border-[#ff6025] dark:focus:border-sain-glow focus:outline-none focus:ring-2 focus:ring-[#ff6025]/15 dark:focus:ring-sain-glow/20 transition-colors"
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                placeholder={t("searchLeaderboardPlaceholder")}
                type="text"
                value={search}
              />
            </div>

            <div className="max-w-full overflow-x-auto pb-0.5 sm:pb-0">
              <SegmentedControl
                ariaLabel={t("viewLeaderboard")}
                size="md"
                layout="fit"
                variant="sain"
                options={[
                  { id: "all" as LeaderboardFilter, label: t("strategicPartners") },
                  { id: "connectors" as LeaderboardFilter, label: t("superConnectors") },
                  { id: "international" as LeaderboardFilter, label: t("topCollaborations") },
                ]}
                value={filter}
                onChange={(nextFilter) => {
                  setFilter(nextFilter);
                  setPage(1);
                }}
              />
            </div>
          </div>

          {filter === "all" && (
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[11px] font-ui font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mr-1">
                {t("chapterRegionsTitle")}
              </span>
              {regionOptions.map((opt) => {
                const active = region === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => {
                      setRegion(opt.id);
                      setPage(1);
                    }}
                    className={`rounded-full px-3 py-1 text-[11.5px] font-ui font-semibold transition-colors cursor-pointer border ${
                      active
                        ? "bg-[#021c4d] text-white border-transparent dark:bg-sain-glow dark:text-[#021c4d]"
                        : "bg-white/70 dark:bg-white/[0.06] text-slate-600 dark:text-slate-300 border-black/[0.08] dark:border-white/[0.1] hover:bg-white dark:hover:bg-white/[0.12]"
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          )}

          <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-tight px-0.5">
            {filter === "international"
              ? t("topCollaborationsFootnote")
              : filter === "connectors"
                ? t("superConnectorsFootnote")
                : t("strategicPartnersHint")}
          </p>
        </div>

        {filter === "international" ? (
          <TopCollaborationsLeaderboard
            data={summaryData?.topCollaborations}
            searchQuery={deferredSearch}
            allOrganizations={fullOrganizations}
            onSelectOrganization={onSelectOrganization}
            theme={theme}
          />
        ) : (
          <>
            <div className="grid gap-3.5">
              {visibleOrgs.map((org, idx) => {
                const pillarColor = colorForPillar(org.pillar);
                const displayName = translatePillar(org.pillar, t);
                const regionKey = getChapterRegion(org);
                const tier = org.chapterTier ?? null;
                const showStrategic = filter === "all";

                return (
                  <div
                    className="flex flex-col gap-2.5 rounded-2xl liquid-surface p-5 transition-[border-color,box-shadow,transform] duration-200 hover:border-[#021c4d]/30 dark:hover:border-white/[0.18] hover:shadow-card-hover cursor-pointer group/card"
                    key={org.id}
                    onClick={() => onSelectOrganization(org)}
                    title={t("tooltipClickForProfile")}
                  >
                    <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                      <div className="flex min-w-0 items-center gap-3">
                        <span className="w-6 text-right text-xs font-bold tabular-nums text-slate-400 shrink-0">{idx + 1}</span>
                        <CompanyLogo org={org} size="md" />

                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <h3
                              className="font-ui font-semibold text-sm sm:text-base tracking-tight text-[#021c4d] dark:text-white group-hover/card:text-sain-orange dark:group-hover/card:text-sain-glow transition-colors truncate max-w-full sm:max-w-md"
                              data-full-text={org.name}
                              title={org.name}
                            >
                              {getLogicalOrgName(org.name) || org.name}
                            </h3>
                            <span
                              className="rounded-full px-2.5 py-0.5 text-[10px] font-ui font-semibold"
                              style={{ backgroundColor: pillarColor, color: getContrastTextColor(pillarColor) }}
                            >
                              {displayName}
                            </span>
                            <span className="rounded-full bg-black/5 dark:bg-[#2e313a] dark:border dark:border-white/[0.06] px-2 py-0.5 text-[10px] font-ui font-semibold text-slate-600 dark:text-slate-300">
                              {getSubtypeLabel(org, t)}
                            </span>
                            {showStrategic && tier ? (
                              <span
                                className="rounded-full px-2 py-0.5 text-[10px] font-ui font-bold text-white"
                                style={{ backgroundColor: getTierColor(tier) }}
                              >
                                {getTierLabel(tier, t)}
                              </span>
                            ) : null}
                          </div>
                          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400 font-medium mt-1">
                            <span className="flex items-center gap-1">
                              <MapPointBoldIcon className="h-3 w-3 text-slate-400" />
                              <span>{formatCityName(org.location?.city)}</span>
                            </span>
                            <span>•</span>
                            <span>{getChapterRegionLabel(regionKey, t)}</span>
                            <CityScopeBadge rawCity={org.location?.city} />
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-3 shrink-0 self-start sm:self-auto">
                        <span className="rounded-full bg-[#021c4d]/[0.06] dark:bg-white/[0.08] border border-[#021c4d]/10 dark:border-white/[0.1] px-3 py-1 font-ui font-semibold text-xs tabular-nums text-[#021c4d] dark:text-slate-200">
                          {org.connectionCount ?? 0} {(org.connectionCount ?? 0) === 1 ? t("connectionSingle") : t("connections")}
                        </span>
                        <button
                          className="flex items-center gap-1.5 rounded-xl border border-[#021c4d]/20 dark:border-white/[0.12] bg-[#021c4d]/[0.05] hover:bg-[#021c4d] hover:text-white dark:bg-white/[0.08] dark:hover:bg-white/[0.16] px-3.5 py-1.5 font-ui font-semibold text-xs tracking-[0.01em] text-[#021c4d] dark:text-white transition-[background-color,color,border-color,transform] duration-150 active:scale-[0.98] cursor-pointer"
                          onClick={(e) => {
                            e.stopPropagation();
                            onSelectOrganization(org);
                          }}
                          type="button"
                        >
                          <span>{t("viewDetails")}</span>
                          <ArrowRightBoldIcon className="h-4 w-4" />
                        </button>
                      </div>
                    </div>

                    {showStrategic && org.chapterNote && (
                      <p className="pl-9 text-[12.5px] leading-relaxed text-slate-600 dark:text-slate-300 line-clamp-2">
                        {org.chapterNote}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>

            {visibleOrgs.length === 0 && (
              <p className="text-sm text-slate-500 dark:text-slate-400 italic px-1">{t("noResults")}</p>
            )}

            {visibleOrgs.length < filteredAndSorted.length && (
              <div className="flex justify-center pt-4 pb-8">
                <button
                  className="px-6 py-2.5 rounded-xl liquid-surface border border-black/10 dark:border-white/[0.12] text-sm font-bold text-[#021c4d] dark:text-white hover:bg-white dark:hover:bg-[#2e313a] shadow-sm transition-[background-color,transform] duration-150 active:scale-[0.98] cursor-pointer"
                  onClick={() => setPage((p) => p + 1)}
                  type="button"
                >
                  {t("loadMoreOrganizations", { count: filteredAndSorted.length - visibleOrgs.length })}
                </button>
              </div>
            )}
          </>
        )}
        <div className="h-16" />
      </div>
    </div>
  );
});
ListView.displayName = "ListView";
