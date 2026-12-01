import { getSubtypeLabel } from "../../lib/aiSafety";
import React, { useMemo, useEffect, useState, useRef, useCallback } from "react";
import * as maplibregl from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
// Production builds: bundle the MapLibre worker and point the library at it. Without this the worker file is not
// emitted by the build and the map stays empty outside the dev server.
import maplibreWorkerUrl from "maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url";

maplibregl.setWorkerUrl(new URL(maplibreWorkerUrl, document.baseURI).href);
import {
  AddCircleBoldIcon,
  CloseCircleBoldIcon,
  MagnifierBoldIcon,
  MinusCircleBoldIcon,
} from "../icons";
import type { Organization, Person, EcosystemData } from "../../types/ecosystem";
import type { FilterState } from "../../lib/filters";
import { colorForActorGroup, colorForOrganizationKey, colorForPillar, getPillarDisplayName } from "../../lib/colors";
import { ACTOR_GROUPS, getActorGroup, type ActorGroup } from "../../lib/actorGroups";
import { PILLAR_CONFIG, PILLAR_LOOKUP_MAP } from "../../lib/ecosystemConfig";
import { useTranslation, translatePillar, translateActorGroup } from "../../lib/i18n";
import { ExplorerTopBar } from "../layout/ExplorerTopBar";
import { Legend } from "../layout/Legend";
import { FilterSidebar } from "../layout/FilterSidebar";
import netherlandsGeoJSON from "../../data/netherlandsGeoJSON.json";
import { formatCityName, getOrganizationMetrics, isExternalOrganization } from "../../lib/domUtils";
import { ExternalOrganizationsDrawer } from "../features/ExternalOrganizationsDrawer";

// Keyless vector basemaps from OpenFreeMap (https://openfreemap.org, OpenStreetMap data, no API key or quota).
// Override with VITE_MAP_STYLE_LIGHT / VITE_MAP_STYLE_DARK (e.g. a MapTiler style URL with your own key).
const LIGHT_STYLE = import.meta.env.VITE_MAP_STYLE_LIGHT || "https://tiles.openfreemap.org/styles/positron";
const DARK_STYLE = import.meta.env.VITE_MAP_STYLE_DARK || "https://tiles.openfreemap.org/styles/dark";

// The whole of the Netherlands (Zeeuws-Vlaanderen to Rottumeroog, Texel to the German border)
const NL_BOUNDS: [[number, number], [number, number]] = [
  [3.30, 50.74],
  [7.24, 53.56],
];

// Point in the North Sea for the "outside the Netherlands" bubble (only shown when such organisations exist)
const SEA_SPHERE_COORDS: [number, number] = [3.5, 52.02];

// Native MapLibre camera limit around the Netherlands (smooth clamp, no jittery setCenter loop)
const NL_MAX_BOUNDS: [[number, number], [number, number]] = [
  [1.60, 50.15],
  [8.90, 54.15],
];

// Padding: 140px top (below the top bar), 90px bottom (above the footer pill), 60px left and right
const NL_PADDING = { top: 140, bottom: 90, left: 60, right: 60 };

const CLUSTER_PILLAR_KEYS = Object.keys(PILLAR_CONFIG);
const CLUSTER_GROUP_KEYS = [...ACTOR_GROUPS];

// Precompute MapLibre worker-side clusterProperties (aggregates both pillars & actor groups in the worker in 0ms)
const CLUSTER_PROPERTIES: Record<string, any> = (() => {
  const props: Record<string, any> = {};
  CLUSTER_PILLAR_KEYS.forEach((key, idx) => {
    props[`cp_${idx}`] = ["+", ["case", ["==", ["get", "pillarKey"], key], 1, 0]];
  });
  CLUSTER_GROUP_KEYS.forEach((group, idx) => {
    props[`cg_${idx}`] = ["+", ["case", ["==", ["get", "actorGroup"], group], 1, 0]];
  });
  return props;
})();

function extractClusterCountsFromProps(
  props: Record<string, any> | undefined,
  colorMode: "pillar" | "actorGroup"
): Record<string, number> | undefined {
  if (!props) return undefined;
  const count = Number(props.point_count) || 0;
  if (count <= 0) return undefined;

  const counts: Record<string, number> = {};
  let sum = 0;

  if (colorMode === "actorGroup") {
    CLUSTER_GROUP_KEYS.forEach((group, idx) => {
      const v = Number(props[`cg_${idx}`]) || 0;
      if (v > 0) {
        counts[group] = v;
        sum += v;
      }
    });
  } else {
    CLUSTER_PILLAR_KEYS.forEach((pillarKey, idx) => {
      const v = Number(props[`cp_${idx}`]) || 0;
      if (v > 0) {
        counts[pillarKey] = v;
        sum += v;
      }
    });
  }

  return sum >= count ? counts : undefined;
}

function getActiveColorProp(colorMode: "pillar" | "actorGroup", isDark: boolean): string {
  if (colorMode === "actorGroup") {
    return isDark ? "col_gd" : "col_gl";
  }
  return isDark ? "col_pd" : "col_pl";
}

interface MapViewProps {
  organizations: Organization[];
  allOrganizations: Organization[];
  fullData?: EcosystemData | null;
  totalPeopleCount?: number;
  people?: Person[];
  selectedOrganization: Organization | null;
  onSelectOrganization: (org: Organization | null) => void;
  onSelectPerson?: (person: Person, org: Organization) => void;
  selectedPillars: string[];
  onTogglePillar: (pillar: string) => void;
  onSelectOnlyPillar: (pillar: string) => void;
  theme: "light" | "dark";
  onToggleFilter?: () => void;
  activeFilterCount?: number;
  filters?: FilterState;
  onFiltersChange?: (next: FilterState) => void;
  onResetFilters?: () => void;
  onStepBack?: () => void;
  canStepBack?: boolean;
  canResetFilters?: boolean;
  onViewModeChange?: (mode: "map" | "network") => void;
  isVisible?: boolean;
  activeView?: string;

  // Lifted 4 pill states
  isLegendOpen: boolean;
  setIsLegendOpen: React.Dispatch<React.SetStateAction<boolean>> | ((open: boolean) => void);
  isOrgsOpen: boolean;
  setIsOrgsOpen: React.Dispatch<React.SetStateAction<boolean>> | ((open: boolean) => void);
  isProsOpen: boolean;
  setIsProsOpen: React.Dispatch<React.SetStateAction<boolean>> | ((open: boolean) => void);
  isFilterOpen: boolean;
  setIsFilterOpen: React.Dispatch<React.SetStateAction<boolean>> | ((open: boolean) => void);
}

// GPU-friendly Cluster Donut SVG (no expensive CSS filter: drop-shadow rasterization per moving node)
function generateClusterDonutSvg(
  count: number,
  counts: Record<string, number> | undefined,
  colorMode: "pillar" | "actorGroup",
  theme: "light" | "dark"
): string {
  const isDark = theme === "dark";
  const clusterSize = Math.round(Math.min(62, Math.max(38, 34 + Math.log10(Math.max(2, count)) * 11)));
  const coreSize = Math.round(clusterSize * 0.46);

  const radius = 17;
  const circumference = 2 * Math.PI * radius;
  let offsetSoFar = 0;
  let circlesSvg = "";

  if (counts && Object.keys(counts).length > 0) {
    for (const [key, pCount] of Object.entries(counts)) {
      const share = pCount / count;
      const segmentLength = share * circumference;
      const dasharray = `${segmentLength.toFixed(2)} ${(circumference - segmentLength).toFixed(2)}`;
      const dashoffset = (-offsetSoFar).toFixed(2);
      offsetSoFar += segmentLength;
      const color = colorForOrganizationKey(key, colorMode, theme);
      circlesSvg += `<circle cx="26" cy="26" r="${radius}" fill="none" stroke="${color}" stroke-width="9.5" stroke-dasharray="${dasharray}" stroke-dashoffset="${dashoffset}" />`;
    }
  } else {
    const fallbackColor = isDark ? "#818cf8" : "#ff6025";
    circlesSvg += `<circle cx="26" cy="26" r="${radius}" fill="none" stroke="${fallbackColor}" stroke-width="9.5" />`;
  }

  const displayText = count > 999 ? (count / 1000).toFixed(1) + "k" : String(count);
  const textClass = count > 99 ? "text-[10px]" : "text-xs";
  const haloStroke = isDark ? "rgba(0,0,0,0.45)" : "rgba(15,23,42,0.12)";

  return `
    <div class="relative flex items-center justify-center cursor-pointer select-none donut-cluster-inner" style="width:${clusterSize}px;height:${clusterSize}px;">
      <svg class="w-full h-full -rotate-90" viewBox="0 0 52 52">
        <circle cx="26" cy="26" r="22.5" fill="none" stroke="${haloStroke}" stroke-width="2" />
        <circle cx="26" cy="26" r="${radius}" fill="none" stroke="rgba(0,0,0,0.06)" stroke-width="9.5" />
        ${circlesSvg}
      </svg>
      <div class="cluster-core absolute flex items-center justify-center rounded-full bg-white dark:bg-[#25272e] shadow-xs border border-black/5 dark:border-white/10" style="width:${coreSize}px;height:${coreSize}px;transition:background-color 200ms cubic-bezier(0.16,1,0.3,1),border-color 200ms cubic-bezier(0.16,1,0.3,1);">
        <span class="font-ui font-black ${textClass} text-[#021c4d] dark:text-neutral-100 tabular-nums leading-none select-none">${displayText}</span>
      </div>
    </div>
  `;
}

