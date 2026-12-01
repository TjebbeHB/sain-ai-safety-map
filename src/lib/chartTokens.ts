import { PILLAR_CONFIG } from "./ecosystemConfig";

/**
 * Single Source of Truth for crisp, zero-horizontal-blur chart colors and
 * light/dark data-ink visual tokens.
 *
 * Every data bar, Recharts series, Sankey flow, and legend indicator reads
 * from `CHART_TOKENS` so colors remain harmonized across Light Mode and Dark Mode.
 */

export type ChartTheme = "light" | "dark";

export interface ThemedColor {
  light: string;
  dark: string;
}

export const BAR_VERTICAL_SHEEN =
  "linear-gradient(180deg, rgba(255, 255, 255, 0.22) 0%, rgba(255, 255, 255, 0) 58%)";

export const CHART_TOKENS = {
  bar: {
    heightClass: "h-3", // Crisp 12px Apple Storage / Tremor proportion
    minVisibleWidthPx: 6,
    segmentGapClass: "gap-[2px]", // Clean 2px physical separation, zero blur
    trackClass:
      "bg-slate-200/80 dark:bg-white/[0.08] ring-1 ring-inset ring-black/[0.05] dark:ring-white/[0.08]",
  },
  energyClasses: {
    enabling: {
      key: "enabling",
      label: "Enabling",
      light: "#021c4d",
      dark: "#6366f1",
    },
    transition: {
      key: "transition",
      label: "Transitie",
      light: "#10b981",
      dark: "#34d399",
    },
    both: {
      key: "both",
      label: "Hybride",
      light: "#0284c7",
      dark: "#38bdf8",
    },
    fossil: {
      key: "fossil",
      label: "Fossiel",
      light: "#ff6025",
      dark: "#fb7185",
    },
  },
  transitionDna: {
    exFossil: { light: "#64748b", dark: "#94a3b8" },
    crossover: { light: "#0284c7", dark: "#38bdf8" },
    renewable: { light: "#10b981", dark: "#34d399" },
  },
  partnerSegments: [
    { light: "#021c4d", dark: "#6366f1" },
    { light: "#0284c7", dark: "#38bdf8" },
    { light: "#10b981", dark: "#34d399" },
    { light: "#f59e0b", dark: "#fbbf24" },
    { light: "#94a3b8", dark: "#64748b" },
  ] as readonly ThemedColor[],
  timelinePeriods: {
    base2018: { light: "#64748b", dark: "#94a3b8" },
    growth18to22: { light: "#0284c7", dark: "#38bdf8" },
    growth22to26: { light: "#10b981", dark: "#34d399" },
  },
  demographics: {
    male: { light: "#021c4d", dark: "#6366f1" },
    female: { light: "#ff6025", dark: "#fb7185" },
    unsure: { light: "#cbd5e1", dark: "#64748b" },
  },
  mobilitySeries: {
    jobSwitches: { light: "#021c4d", dark: "#818cf8" },
    companySwitches: { light: "#10b981", dark: "#34d399" },
  },
  marketStructure: {
    orgPct: { light: "#021c4d", dark: "#6366f1" },
    talentPct: { light: "#e5a900", dark: "#facc15" },
  },
  mobilityBalance: {
    positive: { light: "#059669", dark: "#34d399" },
    negative: { light: "#ff6025", dark: "#fb7185" },
  },
  growthTones: {
    established: { light: "#021c4d", dark: "#6366f1" },
    newcomer: { light: "#059669", dark: "#34d399" },
    percentage: { light: "#0284c7", dark: "#38bdf8" },
  },
  sectorMobility: {
    "Energieopwek & Levering": {
      light: PILLAR_CONFIG.Trustworthy.light,
      dark: PILLAR_CONFIG.Trustworthy.dark,
    },
    "Netbeheer & Netten": {
      light: PILLAR_CONFIG.Compute.light,
      dark: PILLAR_CONFIG.Compute.dark,
    },
    Installatietechniek: {
      light: PILLAR_CONFIG.Evaluation.light,
      dark: PILLAR_CONFIG.Evaluation.dark,
    },
    "Offshore & Maritiem": {
      light: PILLAR_CONFIG.Security.light,
      dark: PILLAR_CONFIG.Security.dark,
    },
    "Olie, Gas & Raffinage": {
      light: PILLAR_CONFIG.Regulation.light,
      dark: PILLAR_CONFIG.Regulation.dark,
    },
    "Engineering & Advies": {
      light: PILLAR_CONFIG.Governance.light,
      dark: PILLAR_CONFIG.Governance.dark,
    },
    "Zakelijke Diensten": {
      light: PILLAR_CONFIG.Ethics.light,
      dark: PILLAR_CONFIG.Ethics.dark,
    },
    "Overig & Innovatie": {
      light: PILLAR_CONFIG.FieldBuilding.light,
      dark: PILLAR_CONFIG.FieldBuilding.dark,
    },
  } as Record<string, ThemedColor>,
} as const;

export function resolveChartColor(
  color: string | ThemedColor,
  theme: ChartTheme = "light"
): string {
  if (typeof color === "string") {
    return liftColorForTheme(color, theme);
  }
  return theme === "dark" ? color.dark : color.light;
}

/**
 * Automatically lifts deep navy/dark hex values in dark mode so single solid
 * data bars stay legible against dark charcoal card surfaces.
 */
export function liftColorForTheme(hex: string, theme: ChartTheme = "light"): string {
  if (theme !== "dark") return hex;
  const cleaned = hex.trim().replace(/^#/, "");
  if (!/^[0-9a-fA-F]{6}$/.test(cleaned)) return hex;

  if (cleaned.toLowerCase() === "281f6b") return "#6366f1";

  const r = Number.parseInt(cleaned.slice(0, 2), 16) / 255;
  const g = Number.parseInt(cleaned.slice(2, 4), 16) / 255;
  const b = Number.parseInt(cleaned.slice(4, 6), 16) / 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const lightness = (max + min) / 2;

  if (lightness >= 0.42) return hex;

  const mix = (channel: number) =>
    Math.round((channel + (1 - channel) * 0.35) * 255)
      .toString(16)
      .padStart(2, "0");

  return `#${mix(r)}${mix(g)}${mix(b)}`;
}
