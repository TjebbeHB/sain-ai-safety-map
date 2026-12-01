import { dataUrl } from "./publicEdition";
import type { EcosystemData, Organization, Person, Relationship } from "../types/ecosystem";
import type { ExtendedRelationshipType } from "./colors";
import { getPillarDisplayName } from "./colors";
import { getActorGroup, translateActorGroup, type ActorGroup } from "./actorGroups";
import type { PlannedAttendee } from "./eventPlanning";
import type { SimpleTie } from "./networkClusters";
import {
  formatLogicalDepartmentName,
  formatOrgNameInText,
  getLogicalOrgName,
} from "./rationaleUtils";

export type CoalitionConnectionType =
  | "anchor"
  | "direct"
  | "colleague"
  | "bridge_2hop"
  | "structural_hole";

export type EventFormatType = "netwerkborrel" | "rondetafel" | "consortium" | "velddag";

export type OrgArchetype =
  | "kennis_anker"
  | "systeem_leider"
  | "opkomende_scaleup"
  | "publieke_regisseur"
  | "financier_verbinder";

export const ARCHETYPE_LABELS: Record<OrgArchetype, string> = {
  kennis_anker: "Knowledge anchor",
  systeem_leider: "Field leader",
  opkomende_scaleup: "Emerging player",
  publieke_regisseur: "Public steward",
  financier_verbinder: "Funder & connector",
};

export interface SemanticProfile {
  topDomains: [string, number][]; // [DomainKey, score 0-100]
  actorGroup: string;
  seniority?: string;
  archetype?: OrgArchetype;
  isEmergingActor?: boolean;
  hasRichEvidence: boolean;
  bestDepartmentByDomain?: Record<string, string>;
  bestProjectByDomain?: Record<string, string>;
}

export interface SemanticIndex {
  version?: string;
  domains: string[];
  domainLabels: Record<string, string>;
  domainClusters: Record<string, string>;
  orgProfiles?: Record<string, SemanticProfile>;
  profiles: Record<string, SemanticProfile>;
}

let cachedSemanticIndex: SemanticIndex | null = null;
let semanticIndexLoadingPromise: Promise<SemanticIndex | null> | null = null;

export async function loadSemanticIndex(): Promise<SemanticIndex | null> {
  if (cachedSemanticIndex) return cachedSemanticIndex;
  if (semanticIndexLoadingPromise) return semanticIndexLoadingPromise;

  semanticIndexLoadingPromise = (async () => {
    try {
      const res = await fetch(`${dataUrl("semantic_index.json")}?_t=${Date.now()}`, {
        cache: "no-store",
      });
      if (!res.ok) {
        console.warn("Failed to load /data/semantic_index.json", res.statusText);
        return null;
      }
      cachedSemanticIndex = await res.json();
      return cachedSemanticIndex;
    } catch (err) {
      console.error("Error loading /data/semantic_index.json", err);
      return null;
    } finally {
      semanticIndexLoadingPromise = null;
    }
  })();
  return semanticIndexLoadingPromise;
}

export function getCachedSemanticIndex(): SemanticIndex | null {
  return cachedSemanticIndex;
}

export function setCachedSemanticIndex(index: SemanticIndex | null) {
  cachedSemanticIndex = index;
}

export interface SharedGroupProject {
  partnerId: string;
  partnerName: string;
  projectTitles: string[];
  projectCount: number;
}

export interface CoalitionSeat {
  id: string; // unique seat key: org.id
  org: Organization;
  person?: Person; // optional backwards compatibility
  actorGroup: ActorGroup;
  score: number;
  connectionReason: string;
  connectionType: CoalitionConnectionType;
  connectedToName?: string;
  isLocked: boolean;
  team: "A" | "B";
  subgroupId?: number;
  subTableIndex: number; // 0, 1, 2...
  subTableLabel: string; // "Table A", "Table B", etc.
  matchScore?: number; // e.g. 94 (%)
  primaryDomain?: string; // e.g. "Interpretability & explainability"
  primaryDomainKey?: string; // e.g. "INTERPRETABILITY"
  seniority?: string;
  hasRichEvidence?: boolean;
  recommendedDepartment?: string;
  recommendedProject?: string;
  targetInviteesHint?: string;
  orgArchetype?: OrgArchetype;
  orgArchetypeLabel?: string;
  sharedProjectsWithGroup?: SharedGroupProject[];
}

export interface SemanticIntent {
  rawPrompt: string;
  keywords: string[];
  pillars: string[];
  competencies: ("tech" | "policy" | "business" | "execution")[];
  targetOrgIds: string[];
}

export interface SoftClusteringGuidance {
  totalSeats: number;
  targetSubgroups: number;
  targetGroupSize: number;
  anchorOrgId?: string;
}

export interface CoalitionConfig {
  totalSeats: number;
  targetSubgroups?: number;
  targetGroupSize?: number;
  cohesion?: number;
  emergingWeight?: number;
  maxSubgroupSize?: number;
  anchorOrgId?: string;
}

export interface CoalitionGenerationParams {
  title?: string;
  prompt: string;
  eventType?: EventFormatType;
  lockedSeats?: (CoalitionSeat | null)[];
  anchorOrgId?: string | null;
  totalSeats?: number;
  targetSubgroups?: number;
  targetGroupSize?: number;
  guidance?: SoftClusteringGuidance;
  cohesion?: number;
  emergingWeight?: number;
  maxSubgroupSize?: number;
  config?: CoalitionConfig;
  data: EcosystemData;
  salt?: number;
  semanticIndex?: SemanticIndex | null;
  excludePersonIds?: string[];
  excludeOrgIds?: string[];
}

export interface CoalitionResult {
  seats: CoalitionSeat[];
  intent: SemanticIntent;
  activatedDomains: string[];
  stats: {
    directConnectionsCount: number;
    bridgesCount: number;
    structuralHolesCount: number;
    emergingActorsCount: number;
    diversityScore: number;
    subgroupsCount: number;
    partitionSizes: number[];
  };
}

export interface UnifiedGraphNode {
  personId: string;
  person?: Person;
  org: Organization;
  actorGroup: ActorGroup;
  score: number;
  matchScore?: number;
  primaryDomain?: string;
  connectionReasons: string[];
  groupAffiliations: string[];
  groupIndices: number[];
  subTableAffiliations?: Record<string, { index: number; label: string }>;
  isShared: boolean;
  isLockedInAny: boolean;
  attendee: PlannedAttendee;
}

export interface UnifiedGraphLink {
  sourcePersonId: string;
  targetPersonId: string;
  workgroupId: string;
  workgroupIndex: number;
  tie: SimpleTie;
}

export interface UnifiedGraph {
  nodes: UnifiedGraphNode[];
  links: UnifiedGraphLink[];
}

export function getSubTableLabel(index: number): string {
  const letter = String.fromCharCode(65 + (index % 26));
  return `Table ${letter}`;
}

export function getSubTableOffset(subTableIndex: number, totalSubTables: number): { x: number; y: number } {
  if (totalSubTables <= 1) return { x: 0, y: 0 };
  if (totalSubTables === 2) {
    return subTableIndex === 0 ? { x: -90, y: 0 } : { x: 90, y: 0 };
  }
  if (totalSubTables === 3) {
    if (subTableIndex === 0) return { x: -90, y: -20 };
    if (subTableIndex === 1) return { x: 90, y: -20 };
    return { x: 0, y: 90 };
  }
  if (totalSubTables === 4) {
    if (subTableIndex === 0) return { x: -90, y: -65 };
    if (subTableIndex === 1) return { x: 90, y: -65 };
    if (subTableIndex === 2) return { x: -90, y: 65 };
    return { x: 90, y: 65 };
  }
  const angle = (2 * Math.PI * subTableIndex) / totalSubTables - Math.PI / 2;
  const radius = 95;
  return {
    x: Math.round(Math.cos(angle) * radius),
    y: Math.round(Math.sin(angle) * radius),
  };
}

export function generateSmartTitle(prompt: string): string {
  if (!prompt || !prompt.trim()) return "New event";
  const p = prompt.toLowerCase();

  const themes: { test: RegExp; title: string }[] = [
    { test: /hackathon.*(interpret|mechan)|(interpret|mechan).*hackathon/, title: "Interpretability Hackathon" },
    { test: /hackathon.*(eval|red.?team)|(eval|red.?team).*hackathon/, title: "Evals & Red-teaming Hackathon" },
    { test: /hackathon/, title: "AI Safety Hackathon" },
    { test: /(interpret|explainab|mechanistic)/, title: "Interpretability & Explainability" },
    { test: /(alignment|reward|rlhf|scalable oversight)/, title: "Alignment Research" },
    { test: /(eval|benchmark|red.?team|testing)/, title: "Evaluations & Red-teaming" },
    { test: /(military|defen[cs]e|defensie|reaim|autonomous weapon)/, title: "Military AI & Security" },
    { test: /(security|beveiliging|cyber|adversarial|jailbreak)/, title: "AI Security" },
    { test: /(compute|chip|semiconductor|asml|halfgeleider|hardware)/, title: "Compute Governance" },
    { test: /(ai act|ai-verordening|regulat|toezicht|supervis|enforcement)/, title: "AI Act & Oversight" },
    { test: /(policy|beleid|governance|parliament|kamer|ministerie|ministry)/, title: "AI Policy & Governance" },
    { test: /(audit|standard|certif|assurance|nen|iso)/, title: "AI Assurance & Standards" },
    { test: /(ethic|ethiek|fairness|bias|human rights|mensenrechten)/, title: "AI Ethics & Society" },
    { test: /(existential|x-risk|catastroph|pause|advocacy|awareness)/, title: "AI Risk & Public Awareness" },
    { test: /(course|cursus|education|onderwijs|reading group|leesgroep|student)/, title: "AI Safety Education" },
    { test: /(llm|foundation model|gpt-nl|language model)/, title: "Foundation Models & Safety" },
    { test: /(health|zorg|medical|medisch)/, title: "Safe AI in Health" },
  ];

  for (const item of themes) {
    if (item.test.test(p)) {
      return item.title;
    }
  }

  const words = prompt
    .replace(/[^\w\s\u00C0-\u017F-]/g, "")
    .split(/\s+/)
    .filter((w) => w.length > 4 && !/^(about|between|which|would|could|event|meeting|organise|organize|session|voor|naar|over|door|onder|tussen|zoals|welke|worden|hebben|willen|kunnen|bijeenkomst|borrel|evenement|organiseren)$/i.test(w));

  if (words.length >= 2) {
    const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1).toLowerCase();
    return `${cap(words[0])} & ${cap(words[1])}`;
  } else if (words.length === 1) {
    return `${words[0].charAt(0).toUpperCase() + words[0].slice(1).toLowerCase()} Session`;
  }

  return "AI Safety Session";
}

