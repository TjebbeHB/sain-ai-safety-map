import type { Language } from "../i18n";
import type { ReportLocaleBundle } from "./types";
import { nlReportLocale } from "./nl";
import { enReportLocale } from "./en";

export type { ReportLocaleBundle, LocalizedEventFormatProfile, LocalizedDomainNarrative } from "./types";

const REPORT_LOCALES: Record<Language, ReportLocaleBundle> = {
  en: enReportLocale,
  nl: nlReportLocale,
};

export function getReportLocale(lang?: Language): ReportLocaleBundle {
  if (lang && REPORT_LOCALES[lang]) {
    return REPORT_LOCALES[lang];
  }
  return enReportLocale;
}

export function formatLocalizedList(items: string[], lang?: Language): string {
  const clean = items.filter((s) => Boolean(s && s.trim()));
  if (clean.length === 0) return "";
  if (clean.length === 1) return clean[0];
  const conj = getReportLocale(lang).listConjunction;
  if (clean.length === 2) return `${clean[0]} ${conj} ${clean[1]}`;
  return `${clean.slice(0, -1).join(", ")} ${conj} ${clean[clean.length - 1]}`;
}

export function formatCurrencyEur(amount: number | undefined | null, lang?: Language): string {
  if (!amount || !Number.isFinite(amount) || amount <= 0) return "€0";
  const locale = getReportLocale(lang).dateLocale;
  if (amount >= 1_000_000) {
    const millions = amount / 1_000_000;
    return `€${millions.toLocaleString(locale, { minimumFractionDigits: 1, maximumFractionDigits: 1 })}M`;
  }
  if (amount >= 1_000) {
    const thousands = Math.round(amount / 1_000);
    return `€${thousands.toLocaleString(locale)}k`;
  }
  return `€${Math.round(amount).toLocaleString(locale)}`;
}

export function getLocalizedDomainNarrative(
  bundle: ReportLocaleBundle,
  domainKey?: string,
  pillar?: string
) {
  if (domainKey && bundle.domains[domainKey]) {
    return bundle.domains[domainKey];
  }
  const p = (pillar || "").toLowerCase();
  if ((p.includes("solar") || p.includes("zon")) && bundle.domains.SOLAR_PV) return bundle.domains.SOLAR_PV;
  if ((p.includes("grid") || p.includes("net")) && bundle.domains.GRID_CONGESTION) {
    return bundle.domains.GRID_CONGESTION;
  }
  if ((p.includes("hydrogen") || p.includes("waterstof")) && bundle.domains.H2_ELECTROLYSIS) {
    return bundle.domains.H2_ELECTROLYSIS;
  }
  if (p.includes("wind") && bundle.domains.OFFSHORE_WIND) return bundle.domains.OFFSHORE_WIND;
  if ((p.includes("storage") || p.includes("batterij") || p.includes("opslag")) && bundle.domains.BATTERY_STORAGE) {
    return bundle.domains.BATTERY_STORAGE;
  }
  if ((p.includes("heat") || p.includes("warmte") || p.includes("geotherm")) && bundle.domains.GEOTHERMAL) {
    return bundle.domains.GEOTHERMAL;
  }
  return bundle.domains.DEFAULT;
}
