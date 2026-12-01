import React, { lazy } from "react";
import type { Organization, Person, StatisticsSummaryData } from "../../types/ecosystem";
import type { ChartTheme } from "@/lib/chartTokens";
import { ChartCard } from "@/components/charts";
const EducationByClassChart = lazy(() => import("./EducationByClassChart").then(m => ({ default: m.EducationByClassChart })));
const MarketStructureChart = lazy(() => import("./MarketStructureChart").then(m => ({ default: m.MarketStructureChart })));
const MobilityTrendChart = lazy(() => import("./MobilityTrendChart").then(m => ({ default: m.MobilityTrendChart })));
const RegionalHubsDonutChart = lazy(() => import("./RegionalHubsDonutChart").then(m => ({ default: m.RegionalHubsDonutChart })));
const CareerPathsFlowChart = lazy(() => import("./CareerPathsFlowChart").then(m => ({ default: m.CareerPathsFlowChart })));
const SectorMobilityFlowChart = lazy(() => import("./SectorMobilityFlowChart").then(m => ({ default: m.SectorMobilityFlowChart })));
const LongitudinalArchetypesChart = lazy(() => import("./LongitudinalArchetypesChart").then(m => ({ default: m.LongitudinalArchetypesChart })));
const LongitudinalJobMagnetsChart = lazy(() => import("./LongitudinalJobMagnetsChart").then(m => ({ default: m.LongitudinalJobMagnetsChart })));
import {
  UsersGroupRoundedBoldIcon,
  BuildingsBoldIcon,
  LeafBoldIcon,
  BoltBoldIcon,
} from "../icons";
import { useTranslation } from "../../lib/i18n";

interface StatisticsChartsViewProps {
  data: StatisticsSummaryData | null;
  isLoading?: boolean;
  allOrganizations?: Organization[];
  allPeople?: Person[];
  onSelectOrganization?: (org: Organization) => void;
  onSelectPerson?: (person: Person, org: Organization) => void;
  onDrawerOpenChange?: (isOpen: boolean) => void;
  theme?: ChartTheme;
}