export function extractSemanticIntent(
  prompt: string,
  organizations: Organization[] = []
): SemanticIntent {
  const normalized = (prompt || "").toLowerCase();

  const keywords: string[] = [];
  const keywordDictionary = [
    "alignment", "interpretability", "explainability", "mechanistic", "robustness", "verification",
    "evaluation", "evals", "benchmark", "red-teaming", "red teaming", "security", "adversarial",
    "jailbreak", "cyber", "agents", "multi-agent", "llm", "foundation model", "gpt-nl",
    "governance", "policy", "beleid", "ai act", "regulation", "toezicht", "oversight", "audit",
    "standards", "certification", "military", "defence", "defense", "reaim", "compute", "chips",
    "semiconductor", "asml", "ethics", "ethiek", "fairness", "bias", "human rights", "democracy",
    "disinformation", "privacy", "existential", "x-risk", "advocacy", "awareness", "education",
    "course", "reading group", "hackathon", "students", "phd", "delft", "den haag", "the hague",
    "eindhoven", "leiden", "rotterdam", "amsterdam", "utrecht", "groningen", "startup", "funding",
  ];

  for (const kw of keywordDictionary) {
    if (normalized.includes(kw)) {
      keywords.push(kw);
    }
  }

  const pillars: string[] = [];
  if (/alignment|interpret|explainab|mechanistic|reward/.test(normalized)) pillars.push("Alignment");
  if (/robust|verification|trustworthy|betrouwbare|reliab/.test(normalized)) pillars.push("Trustworthy");
  if (/security|beveiliging|cyber|adversarial|military|defen[cs]e|defensie/.test(normalized)) pillars.push("Security");
  if (/eval|benchmark|red.?team|audit|standard|certif|assurance/.test(normalized)) pillars.push("Evaluation");
  if (/governance|policy|beleid|law|recht|international/.test(normalized)) pillars.push("Governance");
  if (/ai act|regulat|toezicht|oversight|supervis/.test(normalized)) pillars.push("Regulation");
  if (/ethic|ethiek|fairness|bias|human rights|society|samenleving|democra/.test(normalized)) pillars.push("Ethics");
  if (/compute|chip|semiconductor|asml|hardware|datacent/.test(normalized)) pillars.push("Compute");
  if (/education|course|cursus|student|community|reading group|hackathon/.test(normalized)) pillars.push("FieldBuilding");
  if (/existential|x-risk|catastroph|advocacy|awareness|pause/.test(normalized)) pillars.push("Advocacy");
  if (/funding|grant|subsid|financ/.test(normalized)) pillars.push("Funding");

  const competencies: ("tech" | "policy" | "business" | "execution")[] = [];
  if (/research|onderzoek|technical|technisch|engineering|ml|machine learning|interpret|alignment|eval|university|universiteit|tu delft|tu\/e|tno/.test(normalized)) {
    competencies.push("tech");
  }
  if (/policy|beleid|regulat|law|wetgeving|governance|toezicht|ministry|ministerie|parliament|kamer/.test(normalized)) {
    competencies.push("policy");
  }
  if (/business|industry|industrie|company|bedrijf|startup|scale-up|funding|investment|market/.test(normalized)) {
    competencies.push("business");
  }
  if (/event|hackathon|course|cursus|community|outreach|campaign|venue|organis|organiz/.test(normalized)) {
    competencies.push("execution");
  }

  if (competencies.length === 0) {
    competencies.push("tech", "policy", "business", "execution");
  }

  const targetOrgIds: string[] = [];
  for (const org of organizations) {
    if (org.name && org.name.length > 2 && normalized.includes(org.name.toLowerCase())) {
      targetOrgIds.push(org.id);
    }
  }

  return {
    rawPrompt: prompt,
    keywords,
    pillars: pillars.length > 0 ? pillars : ["FieldBuilding"],
    competencies,
    targetOrgIds,
  };
}

// AI-safety domains with English and Dutch activation keywords
export const DOMAIN_ACTIVATION_KEYWORDS: Record<string, { label: string; keywords: string[] }> = {
  ALIGNMENT: { label: "Alignment", keywords: ["alignment", "aligned", "reward hacking", "rlhf", "scalable oversight", "value learning", "specification", "corrigib", "deceptive", "goal misgeneralization", "agent foundations"] },
  INTERPRETABILITY: { label: "Interpretability & explainability", keywords: ["interpretability", "interpreteerbaar", "mechanistic", "explainab", "uitlegbaar", "xai", "transparency", "transparantie", "probing", "sparse autoencoder", "circuits"] },
  ROBUSTNESS: { label: "Robustness", keywords: ["robustness", "robuust", "distribution shift", "out-of-distribution", "reliability", "betrouwbaar", "uncertainty", "onzekerheid", "safe reinforcement learning", "safe rl"] },
  FORMAL_VERIFICATION: { label: "Formal verification", keywords: ["formal verification", "formele verificatie", "formal methods", "model checking", "certified", "provable", "verifiable", "theorem prov"] },
  EVALUATIONS: { label: "Evaluations & testing", keywords: ["evaluation", "evals", "evaluatie", "benchmark", "red teaming", "red-teaming", "testing", "testen", "capability", "dangerous capabilit"] },
  AI_SECURITY: { label: "AI security", keywords: ["ai security", "adversarial", "jailbreak", "prompt injection", "model theft", "poisoning", "ai-beveiliging", "secure ai", "llm security"] },
  MULTI_AGENT: { label: "Multi-agent systems", keywords: ["multi-agent", "multi agent", "agents", "agentic", "autonomous agents", "cooperative ai", "game theory", "speltheorie"] },
  FOUNDATION_MODELS: { label: "Foundation models & LLMs", keywords: ["llm", "large language model", "foundation model", "taalmodel", "gpt-nl", "generative ai", "generatieve ai", "chatbot"] },
  HUMAN_AI_INTERACTION: { label: "Human–AI interaction", keywords: ["human-ai", "human-centred", "human-centered", "mensgericht", "hybrid intelligence", "hybride intelligentie", "human oversight", "menselijk toezicht", "manipulation", "persuasion"] },
  AI_GOVERNANCE: { label: "AI governance", keywords: ["ai governance", "governance", "policy", "beleid", "regulation design", "institutional", "accountability", "verantwoording"] },
  AI_ACT: { label: "EU AI Act", keywords: ["ai act", "ai-verordening", "ai verordening", "eu ai", "conformity", "high-risk", "hoog-risico", "gpai", "code of practice"] },
  INTERNATIONAL_GOVERNANCE: { label: "International governance", keywords: ["international", "internationaal", "treaty", "verdrag", "united nations", "un ", "oecd", "council of europe", "diplomacy", "diplomatie", "global governance"] },
  MILITARY_AI: { label: "Military AI", keywords: ["military", "militair", "defence", "defense", "defensie", "reaim", "autonomous weapon", "autonome wapens", "laws", "nato", "warfare"] },
  COMPUTE_GOVERNANCE: { label: "Compute governance", keywords: ["compute governance", "compute", "export control", "exportcontrole", "chip", "hardware-enabled", "verification of compute", "know your customer"] },
  STANDARDS_AUDITING: { label: "Standards & auditing", keywords: ["standard", "standaard", "nen", "iso", "cen-cenelec", "audit", "certification", "certificering", "assurance", "conformity assessment"] },
  PUBLIC_SECTOR_ALGORITHMS: { label: "Public-sector algorithms", keywords: ["algorithm register", "algoritmeregister", "public sector", "overheid", "toeslagen", "government algorithms", "algoritmes", "municipal", "gemeente"] },
  PRIVACY_DATA: { label: "Privacy & data protection", keywords: ["privacy", "gdpr", "avg", "data protection", "gegevensbescherming", "personal data", "persoonsgegevens"] },
  AI_ETHICS: { label: "AI ethics", keywords: ["ethics", "ethiek", "ethical", "ethisch", "responsible ai", "verantwoorde ai", "moral", "moreel", "values", "waarden"] },
  FAIRNESS: { label: "Fairness & bias", keywords: ["fairness", "bias", "discrimination", "discriminatie", "eerlijk", "equity", "non-discrimination"] },
  HUMAN_RIGHTS: { label: "Human rights & democracy", keywords: ["human rights", "mensenrechten", "democracy", "democratie", "civil liberties", "rule of law", "rechtsstaat", "digital rights"] },
  DISINFORMATION: { label: "Disinformation", keywords: ["disinformation", "desinformatie", "misinformation", "deepfake", "elections", "verkiezingen", "information integrity"] },
  EDUCATION: { label: "Education & training", keywords: ["education", "onderwijs", "course", "cursus", "curriculum", "minor", "training", "lecture", "college", "teaching", "students", "studenten"] },
  FIELD_BUILDING: { label: "Field-building & community", keywords: ["field-building", "field building", "community", "reading group", "leesgroep", "hackathon", "meetup", "network", "talent", "career"] },
  ADVOCACY: { label: "Advocacy & public awareness", keywords: ["advocacy", "awareness", "bewustwording", "campaign", "campagne", "public debate", "publiek debat", "petition", "protest", "outreach"] },
  EXISTENTIAL_RISK: { label: "Existential & catastrophic risk", keywords: ["existential", "existentieel", "x-risk", "catastrophic", "catastrofaal", "extinction", "loss of control", "controleverlies", "superintelligence", "agi"] },
  FUNDING: { label: "Funding", keywords: ["funding", "financiering", "grant", "subsidie", "fund", "fonds", "investment", "investering", "nwo", "horizon europe"] },
  COMPUTE_INFRA: { label: "Compute infrastructure", keywords: ["supercomputer", "hpc", "gpu", "datacenter", "datacentre", "cloud", "ai factory", "snellius", "infrastructure", "infrastructuur"] },
  SEMICONDUCTORS: { label: "Semiconductors", keywords: ["semiconductor", "halfgeleider", "chips", "lithography", "lithografie", "euv", "asml", "nxp", "wafer", "foundry"] },
  HEALTH_AI: { label: "AI in health", keywords: ["health", "zorg", "medical", "medisch", "clinical", "klinisch", "hospital", "ziekenhuis", "patient"] },
  CYBERSECURITY: { label: "Cybersecurity", keywords: ["cybersecurity", "cyber security", "cyberveiligheid", "cyber", "threat", "dreiging", "vulnerability", "kwetsbaarheid", "incident response"] },
};

