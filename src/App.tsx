import React, { useState, useEffect, useCallback, lazy, Suspense } from "react";
import { SquareArrowRightUpBoldIcon } from "./components/icons";
import { SainSymbol } from "./components/layout/SainLogo";
import { I18nProvider, useTranslation } from "./lib/i18n";
import { useEcosystemData } from "./hooks/useEcosystemData";
import { useFilters } from "./hooks/useFilters";
import { Header } from "./components/layout/Header";
// Import views lazily
const MapView = lazy(() => import("./components/views/MapView").then(m => ({ default: m.MapView })));
const ListView = lazy(() => import("./components/views/ListView").then(m => ({ default: m.ListView })));
const MatchmakingView = lazy(() => import("./components/views/MatchmakingView").then(m => ({ default: m.MatchmakingView })));
const NetworkView = lazy(() => import("./views/NetworkView").then(m => ({ default: m.NetworkView })));
const CompanyReportModal = lazy(() => import("./components/features/CompanyReportModal").then(m => ({ default: m.CompanyReportModal })));
const DatasetUploadModal = lazy(() => import("./components/upload/DatasetUploadModal").then(m => ({ default: m.DatasetUploadModal })));
import { CompanyDetailsDrawer, type DrawerTab } from "./components/features/CompanyDetailsDrawer";
import { ViewErrorBoundary } from "./components/layout/ViewErrorBoundary";
import { FloatingTruncateTooltip } from "./components/common/FloatingTruncateTooltip";
import { buildOrgLookupMaps, resolveCanonicalOrganization } from "./lib/orgResolver";
import { TooltipProvider } from "@/components/ui/tooltip";
import type { EcosystemData, Organization, Person } from "./types/ecosystem";
import { dataUrl, ENABLE_REPORTS } from "./lib/publicEdition";
import type { AppView } from "./components/layout/ViewToggle";

// Loading fallback
const ViewFallback = () => (
  <div className="flex h-full w-full items-center justify-center ambient-sain-canvas">
    <div className="h-8 w-8 animate-spin rounded-full border-[3px] border-sain-orange border-t-transparent" />
  </div>
);


