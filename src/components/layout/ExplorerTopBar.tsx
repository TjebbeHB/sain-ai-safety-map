import { IS_PUBLIC_EDITION, formatTalentCount } from "../../lib/publicEdition";
import { getSubtypeLabel } from "../../lib/aiSafety";
import React, { useState, useMemo, useEffect, useRef, memo, useCallback, useLayoutEffect, useDeferredValue } from "react";
import { ArrowUpDown, Check, Share2 } from "lucide-react";
import {
  AltArrowDownBoldIcon,
  BuildingsBoldIcon,
  FilterBoldIcon,
  ListBoldIcon,
  MagnifierBoldIcon,
  MapBoldIcon,
  RefreshBoldIcon,
  RestartBoldIcon,
  TargetBoldIcon,
  UsersGroupRoundedBoldIcon,
  UsersGroupTwoRoundedBoldIcon,
} from "../icons";
import type { Organization, Person, Relationship } from "../../types/ecosystem";
import { colorForPillar } from "../../lib/colors";
import { PersonLinkButton } from "../common/PersonLinkButton";
import { useTranslation } from "../../lib/i18n";
import { formatCityName, getOrganizationMetrics, type OrganizationMetricsResult } from "../../lib/domUtils";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";

function useSmoothDisclosure(isOpen: boolean, _durationMs = 300) {
  const [mounted, setMounted] = useState(isOpen);
  const [visualOpen, setVisualOpen] = useState(isOpen);

  // Pre-mount card bodies during idle time so first-time expansion has 0 DOM mount lag
  useEffect(() => {
    if (mounted) return;
    if (typeof window !== "undefined" && "requestIdleCallback" in window) {
      const handle = (
        window as unknown as {
          requestIdleCallback: (cb: () => void, opts?: { timeout: number }) => number;
        }
      ).requestIdleCallback(() => setMounted(true), { timeout: 150 });
      return () => {
        (
          window as unknown as { cancelIdleCallback: (id: number) => void }
        ).cancelIdleCallback(handle);
      };
    } else {
      const timer = setTimeout(() => setMounted(true), 50);
      return () => clearTimeout(timer);
    }
  }, [mounted]);

  // Synchronize visualOpen with isOpen
  useEffect(() => {
    if (isOpen) {
      if (!mounted) {
        setMounted(true);
        const raf = requestAnimationFrame(() => setVisualOpen(true));
        return () => cancelAnimationFrame(raf);
      }
      setVisualOpen(true);
    } else {
      setVisualOpen(false);
    }
  }, [isOpen, mounted]);

  // If already mounted, visualOpen immediately mirrors isOpen to avoid any 1-frame effect delay
  const effectiveVisualOpen = mounted ? isOpen : visualOpen;

  return {
    mounted: mounted || isOpen,
    visualOpen: effectiveVisualOpen,
  };
}

export type OrgSortOption =
  | "name-asc"
  | "name-desc"
  | "collab-desc"
  | "collab-asc"
  | "people-desc"
  | "people-asc";

export type ActionPhase = "pill" | "circle-inline" | "circle-under";

// Reusable action pill with exact chained right-anchored pill-to-circle morphing
interface CollapsibleActionPillProps {
  label: string;
  icon: React.ReactNode;
  isCircle: boolean;
  disabled?: boolean;
  onClick?: () => void;
  title?: string;
  tooltipText?: string;
  className?: string;
  isUnderSwitcher?: boolean;
  isMeasure?: boolean;
}

const CollapsibleActionPill: React.FC<CollapsibleActionPillProps> = ({
  label,
  icon,
  isCircle,
  disabled = false,
  onClick,
  title,
  tooltipText,
  className = "",
  isUnderSwitcher = false,
  isMeasure = false,
}) => {
  const textSpanRef = useRef<HTMLSpanElement>(null);
  const [textWidth, setTextWidth] = useState<number>(0);

  // Measure natural text width whenever label changes
  useLayoutEffect(() => {
    if (textSpanRef.current) {
      const measured = textSpanRef.current.offsetWidth || textSpanRef.current.scrollWidth;
      if (measured > 0) {
        setTextWidth(measured);
      }
    }
  }, [label]);

  // Ensure late web-font loading updates textWidth accurately
  useEffect(() => {
    if (typeof document !== "undefined" && document.fonts) {
      document.fonts.ready.then(() => {
        if (textSpanRef.current) {
          const measured = textSpanRef.current.offsetWidth || textSpanRef.current.scrollWidth;
          if (measured > 0) {
            setTextWidth(measured);
          }
        }
      });
    }
  }, [label]);

  const pillButton = (
    <button
      type="button"
      disabled={disabled}
      onClick={disabled ? undefined : onClick}
      title={!tooltipText ? title : undefined}
      aria-label={label}
      className={`h-10 rounded-full overflow-hidden flex items-center justify-end px-[11px] shrink-0 select-none transition-colors duration-200 font-ui font-semibold text-xs tracking-[0.01em] whitespace-nowrap ${
        isUnderSwitcher ? "shadow-glass-sm" : "shadow-xs"
      } ${className}`}
    >
      {/* Element 1 (Het Icoon, links): */}
      <div className="w-[18px] h-[18px] shrink-0 flex items-center justify-center relative z-10">
        {icon}
      </div>

      {/* Element 2 (De Tekst-Wrapper, rechts van het icoon): */}
      <div
        style={{
          width: isCircle ? 0 : textWidth > 0 ? textWidth : undefined,
          opacity: isCircle ? 0 : 1,
        }}
        className="overflow-hidden flex items-center justify-end transition-[width,opacity] duration-300 ease-smooth shrink-0"
      >
        <span
          ref={textSpanRef}
          className="whitespace-nowrap pl-1.5 text-xs font-semibold block"
        >
          {label}
        </span>
      </div>
    </button>
  );

  return (
    <div className="relative inline-flex items-center shrink-0">
      {!isMeasure && tooltipText && !disabled ? (
        <Tooltip delayDuration={450}>
          <TooltipTrigger asChild>{pillButton}</TooltipTrigger>
          <TooltipContent side="bottom">{tooltipText}</TooltipContent>
        </Tooltip>
      ) : (
        pillButton
      )}
    </div>
  );
};

// Reusable compact round checkmark button for city grouping
interface CityGroupingToggleProps {
  isGrouped: boolean;
  onToggle: () => void;
  language?: string;
  tooltipText?: string;
}

const BY_CITY_LABELS: Record<string, string> = {
  nl: "Per stad",
  en: "By city",
  de: "Pro Stadt",
  fr: "Par ville",
  es: "Por ciudad",
};

const CityGroupingToggle: React.FC<CityGroupingToggleProps> = ({
  isGrouped,
  onToggle,
  language = "nl",
  tooltipText = "Groepeer op stad",
}) => {
  const label = BY_CITY_LABELS[language] || "Per stad";

  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={isGrouped}
      onClick={onToggle}
      title={tooltipText}
      className="inline-flex items-center gap-1.5 py-1 px-1 rounded-full cursor-pointer select-none group shrink-0 transition-colors"
    >
      {/* Links: Rond Selectievinkje */}
      <div
        className={`w-4 h-4 rounded-full flex items-center justify-center transition-[background-color,border-color,box-shadow] duration-200 shrink-0 ${
          isGrouped
            ? "bg-slate-800 dark:bg-white border border-slate-800 dark:border-white shadow-xs"
            : "border border-slate-300 dark:border-white/25 bg-neutral-100/80 dark:bg-white/[0.06] group-hover:border-slate-400 dark:group-hover:border-white/40"
        }`}
      >
        {isGrouped && (
          <svg
            className="w-2.5 h-2.5 text-white dark:text-slate-900"
            viewBox="0 0 12 12"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <polyline points="2.5 6.5 4.5 8.5 9.5 3.5" />
          </svg>
        )}
      </div>

      {/* Rechts: Korte, directe tekst */}
      <span className="text-[11px] font-semibold text-slate-600 dark:text-slate-300 group-hover:text-slate-900 dark:group-hover:text-white whitespace-nowrap">
        {label}
      </span>
    </button>
  );
};