export function activateSemanticDomains(
  prompt: string,
  index?: SemanticIndex | null
): Map<string, number> {
  const norm = (prompt || "").toLowerCase();
  const activated = new Map<string, number>();

  for (const [domKey, def] of Object.entries(DOMAIN_ACTIVATION_KEYWORDS)) {
    let weight = 0;
    if (norm.includes(def.label.toLowerCase())) {
      weight = 1.3;
    } else {
      for (const kw of def.keywords) {
        const lowerKw = kw.toLowerCase();
        if (lowerKw.length <= 3) {
          const rx = new RegExp(`(^|[^a-z0-9])${lowerKw.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}([^a-z0-9]|$)`);
          if (rx.test(norm)) {
            weight = Math.max(weight, 0.9);
          }
        } else if (norm.includes(lowerKw)) {
          weight = Math.max(weight, lowerKw.length > 6 ? 1.15 : 0.95);
        }
      }
    }
    if (weight > 0) {
      activated.set(domKey, weight);
    }
  }

  if (index?.domainLabels) {
    for (const [domKey, label] of Object.entries(index.domainLabels)) {
      if (norm.includes(label.toLowerCase()) && !activated.has(domKey)) {
        activated.set(domKey, 1.2);
      }
    }
  }

  if (activated.size === 0) {
    if (/safe|veilig|risk|risico/.test(norm)) activated.set("ALIGNMENT", 0.8);
    if (/policy|beleid|govern/.test(norm)) activated.set("AI_GOVERNANCE", 1.0);
    if (/student|course|cursus|education|onderwijs/.test(norm)) activated.set("EDUCATION", 1.0);
    if (/event|meetup|community|network|netwerk/.test(norm)) activated.set("FIELD_BUILDING", 1.0);
    if (/research|onderzoek/.test(norm)) activated.set("ROBUSTNESS", 0.8);
  }

  return activated;
}

export const PILLAR_COMPLEMENTS: Record<string, string[]> = {
  Alignment: ["Trustworthy", "Evaluation", "FieldBuilding", "Compute", "Funding"],
  Trustworthy: ["Alignment", "Evaluation", "Security", "Ethics", "FieldBuilding"],
  Security: ["Evaluation", "Governance", "Regulation", "Trustworthy", "Compute"],
  Evaluation: ["Alignment", "Security", "Regulation", "Governance", "Trustworthy"],
  Governance: ["Regulation", "Ethics", "Advocacy", "Evaluation", "Security"],
  Regulation: ["Governance", "Evaluation", "Ethics", "Security"],
  Ethics: ["Governance", "Regulation", "Advocacy", "Trustworthy", "FieldBuilding"],
  Compute: ["Governance", "Security", "Alignment", "Funding"],
  FieldBuilding: ["Alignment", "Trustworthy", "Governance", "Advocacy", "Funding"],
  Advocacy: ["Governance", "FieldBuilding", "Ethics", "Regulation"],
  Funding: ["FieldBuilding", "Alignment", "Trustworthy", "Governance"],
};

export function resolveSemanticRelType(
  orgRel: Relationship | undefined,
  orgA?: Organization,
  orgB?: Organization,
  fallbackCategory?: "complementary" | "cluster"
): ExtendedRelationshipType {
  if (orgRel) {
    const srcLow = (orgRel.sourceSet || "").toLowerCase();
    if (srcLow.includes("cordis") || srcLow.includes("horizon")) {
      return "subsidy_consortium";
    }
    if (srcLow.includes("mit") || srcLow.includes("rvo") || srcLow.includes("sde")) {
      return "collaboration";
    }
    if (orgRel.type === "spinoff" || orgRel.type === "shared_board" || orgRel.type === "co_publication") {
      return orgRel.type;
    }
    if (
      orgRel.type === "curated_organisation_relation" ||
      srcLow.includes("curated") ||
      srcLow.includes("eie")
    ) {
      if (orgA?.type === "research" || orgB?.type === "research") {
        return "co_publication";
      }
      return "curated_organisation_relation";
    }
    return orgRel.type || "collaboration";
  }
  if (fallbackCategory === "complementary") return "complementary_chain";
  return "regional_cluster";
}

export function resolveAutoLayoutForFormat(
  totalSeats: number,
  eventType?: EventFormatType
): { targetSubgroups: number; targetGroupSize: number } {
  const n = Math.max(2, Math.min(30, totalSeats));
  if (eventType === "consortium") {
    return { targetSubgroups: 1, targetGroupSize: n };
  }
  if (eventType === "rondetafel") {
    const k = n <= 7 ? 1 : Math.min(4, Math.ceil(n / 6));
    return { targetSubgroups: k, targetGroupSize: Math.max(2, Math.round(n / k)) };
  }
  if (eventType === "velddag") {
    const k = n <= 5 ? 1 : Math.min(4, Math.max(2, Math.round(n / 5)));
    return { targetSubgroups: k, targetGroupSize: Math.max(2, Math.round(n / k)) };
  }
  const k = n <= 5 ? 1 : Math.min(4, Math.max(2, Math.round(n / 4)));
  return { targetSubgroups: k, targetGroupSize: Math.max(2, Math.round(n / k)) };
}

// Evaluate organizational partnership tie based purely on verified project/consortium links,
// pillar complementarity, and regional clusters (NO speculative "ex-colleague" guesses).
export function evaluatePairwiseOrgTie(
  orgA: Organization,
  orgB: Organization,
  relMap: Map<string, Map<string, Relationship>>,
  _fullData?: EcosystemData
): {
  hasRelation: boolean;
  type: "colleague" | "org_relationship" | "shared_past" | "complementary" | "cluster" | "none";
  semanticRelType: ExtendedRelationshipType;
  strength: number;
  reason: string;
  sharedProjects: string[];
  projectCount: number;
} {
  if (!orgA || !orgB || orgA.id === orgB.id) {
    return {
      hasRelation: false,
      type: "none",
      semanticRelType: "collaboration",
      strength: 0,
      reason: "",
      sharedProjects: [],
      projectCount: 0,
    };
  }

  const orgRel = relMap.get(orgA.id)?.get(orgB.id);
  if (orgRel) {
    const semanticRelType = resolveSemanticRelType(orgRel, orgA, orgB);
    const projects = orgRel.sharedProjectsList && orgRel.sharedProjectsList.length > 0
      ? orgRel.sharedProjectsList
      : (orgRel.description
          ? orgRel.description.split("|").map((s) => s.trim()).filter(Boolean)
          : []);
    const pCount = orgRel.projectCount || Math.max(1, projects.length);
    const relLabel =
      semanticRelType === "subsidy_consortium"
        ? pCount > 1
          ? `${pCount} funded consortia`
          : "Funded consortium"
        : semanticRelType === "collaboration"
          ? pCount > 1
            ? `${pCount} joint initiatives`
            : "Collaboration"
          : semanticRelType === "co_publication"
            ? "Joint research"
            : semanticRelType === "curated_organisation_relation"
              ? "Partnership / affiliation"
              : orgRel.type === "spinoff"
                ? "Spin-off"
                : orgRel.type === "shared_board"
                  ? "Shared board"
                  : "Ecosystem partner";

    const projectSnippet = projects.length > 0 ? ` (e.g. "${projects[0]}")` : "";
    return {
      hasRelation: true,
      type: "org_relationship",
      semanticRelType,
      strength: Math.min(10, (orgRel.strength || 6) + Math.min(2, pCount * 0.3)),
      reason: `${relLabel} between ${orgA.shortName || orgA.name} and ${orgB.shortName || orgB.name}${projectSnippet}`,
      sharedProjects: projects,
      projectCount: pCount,
    };
  }

  const compList = PILLAR_COMPLEMENTS[orgA.pillar];
  if (compList && compList.includes(orgB.pillar)) {
    return {
      hasRelation: true,
      type: "complementary",
      semanticRelType: "complementary_chain",
      strength: 5,
      reason: `Complementary expertise (${getPillarDisplayName(orgA.pillar)} ↔ ${getPillarDisplayName(orgB.pillar)})`,
      sharedProjects: [],
      projectCount: 0,
    };
  }

  const cityA = orgA.city || orgA.location?.city;
  const cityB = orgB.city || orgB.location?.city;
  if (cityA && cityB && cityA.toLowerCase() === cityB.toLowerCase()) {
    return {
      hasRelation: true,
      type: "cluster",
      semanticRelType: "regional_cluster",
      strength: 4,
      reason: `Same city: ${cityA}`,
      sharedProjects: [],
      projectCount: 0,
    };
  }

  return {
    hasRelation: false,
    type: "none",
    semanticRelType: "regional_cluster",
    strength: 0,
    reason: "",
    sharedProjects: [],
    projectCount: 0,
  };
}

