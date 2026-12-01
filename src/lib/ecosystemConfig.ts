import type { OrganizationPhase, RelationshipType, TransitionStatus } from "../types/ecosystem";
import type { Language } from "./i18n";

/**
 * Single Source of Truth for the SAIN AI-safety ecosystem map: visual tokens,
 * AI-safety pillars, actor groups, relationship types and shared drawer geometry.
 *
 * Modifying a color, label, translation, or layout constant here automatically
 * propagates across maps, graphs, legends, badges, sidebars, and reports.
 */

export const SAIN_COLORS = {
  red: "#ff6025",
  redHover: "#e65620",
  redLight: "#fff4ef",
  redSoft: "#ffe7dd",
  redBorder: "#ffc4ab",
  redDark: "#7a2a0b",
  yellow: "#ff8a5c",
  yellowLight: "#fff1ea",
  yellowBorder: "#ffc9b0",
  blue: "#021c4d",
  blueDark: "#03173d",
  blueLight: "#eef2f9",
  blueBorder: "#c7d2e6",
  gold: "#ff8a5c",
  orange: "#ff6025",
  cream: "#f7f5f2",
  darkBg: "#1c1c1e",
  darkSurface: "#25272e",
} as const;

export const SPECTRUM_GRADIENT =
  "linear-gradient(90deg, #ff6025 0%, #ff8a5c 30%, #3d6cb3 70%, #021c4d 100%)";

export const FALLBACK_NODE_COLOR = "#94a3b8";

export interface LocalizedLabels {
  nl: string;
  en: string;
}

export interface PillarConfigEntry {
  key: string;
  light: string;
  dark: string;
  displayNameNL: string;
  labels: LocalizedLabels;
  aliases?: readonly string[];
}

export const PILLAR_CONFIG = {
  Alignment: {
    key: "Alignment",
    light: "#7C3AED",
    dark: "#A78BFA",
    displayNameNL: "Alignment & interpreteerbaarheid",
    labels: {
      nl: "Alignment & interpreteerbaarheid",
      en: "Alignment & Interpretability",
    },
    aliases: ["Alignment & Interpretability", "Alignment & interpretability"],
  },
  Trustworthy: {
    key: "Trustworthy",
    light: "#2563EB",
    dark: "#60A5FA",
    displayNameNL: "Betrouwbare & robuuste AI",
    labels: {
      nl: "Betrouwbare & robuuste AI",
      en: "Trustworthy & Robust AI",
    },
    aliases: ["Trustworthy & Robust AI"],
  },
  Security: {
    key: "Security",
    light: "#BE123C",
    dark: "#FB7185",
    displayNameNL: "AI-beveiliging & defensie",
    labels: {
      nl: "AI-beveiliging & defensie",
      en: "AI Security & Defence",
    },
    aliases: ["AI Security & Defence", "AI Security & Defense"],
  },
  Evaluation: {
    key: "Evaluation",
    light: "#0D9488",
    dark: "#2DD4BF",
    displayNameNL: "Evaluatie, audit & standaarden",
    labels: {
      nl: "Evaluatie, audit & standaarden",
      en: "Evaluation, Audit & Standards",
    },
    aliases: ["Evaluation, Audit & Standards"],
  },
  Governance: {
    key: "Governance",
    light: "#3730A3",
    dark: "#A5B4FC",
    displayNameNL: "Governance, beleid & recht",
    labels: {
      nl: "Governance, beleid & recht",
      en: "Governance, Policy & Law",
    },
    aliases: ["Governance, Policy & Law"],
  },
  Regulation: {
    key: "Regulation",
    light: "#334155",
    dark: "#94A3B8",
    displayNameNL: "Regulering & toezicht",
    labels: {
      nl: "Regulering & toezicht",
      en: "Regulation & Oversight",
    },
    aliases: ["Regulation & Oversight"],
  },
  Ethics: {
    key: "Ethics",
    light: "#DB2777",
    dark: "#F472B6",
    displayNameNL: "Ethiek & samenleving",
    labels: {
      nl: "Ethiek & samenleving",
      en: "Ethics & Society",
    },
    aliases: ["Ethics & Society"],
  },
  Compute: {
    key: "Compute",
    light: "#92400E",
    dark: "#D6A06C",
    displayNameNL: "Compute & infrastructuur",
    labels: {
      nl: "Compute & infrastructuur",
      en: "Compute & Infrastructure",
    },
    aliases: ["Compute & Infrastructure"],
  },
  FieldBuilding: {
    key: "FieldBuilding",
    light: "#FF6025",
    dark: "#FF8A5C",
    displayNameNL: "Community & onderwijs",
    labels: {
      nl: "Community & onderwijs",
      en: "Field-building & Education",
    },
    aliases: ["Field-building & Education", "Field-Building & Education"],
  },
  Advocacy: {
    key: "Advocacy",
    light: "#16A34A",
    dark: "#4ADE80",
    displayNameNL: "Advocacy & existentiële risico's",
    labels: {
      nl: "Advocacy & existentiële risico's",
      en: "Advocacy & Existential Risk",
    },
    aliases: ["Advocacy & Existential Risk"],
  },
  Funding: {
    key: "Funding",
    light: "#CA8A04",
    dark: "#FDE047",
    displayNameNL: "Financiering & programma's",
    labels: {
      nl: "Financiering & programma's",
      en: "Funding & Programmes",
    },
    aliases: ["Funding & Programmes", "Funding & Programs"],
  },
} as const satisfies Record<string, PillarConfigEntry>;