export const StatisticsChartsView: React.FC<StatisticsChartsViewProps> = React.memo(({
  data,
  isLoading = false,
  allOrganizations,
  allPeople,
  onSelectOrganization,
  onSelectPerson,
  onDrawerOpenChange,
  theme = "light",
}) => {
  const { t } = useTranslation();

  if (isLoading || !data) {
    return (
      <div className="flex h-96 w-full items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="h-8 w-8 animate-spin rounded-full border-[3px] border-[#021c4d] border-t-transparent dark:border-white dark:border-t-transparent" />
          <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
            {t("loadingEcosystemData") || "Statistieken inladen..."}
          </p>
        </div>
      </div>
    );
  }

  const kpiIcons = [
    UsersGroupRoundedBoldIcon,
    BuildingsBoldIcon,
    LeafBoldIcon,
    BoltBoldIcon,
  ];

  return (
    <div className="space-y-6 pb-12">
      {/* 1. Hero KPI Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
        {data.kpis.map((kpi, idx) => {
          const Icon = kpiIcons[idx % kpiIcons.length];
          return (
            <div
              key={kpi.id}
              className="relative overflow-hidden rounded-2xl liquid-surface p-4 transition-all duration-200 hover:shadow-card-hover hover:-translate-y-[1px]"
            >
              {/* Colored top accent edge */}
              <div
                className="absolute top-0 left-0 right-0 h-1"
                style={{ backgroundColor: kpi.highlightColor || "#021c4d" }}
              />

              <div className="flex items-start justify-between gap-2">
                <span className="text-xs font-ui font-semibold text-slate-500 dark:text-slate-400">
                  {kpi.label}
                </span>
                <div
                  className="flex h-7 w-7 items-center justify-center rounded-lg"
                  style={{
                    backgroundColor: `${kpi.highlightColor || "#021c4d"}18`,
                    color: kpi.highlightColor || "#021c4d",
                  }}
                >
                  <Icon className="h-4 w-4" />
                </div>
              </div>

              <div className="mt-2 flex items-baseline gap-2">
                <span className="font-heading text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
                  {kpi.value}
                </span>
              </div>

              <div className="mt-1 flex items-center justify-between gap-2 text-[11px] font-ui">
                <span className="text-slate-500 dark:text-slate-400 font-medium">
                  {kpi.subtitle}
                </span>
                {kpi.trend && (
                  <span className="shrink-0 whitespace-nowrap rounded-full bg-black/[0.05] dark:bg-white/10 px-2 py-0.5 font-bold text-slate-700 dark:text-slate-200 text-[10px]">
                    {kpi.trend}
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* 2. Visualisation Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Card 1: Class Mobility Flow (4 Classes) */}
        <ChartCard
          title="Mobiliteit tussen Energieklassen"
          subtitle="Overstappen tussen de 4 energieklassen: van vorige organisatie-klasse naar huidige organisatie-klasse (2014–2025)."
          minHeightClass="min-h-[440px]"
        >
          <CareerPathsFlowChart data={data.mobility.classMobility} theme={theme} />
        </ChartCard>

        {/* Card 2: Sector Mobility Flow (8 Key Energy Sectors) */}
        <ChartCard
          title="Mobiliteit tussen Energiesectoren"
          subtitle="Overstappen tussen de 8 belangrijkste energiesectoren (longitudinaal cohort)."
          minHeightClass="min-h-[440px]"
        >
          <SectorMobilityFlowChart data={data.mobility.sectorMobility} theme={theme} />
        </ChartCard>

        {/* Card 3: Mobility & Switch Trends (Recharts Area Chart) */}
        <ChartCard
          title={t("chartMobilityTrendTitle") || "Mobiliteitstrend 2014–2025"}
          subtitle={
            t("chartMobilityTrendSubtitle") ||
            "Baanwissels en bedrijfswissels per 2-jaarsperiode binnen het cohort."
          }
          bodyMinHeightClass="min-h-[260px]"
        >
          <MobilityTrendChart data={data.mobility.switchesTrend} theme={theme} />
        </ChartCard>

        {/* Card 4: Regional Innovation Hubs (Donut Ring Chart) */}
        <ChartCard
          title="Regionale Innovatiehubs & Concentratie"
          subtitle="Verdeling van professionals en organisaties over de belangrijkste gemeenten in Zuid-Holland."
          bodyMinHeightClass="min-h-[260px]"
        >
          <RegionalHubsDonutChart
            data={data.organizationMarket.topCities}
            allOrganizations={allOrganizations}
            allPeople={allPeople}
            onSelectOrganization={onSelectOrganization}
            onSelectPerson={onSelectPerson}
            onDrawerOpenChange={onDrawerOpenChange}
            theme={theme}
          />
        </ChartCard>

        {/* Card 5: Firm Size & Market Structure (Recharts Paired Horizontal Bar Chart) */}
        <ChartCard
          title={
            t("chartMarketStructureTitle") ||
            "Bedrijfsgrootte vs. Concentratie van professionals"
          }
          subtitle={
            t("chartMarketStructureSubtitle") ||
            "De werkgelegenheidsparadox: Aandeel organisaties versus aandeel professionals."
          }
          bodyMinHeightClass="min-h-[280px]"
        >
          <MarketStructureChart data={data.organizationMarket.sizeDistribution} theme={theme} />
        </ChartCard>

        {/* Card 6: Longitudinal Career Archetypes (2018 -> 2022 -> 2026) */}
        {data.longitudinalCohort && (
          <ChartCard
            accentDotClass="bg-[#10b981]"
            title="Longitudinale Loopbaan-Archetypes (2018 → 2022 → 2026)"
            subtitle="Vast cohort van 7.275 professionals over 8 jaar: stabiele kern vs. recente zij-instroom versnelling."
            minHeightClass="min-h-[410px]"
          >
            <LongitudinalArchetypesChart data={data.longitudinalCohort} theme={theme} />
          </ChartCard>
        )}

        {/* Card 7: Meeste Groei in Werknemers (Absoluut, 2018 -> 2026) */}
        {data.longitudinalCohort && (
          <ChartCard
            accentDotClass="bg-emerald-500 ring-2 ring-emerald-500/20"
            title="Meeste Groei in Werknemers (Absoluut, 2018 → 2026)"
            subtitle="Werkgevers met de grootste absolute banentoename in het gevolgde cohort professionals."
            minHeightClass="min-h-[440px]"
          >
            <LongitudinalJobMagnetsChart
              data={data.longitudinalCohort}
              allOrganizations={allOrganizations}
              onSelectOrganization={onSelectOrganization}
              rankingType="absolute"
              theme={theme}
            />
          </ChartCard>
        )}

        {/* Card 8: Grootste Procentuele Groei (% t.o.v. 2018) */}
        {data.longitudinalCohort && (
          <ChartCard
            accentDotClass="bg-sky-500 ring-2 ring-sky-500/20"
            title="Grootste Procentuele Groei (% t.o.v. 2018)"
            subtitle="Werkgevers en nieuwkomers met de sterkste relatieve groei ten opzichte van het startjaar 2018."
            minHeightClass="min-h-[440px]"
          >
            <LongitudinalJobMagnetsChart
              data={data.longitudinalCohort}
              allOrganizations={allOrganizations}
              onSelectOrganization={onSelectOrganization}
              rankingType="percentage"
              theme={theme}
            />
          </ChartCard>
        )}

        {/* Card 9: Education Level by Transition Class (Crisp Stacked Bar Distribution) */}
        <ChartCard
          colSpanClass="lg:col-span-2"
          title="Opleidingsniveau per Transitieklasse"
          subtitle="Verdeling van WO, HBO en MBO over Enabling, Transitie, Hybride en Fossiel."
          bodyMinHeightClass="min-h-[270px]"
        >
          <EducationByClassChart data={data.educationByClass} theme={theme} />
        </ChartCard>
      </div>

      {/* 3. Deep-Dive Banner: De 'Enabler-Brug' & Kennisinstellingen */}
      <div className="rounded-2xl liquid-surface p-5">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Col 1: Enabler Bridge */}
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-[#10b981]" />
              <h4 className="font-ui font-semibold text-xs tracking-wider uppercase text-slate-500 dark:text-slate-400">
                Transitiestroom Hypothese H2
              </h4>
            </div>
            <div className="text-sm font-semibold text-slate-800 dark:text-white">
              De 'Enabler-Brug' absorbeert 79,2% van overstappers
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              Uit het cohort van overstappers uit fossiel (n = 212) stroomt 79,2% door via gevestigde enablers (engineering, netbeheer, installatie). Slechts 2,4% stapt direct over naar cleantech start-ups.
            </p>
          </div>

          {/* Col 2: Top Ex-Werkgevers van overstappers */}
          <div className="space-y-2 border-t md:border-t-0 md:border-l border-black/5 dark:border-white/10 pt-4 md:pt-0 md:pl-6">
            <h4 className="font-ui font-semibold text-xs tracking-wider uppercase text-slate-500 dark:text-slate-400">
              Top Ex-Werkgevers Overstappers
            </h4>
            <div className="flex flex-wrap gap-1.5 pt-1">
              {data.mobility.exFossilBridge.topExEmployers.map((emp) => (
                <span
                  key={emp.name}
                  className="rounded-full liquid-glass-tile px-2.5 py-1 text-xs font-medium text-slate-700 dark:text-slate-200"
                >
                  {emp.name} <strong className="text-[#021c4d] dark:text-amber-400">({emp.count})</strong>
                </span>
              ))}
            </div>
          </div>

          {/* Col 3: Belangrijkste Kennisinstellingen */}
          <div className="space-y-2 border-t md:border-t-0 md:border-l border-black/5 dark:border-white/10 pt-4 md:pt-0 md:pl-6">
            <h4 className="font-ui font-semibold text-xs tracking-wider uppercase text-slate-500 dark:text-slate-400">
              Toeleverend Onderwijs (STEM)
            </h4>
            <div className="flex flex-wrap gap-1.5 pt-1">
              {data.education.topInstitutions.slice(0, 5).map((inst) => (
                <span
                  key={inst.name}
                  className="rounded-full liquid-glass-tile px-2.5 py-1 text-xs font-medium text-slate-700 dark:text-slate-200"
                >
                  {inst.name} <span className="text-slate-400">({inst.share}%)</span>
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
});
StatisticsChartsView.displayName = "StatisticsChartsView";