export function computeProbabilisticPartitions(
  totalSeats: number,
  guidance?: SoftClusteringGuidance | null,
  candidateTies?: { u: number; v: number; weight: number }[]
): { partitionSizes: number[]; seatToSubTable: number[] } {
  const K_target = Math.max(1, Math.min(6, guidance?.targetSubgroups ?? 2));
  const S_target = Math.max(2, Math.min(15, guidance?.targetGroupSize ?? Math.round(totalSeats / K_target)));

  if (totalSeats <= 3 || K_target <= 1) {
    return {
      partitionSizes: [totalSeats],
      seatToSubTable: new Array(totalSeats).fill(0),
    };
  }

  const minK = Math.max(1, K_target - 1);
  const maxK = Math.min(6, Math.floor(totalSeats / 2), K_target + 1);
  const candidateShapes: number[][] = [];

  function findShapes(remaining: number, kLeft: number, maxPart: number, acc: number[]) {
    if (kLeft === 1) {
      if (remaining >= 2 && remaining <= maxPart) {
        candidateShapes.push([...acc, remaining]);
      }
      return;
    }
    const upper = Math.min(maxPart, remaining - (kLeft - 1) * 2);
    for (let s = upper; s >= 2; s--) {
      acc.push(s);
      findShapes(remaining - s, kLeft - 1, s, acc);
      acc.pop();
    }
  }

  for (let k = minK; k <= maxK; k++) {
    findShapes(totalSeats, k, totalSeats, []);
  }

  if (candidateShapes.length === 0) {
    const base = Math.floor(totalSeats / K_target);
    let rem = totalSeats % K_target;
    const fallbackShape: number[] = [];
    for (let i = 0; i < K_target; i++) {
      fallbackShape.push(base + (rem > 0 ? 1 : 0));
      if (rem > 0) rem--;
    }
    candidateShapes.push(fallbackShape.filter((s) => s > 0));
  }

  const lambda1 = 3.5;
  const lambda2 = 0.6;
  let bestShape = candidateShapes[0];
  let minCost = Infinity;

  for (const shape of candidateShapes) {
    const K = shape.length;
    const kDev = K - K_target;
    let sizeDevSum = 0;
    for (const size of shape) {
      sizeDevSum += Math.pow(size - S_target, 2);
    }
    const priorCost = lambda1 * Math.pow(kDev, 2) + lambda2 * sizeDevSum;

    let cutCost = 0;
    if (candidateTies && candidateTies.length > 0) {
      const clusterOfIndex = new Array<number>(totalSeats);
      let offset = 0;
      shape.forEach((size, cIdx) => {
        for (let s = 0; s < size; s++) {
          if (offset + s < totalSeats) {
            clusterOfIndex[offset + s] = cIdx;
          }
        }
        offset += size;
      });

      for (const tie of candidateTies) {
        if (tie.u < totalSeats && tie.v < totalSeats) {
          if (clusterOfIndex[tie.u] === clusterOfIndex[tie.v]) {
            cutCost -= tie.weight * 0.8;
          } else {
            cutCost += tie.weight * 0.4;
          }
        }
      }
    }

    const totalCost = priorCost + cutCost;
    if (totalCost < minCost) {
      minCost = totalCost;
      bestShape = shape;
    }
  }

  const seatToSubTable = new Array<number>(totalSeats).fill(0);
  let offset = 0;
  bestShape.forEach((size, sIdx) => {
    for (let s = 0; s < size; s++) {
      if (offset + s < totalSeats) {
        seatToSubTable[offset + s] = sIdx;
      }
    }
    offset += size;
  });

  return {
    partitionSizes: bestShape,
    seatToSubTable,
  };
}

export function computePartitionSizes(
  totalSeats: number,
  cohesionOrGuidance: number | SoftClusteringGuidance = 50,
  targetGroupSize?: number
): number[] {
  if (typeof cohesionOrGuidance === "object" && cohesionOrGuidance !== null) {
    return computeProbabilisticPartitions(totalSeats, cohesionOrGuidance).partitionSizes;
  }

  if (targetGroupSize !== undefined) {
    const guidance: SoftClusteringGuidance = {
      totalSeats,
      targetSubgroups: Math.max(1, Math.min(6, Number(cohesionOrGuidance))),
      targetGroupSize: Math.max(2, Math.min(15, targetGroupSize)),
    };
    return computeProbabilisticPartitions(totalSeats, guidance).partitionSizes;
  }

  const cohesion = typeof cohesionOrGuidance === "number" ? cohesionOrGuidance : 50;
  if (totalSeats <= 3 || cohesion >= 75) {
    return [totalSeats];
  }

  const maxPossible = Math.max(2, Math.floor(totalSeats / 2));
  const minPossible = 2;
  const factor = (75 - cohesion) / 75;
  const numSubgroups = Math.max(
    minPossible,
    Math.min(maxPossible, Math.round(minPossible + factor * (maxPossible - minPossible)))
  );

  const base = Math.floor(totalSeats / numSubgroups);
  let remainder = totalSeats % numSubgroups;
  const partitions: number[] = [];

  for (let i = 0; i < numSubgroups; i++) {
    let size = base;
    if (remainder > 0) {
      size += 1;
      remainder--;
    }
    partitions.push(size);
  }

  return partitions;
}

export function inferOrgArchetype(org: Organization, actorGroup: ActorGroup, prof?: SemanticProfile): OrgArchetype {
  if (prof?.archetype) return prof.archetype;
  if (actorGroup === "Knowledge" || org.type === "research") return "kennis_anker";
  if (actorGroup === "Government" || org.type === "government") return "publieke_regisseur";
  if (actorGroup === "Finance" || actorGroup === "Connectors" || org.type === "cooperative" || org.type === "ngo") {
    return "financier_verbinder";
  }
  if (
    org.isEmergingActor ||
    org.type === "startup" ||
    org.type === "scaleup" ||
    org.sizeBand === "startup (0-25)" ||
    org.sizeBand === "scaleup (25-250)"
  ) {
    return "opkomende_scaleup";
  }
  return "systeem_leider";
}

function pickBestDepartment(
  org: Organization,
  primaryDomainKey: string | undefined,
  primaryDomainLabel: string,
  activatedDomains: Map<string, number>,
  archetype: OrgArchetype,
  prof?: SemanticProfile
): string {
  if (primaryDomainKey && prof?.bestDepartmentByDomain?.[primaryDomainKey]) {
    return formatLogicalDepartmentName(prof.bestDepartmentByDomain[primaryDomainKey], org.name);
  }

  const depts = org.departments || [];
  if (depts.length > 0) {
    let bestDept = "";
    let bestHits = 0;
    for (const d of depts) {
      const txt = `${d.name} ${d.category}`.toLowerCase();
      let hits = 0;
      for (const [dKey, weight] of activatedDomains.entries()) {
        const def = DOMAIN_ACTIVATION_KEYWORDS[dKey];
        if (!def) continue;
        for (const kw of def.keywords) {
          if (txt.includes(kw)) {
            hits += weight;
          }
        }
      }
      if (hits > bestHits) {
        bestHits = hits;
        bestDept = d.name;
      }
    }
    if (bestDept) return formatLogicalDepartmentName(bestDept, org.name);
    return formatLogicalDepartmentName(depts[0].name, org.name);
  }

  if (archetype === "kennis_anker") return `Onderzoeksgroep ${primaryDomainLabel}`;
  if (archetype === "publieke_regisseur") return `Programma & Beleid ${primaryDomainLabel}`;
  if (archetype === "financier_verbinder") return `Innovatie- & Investeringsdesk ${primaryDomainLabel}`;
  if (archetype === "opkomende_scaleup") return `R&D & Projectteam ${primaryDomainLabel}`;
  return `Business Unit ${primaryDomainLabel}`;
}

function pickBestProject(
  org: Organization,
  primaryDomainKey: string | undefined,
  activatedDomains: Map<string, number>,
  sharedWithGroup: SharedGroupProject[],
  prof?: SemanticProfile
): string | undefined {
  // 1. Prefer a shared project with another organization in the generated group that matches the theme
  const allShared = sharedWithGroup.flatMap((s) => s.projectTitles);
  if (allShared.length > 0) {
    let bestShared = "";
    let bestHits = -1;
    for (const proj of allShared) {
      const low = proj.toLowerCase();
      let hits = 0;
      for (const [dKey, weight] of activatedDomains.entries()) {
        const def = DOMAIN_ACTIVATION_KEYWORDS[dKey];
        if (!def) continue;
        for (const kw of def.keywords) {
          if (low.includes(kw)) hits += weight;
        }
      }
      if (hits > bestHits) {
        bestHits = hits;
        bestShared = proj;
      }
    }
    if (bestShared) return bestShared;
  }

  // 2. Semantic index best project for this domain
  if (primaryDomainKey && prof?.bestProjectByDomain?.[primaryDomainKey]) {
    return prof.bestProjectByDomain[primaryDomainKey];
  }

  // 3. Organization flagship projects
  const own = org.flagshipProjects || [];
  if (own.length > 0) {
    let bestOwn = own[0];
    let bestHits = 0;
    for (const proj of own) {
      const low = proj.toLowerCase();
      let hits = 0;
      for (const [dKey, weight] of activatedDomains.entries()) {
        const def = DOMAIN_ACTIVATION_KEYWORDS[dKey];
        if (!def) continue;
        for (const kw of def.keywords) {
          if (low.includes(kw)) hits += weight;
        }
      }
      if (hits > bestHits) {
        bestHits = hits;
        bestOwn = proj;
      }
    }
    return bestOwn;
  }

  return undefined;
}