function MainApp() {
  const { t } = useTranslation();
  const {
    data,
    isLoading,
    error,
    isUploadMode,
    activeDatasetId,
    activeDatasetName,
    selectDataset,
  } = useEcosystemData(dataUrl("ecosystem.json"));

  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);

  // 4 Core Views: 'map' | 'network' | 'leaderboard' | 'matchmaker'
  const [activeView, setActiveView] = useState<AppView>("map");
  // Lazy mount tabs only once visited, then keep alive for instant return
  const [visitedViews, setVisitedViews] = useState<Set<AppView>>(() => new Set<AppView>(["map"]));

  // 4 Lifted Pill States (preserved across Map and Network views)
  const [isLegendOpen, setIsLegendOpen] = useState(true); // legend open by default
  const [isOrgsOpen, setIsOrgsOpen] = useState(false);
  const [isProsOpen, setIsProsOpen] = useState(false);
  const [isFilterOpen, setIsFilterOpen] = useState(false);

  const [selectedOrg, setSelectedOrg] = useState<Organization | null>(null);
  const [drawerTab, setDrawerTab] = useState<DrawerTab>("overview");
  const [selectedPersonId, setSelectedPersonId] = useState<string | null>(null);
  const [reportModalOrg, setReportModalOrg] = useState<Organization | null>(null);

  // Synchronized theme
  const [theme, setTheme] = useState<"light" | "dark">(() => {
    const saved = localStorage.getItem("sain-map-theme");
    return saved === "dark" ? "dark" : "light";
  });

  useEffect(() => {
    localStorage.setItem("sain-map-theme", theme);
    document.documentElement.classList.toggle("dark", theme === "dark");
  }, [theme]);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === "dark" ? "light" : "dark"));
  }, []);

  const {
    filters,
    setFilters,
    filteredData,
    canStepBack,
    canReset,
    stepBack,
    resetFilters,
  } = useFilters(data);

  const orgLookup = React.useMemo(
    () => buildOrgLookupMaps(data?.organizations || []),
    [data?.organizations]
  );

  const toCanonicalFallbackMeta = React.useCallback(
    (org: Organization) => ({
      type: org.type,
      pillar: org.pillar,
      phase: org.phase,
      city: org.city || org.location?.city,
      lat: org.location?.lat,
      lng: org.location?.lng,
      fteEnergyEstimate: org.fteEnergyEstimate,
      founded: org.founded,
      description: org.description,
      zhPartnerConnections: org.zhPartnerConnections,
    }),
    [],
  );

  const handleSelectOrg = React.useCallback(
    (org: Organization | null, tab: DrawerTab = "overview") => {
      if (!org) {
        setSelectedOrg(null);
        setDrawerTab(tab);
        setSelectedPersonId(null);
        return;
      }
      const finalOrg = resolveCanonicalOrganization(
        { id: org.id, name: org.name, displayName: org.canonicalName },
        orgLookup,
        toCanonicalFallbackMeta(org),
      );
      setSelectedOrg(finalOrg);
      setDrawerTab(tab);
      setSelectedPersonId(null);
    },
    [orgLookup, toCanonicalFallbackMeta]
  );

  const handleSelectPerson = React.useCallback(
    (person: Person, org: Organization) => {
      const finalOrg = resolveCanonicalOrganization(
        { id: org.id, name: org.name, displayName: org.canonicalName },
        orgLookup,
        toCanonicalFallbackMeta(org),
      );
      setSelectedOrg(finalOrg);
      setDrawerTab("people");
      setSelectedPersonId(person.id);
    },
    [orgLookup, toCanonicalFallbackMeta]
  );

  const markViewVisited = useCallback((view: AppView) => {
    setVisitedViews((prev) => {
      if (prev.has(view)) return prev;
      const next = new Set(prev);
      next.add(view);
      return next;
    });
  }, []);

  const handleGoToNetwork = useCallback((org: Organization) => {
    markViewVisited("network");
    const finalOrg = resolveCanonicalOrganization(
      { id: org.id, name: org.name, displayName: org.canonicalName },
      orgLookup,
      toCanonicalFallbackMeta(org),
    );
    setSelectedOrg(finalOrg);
    React.startTransition(() => {
      setActiveView("network");
    });
  }, [markViewVisited, orgLookup, toCanonicalFallbackMeta]);

  const handleViewChange = useCallback((newView: AppView) => {
    markViewVisited(newView);
    React.startTransition(() => {
      setActiveView(newView);
    });
    // Close any open detail drawers when switching tabs
    setSelectedOrg(null);
    setSelectedPersonId(null);
  }, [markViewVisited]);

  const handleOpenDatasetModal = useCallback(() => setIsUploadModalOpen(true), []);
  const handleCloseDatasetModal = useCallback(() => setIsUploadModalOpen(false), []);
  const handleCloseDrawer = useCallback(() => {
    setSelectedOrg(null);
    setSelectedPersonId(null);
  }, []);
  const handleOpenCompanyReport = useCallback((org: Organization) => setReportModalOrg(org), []);
  const handleCloseCompanyReport = useCallback(() => setReportModalOrg(null), []);
  const handleSelectPartnerOrg = useCallback(
    (partner: Organization) => {
      handleSelectOrg(partner, "overview");
    },
    [handleSelectOrg]
  );
  const handleClearSelectedOrg = useCallback(() => setSelectedOrg(null), []);

  const handleResetAll = React.useCallback(() => {
    resetFilters();
    setIsLegendOpen(true);
    setIsOrgsOpen(false);
    setIsProsOpen(false);
    setIsFilterOpen(false);
  }, [resetFilters]);

  const handleTogglePillar = React.useCallback((pillar: string) => {
    setFilters((prev) => {
      const isSelected = prev.pillars.includes(pillar);
      const next = isSelected
        ? prev.pillars.filter((p) => p !== pillar)
        : [...prev.pillars, pillar];
      return { ...prev, pillars: next };
    });
  }, [setFilters]);

  const handleSelectOnlyPillar = React.useCallback((pillar: string) => {
    setFilters((prev) => ({ ...prev, pillars: [pillar] }));
  }, [setFilters]);

  const handleToggleFilter = React.useCallback(() => {
    setIsFilterOpen((v) => !v);
  }, []);

  const handleSetIsFilterOpen = React.useCallback(
    (action: React.SetStateAction<boolean>) => {
      setIsFilterOpen(action);
    },
    []
  );

  const handleSelectDataset = React.useCallback(
    (id: string | null, nextData: EcosystemData | null, name: string) => {
      selectDataset(id, nextData, name);
      resetFilters();
      setSelectedOrg(null);
      setSelectedPersonId(null);
    },
    [selectDataset, resetFilters]
  );

  // Auto-collapse filter drawer only when switching away from explorer views (map/network) to leaderboard or matchmaker
  const prevViewRef = React.useRef(activeView);
  React.useEffect(() => {
    const prevView = prevViewRef.current;
    prevViewRef.current = activeView;
    const isMapNetworkSwitch =
      (prevView === "map" && activeView === "network") ||
      (prevView === "network" && activeView === "map");
    if (!isMapNetworkSwitch && (activeView === "leaderboard" || activeView === "matchmaker")) {
      setIsFilterOpen(false);
    }
  }, [activeView]);

  // Count active filters
  const activeFilterCount = React.useMemo(() => {
    let count = 0;
    if (filters.pillars.length > 0) count++;
    if (filters.actorGroups.length > 0) count++;
    if (filters.types.length > 0) count++;
    if (filters.phases.length > 0) count++;
    if (filters.cities.length > 0) count++;
    if ((filters.regions?.length ?? 0) > 0) count++;
    if (filters.minFte > 0) count++;
    if ((filters.minConnections ?? 0) > 0 || filters.maxConnections !== undefined) count++;
    if ((filters.minRelationshipStrength ?? 1) > 1) count++;
    if (filters.relationshipTypes !== undefined && filters.relationshipTypes.length > 0) count++;
    if (
      (filters.connectionSectorsA?.length ?? 0) > 0 ||
      (filters.connectionActorGroupsA?.length ?? 0) > 0 ||
      (filters.connectionSectorsB?.length ?? 0) > 0 ||
      (filters.connectionActorGroupsB?.length ?? 0) > 0
    ) {
      count++;
    }
    return count;
  }, [filters]);

  if (isLoading) {
    return (
      <div className="flex h-screen items-center justify-center ambient-sain-canvas">
        <div className="flex flex-col items-center gap-3">
          <div className="h-8 w-8 animate-spin rounded-full border-[3px] border-sain-orange border-t-transparent" />
          <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
            {t("loadingEcosystemData")}
          </p>
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="flex h-screen items-center justify-center ambient-sain-canvas p-6 text-slate-900 dark:text-slate-100">
        <div className="max-w-md rounded-[24px] liquid-glass-strong border border-rose-200 dark:border-rose-500/30 p-6">
          <h2 className="text-base font-bold text-rose-700 dark:text-rose-400">
            {t("errorLoadingData")}
          </h2>
          <p className="mt-2 text-xs text-slate-600 dark:text-slate-300">
            {error || t("errorLoadingDataDesc")}
          </p>
          <button
            className="mt-4 rounded-xl bg-sain-orange px-3.5 py-2 text-xs font-semibold text-white shadow-xs hover:bg-sain-orange-hover cursor-pointer"
            onClick={() => window.location.reload()}
            type="button"
          >
            {t("retry")}
          </button>
        </div>
      </div>
    );
  }

  const activeOrgs = filteredData?.organizations || data.organizations;
  const activePeople = filteredData?.people || data.people;
  const activeGraphData = filteredData || data;
  const isShellEmpty = isUploadMode && data.organizations.length === 0;

  return (
    <div className="flex h-screen flex-col ambient-sain-canvas text-slate-900 dark:text-slate-100 overflow-hidden relative">
      <Header
        activeDatasetName={activeDatasetName}
        activeDatasetOrgsCount={data.organizations.length}
        activeView={activeView}
        data={data}
        isUploadMode={isUploadMode}
        onOpenDatasetModal={handleOpenDatasetModal}
        onSelectOrganization={handleSelectOrg}
        onSelectPerson={handleSelectPerson}
        onToggleTheme={toggleTheme}
        onViewChange={handleViewChange}
        theme={theme}
      />

      <main className="relative flex-1 min-h-0 overflow-hidden">
        {/* Prominent Empty-Shell Upload Banner in Upload Mode */}
        {isShellEmpty && (
          <div className="absolute top-20 left-1/2 -translate-x-1/2 z-[450] pointer-events-auto w-full max-w-lg px-4">
            <div className="flex items-center justify-between gap-3 px-4 py-2.5 rounded-full liquid-glass-strong transition-[background-color,border-color,box-shadow] duration-300 ease-apple">
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="h-2.5 w-2.5 rounded-full bg-amber-400 animate-pulse shrink-0" />
                <span className="text-xs font-semibold text-slate-700 dark:text-slate-200 truncate">
                  {t("shellEmptyMessage")}
                </span>
              </div>
              <button
                className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-bold text-white bg-gradient-to-r from-[#ff6025] to-[#ff8a5c] hover:opacity-95 transition-[opacity,transform] duration-200 ease-apple cursor-pointer shrink-0 shadow-xs active:scale-[0.98]"
                onClick={handleOpenDatasetModal}
                type="button"
              >
                <span>{t("uploadNewDataset")}</span>
                <span>→</span>
              </button>
            </div>
          </div>
        )}

        {/* Map View Layer */}
        <div
          className={`h-full w-full absolute inset-0 ${
            activeView === "map" ? "visible" : "invisible pointer-events-none -z-10"
          }`}
        >
          <ViewErrorBoundary viewName={t("viewMap") || "Map"}>
            <Suspense fallback={<ViewFallback />}>
              <MapView
                activeFilterCount={activeFilterCount}
                activeView={activeView}
                allOrganizations={data.organizations}
                canResetFilters={canReset}
                canStepBack={canStepBack}
                filters={filters}
                fullData={data}
                isFilterOpen={isFilterOpen}
                isLegendOpen={isLegendOpen}
                isOrgsOpen={isOrgsOpen}
                isProsOpen={isProsOpen}
                isVisible={activeView === "map"}
                onFiltersChange={setFilters}
                onResetFilters={handleResetAll}
                onSelectOnlyPillar={handleSelectOnlyPillar}
                onSelectOrganization={handleSelectOrg}
                onSelectPerson={handleSelectPerson}
                onStepBack={stepBack}
                onToggleFilter={handleToggleFilter}
                onTogglePillar={handleTogglePillar}
                onViewModeChange={handleViewChange}
                organizations={activeOrgs}
                people={activePeople}
                selectedOrganization={selectedOrg}
                selectedPillars={filters.pillars}
                setIsFilterOpen={handleSetIsFilterOpen}
                setIsLegendOpen={setIsLegendOpen}
                setIsOrgsOpen={setIsOrgsOpen}
                setIsProsOpen={setIsProsOpen}
                theme={theme}
                totalPeopleCount={data.people?.length}
              />
            </Suspense>
          </ViewErrorBoundary>
        </div>

        {/* Network View Layer (lazy-mounted on first visit) */}
        {visitedViews.has("network") && (
          <div
            className={`h-full w-full absolute inset-0 ${
              activeView === "network" ? "visible" : "invisible pointer-events-none -z-10"
            }`}
          >
            <ViewErrorBoundary viewName={t("viewNetwork") || "Network"}>
              <Suspense fallback={<ViewFallback />}>
                <NetworkView
                  activeView={activeView}
                  canResetFilters={canReset}
                  canStepBack={canStepBack}
                  data={activeGraphData}
                  filters={filters}
                  fullData={data}
                  isFilterOpen={isFilterOpen}
                  isLegendOpen={isLegendOpen}
                  isOrgsOpen={isOrgsOpen}
                  isProsOpen={isProsOpen}
                  isVisible={activeView === "network"}
                  onFiltersChange={setFilters}
                  onResetFilters={handleResetAll}
                  onSelectOrganization={handleSelectOrg}
                  onSelectPerson={handleSelectPerson}
                  onStepBack={stepBack}
                  onToggleFilters={handleToggleFilter}
                  onViewModeChange={handleViewChange}
                  people={activePeople}
                  selectedOrganization={selectedOrg}
                  setIsFilterOpen={handleSetIsFilterOpen}
                  setIsLegendOpen={setIsLegendOpen}
                  setIsOrgsOpen={setIsOrgsOpen}
                  setIsProsOpen={setIsProsOpen}
                  theme={theme}
                  totalPeopleCount={data.people?.length}
                />
              </Suspense>
            </ViewErrorBoundary>
          </div>
        )}

        {/* Leaderboard / ListView Layer (lazy-mounted on first visit) */}
        {visitedViews.has("leaderboard") && (
          <div
            className={`h-full w-full absolute inset-0 ${
              activeView === "leaderboard" ? "visible" : "invisible pointer-events-none -z-10"
            }`}
          >
            <ViewErrorBoundary viewName={t("viewLeaderboardShort") || "Statistics"}>
              <Suspense fallback={<ViewFallback />}>
                <ListView
                  allOrganizations={data.organizations}
                  isVisible={activeView === "leaderboard"}
                  onSelectOrganization={handleSelectOrg}
                  onSelectPerson={handleSelectPerson}
                  organizations={activeOrgs}
                  people={activePeople}
                  theme={theme}
                />
              </Suspense>
            </ViewErrorBoundary>
          </div>
        )}

        {/* Matchmaker / MatchmakingView Layer (lazy-mounted on first visit) */}
        {visitedViews.has("matchmaker") && (
          <div
            className={`h-full w-full absolute inset-0 ${
              activeView === "matchmaker" ? "visible" : "invisible pointer-events-none -z-10"
            }`}
          >
            <ViewErrorBoundary viewName={t("viewMatchmaker") || "Events"}>
              <Suspense fallback={<ViewFallback />}>
                <MatchmakingView
                  colorMode="actorGroup"
                  data={activeGraphData}
                  fullData={data}
                  isVisible={activeView === "matchmaker"}
                  onClearSelectedOrganization={handleClearSelectedOrg}
                  onOpenCompanyReport={ENABLE_REPORTS ? handleOpenCompanyReport : undefined}
                  onSelectOrganization={handleSelectOrg}
                  theme={theme}
                />
              </Suspense>
            </ViewErrorBoundary>
          </div>
        )}

        {/* Company & Talent Details Slide-over Drawer */}
        <CompanyDetailsDrawer
          activeView={activeView}
          fullData={data}
          initialPersonId={selectedPersonId}
          initialTab={drawerTab}
          onClose={handleCloseDrawer}
          onGoToNetwork={handleGoToNetwork}
          onOpenFullReport={ENABLE_REPORTS ? handleOpenCompanyReport : undefined}
          onSelectPartnerOrg={handleSelectPartnerOrg}
          onTabChange={setDrawerTab}
          organization={selectedOrg}
        />

        {/* Full Strategic Company Report Modal */}
        {Boolean(reportModalOrg) && (
          <Suspense fallback={null}>
            <CompanyReportModal
              fullData={data}
              isOpen={Boolean(reportModalOrg)}
              onClose={handleCloseCompanyReport}
              organization={reportModalOrg}
            />
          </Suspense>
        )}
      </main>

      {/* Floating SAIN footer pill */}
      <div className="pointer-events-none fixed bottom-3 left-4 right-4 z-[40] flex justify-center">
        <div className="pointer-events-auto w-full max-w-2xl liquid-glass-strong rounded-full py-2 px-5 flex items-center justify-between gap-3 transition-colors">
          <span className="flex items-center gap-2 min-w-0">
            <SainSymbol className="h-4 w-4 shrink-0" />
            <span className="text-xs font-medium text-neutral-600 dark:text-neutral-300 truncate">
              {t("footerNote")}
            </span>
          </span>
          <div className="flex items-center gap-2 shrink-0">
            <a
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold text-white bg-[#021c4d] hover:bg-[#03173d] dark:bg-white/10 dark:hover:bg-white/15 shadow-xs transition-[background-color,transform] duration-150 ease-apple active:scale-[0.98]"
              href="https://safeainetherlands.org"
              rel="noopener noreferrer"
              target="_blank"
            >
              <span>{t("discoverMapYoMap")}</span>
              <SquareArrowRightUpBoldIcon className="w-3.5 h-3.5" />
            </a>
            <a
              className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-bold text-white bg-gradient-to-r from-[#ff6025] to-[#ff8a5c] hover:opacity-90 shadow-xs transition-[opacity,transform] duration-150 ease-apple active:scale-[0.98]"
              href="https://safeainetherlands.org/community"
              rel="noopener noreferrer"
              target="_blank"
            >
              <span>{t("joinSain")}</span>
              <SquareArrowRightUpBoldIcon className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>
      </div>

      {/* Dataset Upload & Management Modal (Upload Mode) */}
      {isUploadMode && isUploadModalOpen && (
        <Suspense fallback={null}>
          <DatasetUploadModal
            activeDatasetId={activeDatasetId}
            activeDatasetName={activeDatasetName}
            isOpen={isUploadModalOpen}
            onClose={handleCloseDatasetModal}
            onSelectDataset={handleSelectDataset}
          />
        </Suspense>
      )}

      {/* Global floating tooltip for truncated organization and person names */}
      <FloatingTruncateTooltip />
    </div>
  );
}

export default function App() {
  return (
    <I18nProvider>
      <TooltipProvider delayDuration={200}>
        <MainApp />
      </TooltipProvider>
    </I18nProvider>
  );
}