export type ActorGroupKey = "Business" | "Connectors" | "Knowledge" | "Government" | "Finance";

export interface ActorGroupConfigEntry {
  key: ActorGroupKey;
  light: string;
  dark: string;
  color: string;
  order: number;
  labels: LocalizedLabels;
}

export const ACTOR_GROUP_CONFIG: Record<ActorGroupKey, ActorGroupConfigEntry> = {
  Business: {
    key: "Business",
    light: "#EA580C",
    dark: "#FB923C",
    color: "#EA580C",
    order: 3,
    labels: {
      nl: "Bedrijven",
      en: "Industry",
    },
  },
  Connectors: {
    key: "Connectors",
    light: "#0284C7",
    dark: "#38BDF8",
    color: "#0284C7",
    order: 1,
    labels: {
      nl: "Maatschappij & netwerken",
      en: "Civil society & networks",
    },
  },
  Knowledge: {
    key: "Knowledge",
    light: "#D99B00",
    dark: "#FACC15",
    color: "#D99B00",
    order: 0,
    labels: {
      nl: "Kennisinstellingen",
      en: "Knowledge institutions",
    },
  },
  Government: {
    key: "Government",
    light: "#8B5CF6",
    dark: "#A78BFA",
    color: "#8B5CF6",
    order: 2,
    labels: {
      nl: "Overheid",
      en: "Government",
    },
  },
  Finance: {
    key: "Finance",
    light: "#059669",
    dark: "#34D399",
    color: "#059669",
    order: 4,
    labels: {
      nl: "Financiers",
      en: "Funders",
    },
  },
};

export type ExtendedRelationshipType =
  | RelationshipType
  | "employment"
  | "previous_employment"
  | "current_multi_employment"
  | "career_flow"
  | "complementary_chain"
  | "regional_cluster";

export interface RelationshipConfigEntry {
  key: ExtendedRelationshipType;
  color: string;
  labels: LocalizedLabels;
}

export const RELATIONSHIP_TYPE_CONFIG: Record<ExtendedRelationshipType, RelationshipConfigEntry> = {
  subsidy_consortium: {
    key: "subsidy_consortium",
    color: "#ff6025",
    labels: {
      nl: "Gefinancierd consortium (EU / NWO)",
      en: "Funded consortium (EU / NWO)",
    },
  },
  collaboration: {
    key: "collaboration",
    color: "#d97706",
    labels: {
      nl: "Samenwerking / gezamenlijk initiatief",
      en: "Collaboration / joint initiative",
    },
  },
  curated_organisation_relation: {
    key: "curated_organisation_relation",
    color: "#8b5cf6",
    labels: {
      nl: "Partnerschap / affiliatie",
      en: "Partnership / affiliation",
    },
  },
  co_publication: {
    key: "co_publication",
    color: "#06b6d4",
    labels: {
      nl: "Gezamenlijk onderzoek",
      en: "Joint research",
    },
  },
  spinoff: {
    key: "spinoff",
    color: "#059669",
    labels: {
      nl: "Spin-off / opgericht door",
      en: "Spin-off / founded by",
    },
  },
  shared_board: {
    key: "shared_board",
    color: "#7c3aed",
    labels: {
      nl: "Gedeeld bestuur / adviesrol",
      en: "Shared board / advisory role",
    },
  },
  career_move: {
    key: "career_move",
    color: "#ec4899",
    labels: {
      nl: "Carrière-overstap",
      en: "Career move",
    },
  },
  complementary_chain: {
    key: "complementary_chain",
    color: "#10b981",
    labels: {
      nl: "Complementaire rol",
      en: "Complementary role",
    },
  },
  regional_cluster: {
    key: "regional_cluster",
    color: "#64748b",
    labels: {
      nl: "Regionaal cluster",
      en: "Regional cluster",
    },
  },
  employment: {
    key: "employment",
    color: "#94a3b8",
    labels: {
      nl: "Werkverband",
      en: "Employment",
    },
  },
  previous_employment: {
    key: "previous_employment",
    color: "#64748b",
    labels: {
      nl: "Voormalig werkverband",
      en: "Former employment",
    },
  },
  current_multi_employment: {
    key: "current_multi_employment",
    color: "#0d9488",
    labels: {
      nl: "Gedeelde mensen",
      en: "Shared people",
    },
  },
  career_flow: {
    key: "career_flow",
    color: "#0d9488",
    labels: {
      nl: "Stroom van mensen",
      en: "People flow",
    },
  },
};