function buildTargetInviteesHint(
  dept: string,
  project: string | undefined,
  archetype: OrgArchetype,
  primaryDomain: string,
  sharedWithGroup: SharedGroupProject[],
  connectedName?: string
): string {
  const sharedLead = sharedWithGroup[0];
  const cleanPartner = sharedLead ? getLogicalOrgName(sharedLead.partnerName) : "";
  const cleanConnected = connectedName ? getLogicalOrgName(connectedName) : "";

  if (sharedLead && project) {
    return `Invite key people from ${dept}, especially the team behind '${project}' (shared with ${cleanPartner}).`;
  }
  if (archetype === "opkomende_scaleup") {
    if (project) {
      return `Invite the founders or leads of ${dept} to connect '${project}' with${cleanConnected ? ` ${cleanConnected}` : " established partners"}.`;
    }
    return `Invite the leads of ${dept} as an emerging player in ${primaryDomain}.`;
  }
  if (archetype === "kennis_anker") {
    if (project) {
      return `Invite researchers and programme leads from ${dept}, focusing on '${project}'.`;
    }
    return `Invite researchers and experts from ${dept} working on ${primaryDomain}.`;
  }
  if (project) {
    return `Invite the people at ${dept} involved in '${project}'.`;
  }
  return `Invite policy or programme leads from ${dept} working on ${primaryDomain}.`;
}