export interface ExplorerTopBarProps {
  // Organizations & People for left flyouts
  organizations: Organization[];
  allOrganizations: Organization[];
  people?: Person[];
  relationships?: Relationship[];
  totalPeopleCount?: number;
  onSelectOrganization: (org: Organization | null) => void;
  onSelectPerson?: (person: Person, org: Organization) => void;

  // View mode switcher: Kaart vs Netwerk
  activeSubView: "map" | "network";
  onViewModeChange?: (mode: "map" | "network") => void;

  // Viewport navigation
  onRecenter: () => void;
  recenterTitle?: string;
  canStepBack?: boolean;
  onStepBack?: () => void;
  canResetFilters?: boolean;
  onResetFilters?: () => void;

  // 4 Lifted Pill States
  isLegendOpen: boolean;
  setIsLegendOpen: React.Dispatch<React.SetStateAction<boolean>> | ((open: boolean) => void);
  legendContent: React.ReactNode;

  isOrgsOpen: boolean;
  setIsOrgsOpen: React.Dispatch<React.SetStateAction<boolean>> | ((open: boolean) => void);

  isProsOpen: boolean;
  setIsProsOpen: React.Dispatch<React.SetStateAction<boolean>> | ((open: boolean) => void);

  isFilterOpen: boolean;
  setIsFilterOpen: React.Dispatch<React.SetStateAction<boolean>> | ((open: boolean) => void);
  filterContent?: React.ReactNode;
  activeFilterCount?: number;

  theme: "light" | "dark";
}