// Dedicated liquid-glass sphere marker on the North Sea for organisations outside the Netherlands
function generateSeaSphereSvg(
  count: number,
  counts: Record<string, number> | undefined,
  colorMode: "pillar" | "actorGroup",
  theme: "light" | "dark"
): string {
  const isDark = theme === "dark";
  const clusterSize = 88;
  const coreSize = 58;

  const radius = 33;
  const circumference = 2 * Math.PI * radius;
  let offsetSoFar = 0;
  let circlesSvg = "";

  if (counts && Object.keys(counts).length > 0) {
    for (const [key, pCount] of Object.entries(counts)) {
      const share = pCount / count;
      const segmentLength = share * circumference;
      const dasharray = `${segmentLength.toFixed(2)} ${(circumference - segmentLength).toFixed(2)}`;
      const dashoffset = (-offsetSoFar).toFixed(2);
      offsetSoFar += segmentLength;
      const color = colorForOrganizationKey(key, colorMode, theme);
      circlesSvg += `<circle cx="44" cy="44" r="${radius}" fill="none" stroke="${color}" stroke-width="8.5" stroke-dasharray="${dasharray}" stroke-dashoffset="${dashoffset}" />`;
    }
  } else {
    const fallbackColor = isDark ? "#818cf8" : "#ff6025";
    circlesSvg += `<circle cx="44" cy="44" r="${radius}" fill="none" stroke="${fallbackColor}" stroke-width="8.5" />`;
  }

  const displayText = count > 999 ? (count / 1000).toFixed(1) + "k" : String(count);
  const haloStroke = isDark ? "rgba(0,0,0,0.45)" : "rgba(15,23,42,0.12)";

  return `
    <div class="relative flex items-center justify-center cursor-pointer select-none donut-cluster-inner sea-sphere-inner group" style="width:${clusterSize}px;height:${clusterSize}px;" title="${count} nationwide or international organisations (click to view)">
      <svg class="w-full h-full -rotate-90 drop-shadow-md" viewBox="0 0 88 88">
        <circle cx="44" cy="44" r="41.5" fill="none" stroke="${haloStroke}" stroke-width="2" />
        <circle cx="44" cy="44" r="${radius}" fill="none" stroke="rgba(0,0,0,0.06)" stroke-width="8.5" />
        ${circlesSvg}
      </svg>
      <div class="cluster-core absolute flex flex-col items-center justify-center rounded-full bg-white dark:bg-[#25272e] shadow-xs border border-black/5 dark:border-white/10 transition-transform duration-200 group-hover:scale-105" style="width:${coreSize}px;height:${coreSize}px;">
        <span class="font-ui font-black text-sm text-[#021c4d] dark:text-neutral-100 tabular-nums leading-none select-none">${displayText}</span>
        <span class="text-[7.5px] font-extrabold tracking-wider uppercase text-slate-500 dark:text-slate-400 mt-1 leading-none select-none">NATIONWIDE</span>
      </div>
    </div>
  `;
}