// 3. Main Intelligent Organization, Department & Project Matchmaker
export function generateCoalition(params: CoalitionGenerationParams): CoalitionResult {
  const titleText = params.title || "";
  const promptText = params.prompt || "";
  const combinedPrompt = [titleText, promptText].filter(Boolean).join(" • ");
  const lockedSeats = params.lockedSeats || [];
  const salt = params.salt || 0;
  const data = params.data;

  const totalSeats = Math.max(
    2,
    Math.min(30, params.config?.totalSeats ?? params.totalSeats ?? 8)
  );

  const cohesion = params.cohesion ?? params.config?.cohesion ?? 50;
  const emergingWeight = Math.max(
    0.05,
    Math.min(0.75, params.emergingWeight ?? params.config?.emergingWeight ?? 0.35)
  );
  const autoLayout = resolveAutoLayoutForFormat(totalSeats, params.eventType);

  const targetSubgroups = Math.max(
    1,
    Math.min(
      6,
      params.guidance?.targetSubgroups ??
        params.targetSubgroups ??
        params.config?.targetSubgroups ??
        autoLayout.targetSubgroups
    )
  );

  const targetGroupSize = Math.max(
    2,
    Math.min(
      30,
      params.guidance?.targetGroupSize ??
        params.targetGroupSize ??
        params.config?.targetGroupSize ??
        autoLayout.targetGroupSize
    )
  );

  const anchorOrgId =
    params.config?.anchorOrgId !== undefined
      ? params.config?.anchorOrgId
      : (params.anchorOrgId ?? null);

  const guidance: SoftClusteringGuidance = {
    totalSeats,
    targetSubgroups,
    targetGroupSize,
    anchorOrgId: anchorOrgId || undefined,
  };

  const orgMap = new Map<string, Organization>(data.organizations.map((o) => [o.id, o]));

  // Build 2-way relationship lookup & per-org relationship stats
  const relMap = new Map<string, Map<string, Relationship>>();
  const orgRelStats = new Map<string, { edgeCount: number; projectSum: number; allProjectText: string }>();
  for (const rel of data.relationships) {
    if (!relMap.has(rel.sourceId)) relMap.set(rel.sourceId, new Map());
    if (!relMap.has(rel.targetId)) relMap.set(rel.targetId, new Map());
    relMap.get(rel.sourceId)!.set(rel.targetId, rel);
    relMap.get(rel.targetId)!.set(rel.sourceId, rel);

    const projTxt = [rel.description || "", ...(rel.sharedProjectsList || [])].join(" ").toLowerCase();
    const pCnt = rel.projectCount || 1;
    for (const id of [rel.sourceId, rel.targetId]) {
      const prev = orgRelStats.get(id) ?? { edgeCount: 0, projectSum: 0, allProjectText: "" };
      prev.edgeCount += 1;
      prev.projectSum += pCnt;
      if (projTxt.trim() && prev.allProjectText.length < 3000) {
        prev.allProjectText += " " + projTxt;
      }
      orgRelStats.set(id, prev);
    }
  }

  const intent = extractSemanticIntent(combinedPrompt, data.organizations);
  const semanticIndex = params.semanticIndex ?? getCachedSemanticIndex();
  const activatedDomains = activateSemanticDomains(combinedPrompt, semanticIndex);

  interface ScoredCandidate {
    org: Organization;
    actorGroup: ActorGroup;
    archetype: OrgArchetype;
    isEmerging: boolean;
    score: number;
    matchScore: number;
    primaryDomain: string;
    primaryDomainKey?: string;
    hasRichEvidence: boolean;
    isAnchor: boolean;
    prof?: SemanticProfile;
  }

  const scoredPool: ScoredCandidate[] = [];
  const excludeSet = new Set(params.excludeOrgIds || params.excludePersonIds || []);

  for (const org of data.organizations) {
    if (!org.id || excludeSet.has(org.id)) continue;

    const actorGroup = getActorGroup(org);
    const prof = semanticIndex?.orgProfiles?.[org.id] ?? semanticIndex?.profiles?.[org.id];
    const archetype = inferOrgArchetype(org, actorGroup, prof);
    const isEmerging = Boolean(org.isEmergingActor || prof?.isEmergingActor || archetype === "opkomende_scaleup");

    const deptText = (org.departments || []).map((d) => `${d.name} ${d.category}`).join(" ");
    const projectText = (org.flagshipProjects || []).join(" ");
    const relStat = orgRelStats.get(org.id);
    const orgText = [
      org.name,
      org.canonicalName || "",
      org.pillar,
      org.description || "",
      org.city || org.location?.city || "",
      org.type,
      actorGroup,
      deptText,
      projectText,
      relStat?.allProjectText || "",
    ]
      .join(" ")
      .toLowerCase();

    const isAnchor = Boolean(
      (anchorOrgId && org.id === anchorOrgId) ||
      intent.targetOrgIds.includes(org.id)
    );

    let domainScoreSum = 0;
    let matchingDomainsCount = 0;
    let topMatchedDomain: { key: string; score: number; label: string } | null = null;

    // 1. Pre-computed Organization Semantic Index
    if (prof?.topDomains) {
      for (const [dKey, dScore] of prof.topDomains) {
        const qWeight = activatedDomains.get(dKey);
        if (qWeight !== undefined) {
          matchingDomainsCount++;
          domainScoreSum += dScore * qWeight;
          if (
            !topMatchedDomain ||
            dScore * qWeight > topMatchedDomain.score * (activatedDomains.get(topMatchedDomain.key) || 1)
          ) {
            const label =
              semanticIndex?.domainLabels?.[dKey] ||
              DOMAIN_ACTIVATION_KEYWORDS[dKey]?.label ||
              dKey;
            topMatchedDomain = { key: dKey, score: dScore, label };
          }
        }
      }
    }

    // 2. Direct project, department & text matching against activated domains
    if (activatedDomains.size > 0) {
      const projAndDeptLow = `${projectText} ${deptText} ${relStat?.allProjectText || ""}`.toLowerCase();
      for (const [dKey, qWeight] of activatedDomains.entries()) {
        const def = DOMAIN_ACTIVATION_KEYWORDS[dKey];
        if (!def) continue;
        let matchScoreForDom = 0;
        for (const kw of def.keywords) {
          const lowerKw = kw.toLowerCase();
          if (lowerKw.length <= 3) continue;
          if (projAndDeptLow.includes(lowerKw)) {
            matchScoreForDom = Math.max(matchScoreForDom, 86);
          } else if (orgText.includes(lowerKw)) {
            matchScoreForDom = Math.max(matchScoreForDom, 74);
          }
        }
        if (matchScoreForDom > 0) {
          matchingDomainsCount++;
          domainScoreSum += matchScoreForDom * qWeight;
          if (!topMatchedDomain || matchScoreForDom > topMatchedDomain.score) {
            topMatchedDomain = { key: dKey, score: matchScoreForDom, label: def.label };
          }
        }
      }
    }

    let kwScore = 0;
    for (const kw of intent.keywords) {
      if (orgText.includes(kw)) {
        kwScore += kw.length > 5 ? 4 : 2;
      }
    }

    let pillarBoost = 0;
    if (intent.pillars.some((p) => org.pillar.toLowerCase().includes(p.toLowerCase()))) {
      pillarBoost = 22;
    }

    // Project & Consortium richness boost (rewards TU Delft, TNO, MIT startups instead of raw headcount!)
    const projectEvidenceBoost = Math.min(
      18,
      (org.flagshipProjects?.length ?? 0) * 2.5 +
        Math.min(10, (relStat?.projectSum ?? 0) * 1.2) +
        Math.min(6, (org.departments?.length ?? 0) * 0.8)
    );

    const centralityBoost = Math.round(
      ((org.betweennessCentrality || 0) * 14) +
      ((org.degreeCentrality || 0) * 9) +
      (org.isBridgingActor ? 8 : 0)
    );

    const anchorBoost = isAnchor ? 40 : 0;
    const emergingBoost =
      isEmerging && matchingDomainsCount > 0
        ? Math.round(10 + (emergingWeight - 0.35) * 40)
        : !isEmerging && emergingWeight <= 0.2 && (archetype === "systeem_leider" || archetype === "kennis_anker")
          ? 8
          : 0;
    const fteBoost = org.fteEnergyEstimate ? Math.min(5, Math.round(Math.log10(org.fteEnergyEstimate + 1) * 1.6)) : 0;

    let eventFormatBoost = 0;
    if (params.eventType === "consortium" && (archetype === "kennis_anker" || (relStat?.edgeCount ?? 0) > 0)) {
      eventFormatBoost = 6;
    } else if (params.eventType === "netwerkborrel" && isEmerging) {
      eventFormatBoost = 5;
    } else if (params.eventType === "rondetafel" && (archetype === "publieke_regisseur" || archetype === "systeem_leider")) {
      eventFormatBoost = 4;
    }

    const pseudoRandomVar = ((org.name.charCodeAt(0) + salt * 7) % 9) - 4;

    let totalScore: number;
    let matchPercentage: number;

    if (matchingDomainsCount > 0) {
      let resonantScore = domainScoreSum / matchingDomainsCount;
      if (matchingDomainsCount >= 2) resonantScore *= 1.12;
      if (isAnchor) resonantScore += 25;
      totalScore = Math.max(
        20,
        Math.min(
          100,
          Math.round(resonantScore + kwScore * 1.5 + projectEvidenceBoost + centralityBoost + emergingBoost + eventFormatBoost + fteBoost + pseudoRandomVar)
        )
      );
      matchPercentage = Math.min(
        99,
        Math.max(58, Math.round((topMatchedDomain?.score ?? 76) * (matchingDomainsCount >= 2 ? 1.04 : 1.0) + Math.min(6, projectEvidenceBoost * 0.3)))
      );
    } else {
      totalScore = Math.max(
        12,
        Math.min(100, kwScore * 10 + pillarBoost + anchorBoost + projectEvidenceBoost + centralityBoost + fteBoost + pseudoRandomVar)
      );
      matchPercentage = Math.min(90, Math.max(48, Math.round(totalScore * 0.9)));
    }

    const primaryDomainLabel =
      topMatchedDomain?.label ||
      (org.pillar && org.pillar !== "Overig" && org.pillar !== "Cross-cutting" ? org.pillar : "Energietransitie");

    scoredPool.push({
      org,
      actorGroup,
      archetype,
      isEmerging,
      score: totalScore,
      matchScore: matchPercentage,
      primaryDomain: primaryDomainLabel,
      primaryDomainKey: topMatchedDomain?.key,
      hasRichEvidence: Boolean(
        (org.flagshipProjects?.length ?? 0) > 0 ||
        (relStat?.edgeCount ?? 0) > 0 ||
        org.betweennessCentrality ||
        org.isBridgingActor
      ),
      isAnchor,
      prof,
    });
  }

  scoredPool.sort((a, b) => b.score - a.score);

  let activePool = scoredPool.slice(0, 110);
  if (anchorOrgId && !activePool.some((c) => c.org.id === anchorOrgId)) {
    const anchorCand = scoredPool.find((c) => c.org.id === anchorOrgId);
    if (anchorCand) {
      activePool = [anchorCand, ...activePool.slice(0, 109)];
    }
  }

  // Ensure enough emerging scale-ups from the top 250 are available in the active pool
  const emergingExtras = scoredPool
    .slice(110, 320)
    .filter((c) => c.isEmerging && c.score >= 45 && !activePool.some((a) => a.org.id === c.org.id))
    .slice(0, 15);
  if (emergingExtras.length > 0) {
    activePool = [...activePool, ...emergingExtras];
  }

  const candidateTies: { u: number; v: number; weight: number }[] = [];
  const topCandidates = activePool.slice(0, Math.min(activePool.length, totalSeats * 2));
  for (let u = 0; u < topCandidates.length; u++) {
    for (let v = u + 1; v < topCandidates.length; v++) {
      const tie = evaluatePairwiseOrgTie(topCandidates[u].org, topCandidates[v].org, relMap, data);
      if (tie.hasRelation && tie.strength > 0) {
        candidateTies.push({ u, v, weight: tie.strength });
      }
    }
  }

  const { partitionSizes, seatToSubTable } = computeProbabilisticPartitions(totalSeats, guidance, candidateTies);
  const isCohesiveCore = partitionSizes.length <= 1;

  const seats: (CoalitionSeat | null)[] = new Array(totalSeats).fill(null);
  const seatedOrgIds = new Set<string>();

  for (let i = 0; i < Math.min(lockedSeats.length, totalSeats); i++) {
    const locked = lockedSeats[i];
    if (locked && locked.isLocked) {
      const sIdx = seatToSubTable[i] ?? 0;
      seats[i] = {
        ...locked,
        subgroupId: sIdx,
        subTableIndex: sIdx,
        subTableLabel: getSubTableLabel(sIdx),
        team: sIdx === 0 ? "A" : "B",
      };
      seatedOrgIds.add(locked.org.id);
    }
  }

  const evaluateCandidate = (cand: ScoredCandidate, candidateIndices: number[]) => {
    let directProjectTies = 0;
    let totalTies = 0;
    let strongestRelation: ReturnType<typeof evaluatePairwiseOrgTie> = {
      hasRelation: false,
      type: "none",
      semanticRelType: "regional_cluster",
      strength: 0,
      reason: "",
      sharedProjects: [],
      projectCount: 0,
    };
    let connectedName: string | undefined = undefined;

    for (const idx of candidateIndices) {
      const existing = seats[idx];
      if (!existing) continue;
      const tie = evaluatePairwiseOrgTie(cand.org, existing.org, relMap, data);
      if (tie.hasRelation) {
        totalTies++;
        if (tie.type === "org_relationship") directProjectTies++;
        if (tie.strength > strongestRelation.strength) {
          strongestRelation = tie;
          connectedName = existing.org.name;
        }
      }
    }

    let has2Hop = false;
    let bridgeHopReason = "";
    if (directProjectTies === 0) {
      for (const idx of candidateIndices) {
        const existing = seats[idx];
        if (!existing) continue;
        const candNeighbors = relMap.get(cand.org.id);
        const existNeighbors = relMap.get(existing.org.id);
        if (candNeighbors && existNeighbors) {
          for (const [interOrgId] of candNeighbors.entries()) {
            if (existNeighbors.has(interOrgId)) {
              const interOrg = orgMap.get(interOrgId);
              has2Hop = true;
              bridgeHopReason = `${interOrg?.shortName || interOrg?.name || "a shared partner"}`;
              connectedName = existing.org.name;
              break;
            }
          }
        }
        if (has2Hop) break;
      }
    }

    return {
      directProjectTies,
      totalTies,
      strongestRelation,
      connectedName,
      has2Hop,
      bridgeHopReason,
    };
  };

  // Fill open seats per Sub-table with balanced mix:
  // 1) Knowledge / System Anchor -> 2) Verified Project Partner(s) -> 3) Emerging Scale-up(s) -> 4) Enablers/Bridges
  for (let seatIdx = 0; seatIdx < totalSeats; seatIdx++) {
    if (seats[seatIdx] !== null) continue;

    const sIdx = seatToSubTable[seatIdx] ?? 0;
    const intraSubgroupIndices: number[] = [];
    const otherSubgroupIndices: number[] = [];
    const intraActorGroupCount = new Map<string, number>();
    let intraEmergingCount = 0;
    let intraKennisCount = 0;

    for (let i = 0; i < totalSeats; i++) {
      if (seats[i] === null) continue;
      const otherSIdx = seatToSubTable[i] ?? 0;
      if (otherSIdx === sIdx) {
        intraSubgroupIndices.push(i);
        const ag = seats[i]!.actorGroup;
        intraActorGroupCount.set(ag, (intraActorGroupCount.get(ag) || 0) + 1);
        if (seats[i]!.orgArchetype === "opkomende_scaleup" || seats[i]!.org.isEmergingActor) {
          intraEmergingCount++;
        }
        if (seats[i]!.orgArchetype === "kennis_anker") {
          intraKennisCount++;
        }
      } else {
        otherSubgroupIndices.push(i);
      }
    }

    const subTableTargetSize = partitionSizes[sIdx] ?? targetGroupSize;
    const targetEmergingPerTable =
      subTableTargetSize >= 3 && emergingWeight >= 0.1
        ? Math.max(emergingWeight >= 0.25 ? 1 : 0, Math.round(subTableTargetSize * emergingWeight))
        : 0;

    let bestCandidate: ScoredCandidate | null = null;
    let bestReason = "";
    let bestConnType: CoalitionConnectionType = "direct";
    let bestConnectedName: string | undefined = undefined;

    // Slot 0: Explicit anchor organization
    if (seatIdx === 0 && anchorOrgId && !seatedOrgIds.has(anchorOrgId)) {
      const explicitAnchor = activePool.find((c) => c.isAnchor && !seatedOrgIds.has(c.org.id));
      if (explicitAnchor) {
        bestCandidate = explicitAnchor;
        bestConnType = "anchor";
        bestReason = `Anchor organisation (${ARCHETYPE_LABELS[explicitAnchor.archetype]}) • ${explicitAnchor.primaryDomain}`;
      }
    }

    // Sub-table start: prefer a strong Knowledge Anchor or System Leader with proven project track record
    if (!bestCandidate && intraSubgroupIndices.length === 0) {
      const anchorPool = activePool.filter(
        (c) =>
          !seatedOrgIds.has(c.org.id) &&
          (c.archetype === "kennis_anker" || c.archetype === "systeem_leider") &&
          c.hasRichEvidence
      );
      const chosen =
        (intraKennisCount === 0 ? anchorPool.find((c) => c.archetype === "kennis_anker") : undefined) ||
        anchorPool[0] ||
        activePool.find((c) => !seatedOrgIds.has(c.org.id));
      if (chosen) {
        bestCandidate = chosen;
        bestConnType = otherSubgroupIndices.length > 0 ? "bridge_2hop" : "anchor";
        bestReason = `${ARCHETYPE_LABELS[chosen.archetype]} • ${chosen.primaryDomain} (${(chosen.org.flagshipProjects?.length ?? 0) > 0 ? `${chosen.org.flagshipProjects!.length} recorded projects` : "ecosystem player"})`;
      }
    }

    // Reserve emerging scale-up/startup representation in every sub-table (>= 1/3 of seats)
    const needEmergingNow =
      intraSubgroupIndices.length >= 1 &&
      intraEmergingCount < targetEmergingPerTable &&
      (intraSubgroupIndices.length >= subTableTargetSize - targetEmergingPerTable || intraSubgroupIndices.length % 2 === 1);

    if (!bestCandidate && needEmergingNow) {
      const targetIndices = isCohesiveCore ? [...intraSubgroupIndices, ...otherSubgroupIndices] : intraSubgroupIndices;
      const emergingCandidates = activePool.filter((c) => !seatedOrgIds.has(c.org.id) && c.isEmerging);
      let topEmerging: ScoredCandidate | null = null;
      let topEval: ReturnType<typeof evaluateCandidate> | null = null;
      let topRank = -Infinity;

      for (const cand of emergingCandidates) {
        const ev = evaluateCandidate(cand, targetIndices);
        const rank =
          cand.score +
          (ev.directProjectTies > 0 ? 18 : ev.has2Hop ? 12 : 4) +
          ((cand.org.flagshipProjects?.length ?? 0) > 0 ? 8 : 0);
        if (rank > topRank) {
          topRank = rank;
          topEmerging = cand;
          topEval = ev;
        }
      }

      if (topEmerging && topEval) {
        bestCandidate = topEmerging;
        bestConnType = topEval.directProjectTies > 0 ? "direct" : topEval.has2Hop ? "bridge_2hop" : "structural_hole";
        bestConnectedName = topEval.connectedName;
        if (topEval.directProjectTies > 0) {
          bestReason = `Emerging player • ${topEval.strongestRelation.reason}`;
        } else if (topEval.has2Hop) {
          bestReason = `Emerging player • linked to ${topEval.connectedName} via ${topEval.bridgeHopReason}`;
        } else {
          bestReason = `Emerging player (${topEmerging.primaryDomain}) • new voice next to established partners`;
        }
      }
    }

    // When cohesion <= 30 ("Nieuwe Bruggen"), favor cross-sector 2-hop / complementary bridges before repeat consortia
    const preferBridges = cohesion <= 30;
    const preferDirectPartners = cohesion >= 70;

    if (preferBridges && !bestCandidate && intraSubgroupIndices.length > 0) {
      const targetIndices = isCohesiveCore ? [...intraSubgroupIndices, ...otherSubgroupIndices] : intraSubgroupIndices;
      let bestBridge: ScoredCandidate | null = null;
      let bestBridgeEval: ReturnType<typeof evaluateCandidate> | null = null;
      let bestBridgeRank = -Infinity;

      for (const cand of activePool) {
        if (seatedOrgIds.has(cand.org.id)) continue;
        const ev = evaluateCandidate(cand, targetIndices);
        const actorCount = intraActorGroupCount.get(cand.actorGroup) || 0;
        const diversityBonus = actorCount === 0 ? 18 : actorCount === 1 ? 8 : -10;
        const noveltyBonus = ev.directProjectTies === 0 ? 16 : -10;
        const bridgeBonus = ev.has2Hop ? 14 : ev.totalTies > 0 ? 8 : 0;
        const rank = cand.score + diversityBonus + noveltyBonus + bridgeBonus;
        if (rank > bestBridgeRank) {
          bestBridgeRank = rank;
          bestBridge = cand;
          bestBridgeEval = ev;
        }
      }

      if (bestBridge && bestBridgeEval) {
        bestCandidate = bestBridge;
        bestConnType = bestBridgeEval.has2Hop ? "bridge_2hop" : bestBridgeEval.directProjectTies > 0 ? "direct" : "structural_hole";
        bestConnectedName = bestBridgeEval.connectedName;
        bestReason = bestBridgeEval.has2Hop
          ? `New bridge (${bestBridge.primaryDomain}) • linked to ${bestBridgeEval.connectedName} via ${bestBridgeEval.bridgeHopReason}`
          : bestBridgeEval.strongestRelation.reason || `${ARCHETYPE_LABELS[bestBridge.archetype]} • ${bestBridge.primaryDomain}`;
      }
    }

    // Verified direct project partner inside the current sub-table
    if (!bestCandidate && intraSubgroupIndices.length > 0) {
      const targetIndices = isCohesiveCore ? [...intraSubgroupIndices, ...otherSubgroupIndices] : intraSubgroupIndices;
      let bestDirect: ScoredCandidate | null = null;
      let bestEval: ReturnType<typeof evaluateCandidate> | null = null;
      let bestDirectRank = -Infinity;

      for (const cand of activePool) {
        if (seatedOrgIds.has(cand.org.id)) continue;
        const ev = evaluateCandidate(cand, targetIndices);
        if (ev.directProjectTies > 0) {
          const actorCount = intraActorGroupCount.get(cand.actorGroup) || 0;
          const balanceBonus = actorCount < 2 ? 10 : -8;
          const cohesionBonus = preferDirectPartners ? 22 : 0;
          const rank = cand.score + ev.strongestRelation.strength * 2.5 + balanceBonus + cohesionBonus;
          if (rank > bestDirectRank) {
            bestDirectRank = rank;
            bestDirect = cand;
            bestEval = ev;
          }
        }
      }

      if (bestDirect && bestEval) {
        bestCandidate = bestDirect;
        bestConnType = "direct";
        bestConnectedName = bestEval.connectedName;
        bestReason = `Consortiumpartner • ${bestEval.strongestRelation.reason}`;
      }
    }

    // 2-hop Knowledge Bridge
    if (!bestCandidate && intraSubgroupIndices.length > 0) {
      const targetIndices = isCohesiveCore ? [...intraSubgroupIndices, ...otherSubgroupIndices] : intraSubgroupIndices;
      for (const cand of activePool) {
        if (seatedOrgIds.has(cand.org.id)) continue;
        const ev = evaluateCandidate(cand, targetIndices);
        if (ev.has2Hop) {
          bestCandidate = cand;
          bestConnType = "bridge_2hop";
          bestConnectedName = ev.connectedName;
          bestReason = `Bridge builder (${cand.primaryDomain}) • connected via ${ev.bridgeHopReason}`;
          break;
        }
      }
    }

    // Balanced Actor-Group & Complementary Sector placement
    if (!bestCandidate) {
      const allAssigned = [...intraSubgroupIndices, ...otherSubgroupIndices];
      let fallbackCand: ScoredCandidate | null = null;
      let fallbackReason = "";
      let fallbackType: CoalitionConnectionType = "structural_hole";
      let fallbackConnected: string | undefined = undefined;

      for (const cand of activePool) {
        if (seatedOrgIds.has(cand.org.id)) continue;
        const ev = evaluateCandidate(cand, allAssigned);
        const actorCount = intraActorGroupCount.get(cand.actorGroup) || 0;
        const isBalanced = actorCount < 2;

        let cType: CoalitionConnectionType = "structural_hole";
        let cReason = `${ARCHETYPE_LABELS[cand.archetype]} • ${cand.primaryDomain}`;
        if (ev.directProjectTies > 0) {
          cType = "direct";
          cReason = `Projectpartner • ${ev.strongestRelation.reason}`;
        } else if (ev.totalTies > 0 && ev.strongestRelation.reason) {
          cType = "direct";
          cReason = `${ARCHETYPE_LABELS[cand.archetype]} • ${ev.strongestRelation.reason}`;
        }

        if (isBalanced) {
          bestCandidate = cand;
          bestConnType = cType;
          bestReason = cReason;
          bestConnectedName = ev.connectedName;
          break;
        } else if (!fallbackCand) {
          fallbackCand = cand;
          fallbackType = cType;
          fallbackReason = cReason;
          fallbackConnected = ev.connectedName;
        }
      }

      if (!bestCandidate && fallbackCand) {
        bestCandidate = fallbackCand;
        bestConnType = fallbackType;
        bestReason = fallbackReason;
        bestConnectedName = fallbackConnected;
      }
    }

    if (!bestCandidate) {
      const remainingCand =
        activePool.find((c) => !seatedOrgIds.has(c.org.id)) ||
        scoredPool.find((c) => !seatedOrgIds.has(c.org.id));
      if (remainingCand) {
        bestCandidate = remainingCand;
        bestConnType = "structural_hole";
        bestReason = `${ARCHETYPE_LABELS[remainingCand.archetype]} • ${remainingCand.primaryDomain}`;
      }
    }

    if (bestCandidate) {
      seatedOrgIds.add(bestCandidate.org.id);
      seats[seatIdx] = {
        id: bestCandidate.org.id,
        org: bestCandidate.org,
        actorGroup: bestCandidate.actorGroup,
        score: bestCandidate.score,
        matchScore: bestCandidate.matchScore,
        primaryDomain: bestCandidate.primaryDomain,
        primaryDomainKey: bestCandidate.primaryDomainKey,
        hasRichEvidence: bestCandidate.hasRichEvidence,
        connectionReason: bestReason,
        connectionType: bestConnType,
        connectedToName: bestConnectedName,
        isLocked: false,
        team: sIdx === 0 ? "A" : "B",
        subgroupId: sIdx,
        subTableIndex: sIdx,
        subTableLabel: getSubTableLabel(sIdx),
        orgArchetype: bestCandidate.archetype,
        orgArchetypeLabel: ARCHETYPE_LABELS[bestCandidate.archetype],
      };
    }
  }

  // Enrich final seats with exact recommendedDepartment, recommendedProject, sharedProjectsWithGroup & targetInviteesHint
  const finalSeats = (seats.filter(Boolean) as CoalitionSeat[]).map((seat) => {
    const prof = semanticIndex?.orgProfiles?.[seat.org.id] ?? semanticIndex?.profiles?.[seat.org.id];
    const archetype = seat.orgArchetype ?? inferOrgArchetype(seat.org, seat.actorGroup, prof);
    const primaryDomain = seat.primaryDomain || seat.org.pillar || "Energietransitie";

    return {
      ...seat,
      orgArchetype: archetype,
      orgArchetypeLabel: ARCHETYPE_LABELS[archetype],
      primaryDomain,
      prof,
    };
  });

  const enrichedSeats: CoalitionSeat[] = finalSeats.map((seat) => {
    const sharedProjectsWithGroup: SharedGroupProject[] = [];
    for (const other of finalSeats) {
      if (other.org.id === seat.org.id) continue;
      const rel = relMap.get(seat.org.id)?.get(other.org.id);
      if (rel) {
        const titles =
          rel.sharedProjectsList && rel.sharedProjectsList.length > 0
            ? rel.sharedProjectsList
            : rel.description && !rel.description.toLowerCase().includes("samenwerkingspartnerschap")
              ? [rel.description]
              : [];
        sharedProjectsWithGroup.push({
          partnerId: other.org.id,
          partnerName: getLogicalOrgName(other.org.name),
          projectTitles: titles,
          projectCount: rel.projectCount || Math.max(1, titles.length),
        });
      }
    }
    sharedProjectsWithGroup.sort((a, b) => b.projectCount - a.projectCount);

    const rawDept =
      seat.recommendedDepartment ||
      pickBestDepartment(
        seat.org,
        seat.primaryDomainKey,
        seat.primaryDomain || "Energietransitie",
        activatedDomains,
        seat.orgArchetype!,
        (seat as { prof?: SemanticProfile }).prof
      );
    const recommendedDepartment = formatLogicalDepartmentName(rawDept, seat.org.name);

    const recommendedProject =
      seat.recommendedProject ||
      pickBestProject(
        seat.org,
        seat.primaryDomainKey,
        activatedDomains,
        sharedProjectsWithGroup,
        (seat as { prof?: SemanticProfile }).prof
      );

    const targetInviteesHint =
      seat.targetInviteesHint ||
      buildTargetInviteesHint(
        recommendedDepartment,
        recommendedProject,
        seat.orgArchetype!,
        seat.primaryDomain || "Energietransitie",
        sharedProjectsWithGroup,
        seat.connectedToName
      );

    // Strip internal helper field `prof`
    const { prof: _omitProf, ...cleanSeat } = seat as CoalitionSeat & { prof?: SemanticProfile };
    return {
      ...cleanSeat,
      connectionReason: formatOrgNameInText(cleanSeat.connectionReason),
      recommendedDepartment,
      recommendedProject,
      targetInviteesHint,
      sharedProjectsWithGroup,
    };
  });

  const distinctActorGroups = new Set(enrichedSeats.map((s) => s.actorGroup)).size;
  const distinctOrgs = new Set(enrichedSeats.map((s) => s.org.id)).size;
  const diversityScore = Math.round(
    ((distinctActorGroups / 5) * 0.4 + (distinctOrgs / (enrichedSeats.length || 1)) * 0.6) * 100
  );

  return {
    seats: enrichedSeats,
    intent,
    activatedDomains: Array.from(activatedDomains.keys()),
    stats: {
      directConnectionsCount: enrichedSeats.filter(
        (s) => s.connectionType === "direct" || s.connectionType === "colleague"
      ).length,
      bridgesCount: enrichedSeats.filter((s) => s.connectionType === "bridge_2hop").length,
      structuralHolesCount: enrichedSeats.filter((s) => s.connectionType === "structural_hole").length,
      emergingActorsCount: enrichedSeats.filter(
        (s) => s.orgArchetype === "opkomende_scaleup" || s.org.isEmergingActor
      ).length,
      diversityScore,
      subgroupsCount: partitionSizes.length,
      partitionSizes,
    },
  };
}

