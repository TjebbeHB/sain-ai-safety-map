/**
 * aiSafety.ts
 * AI-safety specific vocabulary for the SAIN map: organisation subtypes, SAIN chapter regions,
 * strategic-partner tiers and AI-safety domains. Labels are looked up through the i18n `t()`
 * function first (keys `subtype_*`, `chapter_*`, `tier_*`, `domain_*`) with English fallbacks here.
 */
import type { Organization } from "../types/ecosystem";

type T = (key: string, params?: Record<string, string | number>) => string;

const lookup = (t: T | undefined, key: string, fallback: string): string => {
  if (!t) return fallback;
  const v = t(key);
  return v && v !== key ? v : fallback;
};

// ---------------------------------------------------------------------------
// Organisation subtypes
// ---------------------------------------------------------------------------

export const SUBTYPE_LABELS: Record<string, { en: string; nl: string }> = {
  research_university: { en: "Research university", nl: "Universiteit" },
  university_of_applied_sciences: { en: "University of applied sciences", nl: "Hogeschool" },
  research_institute: { en: "Research institute", nl: "Onderzoeksinstituut" },
  research_centre: { en: "Research centre / lab", nl: "Onderzoekscentrum / lab" },
  ellis_unit: { en: "ELLIS unit", nl: "ELLIS-unit" },
  ministry: { en: "Ministry", nl: "Ministerie" },
  regulator: { en: "Regulator / supervisor", nl: "Toezichthouder" },
  agency: { en: "Government agency", nl: "Overheidsdienst" },
  advisory_council: { en: "Advisory council", nl: "Adviesraad" },
  parliament: { en: "Parliament", nl: "Parlement" },
  international_org: { en: "International organisation", nl: "Internationale organisatie" },
  think_tank: { en: "Think tank", nl: "Denktank" },
  ngo: { en: "Non-profit / NGO", nl: "Non-profit / ngo" },
  community: { en: "Community", nl: "Community" },
  student_group: { en: "Student group", nl: "Studentengroep" },
  network: { en: "Network / coalition", nl: "Netwerk / coalitie" },
  company: { en: "Company", nl: "Bedrijf" },
  startup: { en: "Startup", nl: "Startup" },
  funder: { en: "Funder", nl: "Financier" },
  programme: { en: "Programme", nl: "Programma" },
};

export function getSubtypeLabel(org: Pick<Organization, "subtype" | "type"> | null | undefined, t?: T): string {
  if (!org) return "";
  const key = org.subtype || "";
  if (key && SUBTYPE_LABELS[key]) return lookup(t, `subtype_${key}`, SUBTYPE_LABELS[key].en);
  return lookup(t, `type_${org.type}`, org.type || "");
}

// ---------------------------------------------------------------------------
// SAIN chapter regions
// ---------------------------------------------------------------------------

export type ChapterRegionKey = "groningen" | "amsterdam" | "utrecht" | "denhaag-delft" | "eindhoven" | "other";

export interface ChapterRegion {
  key: ChapterRegionKey;
  label: { en: string; nl: string };
  status: "active" | "planned" | "none";
  /** One or more hub coordinates [lng, lat]; an organisation belongs to the region of its nearest hub. */
  hubs: [number, number][];
  color: string;
}

export const CHAPTER_REGIONS: ChapterRegion[] = [
  {
    key: "denhaag-delft",
    label: { en: "The Hague & Delft", nl: "Den Haag & Delft" },
    status: "planned",
    hubs: [[4.3007, 52.0705], [4.3571, 52.0116]],
    color: "#ff6025",
  },
  {
    key: "eindhoven",
    label: { en: "Eindhoven", nl: "Eindhoven" },
    status: "planned",
    hubs: [[5.4697, 51.4416]],
    color: "#ff8a5c",
  },
  {
    key: "amsterdam",
    label: { en: "Amsterdam", nl: "Amsterdam" },
    status: "active",
    hubs: [[4.9041, 52.3676]],
    color: "#021c4d",
  },
  {
    key: "utrecht",
    label: { en: "Utrecht", nl: "Utrecht" },
    status: "active",
    hubs: [[5.1214, 52.0907]],
    color: "#3d6cb3",
  },
  {
    key: "groningen",
    label: { en: "Groningen", nl: "Groningen" },
    status: "active",
    hubs: [[6.5665, 53.2194]],
    color: "#0b2f6e",
  },
  {
    key: "other",
    label: { en: "Elsewhere in NL", nl: "Elders in NL" },
    status: "none",
    hubs: [],
    color: "#94a3b8",
  },
];

/** Organisations further than this from every chapter hub fall in "Elsewhere in NL". */
export const CHAPTER_RADIUS_KM = 70;

const toRad = (d: number) => (d * Math.PI) / 180;
export function distanceKm(a: [number, number], b: [number, number]): number {
  const [lng1, lat1] = a;
  const [lng2, lat2] = b;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return 2 * 6371 * Math.asin(Math.sqrt(h));
}

export function nearestChapterRegion(lng: number, lat: number): ChapterRegionKey {
  let best: ChapterRegionKey = "other";
  let bestD = Infinity;
  for (const region of CHAPTER_REGIONS) {
    for (const hub of region.hubs) {
      const d = distanceKm([lng, lat], hub);
      if (d < bestD) {
        bestD = d;
        best = region.key;
      }
    }
  }
  return bestD <= CHAPTER_RADIUS_KM ? best : "other";
}

