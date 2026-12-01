import type { Organization } from "../types/ecosystem";
import {
  ACTOR_GROUP_CONFIG,
  normalizeActorGroupKey,
  type ActorGroupKey,
} from "./ecosystemConfig";

export type ActorGroup = ActorGroupKey;
export type OrganizationColorMode = "pillar" | "actorGroup";

export const ACTOR_GROUPS: ActorGroup[] = (Object.values(ACTOR_GROUP_CONFIG)
  .sort((a, b) => a.order - b.order)
  .map((entry) => entry.key)) as ActorGroup[];

export const ACTOR_GROUP_LABELS: Record<ActorGroup, string> = {
  Business: ACTOR_GROUP_CONFIG.Business.labels.nl,
  Connectors: ACTOR_GROUP_CONFIG.Connectors.labels.nl,
  Knowledge: ACTOR_GROUP_CONFIG.Knowledge.labels.nl,
  Government: ACTOR_GROUP_CONFIG.Government.labels.nl,
  Finance: ACTOR_GROUP_CONFIG.Finance.labels.nl,
};

export const COLOR_MODE_LABELS: Record<OrganizationColorMode, string> = {
  pillar: "Energiesector",
  actorGroup: "Organisatiegroep",
};

const ACTOR_GROUP_SORT_ORDER = new Map(ACTOR_GROUPS.map((group, index) => [group, index]));

function normalizeText(value: string) {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

function organizationIdentityText(organization: Organization) {
  return normalizeText([organization.name, organization.website ?? ""].join(" "));
}

function hasAny(text: string, patterns: RegExp[]) {
  return patterns.some((pattern) => pattern.test(text));
}

const FINANCE_PATTERNS = [
  /\bbank\b/,
  /\bbanken\b/,
  /\bfonds\b/,
  /\bfund\b/,
  /\bfunding\b/,
  /\bfinance\b/,
  /\bfinancier/,
  /\bfinancing\b/,
  /\binvest/,
  /\bkapitaal\b/,
  /\bcapital\b/,
  /\bventure\b/,
  /\bprivate equity\b/,
  /\basset management\b/,
  /\bleasing\b/,
  /\blease\b/,
  /\bsubsidieadvies\b/,
  /\bsubsidy\b/,
  /\bcrowdfund/,
  /\bparticipatie/,
];

const GOVERNMENT_PATTERNS = [
  /\bgemeente\b/,
  /\bprovincie\b/,
  /\bministerie\b/,
  /\bministry\b/,
  /\bwaterschap\b/,
  /\bomgevingsdienst\b/,
  /\brijkswaterstaat\b/,
  /\bveiligheidsregio\b/,
  /\bpublic authority\b/,
  /\brvo\b/,
  /\bnetherlands enterprise agency\b/,
  /\beuropean commission\b/,
  /\bcentraal bureau voor de statistiek\b/,
];

const RESEARCH_PATTERNS = [
  /\buniversiteit\b/,
  /\buniversity\b/,
  /\bhogeschool\b/,
  /\btu delft\b/,
  /\btno\b/,
  /\bresearch\b/,
  /\bonderzoek\b/,
  /\bkennisinstituut\b/,
  /\binstitute\b/,
  /\blaboratory\b/,
  /\blab\b/,
  /\bnaturalis\b/,
];

const IN_BETWEEN_PATTERNS = [
  /\bstichting\b/,
  /\bvereniging\b/,
  /\bcooperatie\b/,
  /\bcoöperatie\b/,
  /\bco-op\b/,
  /\bplatform\b/,
  /\bcoalitie\b/,
  /\bcoalition\b/,
  /\bcluster\b/,
  /\bhub\b/,
  /\bcampus\b/,
  /\baccelerator\b/,
  /\bincubator\b/,
  /\bnetwerk\b/,
  /\bnetwork\b/,
  /\beconomic board\b/,
  /\binnovationquarter\b/,
  /\binnovation quarter\b/,
  /\bfieldlab\b/,
  /\brom\b/,
];

export function getActorGroup(organization: Organization): ActorGroup {
  // 1. Prioritize Master innovatiepijler / actorGroup 1-on-1 without heuristics
  if (organization.actorGroup) {
    const normalized = normalizeActorGroupKey(organization.actorGroup);
    if (normalized) return normalized;
  }
  if (organization.studyPillar) {
    const normalized = normalizeActorGroupKey(organization.studyPillar);
    if (normalized) return normalized;
  }

  const text = organizationIdentityText(organization);

  if (organization.type === "government" || hasAny(text, GOVERNMENT_PATTERNS)) {
    return "Government";
  }

  if (hasAny(text, FINANCE_PATTERNS)) {
    return "Finance";
  }

  if (organization.type === "research" || hasAny(text, RESEARCH_PATTERNS)) {
    return "Knowledge";
  }

  const hasCompanyMarker =
    /\b(b\.?v\.?|n\.?v\.?|gmbh|s\.?p\.?a\.?|ltd|limited|consulting)\b/.test(text) ||
    /\bernst & young\b/.test(text);
  if (hasCompanyMarker && !/^\s*(stichting|vereniging|cooperatie|coöperatie)\b/.test(text)) {
    return "Business";
  }

  if (organization.type === "ngo" || organization.type === "cooperative" || hasAny(text, IN_BETWEEN_PATTERNS)) {
    return "Connectors";
  }

  return "Business";
}

export function translateActorGroup(group: ActorGroup): string {
  const canonical = normalizeActorGroupKey(group) ?? group;
  return ACTOR_GROUP_LABELS[canonical as ActorGroup] ?? group;
}

export function getOrganizationColorKey(organization: Organization, colorMode: OrganizationColorMode) {
  return colorMode === "actorGroup" ? getActorGroup(organization) : organization.pillar;
}

export function getFallbackColorKey(colorMode: OrganizationColorMode) {
  return colorMode === "actorGroup" ? "Connectors" : "Cross-cutting";
}

export function getColorModeTitle(colorMode: OrganizationColorMode) {
  return colorMode === "actorGroup" ? "Organisatiegroep" : "Energiesector";
}

export function sortColorKeys(values: string[], colorMode: OrganizationColorMode) {
  if (colorMode === "actorGroup") {
    return [...values].sort((left, right) => {
      const leftValue = ACTOR_GROUP_SORT_ORDER.get(left as ActorGroup) ?? ACTOR_GROUPS.length;
      const rightValue = ACTOR_GROUP_SORT_ORDER.get(right as ActorGroup) ?? ACTOR_GROUPS.length;
      return leftValue === rightValue ? left.localeCompare(right) : leftValue - rightValue;
    });
  }

  return [...values].sort();
}