export function rerollSingleSeat(
  seatIndex: number,
  currentSeats: CoalitionSeat[],
  prompt: string,
  data: EcosystemData,
  anchorOrgId?: string | null,
  cohesion: number = 50,
  targetSubgroups?: number,
  targetGroupSize?: number,
  semanticIndex?: SemanticIndex | null,
  title?: string,
  eventType?: EventFormatType,
  emergingWeight: number = 0.35
): CoalitionSeat[] {
  const currentSeat = currentSeats[seatIndex];
  const excludedOrgId = currentSeat?.org.id;

  const lockedCopy: (CoalitionSeat | null)[] = currentSeats.map((s, idx) =>
    idx === seatIndex ? null : { ...s, isLocked: true }
  );

  const res = generateCoalition({
    title,
    prompt,
    eventType,
    lockedSeats: lockedCopy,
    anchorOrgId,
    totalSeats: currentSeats.length,
    cohesion,
    emergingWeight,
    targetSubgroups,
    targetGroupSize,
    data,
    semanticIndex,
    excludeOrgIds: excludedOrgId ? [excludedOrgId] : [],
    salt: Math.floor(Math.random() * 10000) + 1,
  });

  return res.seats;
}

export function seatToAttendee(seat: CoalitionSeat): PlannedAttendee {
  return {
    personId: seat.org.id,
    organizationId: seat.org.id,
    name: seat.org.name,
    role: seat.recommendedDepartment || `${translateActorGroup(seat.actorGroup)} • ${seat.org.pillar || "Energietransitie"}`,
    organizationName: seat.org.name,
    pillar: seat.org.pillar || "Cross-cutting",
    actorGroup: seat.actorGroup,
    isEarlyCareer: seat.orgArchetype === "opkomende_scaleup",
    earlyCareerReason: seat.orgArchetype === "opkomende_scaleup" ? "Opkomende scale-up / vernieuwer" : null,
    confidence: "high",
    contact: {
      kind: "official-profile",
      label: "Website",
      value: seat.org.website || "",
      readyToInvite: true,
    },
    evidenceUrl: seat.org.website || "",
    score: {
      themeRelevance: Math.round((seat.matchScore ?? seat.score) * 0.5),
      networkProminence: Math.round(seat.score * 0.3),
      roleEvidence: Math.round((seat.hasRichEvidence ? 90 : seat.score) * 0.2),
      total: Math.round(seat.matchScore ?? seat.score),
    },
    reasons: [seat.connectionReason],
    warnings: [],
  };
}