export type TransitionCategory = "clean" | "transition" | "hybrid" | "fossil" | "other";

export interface TransitionStatusConfigEntry {
  label: string;
  color: string;
  category: TransitionCategory;
}

export const TRANSITION_STATUS_CONFIG: Record<TransitionStatus, TransitionStatusConfigEntry> = {
  enabling: { label: "Enabling", color: "#021c4d", category: "clean" },
  transition: { label: "Transitie", color: "#10b981", category: "transition" },
  both: { label: "Hybride", color: "#0284c7", category: "hybrid" },
  fossil: { label: "Fossiel", color: "#64748b", category: "fossil" },
  clean_current: { label: "Clean Energy", color: "#059669", category: "clean" },
  fossil_to_clean: { label: "Fossil -> Clean", color: "#0d9488", category: "transition" },
  fossil_to_hybrid: { label: "Fossil -> Hybride", color: "#d97706", category: "hybrid" },
  hybrid_current: { label: "Hybride Energie", color: "#d97706", category: "hybrid" },
  fossil_current: { label: "Fossiele / Conventionele Rol", color: "#64748b", category: "fossil" },
  non_energy: { label: "Ondersteunend / Niet-energie", color: "#94a3b8", category: "other" },
};

export function getTransitionStatusInfo(status?: string | null): TransitionStatusConfigEntry | null {
  if (!status) return null;
  const key = status.trim().toLowerCase() as TransitionStatus;
  if (key in TRANSITION_STATUS_CONFIG) {
    return TRANSITION_STATUS_CONFIG[key];
  }
  return { label: status, color: "#64748b", category: "other" };
}

export const PHASE_LABELS: Record<OrganizationPhase, string> = {
  early: "New / emerging",
  growth: "Growing",
  mature: "Established",
  public: "Public / academic",
};

export const DRAWER_LAYOUT_CONFIG = {
  widths: {
    standard: "w-[390px]",
    coalition: "w-[420px]",
    isolated: "w-[430px]",
  },
  topOffsets: {
    withExplorerBar: "top-[128px]",
    default: "top-[76px]",
    isolated: "top-16",
  },
  zIndex: {
    company: "z-[550]",
    regional: "z-[540]",
    isolated: "z-[540]",
    coalition: "z-30",
  },
} as const;

export const PILLAR_LOOKUP_MAP: Record<string, PillarConfigEntry> = (() => {
  const map: Record<string, PillarConfigEntry> = {};
  for (const entry of Object.values(PILLAR_CONFIG)) {
    map[entry.key] = entry;
    for (const alias of entry.aliases ?? []) {
      map[alias] = entry;
    }
  }
  return map;
})();

export function getLocalizedPillarLabel(pillar: string, lang: Language = "nl"): string {
  const entry = PILLAR_LOOKUP_MAP[pillar];
  return entry ? entry.labels[lang] ?? entry.labels.nl : pillar;
}

const LEGACY_ACTOR_GROUP_MAP: Record<string, ActorGroupKey> = {
  Business: "Business",
  Corporate: "Business",
  Connectors: "Connectors",
  "In-between": "Connectors",
  Intermediary: "Connectors",
  Knowledge: "Knowledge",
  Research: "Knowledge",
  Government: "Government",
  Finance: "Finance",
};

export function normalizeActorGroupKey(group: string): ActorGroupKey | undefined {
  return LEGACY_ACTOR_GROUP_MAP[group];
}

export function getLocalizedActorGroupLabel(group: string, lang: Language = "nl"): string {
  const canonical = normalizeActorGroupKey(group);
  const entry = canonical ? ACTOR_GROUP_CONFIG[canonical] : undefined;
  return entry ? entry.labels[lang] ?? entry.labels.nl : group;
}

export function getLocalizedRelationshipLabel(type: string, lang: Language = "nl"): string {
  const entry = RELATIONSHIP_TYPE_CONFIG[type as ExtendedRelationshipType];
  return entry ? entry.labels[lang] ?? entry.labels.nl : type;
}