export function getChapterRegion(org: Organization | null | undefined): ChapterRegionKey {
  if (!org) return "other";
  if (org.chapterRegion && CHAPTER_REGIONS.some((r) => r.key === org.chapterRegion)) {
    return org.chapterRegion as ChapterRegionKey;
  }
  const { lng, lat } = org.location || ({} as { lng?: number; lat?: number });
  if (typeof lng !== "number" || typeof lat !== "number") return "other";
  return nearestChapterRegion(lng, lat);
}

export function getChapterRegionInfo(key: string | null | undefined): ChapterRegion {
  return CHAPTER_REGIONS.find((r) => r.key === key) || CHAPTER_REGIONS[CHAPTER_REGIONS.length - 1];
}

export function getChapterRegionLabel(key: string | null | undefined, t?: T): string {
  const info = getChapterRegionInfo(key);
  return lookup(t, `chapter_${info.key}`, info.label.en);
}

export function getChapterStatusLabel(key: string | null | undefined, t?: T): string {
  const info = getChapterRegionInfo(key);
  if (info.status === "active") return lookup(t, "chapterStatusActive", "Active SAIN chapter");
  if (info.status === "planned") return lookup(t, "chapterStatusPlanned", "New SAIN chapter (in formation)");
  return lookup(t, "chapterStatusNone", "No SAIN chapter yet");
}

// ---------------------------------------------------------------------------
// Strategic-partner tiers (per chapter region)
// ---------------------------------------------------------------------------

export type StrategicTier = 1 | 2 | 3;

export const TIER_META: Record<StrategicTier, { en: string; nl: string; color: string }> = {
  1: { en: "Core partner", nl: "Kernpartner", color: "#ff6025" },
  2: { en: "Strong partner", nl: "Sterke partner", color: "#3d6cb3" },
  3: { en: "Relevant contact", nl: "Relevant contact", color: "#94a3b8" },
};

export function getTierLabel(tier: number | null | undefined, t?: T): string {
  if (tier !== 1 && tier !== 2 && tier !== 3) return "";
  return lookup(t, `tier_${tier}`, TIER_META[tier].en);
}

export function getTierColor(tier: number | null | undefined): string {
  if (tier !== 1 && tier !== 2 && tier !== 3) return "#94a3b8";
  return TIER_META[tier].color;
}

// ---------------------------------------------------------------------------
// AI-safety domains (multi-tag; used by search, matchmaking and dossiers)
// ---------------------------------------------------------------------------

export const DOMAIN_LABELS: Record<string, { en: string; nl: string }> = {
  ALIGNMENT: { en: "Alignment", nl: "Alignment" },
  INTERPRETABILITY: { en: "Interpretability & explainability", nl: "Interpreteerbaarheid & uitlegbaarheid" },
  ROBUSTNESS: { en: "Robustness", nl: "Robuustheid" },
  FORMAL_VERIFICATION: { en: "Formal verification", nl: "Formele verificatie" },
  EVALUATIONS: { en: "Evaluations & testing", nl: "Evaluaties & testen" },
  AI_SECURITY: { en: "AI security", nl: "AI-beveiliging" },
  MULTI_AGENT: { en: "Multi-agent systems", nl: "Multi-agentsystemen" },
  FOUNDATION_MODELS: { en: "Foundation models & LLMs", nl: "Foundation models & LLM's" },
  HUMAN_AI_INTERACTION: { en: "Human–AI interaction", nl: "Mens–AI-interactie" },
  AI_GOVERNANCE: { en: "AI governance", nl: "AI-governance" },
  AI_ACT: { en: "EU AI Act", nl: "EU AI-verordening" },
  INTERNATIONAL_GOVERNANCE: { en: "International governance", nl: "Internationale governance" },
  MILITARY_AI: { en: "Military AI", nl: "Militaire AI" },
  COMPUTE_GOVERNANCE: { en: "Compute governance", nl: "Compute-governance" },
  STANDARDS_AUDITING: { en: "Standards & auditing", nl: "Standaarden & audits" },
  PUBLIC_SECTOR_ALGORITHMS: { en: "Public-sector algorithms", nl: "Algoritmes bij de overheid" },
  PRIVACY_DATA: { en: "Privacy & data protection", nl: "Privacy & gegevensbescherming" },
  AI_ETHICS: { en: "AI ethics", nl: "AI-ethiek" },
  FAIRNESS: { en: "Fairness & bias", nl: "Eerlijkheid & bias" },
  HUMAN_RIGHTS: { en: "Human rights & democracy", nl: "Mensenrechten & democratie" },
  DISINFORMATION: { en: "Disinformation", nl: "Desinformatie" },
  EDUCATION: { en: "Education & training", nl: "Onderwijs & training" },
  FIELD_BUILDING: { en: "Field-building & community", nl: "Veldopbouw & community" },
  ADVOCACY: { en: "Advocacy & public awareness", nl: "Advocacy & bewustwording" },
  EXISTENTIAL_RISK: { en: "Existential & catastrophic risk", nl: "Existentiële & catastrofale risico's" },
  FUNDING: { en: "Funding", nl: "Financiering" },
  COMPUTE_INFRA: { en: "Compute infrastructure", nl: "Compute-infrastructuur" },
  SEMICONDUCTORS: { en: "Semiconductors", nl: "Halfgeleiders" },
  HEALTH_AI: { en: "AI in health", nl: "AI in de zorg" },
  CYBERSECURITY: { en: "Cybersecurity", nl: "Cybersecurity" },
};

export function getDomainLabel(domain: string, t?: T): string {
  const meta = DOMAIN_LABELS[domain];
  return lookup(t, `domain_${domain}`, meta ? meta.en : domain);
}