export function buildUnifiedGraph(
  coalitions: Array<{ id: string; name?: string; title?: string; seats: CoalitionSeat[] }>,
  fullData: EcosystemData
): UnifiedGraph {
  const nodesMap = new Map<string, UnifiedGraphNode>();
  const links: UnifiedGraphLink[] = [];

  const relMap = new Map<string, Map<string, Relationship>>();
  for (const rel of fullData.relationships) {
    if (!relMap.has(rel.sourceId)) relMap.set(rel.sourceId, new Map());
    if (!relMap.has(rel.targetId)) relMap.set(rel.targetId, new Map());
    relMap.get(rel.sourceId)!.set(rel.targetId, rel);
    relMap.get(rel.targetId)!.set(rel.sourceId, rel);
  }

  coalitions.forEach((col, gIdx) => {
    col.seats.forEach((seat) => {
      const sIdx = seat.subTableIndex ?? seat.subgroupId ?? 0;
      const sLabel = seat.subTableLabel ?? getSubTableLabel(sIdx);
      const orgKey = seat.org.id;

      const existing = nodesMap.get(orgKey);
      if (!existing) {
        nodesMap.set(orgKey, {
          personId: orgKey,
          org: seat.org,
          actorGroup: seat.actorGroup,
          score: seat.score,
          matchScore: seat.matchScore,
          primaryDomain: seat.primaryDomain,
          connectionReasons: [seat.connectionReason],
          groupAffiliations: [col.id],
          groupIndices: [gIdx],
          subTableAffiliations: {
            [col.id]: { index: sIdx, label: sLabel },
          },
          isShared: false,
          isLockedInAny: seat.isLocked,
          attendee: seatToAttendee(seat),
        });
      } else {
        if (!existing.groupAffiliations.includes(col.id)) {
          existing.groupAffiliations.push(col.id);
          existing.groupIndices.push(gIdx);
        }
        if (!existing.subTableAffiliations) {
          existing.subTableAffiliations = {};
        }
        existing.subTableAffiliations[col.id] = { index: sIdx, label: sLabel };
        existing.isShared = true;
        if (seat.isLocked) existing.isLockedInAny = true;
        if (seat.matchScore && (!existing.matchScore || seat.matchScore > existing.matchScore)) {
          existing.matchScore = seat.matchScore;
          existing.primaryDomain = seat.primaryDomain;
        }
        if (!existing.connectionReasons.includes(seat.connectionReason)) {
          existing.connectionReasons.push(seat.connectionReason);
        }
      }
    });

    const orgToSubTable = new Map<string, number>();
    col.seats.forEach((s) => {
      orgToSubTable.set(s.org.id, s.subTableIndex ?? s.subgroupId ?? 0);
    });

    for (let i = 0; i < col.seats.length; i++) {
      for (let j = i + 1; j < col.seats.length; j++) {
        const sA = col.seats[i];
        const sB = col.seats[j];
        const srcSub = orgToSubTable.get(sA.org.id);
        const tgtSub = orgToSubTable.get(sB.org.id);
        const tie = evaluatePairwiseOrgTie(sA.org, sB.org, relMap, fullData);
        if (tie.hasRelation && tie.strength > 0 && ((srcSub !== undefined && srcSub === tgtSub) || tie.type === "org_relationship")) {
          links.push({
            sourcePersonId: sA.org.id,
            targetPersonId: sB.org.id,
            workgroupId: col.id,
            workgroupIndex: gIdx,
            tie: {
              sourcePersonId: sA.org.id,
              targetPersonId: sB.org.id,
              type: tie.semanticRelType,
              strength: tie.strength,
            },
          });
        }
      }
    }
  });

  return {
    nodes: Array.from(nodesMap.values()),
    links,
  };
}