function escapePopupHtml(str: string): string {
  return str.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

// Accessible, localized Liquid Glass hover tooltip for GPU WebGL dots
function createTooltipHtml(
  org: Organization,
  colorMode: "pillar" | "actorGroup",
  theme: "light" | "dark",
  t: (k: string, params?: Record<string, string | number>) => string,
  extraStackedCount = 0
): string {
  const colorKey = colorMode === "actorGroup" ? getActorGroup(org) : org.pillar;
  const color = colorForOrganizationKey(colorKey, colorMode, theme);
  const categoryName =
    colorMode === "actorGroup"
      ? translateActorGroup(getActorGroup(org), t)
      : translatePillar(org.pillar, t) || getPillarDisplayName(org.pillar);
  const safeName = escapePopupHtml(org.name);
  const safeCity = escapePopupHtml(formatCityName(org.location?.city || "") || "Nederland");
  const kindLabel = getSubtypeLabel(org, t);
  const ctaText =
    extraStackedCount > 0
      ? t("moreAtThisLocation", { count: extraStackedCount })
      : t("tooltipClickForProfile") || "Click for details";

  return `
    <div class="min-w-48 max-w-64 p-2.5 select-none pointer-events-none text-white">
      <p class="font-bold text-white text-[13px] leading-tight">${safeName}</p>
      <p class="mt-1 text-xs text-slate-200 flex items-center gap-1.5 flex-wrap">
        <span class="inline-block h-2 w-2 rounded-full shrink-0 border border-white/30" style="background:${color}"></span>
        <span class="font-semibold text-slate-100">${escapePopupHtml(categoryName)}</span>
        <span class="text-white/40">&bull;</span>
        <span class="text-slate-300">${safeCity}</span>
      </p>
      <div class="mt-1.5 flex items-center justify-between border-t border-white/15 pt-1.5 gap-2">
        <div class="flex items-center gap-1 min-w-0 select-none text-xs">
          <span class="text-[10.5px] text-slate-300 truncate">${escapePopupHtml(kindLabel)}</span>
        </div>
        <span class="text-[11px] text-[#ffc9b0] dark:text-[#ff8a5c] font-bold flex items-center gap-1 shrink-0">
          <span>${escapePopupHtml(ctaText)}</span>
          <span>&rarr;</span>
        </span>
      </div>
    </div>
  `;
}

// Official exonyms per language for Dutch place names (OpenStreetMap carries name:en / name:nl too).
const OFFICIAL_EXONYMS: Record<string, Record<string, string>> = {
  en: {
    "Den Haag": "The Hague",
    "'s-Gravenhage": "The Hague",
    "Hoek van Holland": "Hook of Holland",
  },
  nl: {
    "'s-Gravenhage": "Den Haag",
  },
};

/** Label expression for settlements: language-specific name first, then the local name. */
export function getSettlementLabelExpression(lang: string): any[] {
  const exonyms = OFFICIAL_EXONYMS[lang] || {};
  const localName = ["coalesce", ["get", `name:${lang}`], ["get", "name:nl"], ["get", "name:latin"], ["get", "name"]];
  const matchCases: any[] = [];
  for (const [dutchName, translatedName] of Object.entries(exonyms)) {
    matchCases.push(dutchName, translatedName);
  }
  if (matchCases.length > 0) {
    return ["match", ["coalesce", ["get", "name:nl"], ["get", "name"]], ...matchCases, localName];
  }
  return localName;
}

export const getMapLabelExpression = (lang: string): any[] => getSettlementLabelExpression(lang);

/**
 * Applies language-aware place labels and theme-aware halos to the basemap.
 * Works with OpenMapTiles-schema styles (OpenFreeMap, MapTiler): every symbol layer on the
 * "place" source layer gets the localised name; country labels outside NL stay as they are.
 */
export function applyMapLabels(
  map: maplibregl.Map,
  lang: string,
  isDark?: boolean
): void {
  try {
    const style = map.getStyle();
    if (!style || !style.layers) return;

    const isDarkMode =
      isDark !== undefined
        ? isDark
        : (map.getContainer()?.classList.contains("dark") ?? false);
    const haloColor = isDarkMode ? "#1c1c1e" : "#ffffff";
    const labelExpr = getSettlementLabelExpression(lang);

    style.layers.forEach((layer) => {
      if (layer.type !== "symbol") return;
      const sourceLayer = "source-layer" in layer ? (layer as any)["source-layer"] : "";
      const idLower = layer.id.toLowerCase();
      const isPlaceLayer = sourceLayer === "place" || idLower.startsWith("place") || idLower.startsWith("label_");
      if (!isPlaceLayer || idLower.includes("country") || idLower.includes("state")) return;
      if (!map.getLayer(layer.id)) return;
      map.setLayoutProperty(layer.id, "text-field", labelExpr as any);
      map.setPaintProperty(layer.id, "text-halo-color", haloColor);
      map.setPaintProperty(layer.id, "text-halo-width", 1.6);
    });
  } catch (err) {
    console.warn("[MapView] Could not apply map labels:", err);
  }
}

export const applyMapLanguageAndLabelFilters = applyMapLabels;

interface StackedPickerState {
  orgs: Organization[];
  x: number;
  y: number;
  city: string;
}

export const MapView: React.FC<MapViewProps> = React.memo(({
  organizations,
  allOrganizations,
  fullData,
  totalPeopleCount,
  people,
  selectedOrganization,
  onSelectOrganization,
  onSelectPerson,
  onTogglePillar,
  theme,
  activeFilterCount = 0,
  filters,
  onFiltersChange,
  onResetFilters,
  onStepBack,
  canStepBack = false,
  canResetFilters = false,
  onViewModeChange,
  isLegendOpen,
  setIsLegendOpen,
  isOrgsOpen,
  setIsOrgsOpen,
  isProsOpen,
  setIsProsOpen,
  isFilterOpen,
  setIsFilterOpen,
  isVisible = true,
  activeView = "map",
}) => {
  const { t, language } = useTranslation();
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);
  const popupRef = useRef<maplibregl.Popup | null>(null);

  // Cluster DOM markers ONLY (individual dots run 100% natively on GPU WebGL layers!)
  const activeMarkersRef = useRef<Map<string, maplibregl.Marker>>(new Map());
  const seaSphereMarkerRef = useRef<maplibregl.Marker | null>(null);
  const [isExternalDrawerOpen, setIsExternalDrawerOpen] = useState(false);
  const clusterSvgCache = useRef<Map<string, string>>(new Map());
  const clusterStatsCache = useRef<Map<number, Record<string, number>>>(new Map());
  const rafIdRef = useRef<number | null>(null);
  const isSwitchingThemeRef = useRef(false);
  const overviewZoomRef = useRef(8.5);
  const overviewCenterRef = useRef<[number, number]>([4.45, 51.98]);
  const hoveredOrgIdRef = useRef<string | null>(null);
  const hoveredStackCountRef = useRef<number>(-1);

  const [zoomBounds, setZoomBounds] = useState({ isMin: true, isMax: false });
  const [stackedPicker, setStackedPicker] = useState<StackedPickerState | null>(null);
  const [stackedSearch, setStackedSearch] = useState("");

  const colorMode = filters?.colorMode ?? "pillar";
  const isDarkMode = theme === "dark";

  // Persistent reference mirrors for map callbacks
  const colorModeRef = useRef(colorMode);
  colorModeRef.current = colorMode;

  const themeRef = useRef(theme);
  themeRef.current = theme;

  const isVisibleRef = useRef(isVisible);
  isVisibleRef.current = isVisible;

  const onSelectOrgRef = useRef(onSelectOrganization);
  onSelectOrgRef.current = onSelectOrganization;

  const selectedOrgIdRef = useRef<string | null>(selectedOrganization?.id ?? null);
  selectedOrgIdRef.current = selectedOrganization?.id ?? null;

  const tRef = useRef(t);
  tRef.current = t;

  const languageRef = useRef(language);
  languageRef.current = language;

  // Quick lookup map of all organizations by ID
  const orgMap = useMemo(() => {
    const map = new Map<string, Organization>();
    for (const org of allOrganizations) {
      map.set(org.id, org);
    }
    return map;
  }, [allOrganizations]);

  const orgMapRef = useRef(orgMap);
  orgMapRef.current = orgMap;

  // All available pillars across full dataset for the legend
  const allAvailablePillars = useMemo(() => {
    const set = new Set<string>();
    for (const org of allOrganizations) {
      if (org.pillar) set.add(org.pillar);
    }
    return Array.from(set).sort();
  }, [allOrganizations]);

  const baseOrganizations = useMemo(() => {
    if (!allOrganizations) return [];
    if (filters?.showAllOrganisations) return allOrganizations;
    return allOrganizations.filter((org) => org.hasLinkedTalent !== false);
  }, [allOrganizations, filters?.showAllOrganisations]);

  // Pillar counts for the legend
  const pillarCounts = useMemo(() => {
    const counts = new Map<string, number>();
    for (const org of baseOrganizations) {
      if (org.pillar) {
        counts.set(org.pillar, (counts.get(org.pillar) ?? 0) + 1);
      }
    }
    return counts;
  }, [baseOrganizations]);

  // Actor group counts for the legend
  const actorGroupCounts = useMemo(() => {
    const counts = new Map<ActorGroup, number>();
    for (const org of baseOrganizations) {
      const g = getActorGroup(org);
      counts.set(g, (counts.get(g) ?? 0) + 1);
    }
    return counts;
  }, [baseOrganizations]);

  // Split organizations into inside the Netherlands (regular map points) and outside (Sea Sphere)
  const { insideNlOrgs, outsideNlOrgs } = useMemo(() => {
    const inside: Organization[] = [];
    const outside: Organization[] = [];
    for (const org of organizations) {
      if (isExternalOrganization(org)) {
        outside.push(org);
      } else {
        inside.push(org);
      }
    }
    return { insideNlOrgs: inside, outsideNlOrgs: outside };
  }, [organizations]);

  const insideNlOrgsRef = useRef(insideNlOrgs);
  insideNlOrgsRef.current = insideNlOrgs;

  // GeoJSON dataset: depends ONLY on insideNlOrgs (NO external orgs clustered on Hofplein roundabout!)
  const orgsGeoJson = useMemo(() => {
    return {
      type: "FeatureCollection" as const,
      features: insideNlOrgs.map((org) => {
        const pillarKey = PILLAR_LOOKUP_MAP[org.pillar]?.key ?? org.pillar;
        const actorGroup = getActorGroup(org);

        return {
          type: "Feature" as const,
          geometry: {
            type: "Point" as const,
            coordinates: [org.location.lng, org.location.lat],
          },
          properties: {
            id: org.id,
            name: org.name,
            pillar: org.pillar,
            pillarKey,
            actorGroup,
            col_pl: colorForPillar(org.pillar, "light"),
            col_pd: colorForPillar(org.pillar, "dark"),
            col_gl: colorForActorGroup(actorGroup, "light"),
            col_gd: colorForActorGroup(actorGroup, "dark"),
          },
        };
      }),
    };
  }, [insideNlOrgs]);

  const orgsGeoJsonRef = useRef(orgsGeoJson);
  orgsGeoJsonRef.current = orgsGeoJson;

  // Setup the Netherlands boundary layer: faint province fill + borders, strong national outline
  const setupNLBoundary = useCallback((mapInstance: maplibregl.Map, isDark: boolean) => {
    if (!mapInstance.getSource("nl-boundary")) {
      mapInstance.addSource("nl-boundary", {
        type: "geojson",
        data: netherlandsGeoJSON as any,
      });
    }

    if (!mapInstance.getLayer("nl-fill")) {
      mapInstance.addLayer({
        id: "nl-fill",
        type: "fill",
        source: "nl-boundary",
        filter: ["==", ["get", "kind"], "province"],
        paint: {
          "fill-color": isDark ? "#9fb3d9" : "#021c4d",
          "fill-opacity": isDark ? 0.03 : 0.025,
        },
      });
    }

    if (!mapInstance.getLayer("nl-province-line")) {
      mapInstance.addLayer({
        id: "nl-province-line",
        type: "line",
        source: "nl-boundary",
        filter: ["==", ["get", "kind"], "province"],
        paint: {
          "line-color": isDark ? "#9fb3d9" : "#021c4d",
          "line-width": 0.8,
          "line-opacity": isDark ? 0.22 : 0.22,
          "line-dasharray": [3, 2],
        },
      });
    }

    if (!mapInstance.getLayer("nl-line")) {
      mapInstance.addLayer({
        id: "nl-line",
        type: "line",
        source: "nl-boundary",
        filter: ["==", ["get", "kind"], "country"],
        layout: { "line-join": "round", "line-cap": "round" },
        paint: {
          "line-color": isDark ? "#9fb3d9" : "#021c4d",
          "line-width": 1.6,
          "line-opacity": isDark ? 0.6 : 0.75,
        },
      });
    }
  }, []);

  // Setup organization source, worker-side clusterProperties & GPU WebGL circle layers
  const setupOrganizationLayers = useCallback((mapInstance: maplibregl.Map, isDark: boolean, data: any) => {
    if (mapInstance.getSource("organizations-source")) {
      (mapInstance.getSource("organizations-source") as maplibregl.GeoJSONSource).setData(data);
    } else {
      mapInstance.addSource("organizations-source", {
        type: "geojson",
        data,
        cluster: true,
        clusterMaxZoom: 15,
        clusterRadius: 50,
        clusterProperties: CLUSTER_PROPERTIES,
      });
    }

    const activeColorProp = getActiveColorProp(colorModeRef.current, isDark);
    const strokeCol = isDark ? "#1c1c1e" : "#ffffff";

    // 1. Clusters anchor layer for queryRenderedFeatures
    if (!mapInstance.getLayer("clusters")) {
      mapInstance.addLayer({
        id: "clusters",
        type: "circle",
        source: "organizations-source",
        filter: ["has", "point_count"],
        paint: {
          "circle-opacity": 0,
          "circle-radius": 1,
        },
      });
    }

    // 2. Native WebGL uniform company dots (0 DOM nodes, 120Hz+ pan/zoom)
    if (!mapInstance.getLayer("unclustered-points")) {
      mapInstance.addLayer({
        id: "unclustered-points",
        type: "circle",
        source: "organizations-source",
        filter: ["!", ["has", "point_count"]],
        paint: {
          "circle-radius": ["interpolate", ["linear"], ["zoom"], 8, 5, 13, 6, 16, 7],
          "circle-color": ["get", activeColorProp],
          "circle-stroke-width": 1.75,
          "circle-stroke-color": strokeCol,
          "circle-opacity": 0.96,
        },
      });
    }

    // 3. Hover ring + enlarged dot (GPU filter update in 0ms)
    if (!mapInstance.getLayer("unclustered-points-hover")) {
      mapInstance.addLayer({
        id: "unclustered-points-hover",
        type: "circle",
        source: "organizations-source",
        filter: ["==", ["get", "id"], hoveredOrgIdRef.current ?? ""],
        paint: {
          "circle-radius": ["interpolate", ["linear"], ["zoom"], 8, 7, 13, 8.2, 16, 9.5],
          "circle-color": ["get", activeColorProp],
          "circle-stroke-width": 2.5,
          "circle-stroke-color": isDark ? "#ff8a5c" : "#021c4d",
          "circle-opacity": 1,
        },
      });
    }

    // 4. Selected organization halo ring
    if (!mapInstance.getLayer("unclustered-points-selected-ring")) {
      mapInstance.addLayer({
        id: "unclustered-points-selected-ring",
        type: "circle",
        source: "organizations-source",
        filter: ["==", ["get", "id"], selectedOrgIdRef.current ?? ""],
        paint: {
          "circle-radius": ["interpolate", ["linear"], ["zoom"], 8, 11.5, 13, 13, 16, 14.5],
          "circle-color": isDark ? "rgba(255, 138, 92, 0.22)" : "rgba(255, 96, 37, 0.18)",
          "circle-stroke-width": 2.5,
          "circle-stroke-color": isDark ? "#ff8a5c" : "#ff6025",
        },
      });
    }

    // 5. Selected organization core dot (sits cleanly on top of any stacked orgs)
    if (!mapInstance.getLayer("unclustered-points-selected-core")) {
      mapInstance.addLayer({
        id: "unclustered-points-selected-core",
        type: "circle",
        source: "organizations-source",
        filter: ["==", ["get", "id"], selectedOrgIdRef.current ?? ""],
        paint: {
          "circle-radius": ["interpolate", ["linear"], ["zoom"], 8, 6.5, 13, 7.5, 16, 8.8],
          "circle-color": ["get", activeColorProp],
          "circle-stroke-width": 2.2,
          "circle-stroke-color": strokeCol,
        },
      });
    }
  }, []);

  // SVG Caching with bounded cap
  const getOrGenerateClusterSvg = useCallback(
    (
      clusterId: number,
      count: number,
      counts: Record<string, number> | undefined,
      mode: "pillar" | "actorGroup",
      themeMode: "light" | "dark"
    ): string => {
      const countsKey = counts ? Object.keys(counts).sort().map((k) => `${k}:${counts[k]}`).join(",") : "none";
      const cacheKey = `${clusterId}-${mode}-${themeMode}-${count}-${countsKey}`;
      let svg = clusterSvgCache.current.get(cacheKey);
      if (!svg) {
        if (clusterSvgCache.current.size > 400) {
          clusterSvgCache.current.clear();
        }
        svg = generateClusterDonutSvg(count, counts, mode, themeMode);
        clusterSvgCache.current.set(cacheKey, svg);
      }
      return svg;
    },
    []
  );

  // Refresh cluster donut SVGs synchronously from embedded clusterProperties (no marker removal, no worker fetch)
  const refreshVisibleClusterColors = useCallback(() => {
    const mode = colorModeRef.current;
    const tMode = themeRef.current;
    for (const marker of activeMarkersRef.current.values()) {
      const el = marker.getElement();
      if (!el) continue;
      el.classList.toggle("dark", tMode === "dark");
      const cData = (el as any)._clusterData as
        | { clusterId: number; count: number; props?: Record<string, any> }
        | undefined;
      if (!cData) continue;
      const counts =
        extractClusterCountsFromProps(cData.props, mode) ??
        clusterStatsCache.current.get(cData.clusterId);
      if (counts) {
        el.innerHTML = getOrGenerateClusterSvg(cData.clusterId, cData.count, counts, mode, tMode);
      }
    }
  }, [getOrGenerateClusterSvg]);

  const updateClusterMarkersRef = useRef<() => void>(() => {});

  // Single-per-frame rAF scheduler (smooth on 60/120/144Hz monitors without layout thrash)
  const scheduleClusterUpdate = useCallback(() => {
    if (rafIdRef.current !== null) return;
    rafIdRef.current = requestAnimationFrame(() => {
      rafIdRef.current = null;
      updateClusterMarkersRef.current();
    });
  }, []);

  // Update ONLY cluster donut DOM markers (unclustered companies live natively on GPU WebGL layers!)
  const updateClusterMarkers = useCallback(() => {
    updateClusterMarkersRef.current = updateClusterMarkers;
    const map = mapRef.current;
    if (!map || !map.getSource("organizations-source") || !map.getLayer("clusters")) return;
    if (isSwitchingThemeRef.current) return;

    let features: maplibregl.MapGeoJSONFeature[] = [];
    try {
      features = map.queryRenderedFeatures({ layers: ["clusters"] });
    } catch {
      return;
    }

    const currentMarkers = activeMarkersRef.current;
    const currentKeys = new Set<string>();

    if (features && features.length > 0) {
      for (const feat of features) {
        const coords = (feat.geometry as any)?.coordinates as [number, number];
        if (!coords || !Array.isArray(coords)) continue;

        const lng = coords[0];
        const lat = coords[1];
        if (Number.isNaN(lng) || Number.isNaN(lat)) continue;
        if (lng < NL_MAX_BOUNDS[0][0] || lng > NL_MAX_BOUNDS[1][0] || lat < NL_MAX_BOUNDS[0][1] || lat > NL_MAX_BOUNDS[1][1]) continue;

        const clusterId = feat.properties?.cluster_id;
        if (clusterId == null) continue;
        const key = `cluster_${clusterId}`;
        if (currentKeys.has(key)) continue;
        currentKeys.add(key);

        const count = feat.properties.point_count as number;
        const workerCounts = extractClusterCountsFromProps(feat.properties, colorModeRef.current);
        const counts = workerCounts ?? clusterStatsCache.current.get(clusterId);

        const existingMarker = currentMarkers.get(key);
        if (existingMarker) {
          existingMarker.setLngLat([lng, lat]);
          const el = existingMarker.getElement();
          if (el) {
            const cData = (el as any)._clusterData;
            if (cData) {
              cData.coords = [lng, lat];
              cData.props = feat.properties;
              if (cData.count !== count) {
                cData.count = count;
                el.innerHTML = getOrGenerateClusterSvg(
                  clusterId,
                  count,
                  counts,
                  colorModeRef.current,
                  themeRef.current
                );
              }
            }
          }
        } else {
          const svgHtml = getOrGenerateClusterSvg(
            clusterId,
            count,
            counts,
            colorModeRef.current,
            themeRef.current
          );

          const el = document.createElement("div");
          el.className = `cluster-donut-marker ${themeRef.current === "dark" ? "dark" : ""}`;
          el.style.cursor = "pointer";
          el.style.userSelect = "none";
          (el as any)._clusterData = { clusterId, coords: [lng, lat], count, props: feat.properties };

          el.addEventListener("mouseenter", () => {
            const inner = el.querySelector(".donut-cluster-inner") as HTMLElement | null;
            if (inner) inner.style.transform = "scale(1.08)";
          });
          el.addEventListener("mouseleave", () => {
            const inner = el.querySelector(".donut-cluster-inner") as HTMLElement | null;
            if (inner) inner.style.transform = "scale(1)";
          });
          el.addEventListener("click", async (e) => {
            e.stopPropagation();
            setStackedPicker(null);
            const cData = (el as any)._clusterData;
            if (!cData) return;
            const currentMap = mapRef.current;
            if (!currentMap) return;

            const source = currentMap.getSource("organizations-source") as maplibregl.GeoJSONSource | undefined;
            const currentZoom = currentMap.getZoom();
            if (source && typeof source.getClusterExpansionZoom === "function") {
              try {
                const expansionZoom = await source.getClusterExpansionZoom(cData.clusterId);
                const targetZoom = Math.min(Math.max(expansionZoom, currentZoom + 1.8), 17);
                currentMap.flyTo({
                  center: cData.coords,
                  zoom: targetZoom,
                  duration: 600,
                  essential: true,
                });
                return;
              } catch {}
            }
            currentMap.flyTo({
              center: cData.coords,
              zoom: Math.min(currentZoom + 2, 17),
              duration: 600,
              essential: true,
            });
          });

          el.innerHTML = svgHtml;

          const newMarker = new maplibregl.Marker({ element: el, anchor: "center" })
            .setLngLat([lng, lat])
            .addTo(map);

          currentMarkers.set(key, newMarker);

          // Rare fallback only if custom uploaded dataset lacks canonical pillar keys
          if (!counts) {
            const source = map.getSource("organizations-source") as maplibregl.GeoJSONSource | undefined;
            if (source && typeof source.getClusterLeaves === "function") {
              source
                .getClusterLeaves(clusterId, Math.min(count, 5000), 0)
                .then((leaves) => {
                  const fallbackCounts: Record<string, number> = {};
                  for (const leaf of leaves) {
                    const p = leaf.properties as any;
                    const cKey = colorModeRef.current === "actorGroup" ? p.actorGroup : p.pillar;
                    if (cKey) {
                      fallbackCounts[cKey] = (fallbackCounts[cKey] || 0) + 1;
                    }
                  }
                  clusterStatsCache.current.set(clusterId, fallbackCounts);
                  const activeMarker = activeMarkersRef.current.get(key);
                  if (activeMarker) {
                    const mEl = activeMarker.getElement();
                    mEl.innerHTML = getOrGenerateClusterSvg(
                      clusterId,
                      count,
                      fallbackCounts,
                      colorModeRef.current,
                      themeRef.current
                    );
                  }
                })
                .catch(() => {});
            }
          }
        }
      }
    }

    // Guard against race condition: if worker is still calculating tiles after setData,
    // features will be empty temporarily. Don't purge rendered markers if source is still computing!
    if (currentKeys.size === 0 && insideNlOrgsRef.current.length > 0) {
      if (typeof map.isSourceLoaded === "function" && !map.isSourceLoaded("organizations-source")) {
        scheduleClusterUpdate();
        return;
      }
    }

    // Always prune markers no longer rendered (also cleans up when 0 features exist!)
    for (const [key, marker] of currentMarkers.entries()) {
      if (!currentKeys.has(key)) {
        marker.remove();
        currentMarkers.delete(key);
      }
    }
  }, [getOrGenerateClusterSvg, scheduleClusterUpdate]);

  // Update Sea Sphere marker on the North Sea for organizations outside the Netherlands
  const updateSeaSphereMarker = useCallback(() => {
    const map = mapRef.current;
    if (!map) return;

    if (outsideNlOrgs.length === 0) {
      if (seaSphereMarkerRef.current) {
        seaSphereMarkerRef.current.remove();
        seaSphereMarkerRef.current = null;
      }
      return;
    }

    const counts: Record<string, number> = {};
    for (const org of outsideNlOrgs) {
      const key = colorModeRef.current === "actorGroup" ? getActorGroup(org) : org.pillar;
      counts[key] = (counts[key] ?? 0) + 1;
    }

    const html = generateSeaSphereSvg(
      outsideNlOrgs.length,
      counts,
      colorModeRef.current,
      themeRef.current
    );

    if (seaSphereMarkerRef.current) {
      const el = seaSphereMarkerRef.current.getElement();
      el.innerHTML = html;
    } else {
      const el = document.createElement("div");
      el.className = "sea-sphere-marker cursor-pointer";
      el.innerHTML = html;
      el.addEventListener("click", (e) => {
        e.stopPropagation();
        setIsExternalDrawerOpen(true);
      });

      const marker = new maplibregl.Marker({ element: el, anchor: "center" })
        .setLngLat(SEA_SPHERE_COORDS)
        .addTo(map);

      seaSphereMarkerRef.current = marker;
    }
  }, [outsideNlOrgs]);

  // Sync Sea Sphere when outsideNlOrgs changes
  useEffect(() => {
    updateSeaSphereMarker();
  }, [updateSeaSphereMarker]);

  // Resize + sync when switching back to MapView
  useEffect(() => {
    if (isVisible && mapRef.current) {
      mapRef.current.resize();
      updateClusterMarkers();
    } else if (!isVisible) {
      setStackedPicker(null);
      if (popupRef.current) popupRef.current.remove();
    }
  }, [isVisible, updateClusterMarkers]);

  // Initialize MapLibre once on mount
  useEffect(() => {
    if (!mapContainerRef.current || mapRef.current) return;

    const initialIsDark = themeRef.current === "dark";
    const map = new maplibregl.Map({
      container: mapContainerRef.current,
      style: initialIsDark ? DARK_STYLE : LIGHT_STYLE,
      center: overviewCenterRef.current,
      zoom: 9.0,
      maxZoom: 18.0,
      maxBounds: NL_MAX_BOUNDS,
      renderWorldCopies: false,
      dragRotate: false,
      pitchWithRotate: false,
      attributionControl: false,
    });
    mapRef.current = map;

    const calculateOverview = (mapInstance: maplibregl.Map) => {
      const cam = mapInstance.cameraForBounds(NL_BOUNDS, { padding: NL_PADDING });
      if (cam && typeof cam.zoom === "number") {
        overviewZoomRef.current = cam.zoom;
        if (cam.center) {
          const c = maplibregl.LngLat.convert(cam.center);
          overviewCenterRef.current = [c.lng, c.lat];
        }
        mapInstance.setMinZoom(cam.zoom);
        return cam;
      }
      return null;
    };

    const syncZoomAndDragState = () => {
      if (!mapRef.current) return;
      const z = mapRef.current.getZoom();
      const minZ = mapRef.current.getMinZoom();
      const maxZ = mapRef.current.getMaxZoom();

      if (z <= minZ + 0.05) {
        if (mapRef.current.dragPan.isEnabled()) {
          mapRef.current.dragPan.disable();
        }
      } else if (!mapRef.current.dragPan.isEnabled()) {
        mapRef.current.dragPan.enable();
      }

      const isMin = z <= minZ + 0.05;
      const isMax = z >= maxZ - 0.05;
      setZoomBounds((prev) =>
        prev.isMin === isMin && prev.isMax === isMax ? prev : { isMin, isMax }
      );
    };

    const clearHoverState = () => {
      hoveredOrgIdRef.current = null;
      hoveredStackCountRef.current = -1;
      map.getCanvas().style.cursor = "";
      if (map.getLayer("unclustered-points-hover")) {
        try {
          map.setFilter("unclustered-points-hover", ["==", ["get", "id"], ""]);
        } catch {}
      }
      if (popupRef.current) {
        popupRef.current.remove();
      }
    };

    map.on("load", () => {
      const isDark = themeRef.current === "dark";
      setupNLBoundary(map, isDark);
      setupOrganizationLayers(map, isDark, orgsGeoJsonRef.current);
      applyMapLabels(map, languageRef.current, isDark);

      const cam = calculateOverview(map);
      if (cam && cam.center) {
        map.jumpTo({ center: cam.center, zoom: cam.zoom });
        map.dragPan.disable();
      }

      syncZoomAndDragState();
      updateSeaSphereMarker();
      map.once("idle", () => {
        updateClusterMarkers();
        updateSeaSphereMarker();
      });
      scheduleClusterUpdate();
    });

    map.on("resize", () => {
      if (!mapRef.current) return;
      const cam = calculateOverview(mapRef.current);
      if (cam && mapRef.current.getZoom() <= mapRef.current.getMinZoom() + 0.05) {
        mapRef.current.jumpTo({ center: cam.center, zoom: cam.zoom });
        mapRef.current.dragPan.disable();
      }
      syncZoomAndDragState();
    });

    map.on("movestart", () => {
      setStackedPicker(null);
    });

    map.on("move", () => {
      if (isSwitchingThemeRef.current) return;
      scheduleClusterUpdate();
    });

    map.on("zoom", () => {
      syncZoomAndDragState();
      if (isSwitchingThemeRef.current) return;
      scheduleClusterUpdate();
    });

    map.on("dragstart", () => {
      if (mapRef.current && mapRef.current.getZoom() <= mapRef.current.getMinZoom() + 0.05) {
        mapRef.current.dragPan.disable();
      }
    });

    map.on("moveend", () => {
      syncZoomAndDragState();
      if (isSwitchingThemeRef.current) return;
      scheduleClusterUpdate();
    });

    // GPU WebGL hover over individual company dots
    map.on("mousemove", "unclustered-points", (e) => {
      if (isSwitchingThemeRef.current || !map.getLayer("unclustered-points")) return;
      const box: [maplibregl.PointLike, maplibregl.PointLike] = [
        [e.point.x - 5, e.point.y - 5],
        [e.point.x + 5, e.point.y + 5],
      ];
      const hitFeatures = map.queryRenderedFeatures(box, { layers: ["unclustered-points"] });
      const uniqueIds: string[] = [];
      const seen = new Set<string>();
      for (const f of hitFeatures) {
        const fid = f.properties?.id as string | undefined;
        if (fid && !seen.has(fid)) {
          seen.add(fid);
          uniqueIds.push(fid);
        }
      }

      if (uniqueIds.length === 0) {
        clearHoverState();
        return;
      }

      const topId = uniqueIds[0];
      const org = orgMapRef.current.get(topId);
      if (!org) {
        clearHoverState();
        return;
      }

      const stackCount = uniqueIds.length - 1;
      if (hoveredOrgIdRef.current === topId && hoveredStackCountRef.current === stackCount) {
        return;
      }

      hoveredOrgIdRef.current = topId;
      hoveredStackCountRef.current = stackCount;
      map.getCanvas().style.cursor = "pointer";
      if (map.getLayer("unclustered-points-hover")) {
        map.setFilter("unclustered-points-hover", ["==", ["get", "id"], topId]);
      }

      if (!popupRef.current) {
        popupRef.current = new maplibregl.Popup({
          closeButton: false,
          closeOnClick: false,
          offset: 12,
          className: "apple-map-popup",
        });
      }

      const coords = ((hitFeatures[0].geometry as any)?.coordinates as [number, number]) || [
        org.location?.lng ?? 4.4777,
        org.location?.lat ?? 51.9244,
      ];
      const tooltipHtml = createTooltipHtml(
        org,
        colorModeRef.current,
        themeRef.current,
        tRef.current,
        uniqueIds.length - 1
      );
      popupRef.current.setLngLat(coords).setHTML(tooltipHtml).addTo(map);
    });

    map.on("mouseleave", "unclustered-points", clearHoverState);

    // GPU WebGL click on individual dot (handles single org OR stacked coordinate picker!)
    map.on("click", "unclustered-points", (e) => {
      e.originalEvent?.stopPropagation();
      if (popupRef.current) popupRef.current.remove();

      const box: [maplibregl.PointLike, maplibregl.PointLike] = [
        [e.point.x - 6, e.point.y - 6],
        [e.point.x + 6, e.point.y + 6],
      ];
      const hitFeatures = map.queryRenderedFeatures(box, { layers: ["unclustered-points"] });
      const matchedOrgs: Organization[] = [];
      const seen = new Set<string>();
      for (const f of hitFeatures) {
        const fid = f.properties?.id as string | undefined;
        if (fid && !seen.has(fid)) {
          seen.add(fid);
          const org = orgMapRef.current.get(fid);
          if (org) matchedOrgs.push(org);
        }
      }

      if (matchedOrgs.length === 0) return;

      if (matchedOrgs.length === 1) {
        setStackedPicker(null);
        onSelectOrgRef.current?.(matchedOrgs[0]);
        return;
      }

      // Stacked organizations on the same coordinate (e.g. several groups on one campus) -> clean Liquid Glass picker
      matchedOrgs.sort((a, b) => a.name.localeCompare(b.name, "en"));
      setStackedSearch("");
      setStackedPicker({
        orgs: matchedOrgs,
        x: e.point.x,
        y: e.point.y,
        city: formatCityName(matchedOrgs[0].location?.city) || "",
      });
    });

    // Click empty map background closes stacked picker
    map.on("click", (e) => {
      const layersToCheck = ["unclustered-points", "clusters"].filter((id) => map.getLayer(id));
      if (layersToCheck.length === 0) {
        setStackedPicker(null);
        return;
      }
      const box: [maplibregl.PointLike, maplibregl.PointLike] = [
        [e.point.x - 6, e.point.y - 6],
        [e.point.x + 6, e.point.y + 6],
      ];
      const hits = map.queryRenderedFeatures(box, { layers: layersToCheck });
      if (hits.length === 0) {
        setStackedPicker(null);
      }
    });

    const handleSourceData = (e: any) => {
      if (e.sourceId === "organizations-source" && e.isSourceLoaded) {
        scheduleClusterUpdate();
      }
    };
    map.on("sourcedata", handleSourceData);

    return () => {
      map.off("sourcedata", handleSourceData);
      if (rafIdRef.current !== null) {
        cancelAnimationFrame(rafIdRef.current);
        rafIdRef.current = null;
      }
      for (const marker of activeMarkersRef.current.values()) {
        marker.remove();
      }
      activeMarkersRef.current.clear();
      if (seaSphereMarkerRef.current) {
        seaSphereMarkerRef.current.remove();
        seaSphereMarkerRef.current = null;
      }
      clusterSvgCache.current.clear();
      clusterStatsCache.current.clear();
      if (popupRef.current) {
        popupRef.current.remove();
        popupRef.current = null;
      }
      map.remove();
      mapRef.current = null;
    };
  }, [setupNLBoundary, setupOrganizationLayers, updateClusterMarkers, scheduleClusterUpdate]);

  // Close stacked picker on Escape
  useEffect(() => {
    if (!stackedPicker) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setStackedPicker(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [stackedPicker]);

  // Zero-flicker Dark/Light Theme Switch (fixes isSwitchingTheme race & updates dot + donut colors)
  const isFirstThemeRender = useRef(true);
  useEffect(() => {
    if (isFirstThemeRender.current) {
      isFirstThemeRender.current = false;
      return;
    }
    const map = mapRef.current;
    if (!map) return;

    isSwitchingThemeRef.current = true;
    clusterSvgCache.current.clear();
    mapContainerRef.current?.classList.toggle("dark", isDarkMode);
    refreshVisibleClusterColors();

    map.setStyle(isDarkMode ? DARK_STYLE : LIGHT_STYLE);
    map.once("style.load", () => {
      setupNLBoundary(map, isDarkMode);
      setupOrganizationLayers(map, isDarkMode, orgsGeoJsonRef.current);
      applyMapLabels(map, languageRef.current, isDarkMode);
      isSwitchingThemeRef.current = false;
      scheduleClusterUpdate();
      updateSeaSphereMarker();
    });
  }, [isDarkMode, setupNLBoundary, setupOrganizationLayers, refreshVisibleClusterColors, scheduleClusterUpdate, updateSeaSphereMarker]);

  // 0ms dynamische taalwissel op kaartlabels (officiële exoniemen) zonder herladen van de stijl
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    const isDark = themeRef.current === "dark";
    if (map.isStyleLoaded()) {
      applyMapLabels(map, language, isDark);
    } else {
      map.once("style.load", () => {
        applyMapLabels(map, language, isDark);
      });
    }
  }, [language]);

  // Update GeoJSON data ONLY when filtered organizations actually change (NEVER on colorMode/theme/select)
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    clusterStatsCache.current.clear();
    clusterSvgCache.current.clear();
    const source = map.getSource("organizations-source") as maplibregl.GeoJSONSource | undefined;
    if (source) {
      source.setData(orgsGeoJson);
      if (!isSwitchingThemeRef.current) {
        scheduleClusterUpdate();
        map.once("idle", () => {
          updateClusterMarkers();
        });
        const t1 = setTimeout(scheduleClusterUpdate, 60);
        const t2 = setTimeout(scheduleClusterUpdate, 180);
        const t3 = setTimeout(scheduleClusterUpdate, 400);
        return () => {
          clearTimeout(t1);
          clearTimeout(t2);
          clearTimeout(t3);
        };
      }
    }
  }, [orgsGeoJson, scheduleClusterUpdate, updateClusterMarkers]);

  // Instant <1ms paint & donut recolor on colorMode change (NO setData, NO marker destruction!)
  const isFirstColorModeRender = useRef(true);
  useEffect(() => {
    if (isFirstColorModeRender.current) {
      isFirstColorModeRender.current = false;
      return;
    }
    const map = mapRef.current;
    if (!map) return;

    hoveredStackCountRef.current = -1;
    const activeColorProp = getActiveColorProp(colorMode, themeRef.current === "dark");
    try {
      if (map.getLayer("unclustered-points")) {
        map.setPaintProperty("unclustered-points", "circle-color", ["get", activeColorProp]);
      }
      if (map.getLayer("unclustered-points-hover")) {
        map.setPaintProperty("unclustered-points-hover", "circle-color", ["get", activeColorProp]);
      }
      if (map.getLayer("unclustered-points-selected-core")) {
        map.setPaintProperty("unclustered-points-selected-core", "circle-color", ["get", activeColorProp]);
      }
    } catch {}

    clusterSvgCache.current.clear();
    refreshVisibleClusterColors();
    updateSeaSphereMarker();
  }, [colorMode, refreshVisibleClusterColors, updateSeaSphereMarker]);

  // Instant GPU highlight & single smooth flyTo for selectedOrganization (skipped while hidden!)
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    const selectedId = selectedOrganization?.id ?? "";
    try {
      if (map.getLayer("unclustered-points-selected-ring")) {
        map.setFilter("unclustered-points-selected-ring", ["==", ["get", "id"], selectedId]);
      }
      if (map.getLayer("unclustered-points-selected-core")) {
        map.setFilter("unclustered-points-selected-core", ["==", ["get", "id"], selectedId]);
      }
    } catch {}

    if (!selectedOrganization || !isVisibleRef.current) return;

    if (isExternalOrganization(selectedOrganization)) {
      map.flyTo({
        center: SEA_SPHERE_COORDS,
        zoom: 11.5,
        duration: 700,
        essential: true,
      });
      return;
    }

    const currentZoom = map.getZoom();
    const targetZoom = Math.min(Math.max(currentZoom + 1.5, 13.5), 17);
    map.flyTo({
      center: [selectedOrganization.location.lng, selectedOrganization.location.lat],
      zoom: targetZoom,
      duration: 700,
      essential: true,
    });
  }, [selectedOrganization]);

  // Recenter handler for topbar
  const handleRecenter = useCallback(() => {
    if (!mapRef.current) return;
    setStackedPicker(null);
    mapRef.current.flyTo({
      center: overviewCenterRef.current,
      zoom: overviewZoomRef.current,
      pitch: 0,
      bearing: 0,
      duration: 600,
      essential: true,
    });
    mapRef.current.once("moveend", () => {
      if (mapRef.current) {
        mapRef.current.setCenter(overviewCenterRef.current);
        mapRef.current.dragPan.disable();
      }
    });
  }, []);

  const handleCloseFilter = useCallback(() => setIsFilterOpen(false), [setIsFilterOpen]);
  const handleCloseLegend = useCallback(() => setIsLegendOpen(false), [setIsLegendOpen]);

  const renderedFilterContent = useMemo(() => (
    <FilterSidebar
      activeView="map"
      embedMode={true}
      filteredCount={organizations.length}
      filters={filters || ({} as any)}
      fullData={fullData || null}
      isOpen={true}
      onClose={handleCloseFilter}
      onFiltersChange={onFiltersChange || (() => {})}
      onReset={onResetFilters || (() => {})}
      theme={theme}
    />
  ), [organizations.length, filters, fullData, handleCloseFilter, onFiltersChange, onResetFilters, theme]);

  const renderedLegendContent = useMemo(() => (
    <Legend
      activeView="map"
      actorGroupCounts={actorGroupCounts}
      allAvailablePillars={allAvailablePillars}
      colorMode={colorMode}
      filters={filters}
      onClose={handleCloseLegend}
      onFiltersChange={onFiltersChange}
      onTogglePillar={onTogglePillar}
      pillarCounts={pillarCounts}
      theme={theme}
    />
  ), [actorGroupCounts, allAvailablePillars, colorMode, filters, handleCloseLegend, onFiltersChange, onTogglePillar, pillarCounts, theme]);

  const filteredStackedOrgs = useMemo(() => {
    if (!stackedPicker) return [];
    const q = stackedSearch.trim().toLowerCase();
    if (!q) return stackedPicker.orgs;
    return stackedPicker.orgs.filter(
      (o) => o.name.toLowerCase().includes(q) || o.pillar.toLowerCase().includes(q)
    );
  }, [stackedPicker, stackedSearch]);

  // Clamp stacked picker safely inside viewport (below ExplorerTopBar & above MapYoMap CTA pill)
  const pickerPosition = useMemo(() => {
    if (!stackedPicker || !mapContainerRef.current) return { left: 16, top: 80 };
    const rect = mapContainerRef.current.getBoundingClientRect();
    const width = 288;
    const estHeight = Math.min(340, 88 + Math.min(stackedPicker.orgs.length, 6) * 44);
    const left = Math.max(16, Math.min(stackedPicker.x + 12, rect.width - width - 16));
    const top = Math.max(72, Math.min(stackedPicker.y - 24, rect.height - estHeight - 76));
    return { left, top };
  }, [stackedPicker]);

  return (
    <div className="relative h-full w-full overflow-hidden bg-[#f4f3f0] dark:bg-[#1c1c1e] transition-colors duration-250">
      {/* Unified Top Controls */}
      <ExplorerTopBar
        activeFilterCount={activeFilterCount}
        activeSubView={activeView === "network" ? "network" : "map"}
        allOrganizations={allOrganizations}
        relationships={fullData?.relationships}
        canResetFilters={canResetFilters}
        canStepBack={canStepBack}
        filterContent={renderedFilterContent}
        isFilterOpen={isFilterOpen}
        isLegendOpen={isLegendOpen}
        isOrgsOpen={isOrgsOpen}
        isProsOpen={isProsOpen}
        legendContent={renderedLegendContent}
        onRecenter={handleRecenter}
        onResetFilters={onResetFilters}
        onSelectOrganization={onSelectOrganization}
        onSelectPerson={onSelectPerson}
        onStepBack={onStepBack}
        onViewModeChange={onViewModeChange}
        organizations={organizations}
        people={people}
        recenterTitle={t("recenterMapTooltip")}
        setIsFilterOpen={setIsFilterOpen}
        setIsLegendOpen={setIsLegendOpen}
        setIsOrgsOpen={setIsOrgsOpen}
        setIsProsOpen={setIsProsOpen}
        theme={theme}
        totalPeopleCount={totalPeopleCount}
      />

      {/* MapLibre WebGL Vector Map Container */}
      <div ref={mapContainerRef} className="w-full h-full z-[1] bg-[#f2f3f0] dark:bg-[#0c0c0c] transition-colors duration-250" />

      {/* Stacked Location Picker when multiple companies share the exact same coordinate */}
      {stackedPicker && (
        <div
          className="absolute z-30 w-72 rounded-[20px] liquid-glass-strong overflow-hidden animate-in fade-in zoom-in-95 duration-150 ease-apple"
          style={{ left: pickerPosition.left, top: pickerPosition.top }}
        >
          <div className="px-3.5 py-2.5 border-b border-black/[0.06] dark:border-white/10 bg-white/35 dark:bg-white/[0.04] flex items-center justify-between gap-2">
            <div className="min-w-0">
              <div className="text-xs font-bold text-sain-navy dark:text-white truncate">
                {t("resultsCount", { count: stackedPicker.orgs.length })}
              </div>
              <div className="text-[10.5px] text-slate-500 dark:text-slate-400 truncate">
                {stackedPicker.city} &bull; {t("sameLocation")}
              </div>
            </div>
            <button
              type="button"
              onClick={() => setStackedPicker(null)}
              aria-label={t("close") || "Close"}
              className="h-7 w-7 rounded-full flex items-center justify-center bg-black/[0.05] dark:bg-white/[0.08] text-slate-500 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white transition-colors cursor-pointer shrink-0"
            >
              <CloseCircleBoldIcon className="h-4 w-4" />
            </button>
          </div>

          {stackedPicker.orgs.length > 6 && (
            <div className="px-2.5 pt-2.5">
              <div className="relative">
                <MagnifierBoldIcon className="absolute left-2.5 top-2 h-3.5 w-3.5 text-slate-400" />
                <input
                  type="text"
                  value={stackedSearch}
                  onChange={(e) => setStackedSearch(e.target.value)}
                  placeholder={t("searchOrgPlaceholder") || "Search organisation"}
                  className="w-full rounded-full border border-black/10 dark:border-white/[0.12] bg-white/70 dark:bg-white/[0.06] py-1.5 pl-8 pr-3 text-xs text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-sain-orange dark:focus:ring-sain-glow"
                />
              </div>
            </div>
          )}

          <div className="max-h-60 overflow-y-auto p-2 space-y-0.5">
            {filteredStackedOrgs.slice(0, 60).map((org) => {
              const cKey = colorMode === "actorGroup" ? getActorGroup(org) : org.pillar;
              const col = colorForOrganizationKey(cKey, colorMode, theme);
              return (
                <button
                  key={org.id}
                  type="button"
                  onClick={() => {
                    setStackedPicker(null);
                    onSelectOrganization(org);
                  }}
                  className="w-full flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-xl text-left text-xs hover:bg-black/[0.05] dark:hover:bg-white/[0.08] transition-colors cursor-pointer"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      className="h-2.5 w-2.5 rounded-full shrink-0 border border-black/10 dark:border-white/20"
                      style={{ backgroundColor: col }}
                    />
                    <span className="font-semibold text-slate-900 dark:text-white truncate">
                      {org.name}
                    </span>
                  </div>
                  <span className="text-[10.5px] text-slate-500 dark:text-slate-400 truncate max-w-[45%] shrink-0">
                    {getSubtypeLabel(org, t)}
                  </span>
                </button>
              );
            })}
            {filteredStackedOrgs.length > 60 && (
              <div className="px-2.5 py-1 text-[10px] text-center text-slate-400">
                {t("moreUseSearch", { count: filteredStackedOrgs.length - 60 })}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Liquid Glass Zoom Controls */}
      <div className="absolute bottom-4 right-4 z-20 flex flex-col gap-2">
        <button
          aria-label={t("zoomIn")}
          title={t("zoomIn")}
          disabled={zoomBounds.isMax}
          className="rounded-full flex h-9 w-9 items-center justify-center liquid-glass text-slate-800 dark:text-slate-200 hover:bg-white/95 dark:hover:bg-[#2e313a]/90 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-[background-color,opacity,transform] duration-150 ease-apple active:scale-[0.98]"
          onClick={() => {
            setStackedPicker(null);
            mapRef.current?.zoomIn();
          }}
          type="button"
        >
          <AddCircleBoldIcon className="h-4 w-4 stroke-[2.5]" />
        </button>
        <button
          aria-label={t("zoomOut")}
          title={t("zoomOut")}
          disabled={zoomBounds.isMin}
          className="rounded-full flex h-9 w-9 items-center justify-center liquid-glass text-slate-800 dark:text-slate-200 hover:bg-white/95 dark:hover:bg-[#2e313a]/90 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-[background-color,opacity,transform] duration-150 ease-apple active:scale-[0.98]"
          onClick={() => {
            setStackedPicker(null);
            mapRef.current?.zoomOut();
          }}
          type="button"
        >
          <MinusCircleBoldIcon className="h-4 w-4 stroke-[2.5]" />
        </button>
      </div>

      {/* Liquid Glass Attribution Pill */}
      <div className="hidden sm:flex absolute bottom-4 right-16 z-20 h-7 px-3 rounded-full liquid-glass items-center text-[10px] text-neutral-600 dark:text-neutral-300 select-none pointer-events-auto gap-1 shadow-glass-sm">
        <span><a href="https://openfreemap.org" target="_blank" rel="noopener noreferrer" className="hover:underline">OpenFreeMap</a></span>
        <span>&bull;</span>
        <span>&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer" className="hover:underline">OpenStreetMap</a></span>
        <span>&bull;</span>
        <span>&copy; <a href="https://www.pdok.nl" target="_blank" rel="noopener noreferrer" className="hover:underline">CBS / PDOK</a></span>
      </div>

      {/* Drawer for organisations outside the Netherlands (opened via the sphere at sea) */}
      <ExternalOrganizationsDrawer
        activeView={activeView}
        colorMode={colorMode}
        externalOrgs={outsideNlOrgs}
        isOpen={isExternalDrawerOpen}
        onClose={() => setIsExternalDrawerOpen(false)}
        onSelectOrganization={(org) => {
          setIsExternalDrawerOpen(false);
          onSelectOrganization(org);
        }}
        theme={theme}
      />
    </div>
  );
});
MapView.displayName = "MapView";