export const ExplorerTopBar: React.FC<ExplorerTopBarProps> = memo(({
  organizations,
  allOrganizations,
  people,
  relationships,
  totalPeopleCount,
  onSelectOrganization,
  onSelectPerson,
  activeSubView,
  onViewModeChange,
  onRecenter,
  recenterTitle = "Centreren",
  canStepBack = false,
  onStepBack,
  canResetFilters = false,
  onResetFilters,
  legendContent,
  isLegendOpen,
  setIsLegendOpen,
  isOrgsOpen,
  setIsOrgsOpen,
  isProsOpen,
  setIsProsOpen,
  isFilterOpen,
  setIsFilterOpen,
  filterContent,
  activeFilterCount = 0,
  theme,
}) => {
  const { t, language } = useTranslation();

  // Search states for flyouts (deferred so typing never blocks the main thread)
  const [orgSearch, setOrgSearch] = useState("");
  const deferredOrgSearch = useDeferredValue(orgSearch);
  const [peopleSearch, setPeopleSearch] = useState("");
  const deferredPeopleSearch = useDeferredValue(peopleSearch);

  // Symmetric open/close disclosure animations for all 4 floating cards
  const legendDisclosure = useSmoothDisclosure(isLegendOpen, 300);
  const orgsDisclosure = useSmoothDisclosure(isOrgsOpen, 300);
  const prosDisclosure = useSmoothDisclosure(isProsOpen, 300);
  const filterDisclosure = useSmoothDisclosure(isFilterOpen, 300);

  // Sort and Group states for flyouts
  const [orgSort, setOrgSort] = useState<OrgSortOption>("collab-desc");
  const [isSortMenuOpen, setIsSortMenuOpen] = useState(false);
  const [isOrgGroupedByCity, setIsOrgGroupedByCity] = useState(false);
  const [isPeopleGroupedByCity, setIsPeopleGroupedByCity] = useState(false);

  // Pagination states (Load more)
  const [visibleOrgCount, setVisibleOrgCount] = useState(50);
  const [visiblePeopleCount, setVisiblePeopleCount] = useState(50);

  const sortMenuRef = useRef<HTMLDivElement>(null);

  // Reset pagination on search, sort or grouping change
  useEffect(() => {
    setVisibleOrgCount(50);
  }, [orgSearch, orgSort, isOrgGroupedByCity]);

  useEffect(() => {
    setVisiblePeopleCount(50);
  }, [peopleSearch, isPeopleGroupedByCity]);

  // Click outside to close sort dropdown
  useEffect(() => {
    if (!isSortMenuOpen) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (sortMenuRef.current && !sortMenuRef.current.contains(e.target as Node)) {
        setIsSortMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [isSortMenuOpen]);

  useEffect(() => {
    if (!isOrgsOpen) setIsSortMenuOpen(false);
  }, [isOrgsOpen]);

  // Refs for universal collision physics & dynamic sizing
  const topBarContainerRef = useRef<HTMLDivElement>(null);
  const leftClusterRef = useRef<HTMLDivElement>(null);
  const rightClusterRef = useRef<HTMLDivElement>(null);
  const switcherContainerRef = useRef<HTMLDivElement>(null);
  const switcherRef = useRef<HTMLDivElement>(null);
  const filterRef = useRef<HTMLDivElement>(null);
  const measureRef = useRef<HTMLDivElement>(null);
  const actionGroupRef = useRef<HTMLDivElement>(null);

  const [actionPhase, setActionPhase] = useState<ActionPhase>("pill");
  const currentPhaseRef = useRef<ActionPhase>("pill");

  const GAP = 8;
  const SWITCHER_WIDTH = 224;

  const initialX = useMemo(() => {
    if (typeof window !== "undefined") {
      return Math.max(0, window.innerWidth / 2 - SWITCHER_WIDTH / 2 - 16);
    }
    return 672;
  }, []);

  const updateLayout = useCallback(() => {
    if (typeof window === "undefined") return;
    const winWidth = window.innerWidth;

    // 1. Batch ALL DOM geometry reads before ANY DOM writes (eliminates read-write-read layout thrash)
    const leftRect = leftClusterRef.current?.getBoundingClientRect();
    const filterRect = filterRef.current?.getBoundingClientRect();
    const containerRect = topBarContainerRef.current?.getBoundingClientRect();
    const measuredMeasureWidth = measureRef.current?.getBoundingClientRect().width ?? 0;

    const containerLeft = containerRect ? containerRect.left : 16;
    const leftClusterRight = leftRect ? leftRect.right : 16 + 116 * 3;
    const filterLeft = filterRect ? filterRect.left : winWidth - 16 - 116;

    // 2. Standaard staat het midden van de Kaart/Netwerk switcher exact op window.innerWidth / 2:
    const idealLeft = (winWidth / 2) - (SWITCHER_WIDTH / 2);

    // 3. Meet collision met de linker cluster (Legenda + Organisaties + Professionals):
    let calculatedSwitcherLeft = idealLeft;
    if (leftClusterRight + GAP > idealLeft) {
      calculatedSwitcherLeft = leftClusterRight + GAP;
    }

    // Narrow viewport clamp zodat de switcher nooit over de filter-knop heen schuift:
    const maxLeft = Math.max(leftClusterRight + GAP, filterLeft - SWITCHER_WIDTH - GAP);
    if (calculatedSwitcherLeft > maxLeft) {
      calculatedSwitcherLeft = maxLeft;
    }

    const relX = Math.max(0, calculatedSwitcherLeft - containerLeft);
    const switcherRight = calculatedSwitcherLeft + SWITCHER_WIDTH;
    const availableSpace = filterLeft - switcherRight;

    const buttonCount = typeof onRecenter === "function" ? 3 : 2;
    const iconCirclesWidth = buttonCount * 40 + (buttonCount - 1) * GAP;
    const fullPillsWidth = measuredMeasureWidth > 0 ? measuredMeasureWidth : 320;
    const pillThreshold = fullPillsWidth + (2 * GAP);
    const circleThreshold = iconCirclesWidth + (2 * GAP);

    const HYSTERESIS = 6;
    const current = currentPhaseRef.current;
    let nextPhase: ActionPhase = current;

    if (current === "pill") {
      if (availableSpace < circleThreshold) {
        nextPhase = "circle-under";
      } else if (availableSpace < pillThreshold) {
        nextPhase = "circle-inline";
      }
    } else if (current === "circle-inline") {
      if (availableSpace < circleThreshold) {
        nextPhase = "circle-under";
      } else if (availableSpace >= pillThreshold + HYSTERESIS) {
        nextPhase = "pill";
      }
    } else {
      if (availableSpace >= pillThreshold + HYSTERESIS) {
        nextPhase = "pill";
      } else if (availableSpace >= circleThreshold + HYSTERESIS) {
        nextPhase = "circle-inline";
      }
    }

    const groupWidth = (buttonCount * 40) + (Math.max(0, buttonCount - 1) * GAP);
    const naturalRight = filterLeft - GAP;
    const naturalCenterX = naturalRight - (groupWidth / 2);
    const targetCenterX = calculatedSwitcherLeft + (SWITCHER_WIDTH / 2);
    const deltaX = targetCenterX - naturalCenterX;
    const deltaY = 40 + GAP;

    // 4. Perform ALL DOM writes after reads only when changed (prevents forced style invalidation)
    if (switcherContainerRef.current) {
      const transformVal = `translate3d(${relX}px, 0, 0)`;
      if (switcherContainerRef.current.style.transform !== transformVal) {
        switcherContainerRef.current.style.transform = transformVal;
      }
    }

    if (currentPhaseRef.current !== nextPhase) {
      currentPhaseRef.current = nextPhase;
      setActionPhase(nextPhase);
    }

    if (actionGroupRef.current) {
      const targetTransform =
        nextPhase === "circle-under"
          ? `translate3d(${Math.round(deltaX)}px, ${deltaY}px, 0px)`
          : "translate3d(0px, 0px, 0px)";
      if (actionGroupRef.current.style.transform !== targetTransform) {
        actionGroupRef.current.style.transform = targetTransform;
      }
    }
  }, [onRecenter]);

  const animTimersRef = useRef<number[]>([]);

  const triggerAnimationLoop = useCallback(() => {
    if (typeof window === "undefined") return;
    for (const t of animTimersRef.current) {
      window.clearTimeout(t);
    }
    animTimersRef.current = [];

    // Trigger immediate layout sync without layout thrashing
    updateLayout();
    // Re-sync at mid-transition and end of CSS transition (150ms and 320ms)
    const t1 = window.setTimeout(() => updateLayout(), 150);
    const t2 = window.setTimeout(() => updateLayout(), 320);
    animTimersRef.current = [t1, t2];
  }, [updateLayout]);

  // Layout synchronization during panel open/close transitions
  useEffect(() => {
    triggerAnimationLoop();
    return () => {
      for (const t of animTimersRef.current) {
        window.clearTimeout(t);
      }
      animTimersRef.current = [];
    };
  }, [isLegendOpen, isOrgsOpen, isProsOpen, isFilterOpen, activeFilterCount, triggerAnimationLoop]);

  // Real-time ResizeObserver for dynamic container & viewport changes
  useEffect(() => {
    if (typeof window === "undefined" || !window.ResizeObserver) return;
    let rafId: number | null = null;
    const ro = new ResizeObserver(() => {
      if (rafId !== null) cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(() => {
        updateLayout();
        rafId = null;
      });
    });

    if (topBarContainerRef.current) ro.observe(topBarContainerRef.current);

    return () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
      ro.disconnect();
    };
  }, [updateLayout]);

  // Window resize listener
  useEffect(() => {
    const handleResize = () => updateLayout();
    window.addEventListener("resize", handleResize);
    updateLayout();
    return () => window.removeEventListener("resize", handleResize);
  }, [updateLayout]);

  const handleSubViewSwitch = (mode: "map" | "network") => {
    if (mode === activeSubView) return;
    onViewModeChange?.(mode);
  };

  // Quick lookup map of all organizations by ID
  const orgMap = useMemo(() => {
    const map = new Map<string, Organization>();
    for (const org of allOrganizations) {
      map.set(org.id, org);
    }
    return map;
  }, [allOrganizations]);

  // Pre-calculate metrics for all organizations once (prevents 30,000 allocations during sorting)
  const orgMetricsMap = useMemo(() => {
    const map = new Map<string, OrganizationMetricsResult>();
    for (const org of allOrganizations) {
      map.set(org.id, getOrganizationMetrics(org));
    }
    return map;
  }, [allOrganizations]);

  // Count relationships per organization directly from relationship data
  const relCountMap = useMemo(() => {
    const map = new Map<string, number>();
    if (relationships && relationships.length > 0) {
      for (const r of relationships) {
        if (r.sourceId) map.set(r.sourceId, (map.get(r.sourceId) || 0) + 1);
        if (r.targetId) map.set(r.targetId, (map.get(r.targetId) || 0) + 1);
      }
    }
    return map;
  }, [relationships]);

  // Sort options definitions with localized labels
  const SORT_OPTIONS: { id: OrgSortOption; label: string; shortLabel: string }[] = useMemo(() => [
    { id: "name-asc", label: t("sortAlphabetAsc"), shortLabel: "A → Z" },
    { id: "name-desc", label: t("sortAlphabetDesc"), shortLabel: "Z → A" },
    { id: "collab-desc", label: t("sortCollabDesc"), shortLabel: `${t("sortCollabShort")} ↓` },
    { id: "collab-asc", label: t("sortCollabAsc"), shortLabel: `${t("sortCollabShort")} ↑` },
  ], [t]);

  const currentSortObj = SORT_OPTIONS.find((s) => s.id === orgSort) || SORT_OPTIONS[2];

  // Sortering helper
  const sortOrgs = (list: Organization[]) => {
    return [...list].sort((a, b) => {
      switch (orgSort) {
        case "name-asc":
          return a.name.localeCompare(b.name, language === "nl" ? "nl" : "en", { sensitivity: "base" });
        case "name-desc":
          return b.name.localeCompare(a.name, language === "nl" ? "nl" : "en", { sensitivity: "base" });
        case "collab-desc": {
          const bCollab = relCountMap.get(b.id) ?? 0;
          const aCollab = relCountMap.get(a.id) ?? 0;
          if (bCollab !== aCollab) return bCollab - aCollab;
          return a.name.localeCompare(b.name, language === "nl" ? "nl" : "en");
        }
        case "collab-asc": {
          const bCollab = relCountMap.get(b.id) ?? 0;
          const aCollab = relCountMap.get(a.id) ?? 0;
          if (bCollab !== aCollab) return aCollab - bCollab;
          return a.name.localeCompare(b.name, language === "nl" ? "nl" : "en");
        }
        case "people-desc": {
          const bVal = orgMetricsMap.get(b.id)?.networkCount ?? 0;
          const aVal = orgMetricsMap.get(a.id)?.networkCount ?? 0;
          if (bVal !== aVal) return bVal - aVal;
          return a.name.localeCompare(b.name, language === "nl" ? "nl" : "en");
        }
        case "people-asc": {
          const bVal = orgMetricsMap.get(b.id)?.networkCount ?? 0;
          const aVal = orgMetricsMap.get(a.id)?.networkCount ?? 0;
          if (bVal !== aVal) return aVal - bVal;
          return a.name.localeCompare(b.name, language === "nl" ? "nl" : "en");
        }
        default:
          return 0;
      }
    });
  };

  // Organizations filtering and grouping (skipped completely when panel is collapsed)
  const filteredOrgs = useMemo(() => {
    if (!orgsDisclosure.mounted) return [];
    const q = deferredOrgSearch.toLowerCase().trim();
    if (!q) return organizations;
    return organizations.filter(
      (o) =>
        o.name.toLowerCase().includes(q) ||
        (o.location?.city && o.location.city.toLowerCase().includes(q)) ||
        o.pillar.toLowerCase().includes(q)
    );
  }, [orgsDisclosure.mounted, organizations, deferredOrgSearch]);

  type OrgRenderItem =
    | {
        type: "header";
        cityName: string;
        count: number;
      }
    | {
        type: "org";
        org: Organization;
        pColor: string;
        metrics: OrganizationMetricsResult;
        collabCount: number;
        cityName: string;
      };

  const { renderedOrgItems, hasMoreOrgs } = useMemo(() => {
    if (!orgsDisclosure.mounted) {
      return { renderedOrgItems: [] as OrgRenderItem[], hasMoreOrgs: false };
    }
    const totalMatching = filteredOrgs.length;

    if (!isOrgGroupedByCity) {
      const sorted = sortOrgs(filteredOrgs);
      const sliced = sorted.slice(0, visibleOrgCount);
      const items: OrgRenderItem[] = sliced.map((org) => {
        const pColor = colorForPillar(org.pillar, theme);
        const metrics = orgMetricsMap.get(org.id) ?? getOrganizationMetrics(org);
        const collabCount = relCountMap.get(org.id) ?? 0;
        const cityName = formatCityName(org.city || org.municipality || org.location?.city || "Nederland");
        return { type: "org", org, pColor, metrics, collabCount, cityName };
      });
      return {
        renderedOrgItems: items,
        hasMoreOrgs: visibleOrgCount < totalMatching,
      };
    }

    // Grouped by city
    const cityMap = new Map<string, Organization[]>();
    for (const org of filteredOrgs) {
      const c = formatCityName(org.city || org.municipality || org.location?.city || "Nederland");
      const list = cityMap.get(c);
      if (list) list.push(org);
      else cityMap.set(c, [org]);
    }

    const sortedCityNames = Array.from(cityMap.keys()).sort((a, b) =>
      a.localeCompare(b, language === "nl" ? "nl" : "en", { sensitivity: "base" })
    );

    const items: OrgRenderItem[] = [];
    let countSoFar = 0;

    for (const cityName of sortedCityNames) {
      if (countSoFar >= visibleOrgCount) break;
      const orgsInCity = cityMap.get(cityName)!;
      const sortedInCity = sortOrgs(orgsInCity);

      const remainingQuota = visibleOrgCount - countSoFar;
      const takeCount = Math.min(sortedInCity.length, remainingQuota);
      const chunk = sortedInCity.slice(0, takeCount);

      items.push({
        type: "header",
        cityName,
        count: orgsInCity.length,
      });

      for (const org of chunk) {
        const pColor = colorForPillar(org.pillar, theme);
        const metrics = orgMetricsMap.get(org.id) ?? getOrganizationMetrics(org);
        const collabCount = relCountMap.get(org.id) ?? 0;
        items.push({
          type: "org",
          org,
          pColor,
          metrics,
          collabCount,
          cityName,
        });
      }

      countSoFar += takeCount;
    }

    return {
      renderedOrgItems: items,
      hasMoreOrgs: countSoFar < totalMatching,
    };
  }, [orgsDisclosure.mounted, filteredOrgs, isOrgGroupedByCity, orgSort, visibleOrgCount, theme, orgMetricsMap, relCountMap, language]);

  // People dataset
  const filteredPeople = people ?? [];
  const peopleCount = people !== undefined ? filteredPeople.length : (totalPeopleCount ?? 0);

  type PersonRenderItem =
    | {
        type: "header";
        cityName: string;
        count: number;
      }
    | {
        type: "person";
        person: Person;
        org: Organization | undefined;
        pColor: string;
        cityName: string;
      };

  const filteredPeopleList = useMemo(() => {
    if (!prosDisclosure.mounted) return [];
    const q = deferredPeopleSearch.toLowerCase().trim();
    if (!q) return filteredPeople;

    return filteredPeople.filter((person) => {
      const org = orgMap.get(person.currentOrgId);
      return (
        person.name.toLowerCase().includes(q) ||
        (person.role && person.role.toLowerCase().includes(q)) ||
        (person.functionTitle && person.functionTitle.toLowerCase().includes(q)) ||
        (org && org.name.toLowerCase().includes(q)) ||
        (org?.location?.city && org.location.city.toLowerCase().includes(q))
      );
    });
  }, [prosDisclosure.mounted, filteredPeople, deferredPeopleSearch, orgMap]);

  const { renderedPeopleItems, hasMorePeople } = useMemo(() => {
    if (!prosDisclosure.mounted) {
      return { renderedPeopleItems: [] as PersonRenderItem[], hasMorePeople: false };
    }
    const totalMatching = filteredPeopleList.length;

    if (!isPeopleGroupedByCity) {
      const sliced = filteredPeopleList.slice(0, visiblePeopleCount);
      const items: PersonRenderItem[] = sliced.map((person) => {
        const org = orgMap.get(person.currentOrgId);
        const pColor = org ? colorForPillar(org.pillar, theme) : "#ff8a5c";
        const cityName = formatCityName(org?.location?.city || org?.city || "Nederland");
        return { type: "person", person, org, pColor, cityName };
      });
      return {
        renderedPeopleItems: items,
        hasMorePeople: visiblePeopleCount < totalMatching,
      };
    }

    // Grouped by city of current organization
    const cityMap = new Map<string, Person[]>();
    for (const person of filteredPeopleList) {
      const org = orgMap.get(person.currentOrgId);
      const c = formatCityName(org?.location?.city || org?.city || "Nederland");
      const list = cityMap.get(c);
      if (list) list.push(person);
      else cityMap.set(c, [person]);
    }

    const sortedCityNames = Array.from(cityMap.keys()).sort((a, b) =>
      a.localeCompare(b, language === "nl" ? "nl" : "en", { sensitivity: "base" })
    );

    const items: PersonRenderItem[] = [];
    let countSoFar = 0;

    for (const cityName of sortedCityNames) {
      if (countSoFar >= visiblePeopleCount) break;
      const peopleInCity = cityMap.get(cityName)!;
      const sortedInCity = [...peopleInCity].sort((a, b) =>
        a.name.localeCompare(b.name, language === "nl" ? "nl" : "en", { sensitivity: "base" })
      );

      const remainingQuota = visiblePeopleCount - countSoFar;
      const takeCount = Math.min(sortedInCity.length, remainingQuota);
      const chunk = sortedInCity.slice(0, takeCount);

      items.push({
        type: "header",
        cityName,
        count: peopleInCity.length,
      });

      for (const person of chunk) {
        const org = orgMap.get(person.currentOrgId);
        const pColor = org ? colorForPillar(org.pillar, theme) : "#ff8a5c";
        items.push({
          type: "person",
          person,
          org,
          pColor,
          cityName,
        });
      }

      countSoFar += takeCount;
    }

    return {
      renderedPeopleItems: items,
      hasMorePeople: countSoFar < totalMatching,
    };
  }, [prosDisclosure.mounted, filteredPeopleList, isPeopleGroupedByCity, visiblePeopleCount, orgMap, theme, language]);

  // Independent toggle handlers
  const toggleLegend = () => setIsLegendOpen(!isLegendOpen);
  const toggleOrgs = () => setIsOrgsOpen(!isOrgsOpen);
  const togglePros = () => setIsProsOpen(!isProsOpen);
  const toggleFilter = () => setIsFilterOpen(!isFilterOpen);

  // Shared renderer for the 3 action buttons ([Terug], [Herstellen], [Centreren])
  // Supports fluid chained right-anchored pill-to-circle morphing via CollapsibleActionPill
  const renderActionButtons = (
    isCompactCircle: boolean,
    isUnderSwitcher = false,
    isMeasure = false
  ) => (
    <>
      {/* [Terug] */}
      <CollapsibleActionPill
        label={t("stepBackShort") || "Terug"}
        icon={
          <RestartBoldIcon
            size={18}
            className={`w-[18px] h-[18px] shrink-0 relative z-10 ${
              canStepBack ? "text-sain-orange" : "text-neutral-400 dark:text-neutral-500"
            }`}
          />
        }
        isCircle={isCompactCircle}
        disabled={!canStepBack}
        onClick={canStepBack ? onStepBack : undefined}
        title={t("tooltipStepBack") || "Vorige stap herstellen"}
        tooltipText={t("tooltipStepBack") || "Vorige stap herstellen"}
        isUnderSwitcher={isUnderSwitcher}
        isMeasure={isMeasure}
        className={
          canStepBack
            ? "text-sain-navy dark:text-neutral-100 liquid-glass hover:bg-white/95 hover:dark:bg-[#2e313a]/90 cursor-pointer pointer-events-auto"
            : "text-neutral-400 dark:text-slate-600 bg-white/55 dark:bg-[#25272e]/50 backdrop-blur-md border border-black/[0.06] dark:border-white/[0.05] cursor-not-allowed pointer-events-none"
        }
      />

      {/* [Herstellen] */}
      <CollapsibleActionPill
        label={t("filtersResetShort") || "Herstellen"}
        icon={
          <RefreshBoldIcon
            size={18}
            className={`w-[18px] h-[18px] shrink-0 relative z-10 ${
              canResetFilters ? "text-sain-orange" : "text-neutral-400 dark:text-neutral-500"
            }`}
          />
        }
        isCircle={isCompactCircle}
        disabled={!canResetFilters}
        onClick={canResetFilters ? onResetFilters : undefined}
        title={t("tooltipResetFilters") || "Alle actieve filters en zoekopdrachten wissen"}
        tooltipText={t("tooltipResetFilters") || "Alle actieve filters en zoekopdrachten wissen"}
        isUnderSwitcher={isUnderSwitcher}
        isMeasure={isMeasure}
        className={
          canResetFilters
            ? "border border-sain-orange/45 dark:border-sain-orange/40 bg-red-50/85 dark:bg-red-950/55 backdrop-blur-xl text-sain-orange dark:text-red-300 hover:bg-red-100/85 hover:border-sain-orange cursor-pointer pointer-events-auto shadow-glass-sm"
            : "text-neutral-400 dark:text-slate-600 bg-white/55 dark:bg-[#25272e]/50 backdrop-blur-md border border-black/[0.06] dark:border-white/[0.05] cursor-not-allowed pointer-events-none"
        }
      />

      {/* [Centreren] */}
      {onRecenter && (
        <CollapsibleActionPill
          label={t("center") || recenterTitle || "Centreren"}
          icon={
            <TargetBoldIcon
              size={18}
              className="w-[18px] h-[18px] text-sain-orange shrink-0 relative z-10"
            />
          }
          isCircle={isCompactCircle}
          onClick={onRecenter}
          title={t("tooltipCenter")}
          tooltipText={t("tooltipCenter")}
          isUnderSwitcher={isUnderSwitcher}
          isMeasure={isMeasure}
          className="text-sain-navy dark:text-neutral-100 liquid-glass hover:bg-white/95 hover:dark:bg-[#2e313a]/90 cursor-pointer pointer-events-auto"
        />
      )}
    </>
  );

  return (
    <div className="absolute top-3.5 left-0 right-0 z-[500] px-4 pointer-events-none antialiased">
      <div
        ref={topBarContainerRef}
        className="relative flex items-start justify-between w-full pointer-events-none"
      >
        {/* 1. Linkerzone: Legenda, Organisaties, Professionals */}
        <div
          ref={leftClusterRef}
          className="flex items-start justify-start gap-2 z-10 pointer-events-none select-none"
        >
          {/* Module: Legenda */}
          <div
            className={`rounded-[20px] liquid-glass transition-[width,box-shadow] duration-300 ease-apple origin-top-left pointer-events-auto shrink-0 select-none flex flex-col overflow-hidden ${
              isLegendOpen
                ? "w-[290px] sm:w-[310px] shadow-2xl cursor-default"
                : "w-[116px] shadow-glass-sm hover:bg-white/85 hover:dark:bg-[#2e313a]/85 cursor-pointer"
            }`}
          >
            <div
              className={`h-10 px-3.5 flex items-center justify-between w-full shrink-0 select-none cursor-pointer ${
                isLegendOpen ? "border-b border-black/[0.06] dark:border-white/10 bg-white/30 dark:bg-black/20 hover:bg-black/[0.02] dark:hover:bg-white/[0.02] transition-colors" : ""
              }`}
              onClick={toggleLegend}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  toggleLegend();
                }
              }}
              role="button"
              tabIndex={0}
              aria-expanded={isLegendOpen}
            >
              <div className="flex items-center gap-2 shrink-0">
                <ListBoldIcon className="h-4 w-4 text-sain-orange shrink-0" />
                <span className="font-ui font-semibold text-xs text-sain-navy dark:text-neutral-100 whitespace-nowrap">
                  {t("legendTitle")}
                </span>
              </div>
              <div className="shrink-0 flex items-center ml-2">
                <AltArrowDownBoldIcon
                  className={`h-3.5 w-3.5 text-neutral-400 transition-transform duration-300 ease-apple shrink-0 ${
                    isLegendOpen ? "rotate-180" : ""
                  }`}
                />
              </div>
            </div>

            {/* Card Body — symmetric smooth open & collapse via CSS Grid tracks */}
            {legendDisclosure.mounted && (
              <div
                className={`grid transition-[grid-template-rows,opacity] duration-300 ease-apple ${
                  legendDisclosure.visualOpen
                    ? "grid-rows-[1fr] opacity-100"
                    : "grid-rows-[0fr] opacity-0 pointer-events-none"
                }`}
              >
                <div className="overflow-hidden min-h-0">
                  <div className="max-h-[calc(100vh-148px)] overflow-y-auto scrollbar-gutter-stable p-3.5">
                    {legendContent}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Module: Organisaties */}
          <div
            className={`rounded-[20px] liquid-glass transition-[width,box-shadow] duration-300 ease-apple origin-top-left pointer-events-auto shrink-0 select-none flex flex-col overflow-hidden ${
              isOrgsOpen
                ? "w-[280px] sm:w-[310px] shadow-2xl relative z-30 cursor-default"
                : "w-[196px] shadow-glass-sm hover:bg-white/85 hover:dark:bg-[#2e313a]/85 cursor-pointer"
            }`}
          >
            <div
              className={`h-10 px-3.5 flex items-center justify-between w-full shrink-0 select-none cursor-pointer ${
                isOrgsOpen ? "border-b border-black/[0.06] dark:border-white/10 bg-white/30 dark:bg-black/20 hover:bg-black/[0.02] dark:hover:bg-white/[0.02] transition-colors" : ""
              }`}
              onClick={toggleOrgs}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  toggleOrgs();
                }
              }}
              role="button"
              tabIndex={0}
              aria-expanded={isOrgsOpen}
            >
              <div className="flex items-center gap-1.5 shrink-0 min-w-0">
                <BuildingsBoldIcon className="h-4 w-4 text-sain-orange shrink-0" />
                <span className="font-ui font-semibold text-xs text-sain-navy dark:text-neutral-100 whitespace-nowrap">
                  {t("organizations")}
                </span>
              </div>
              <div className="flex items-center gap-1.5 shrink-0 ml-2">
                <span className="px-2 py-0.5 text-[11px] font-semibold rounded-full bg-black/[0.05] dark:bg-white/10 text-neutral-600 dark:text-neutral-300 tabular-nums shrink-0">
                  {organizations.length.toLocaleString(language === "nl" ? "nl-NL" : "en-US")}
                </span>
                <AltArrowDownBoldIcon
                  className={`h-3.5 w-3.5 text-neutral-400 transition-transform duration-300 ease-apple shrink-0 ${
                    isOrgsOpen ? "rotate-180" : ""
                  }`}
                />
              </div>
            </div>

            {/* Card Body — symmetric smooth open & collapse */}
            {orgsDisclosure.mounted && (
              <div
                className={`grid transition-[grid-template-rows,opacity] duration-300 ease-apple ${
                  orgsDisclosure.visualOpen
                    ? "grid-rows-[1fr] opacity-100"
                    : "grid-rows-[0fr] opacity-0 pointer-events-none"
                }`}
              >
                <div className="overflow-hidden min-h-0">
                  <div className="max-h-[calc(100vh-148px)] p-3.5 flex flex-col overflow-hidden">
                    {/* Quick Search */}
                    <div className="relative mb-2 shrink-0">
                      <MagnifierBoldIcon className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-slate-400" />
                      <input
                        className="w-full rounded-full border border-black/10 dark:border-white/[0.12] bg-white/55 dark:bg-white/[0.06] py-1.5 pl-8 pr-3 text-xs text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-sain-orange"
                        onChange={(e) => setOrgSearch(e.target.value)}
                        placeholder={t("searchOrgPlaceholder")}
                        type="text"
                        value={orgSearch}
                      />
                    </div>

                    {/* Sorteren op dropdown & Groepeer op stad compact rond vinkje */}
                    <div className="flex items-center justify-between gap-1.5 mb-2 pb-2 border-b border-black/[0.06] dark:border-white/[0.08] w-full shrink-0">
                      {/* Sorteren op dropdown button */}
                      <div className="relative min-w-0 flex-1 shrink-0" ref={sortMenuRef}>
                        <button
                          type="button"
                          onClick={() => setIsSortMenuOpen(!isSortMenuOpen)}
                          className="h-7 px-2.5 rounded-xl bg-white/75 dark:bg-white/[0.08] hover:bg-white dark:hover:bg-white/[0.14] border border-black/[0.08] dark:border-white/[0.12] text-[11px] font-semibold text-slate-700 dark:text-slate-200 flex items-center justify-between gap-1.5 transition-[background-color,border-color] duration-150 cursor-pointer select-none max-w-full shadow-2xs"
                          title={t("sortBy")}
                        >
                          <ArrowUpDown className="w-3 h-3 text-slate-500 dark:text-slate-400 shrink-0" />
                          <span className="truncate">{currentSortObj.shortLabel}</span>
                          <AltArrowDownBoldIcon className={`w-3 h-3 text-slate-400 shrink-0 transition-transform duration-200 ${isSortMenuOpen ? "rotate-180" : ""}`} />
                        </button>

                        {isSortMenuOpen && (
                          <div className="absolute left-0 top-full mt-1.5 w-60 rounded-2xl bg-white/[0.97] dark:bg-[#23252e]/[0.97] border border-black/[0.08] dark:border-white/[0.12] shadow-glass p-1.5 z-50 animate-in fade-in zoom-in-95 duration-150">
                            <div className="px-2.5 py-1 text-[10px] font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
                              {t("sortBy")}
                            </div>
                            <div className="space-y-0.5">
                              {SORT_OPTIONS.map((opt) => {
                                const isSelected = opt.id === orgSort;
                                return (
                                  <button
                                    key={opt.id}
                                    type="button"
                                    onClick={() => {
                                      setOrgSort(opt.id);
                                      setIsSortMenuOpen(false);
                                    }}
                                    className={`rounded-xl px-2.5 py-1.5 text-[11px] font-medium flex items-center justify-between transition-colors cursor-pointer w-full text-left ${
                                      isSelected
                                        ? "bg-[#021c4d]/10 dark:bg-white/15 text-sain-navy dark:text-white font-semibold"
                                        : "text-slate-700 dark:text-slate-200 hover:bg-black/[0.04] dark:hover:bg-white/[0.06]"
                                    }`}
                                  >
                                    <span className="truncate">{opt.label}</span>
                                    {isSelected && <Check className="w-3.5 h-3.5 text-sain-navy dark:text-white shrink-0 ml-1.5" />}
                                  </button>
                                );
                              })}
                            </div>
                          </div>
                        )}
                      </div>

                      {/* Groepeer op stad compact rond vinkje */}
                      <CityGroupingToggle
                        isGrouped={isOrgGroupedByCity}
                        onToggle={() => setIsOrgGroupedByCity((prev) => !prev)}
                        language={language}
                        tooltipText={t("groupByCity") || "Groepeer op stad"}
                      />
                    </div>

                    {/* List: renderedOrgItems */}
                    <div className="flex-1 overflow-y-auto space-y-1 pr-1 min-h-0">
                      {renderedOrgItems.map((item, idx) => {
                        if (item.type === "header") {
                          return (
                            <div
                              key={`city-${item.cityName}-${idx}`}
                              className="sticky top-0 z-10 bg-slate-100/95 dark:bg-[#1f2128]/95 px-2 py-1 my-1 rounded-md text-[10.5px] font-bold text-slate-600 dark:text-slate-300 flex items-center justify-between uppercase tracking-wider border border-black/[0.06] dark:border-white/[0.08] shadow-2xs"
                            >
                              <span className="truncate">{item.cityName}</span>
                              <span className="text-[10px] font-normal text-slate-400">({item.count})</span>
                            </div>
                          );
                        }

                        const { org, pColor, metrics, collabCount, cityName } = item;
                        return (
                          <button
                            key={org.id}
                            className="flex w-full flex-col items-start px-2.5 py-1.5 rounded-xl text-left text-xs transition-colors hover:bg-black/[0.04] dark:hover:bg-white/[0.06] cursor-pointer min-w-0"
                            onClick={() => {
                              onSelectOrganization(org);
                              setIsOrgsOpen(false);
                            }}
                            type="button"
                          >
                            <div className="flex items-center gap-1.5 w-full min-w-0">
                              <span
                                className="h-2 w-2 rounded-full shrink-0 shadow-xs"
                                style={{ backgroundColor: pColor }}
                              />
                              <span
                                className="font-semibold text-slate-900 dark:text-white truncate flex-1 min-w-0"
                                data-full-text={org.name}
                                title={org.name}
                              >
                                {org.name}
                              </span>
                            </div>
                            <div className="flex items-center justify-between w-full mt-1 gap-2 text-xs">
                              <span
                                className="text-slate-500 dark:text-slate-400 truncate min-w-0"
                                data-full-text={cityName}
                                title={cityName}
                              >
                                {cityName}
                              </span>
                              <div className="flex items-center gap-2 shrink-0 select-none tabular-nums">
                                {collabCount > 0 && (
                                  <div
                                    className="flex items-center gap-0.5 text-slate-500 dark:text-slate-400"
                                    title={`${collabCount} ${t("collaborationsLabel")}`}
                                  >
                                    <Share2 className="w-3 h-3 text-slate-400 shrink-0" />
                                    <span className="text-[10px]">{collabCount}</span>
                                  </div>
                                )}
                                <span className="text-[10px] text-slate-500 dark:text-slate-400 truncate max-w-[120px]">
                                  {getSubtypeLabel(org, t)}
                                </span>
                              </div>
                            </div>
                          </button>
                        );
                      })}

                      {/* Load more organizations button */}
                      {hasMoreOrgs && (
                        <button
                          type="button"
                          onClick={() => setVisibleOrgCount((prev) => prev + 50)}
                          className="w-full mt-2 py-2 px-3 rounded-xl bg-black/[0.05] hover:bg-black/10 dark:bg-white/10 dark:hover:bg-white/[0.16] text-slate-700 dark:text-slate-200 text-xs font-semibold text-center transition-colors cursor-pointer"
                        >
                          {t("loadMoreOrganizations")} (+50)
                        </button>
                      )}
                    </div>

                    {/* Footnote */}
                    <div className="pt-2 mt-1 border-t border-black/5 dark:border-white/5 text-[9.5px] text-slate-500 dark:text-slate-400 leading-tight flex items-center gap-1 shrink-0">
                      <Share2 className="w-3 h-3 text-slate-400 shrink-0" />
                      <span>{t("orgListFootnote")}</span>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Module: Professionals (not in the public edition: it lists individual people) */}
          <div
            style={IS_PUBLIC_EDITION ? { display: "none" } : undefined}
            className={`rounded-[20px] liquid-glass transition-[width,box-shadow] duration-300 ease-apple origin-top-left pointer-events-auto shrink-0 select-none flex flex-col overflow-hidden ${
              isProsOpen
                ? "w-[280px] sm:w-[310px] shadow-2xl relative z-30 cursor-default"
                : "w-[208px] shadow-glass-sm hover:bg-white/85 hover:dark:bg-[#2e313a]/85 cursor-pointer"
            }`}
          >
            <div
              className={`h-10 px-3.5 flex items-center justify-between w-full shrink-0 select-none cursor-pointer ${
                isProsOpen ? "border-b border-black/[0.06] dark:border-white/10 bg-white/30 dark:bg-black/20 hover:bg-black/[0.02] dark:hover:bg-white/[0.02] transition-colors" : ""
              }`}
              onClick={togglePros}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  togglePros();
                }
              }}
              role="button"
              tabIndex={0}
              aria-expanded={isProsOpen}
            >
              <div className="flex items-center gap-1.5 shrink-0 min-w-0">
                <UsersGroupRoundedBoldIcon className="h-4 w-4 text-sain-orange shrink-0" />
                <span className="font-ui font-semibold text-xs text-sain-navy dark:text-neutral-100 whitespace-nowrap">
                  {t("professionals")}
                </span>
              </div>
              <div className="flex items-center gap-1.5 shrink-0 ml-2">
                <span className="px-2 py-0.5 text-[11px] font-semibold rounded-full bg-black/[0.05] dark:bg-white/10 text-neutral-600 dark:text-neutral-300 tabular-nums shrink-0">
                  {peopleCount.toLocaleString(language === "nl" ? "nl-NL" : "en-US")}
                </span>
                <AltArrowDownBoldIcon
                  className={`h-3.5 w-3.5 text-neutral-400 transition-transform duration-300 ease-apple shrink-0 ${
                    isProsOpen ? "rotate-180" : ""
                  }`}
                />
              </div>
            </div>

            {/* Card Body — symmetric smooth open & collapse */}
            {prosDisclosure.mounted && (
              <div
                className={`grid transition-[grid-template-rows,opacity] duration-300 ease-apple ${
                  prosDisclosure.visualOpen
                    ? "grid-rows-[1fr] opacity-100"
                    : "grid-rows-[0fr] opacity-0 pointer-events-none"
                }`}
              >
                <div className="overflow-hidden min-h-0">
                  <div className="max-h-[calc(100vh-148px)] p-3.5 flex flex-col overflow-hidden">
                    {/* Quick Search */}
                    <div className="relative mb-2 shrink-0">
                      <MagnifierBoldIcon className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-slate-400" />
                      <input
                        className="w-full rounded-full border border-black/10 dark:border-white/[0.12] bg-white/55 dark:bg-white/[0.06] py-1.5 pl-8 pr-3 text-xs text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-sain-glow"
                        onChange={(e) => setPeopleSearch(e.target.value)}
                        placeholder={t("searchPeoplePlaceholder")}
                        type="text"
                        value={peopleSearch}
                      />
                    </div>

                    {/* Toolbar: Subtitle + Groepeer op stad compact rond vinkje */}
                    <div className="flex items-center justify-between gap-1.5 mb-2 pb-2 border-b border-black/[0.06] dark:border-white/[0.08] w-full shrink-0">
                      <p className="text-[10px] text-slate-500 dark:text-slate-400 font-medium truncate min-w-0 flex-1">
                        {t("personLevel")}
                      </p>
                      <CityGroupingToggle
                        isGrouped={isPeopleGroupedByCity}
                        onToggle={() => setIsPeopleGroupedByCity((prev) => !prev)}
                        language={language}
                        tooltipText={t("groupByCity") || "Groepeer op stad"}
                      />
                    </div>

                    {/* List: renderedPeopleItems */}
                    <div className="flex-1 overflow-y-auto space-y-1 pr-1 min-h-0">
                      {renderedPeopleItems.map((item, idx) => {
                        if (item.type === "header") {
                          return (
                            <div
                              key={`people-city-${item.cityName}-${idx}`}
                              className="sticky top-0 z-10 bg-slate-100/95 dark:bg-[#1f2128]/95 px-2 py-1 my-1 rounded-md text-[10.5px] font-bold text-slate-600 dark:text-slate-300 flex items-center justify-between uppercase tracking-wider border border-black/[0.06] dark:border-white/[0.08] shadow-2xs"
                            >
                              <span className="truncate">{item.cityName}</span>
                              <span className="text-[10px] font-normal text-slate-400">({item.count})</span>
                            </div>
                          );
                        }

                        const { person, org, pColor, cityName } = item;
                        return (
                          <button
                            key={person.id}
                            className="flex flex-col w-full py-2 px-2.5 rounded-xl hover:bg-black/[0.04] dark:hover:bg-white/[0.06] transition-colors cursor-pointer border-b border-black/[0.05] dark:border-white/[0.05] last:border-0 text-left min-w-0"
                            onClick={() => {
                              const targetOrg = org || orgMap.get(person.currentOrgId) || allOrganizations.find((o) => o.id === person.currentOrgId);
                              if (targetOrg) {
                                if (onSelectPerson) {
                                  onSelectPerson(person, targetOrg);
                                } else {
                                  onSelectOrganization(targetOrg);
                                }
                              }
                              setIsProsOpen(false);
                            }}
                            type="button"
                          >
                            <div className="flex items-center justify-between gap-1 w-full min-w-0">
                              <div className="flex items-center gap-1.5 truncate flex-1 min-w-0">
                                <span
                                  className="h-2 w-2 rounded-full shrink-0 shadow-xs"
                                  style={{ backgroundColor: pColor }}
                                />
                                <div
                                  className="font-semibold text-xs text-slate-900 dark:text-white truncate"
                                  data-full-text={person.name}
                                  title={person.name}
                                >
                                  {person.name}
                                </div>
                              </div>
                              <PersonLinkButton
                                person={person}
                                orgName={org?.name}
                                orgWebsite={org?.website}
                                size="sm"
                              />
                            </div>

                            <div
                              className="text-[11px] text-slate-500 dark:text-slate-400 truncate mt-0.5"
                              data-full-text={person.role || person.functionTitle || "Professional"}
                              title={person.role || person.functionTitle || ""}
                            >
                              {person.role || person.functionTitle || "Professional"}
                            </div>

                            <div
                              className="flex items-center justify-between gap-1.5 text-[11px] font-medium text-slate-700 dark:text-slate-300 truncate mt-0.5"
                              data-full-text={org?.name || t("unknownOrganization")}
                              title={org?.name || ""}
                            >
                              <div className="flex items-center gap-1.5 truncate flex-1 min-w-0">
                                <BuildingsBoldIcon className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500 shrink-0" />
                                <span className="truncate" data-full-text={org?.name || t("unknownOrganization")}>{org?.name || t("unknownOrganization")}</span>
                              </div>
                              {cityName && (
                                <span className="text-[10px] text-slate-400 dark:text-slate-500 shrink-0 truncate max-w-[80px]">
                                  {cityName}
                                </span>
                              )}
                            </div>
                          </button>
                        );
                      })}

                      {/* Load more people button */}
                      {hasMorePeople && (
                        <button
                          type="button"
                          onClick={() => setVisiblePeopleCount((prev) => prev + 50)}
                          className="w-full mt-2 py-2 px-3 rounded-xl bg-black/[0.05] hover:bg-black/10 dark:bg-white/10 dark:hover:bg-white/[0.16] text-slate-700 dark:text-slate-200 text-xs font-semibold text-center transition-colors cursor-pointer"
                        >
                          {t("loadMorePeople")} (+50)
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

        </div>

        {/* 2. Middenstuk: Kaart / Netwerk Switcher (+ in Fase 3 gecentreerde cirkelknoppen eronder) */}
        <div
          ref={switcherContainerRef}
          className="absolute top-0 left-0 flex flex-col items-center pointer-events-none z-30 will-change-transform"
          style={{ transform: `translate3d(${initialX}px, 0, 0)` }}
        >
          {/* Single Segmented Pill (Kaart / Netwerk) met Hardware-versnelde Sliding Capsule */}
          <div
            ref={switcherRef}
            className="relative grid grid-cols-2 p-1 rounded-full liquid-glass h-10 w-56 items-center select-none pointer-events-auto shrink-0"
          >
            {/* Sliding Capsule with exact same animation as sector/groep in legenda */}
            <div
              className="absolute top-1 bottom-1 left-1 rounded-full bg-[#021c4d] dark:bg-[#25427a] shadow-sm border border-white/15 pointer-events-none will-change-transform"
              style={{
                width: "calc((100% - 8px) / 2)",
                transform:
                  activeSubView === "network"
                    ? "translate3d(100%, 0, 0)"
                    : "translate3d(0%, 0, 0)",
                transition: "transform 260ms cubic-bezier(0.2, 1, 0.3, 1)",
              }}
            />

            <Tooltip delayDuration={450}>
              <TooltipTrigger asChild>
                <button
                  type="button"
                  onClick={() => handleSubViewSwitch("map")}
                  className={`relative z-10 w-full h-full rounded-full font-ui font-semibold text-xs tracking-[0.01em] flex items-center justify-center gap-2 transition-colors duration-200 cursor-pointer active:scale-[0.98] ${
                    activeSubView === "map"
                      ? "text-white font-bold"
                      : "text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white"
                  }`}
                >
                  <MapBoldIcon
                    className={`h-3.5 w-3.5 shrink-0 transition-colors duration-200 ${
                      activeSubView === "map" ? "text-white" : "text-sain-orange"
                    }`}
                  />
                  <span>{t("viewMap")}</span>
                </button>
              </TooltipTrigger>
              <TooltipContent side="bottom" sideOffset={actionPhase === "circle-under" ? 54 : 8}>
                {t("tooltipViewMap")}
              </TooltipContent>
            </Tooltip>

            <Tooltip delayDuration={450}>
              <TooltipTrigger asChild>
                <button
                  type="button"
                  onClick={() => handleSubViewSwitch("network")}
                  className={`relative z-10 w-full h-full rounded-full font-ui font-semibold text-xs tracking-[0.01em] flex items-center justify-center gap-2 transition-colors duration-200 cursor-pointer active:scale-[0.98] ${
                    activeSubView === "network"
                      ? "text-white font-bold"
                      : "text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white"
                  }`}
                >
                  <UsersGroupTwoRoundedBoldIcon
                    className={`h-3.5 w-3.5 shrink-0 transition-colors duration-200 ${
                      activeSubView === "network" ? "text-white" : "text-sain-orange"
                    }`}
                  />
                  <span>{t("viewNetwork")}</span>
                </button>
              </TooltipTrigger>
              <TooltipContent side="bottom" sideOffset={actionPhase === "circle-under" ? 54 : 8}>
                {t("tooltipViewNetwork") || "Samenwerkingsverbanden, consortia en connecties tussen organisaties"}
              </TooltipContent>
            </Tooltip>
          </div>

        </div>

        {/* 3. Rechtergordijn (Rechts uitgelijnd): [Terug] [Herstellen] [Centreren] [Filters] */}
        <div
          ref={rightClusterRef}
          className="flex items-start justify-end gap-2 ml-auto shrink-0 z-20 pointer-events-none select-none"
        >
          {/* Persistente Actieknoppen Container - ALTIJD in de DOM, schuift in Fase 3 via translate3d naar onder de switcher */}
          <div
            ref={actionGroupRef}
            className="flex items-center justify-end gap-2 shrink-0 will-change-transform pointer-events-none"
            style={{
              transition: "transform 300ms cubic-bezier(0.22, 1, 0.36, 1)",
            }}
          >
            {renderActionButtons(actionPhase !== "pill", actionPhase === "circle-under")}
          </div>

          {/* Module: Filters */}
          <div
            ref={filterRef}
            className={`rounded-[20px] liquid-glass transition-[width,box-shadow] duration-300 ease-apple origin-top-right shrink-0 select-none flex flex-col overflow-hidden pointer-events-auto ${
              isFilterOpen
                ? "w-[280px] sm:w-[310px] max-w-[calc(100vw-2rem)] shadow-2xl cursor-default"
                : `${activeFilterCount > 0 ? "w-[136px]" : "w-[116px]"} shadow-glass-sm hover:bg-white/85 hover:dark:bg-[#2e313a]/85 cursor-pointer`
            }`}
          >
            <div
              className={`h-10 px-3.5 flex items-center justify-between w-full shrink-0 select-none cursor-pointer ${
                isFilterOpen ? "border-b border-black/[0.06] dark:border-white/10 bg-white/30 dark:bg-black/20 hover:bg-black/[0.02] dark:hover:bg-white/[0.02] transition-colors" : ""
              }`}
              onClick={toggleFilter}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  toggleFilter();
                }
              }}
              role="button"
              tabIndex={0}
              aria-expanded={isFilterOpen}
            >
              <div className="flex items-center gap-2 shrink-0">
                <FilterBoldIcon className="h-4 w-4 text-sain-orange shrink-0" />
                <span className="font-ui font-semibold text-xs text-sain-navy dark:text-neutral-100 whitespace-nowrap">
                  {t("filters")}
                </span>
                {activeFilterCount > 0 && (
                  <span className="px-2 py-0.5 text-[11px] font-semibold rounded-full bg-[#ff8a5c] text-[#021c4d] tabular-nums shrink-0">
                    {activeFilterCount}
                  </span>
                )}
              </div>

              <div className="shrink-0 flex items-center ml-2">
                <AltArrowDownBoldIcon
                  className={`h-3.5 w-3.5 text-neutral-400 transition-transform duration-300 ease-apple shrink-0 ${
                    isFilterOpen ? "rotate-180" : ""
                  }`}
                />
              </div>
            </div>

            {/* Inhoud — symmetric smooth open & collapse */}
            {filterDisclosure.mounted && (
              <div
                className={`grid transition-[grid-template-rows,opacity] duration-300 ease-apple ${
                  filterDisclosure.visualOpen
                    ? "grid-rows-[1fr] opacity-100"
                    : "grid-rows-[0fr] opacity-0 pointer-events-none"
                }`}
              >
                <div className="overflow-hidden min-h-0">
                  <div className="max-h-[calc(100vh-148px)] overflow-y-auto scrollbar-gutter-stable p-3.5">
                    {filterContent}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Verborgen meetcontainer om de exacte fullPillsWidth te bepalen in de actieve taal */}
      <div
        ref={measureRef}
        aria-hidden="true"
        className="fixed -left-[9999px] -top-[9999px] invisible pointer-events-none flex items-center gap-2 select-none"
      >
        {renderActionButtons(false, false, true)}
      </div>
    </div>
  );
});

ExplorerTopBar.displayName = "ExplorerTopBar";
