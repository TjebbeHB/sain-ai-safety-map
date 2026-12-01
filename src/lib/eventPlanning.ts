import type { ActorGroup } from "./actorGroups";
import { ACTOR_GROUPS, getActorGroup } from "./actorGroups";
import { getMatchmakingGraph, scorePair, type MatchmakingGraph } from "./matchmaking";
import type { EcosystemData, OfficialEvidence, Organization, Person } from "../types/ecosystem";

export interface EventPlanningOptions {
  themePillar: string;
  targetPeople: number;
  maxPeoplePerOrganization: number;
  minimumEarlyCareer: number;
  prioritizeNewIntroductions: boolean;
  referenceYear?: number;
}

export interface EventSchedule {
  date: string;
  startTime: string;
  durationMinutes: number;
  location: string;
  format: "in-person" | "hybrid" | "online";
}

export interface ContactRoute {
  kind: "public-email" | "official-profile" | "organization-website" | "research-profile" | "unavailable";
  label: string;
  value: string;
  readyToInvite: boolean;
}

export interface EventAttendeeScore {
  themeRelevance: number;
  networkProminence: number;
  roleEvidence: number;
  total: number;
}

export interface PlannedAttendee {
  personId: string;
  organizationId: string;
  name: string;
  role: string;
  organizationName: string;
  pillar: string;
  actorGroup: ActorGroup;
  isEarlyCareer: boolean;
  earlyCareerReason: string | null;
  confidence: "high" | "medium" | "low";
  contact: ContactRoute;
  evidenceUrl: string;
  score: EventAttendeeScore;
  reasons: string[];
  warnings: string[];
}

export interface ValidationCheck {
  id: string;
  label: string;
  passed: boolean;
  detail: string;
}

export interface PlannedPeopleEvent {
  id: string;
  title: string;
  themePillar: string;
  attendees: PlannedAttendee[];
  actorGroupCounts: Record<ActorGroup, number>;
  organizationCount: number;
  readyContactCount: number;
  existingOrganizationTies: number;
  possibleNewIntroductions: number;
  validation: ValidationCheck[];
  passed: boolean;
  methodology: string[];
}

interface Candidate {
  person: Person;
  organization: Organization;
  actorGroup: ActorGroup;
  baseScore: EventAttendeeScore;
  isEarlyCareer: boolean;
  earlyCareerReason: string | null;
  confidence: PlannedAttendee["confidence"];
  contact: ContactRoute;
  evidenceUrl: string;
  reasons: string[];
  warnings: string[];
}

const THEME_KEYWORDS: Record<string, string[]> = {
  Solar: ["solar", "photovoltaic", "photovoltaics", "pv", "zonne-energie", "zonneenergie", "zon op dak", "zonnepanelen"],
  Wind: ["wind", "offshore wind", "windturbine", "wind turbine"],
  Hydrogen: ["hydrogen", "waterstof", "electrolyser", "electrolyzer"],
  Heat: ["heat", "warmte", "district heating", "geothermal", "geothermie"],
  Storage: ["storage", "battery", "batterij", "energy storage"],
  Grid: ["grid", "electricity network", "netcongestie", "congestion", "transmission", "distribution system"],
  Installation: ["installation", "installatie", "installer", "monteur"],
  Logistics: ["logistics", "logistiek", "port", "haven", "shipping"],
};

const THEME_ADJACENT_KEYWORDS: Record<string, string[]> = {
  Solar: [
    "renewable",
    "energy transition",
    "electricity",
    "grid",
    "storage",
    "battery",
    "climate",
    "sustainability",
    "finance",
    "investment",
    "subsidy",
    "policy",
    "innovation",
  ],
};

const PILLAR_COMPLEMENTS: Record<string, string[]> = {
  Solar: ["Storage", "Grid", "Installation", "Finance", "Cross-cutting", "Consulting", "Manufacturing", "Energy Supply"],
  Wind: ["Grid", "Storage", "Logistics", "Installation", "Cross-cutting", "Consulting", "Manufacturing", "Energy Supply"],
  Hydrogen: ["Storage", "Logistics", "Grid", "Fossil", "Cross-cutting", "Consulting", "Manufacturing"],
  Heat: ["Installation", "Grid", "Consulting", "Cross-cutting", "Circular & Biobased", "Energy Supply"],
  Storage: ["Solar", "Wind", "Grid", "Hydrogen", "Tidal", "Cross-cutting", "Energy Supply"],
  Grid: ["Solar", "Wind", "Storage", "Heat", "Hydrogen", "Nuclear", "Tidal", "Cross-cutting", "Energy Supply"],
  Installation: ["Solar", "Heat", "Wind", "Cross-cutting"],
  Manufacturing: ["Wind", "Solar", "Hydrogen", "Grid", "Installation"],
  "Circular & Biobased": ["Heat", "Hydrogen", "Manufacturing", "Logistics"],
  Logistics: ["Wind", "Hydrogen", "Cross-cutting"],
  "Energy Supply": ["Grid", "Storage", "Solar", "Wind", "Heat", "Hydrogen", "Cross-cutting"],
};

const DESIRED_ACTOR_GROUP_COUNTS: Record<ActorGroup, number> = {
  Business: 4,
  Connectors: 2,
  Knowledge: 2,
  Government: 2,
  Finance: 1,
};

const STUDENT_PATTERN =
  /\b(student|intern|internship|stagiair|trainee student|bachelor|master(?:'s)? candidate|msc student|thesis student)\b/i;
const PHD_PATTERN = /\b(phd|doctoral|doctorate|promovend|postdoc)\b/i;
const EARLY_CAREER_PATTERN = /\b(junior|trainee|young professional|research assistant)\b/i;
const GENERIC_ROLE_PATTERN =
  /linkedin profile|^--?$|current role not public|energy-transition researcher|energy\/climate-transition research author|author of recent energy-transition research|energy research team member/i;
const RELEVANT_ROLE_PATTERN =
  /\b(energy|sustainab|climate|renewable|solar|photovolta|electric|grid|storage|policy|transition|innovation|finance|invest|project|research|engineer|founder|director|manager|advisor|adviser|consultant|business|development|programme|program)\b/i;
const SENIOR_ROLE_PATTERN =
  /\b(chief|ceo|cto|cfo|co-founder|founder|director|head|lead|principal|professor|partner|board|programme manager|program manager)\b/i;
const EMAIL_PATTERN = /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i;

function normalize(value: string) {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

function phraseMatches(text: string, phrases: string[]) {
  const normalized = normalize(text);
  return phrases.filter((phrase) => {
    const target = normalize(phrase);
    if (target.length <= 3) {
      return new RegExp(`(^|[^a-z0-9])${target.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}([^a-z0-9]|$)`).test(
        normalized,
      );
    }
    return normalized.includes(target);
  });
}

function evidenceFor(person: Person): OfficialEvidence[] {
  return [...(person.officialEvidence ?? []), ...(person.researchEvidence ?? [])];
}

function evidenceText(person: Person) {
  return evidenceFor(person)
    .flatMap((evidence) => [
      evidence.energyTopic,
      evidence.teamOrProject,
      evidence.role,
      evidence.evidenceSnippet,
    ])
    .join(" ");
}

function personThemeText(person: Person) {
  return [person.role, ...(person.expertise || []), evidenceText(person)].join(" ");
}

function estimateEarlyCareer(person: Person, referenceYear: number) {
  if (PHD_PATTERN.test(person.role)) {
    return { isEarlyCareer: true, reason: "Promovendus/PhD of postdoc rol" };
  }

  if (EARLY_CAREER_PATTERN.test(person.role)) {
    return { isEarlyCareer: true, reason: "Functie duidt expliciet op jonge professional" };
  }

  const substantiveHistory = (person.careerHistory || []).filter(
    (entry) => entry.role && entry.role.trim() !== "" && !GENERIC_ROLE_PATTERN.test(entry.role.trim()),
  );
  const years = substantiveHistory
    .map((entry) => entry.fromYear)
    .filter((year) => Number.isFinite(year) && year >= 1960 && year <= referenceYear);
  if (years.length < 2) {
    return { isEarlyCareer: false, reason: null };
  }

  const earliestYear = Math.min(...years);
  const experienceYears = Math.max(0, referenceYear - earliestYear);
  return experienceYears < 5
    ? {
        isEarlyCareer: true,
        reason: `Carrière start in ${earliestYear} (<5 jaar ervaring)`,
      }
    : { isEarlyCareer: false, reason: null };
}

function isExcludedStudent(person: Person) {
  return STUDENT_PATTERN.test(person.role) && !PHD_PATTERN.test(person.role);
}

function strongestEvidence(person: Person) {
  const ranked = evidenceFor(person).sort((first, second) => {
    const rank = { high: 3, medium: 2, low: 1 };
    return rank[second.confidence] - rank[first.confidence];
  });
  return ranked[0];
}

function contactRoute(person: Person, organization: Organization): ContactRoute {
  const evidence = evidenceFor(person);
  const emailText = [person.role, ...evidence.map((item) => item.evidenceSnippet)].join(" ");
  const publicEmail = emailText.match(EMAIL_PATTERN)?.[0];
  if (publicEmail) {
    return {
      kind: "public-email",
      label: "Publiek e-mailadres",
      value: publicEmail,
      readyToInvite: true,
    };
  }

  const officialProfile = person.officialEvidence?.find((item) => item.sourceUrl)?.sourceUrl;
  if (officialProfile) {
    return {
      kind: "official-profile",
      label: "Officieel organisatieprofiel",
      value: officialProfile,
      readyToInvite: true,
    };
  }

  if (organization.website) {
    return {
      kind: "organization-website",
      label: "Website organisatie",
      value: organization.website,
      readyToInvite: false,
    };
  }

  const researchProfile = person.researchEvidence?.find((item) => item.sourceUrl)?.sourceUrl;
  if (researchProfile) {
    return {
      kind: "research-profile",
      label: "Onderzoekersprofiel",
      value: researchProfile,
      readyToInvite: false,
    };
  }

  return {
    kind: "unavailable",
    label: "Geen openbare contactroute in dataset",
    value: "",
    readyToInvite: false,
  };
}

function networkProminenceScore(graph: MatchmakingGraph, person: Person, organization: Organization) {
  const weightedDegree = graph.weightedDegree.get(organization.id) ?? 0;
  const neighbors = graph.neighbors.get(organization.id)?.size ?? 0;
  const mappedPeople = graph.peopleCountByOrgId.get(organization.id) ?? 0;
  const seniority = SENIOR_ROLE_PATTERN.test(person.role) ? 4 : 0;
  return Math.min(
    24,
    Math.log1p(weightedDegree) * 3 + Math.log1p(neighbors) * 2 + Math.log1p(mappedPeople) * 1.3 + seniority,
  );
}

function scoreCandidate(
  graph: MatchmakingGraph,
  person: Person,
  organization: Organization,
  options: EventPlanningOptions,
): Candidate | null {
  if (isExcludedStudent(person)) {
    return null;
  }

  const keywords = THEME_KEYWORDS[options.themePillar] ?? [options.themePillar];
  const adjacentKeywords = THEME_ADJACENT_KEYWORDS[options.themePillar] ?? [
    "energy",
    "transition",
    "sustainability",
    "innovation",
  ];
  const directMatches = phraseMatches(personThemeText(person), keywords);
  const roleMatches = phraseMatches(person.role, keywords);
  const expertiseMatches = phraseMatches((person.expertise || []).join(" "), keywords);
  const evidenceMatches = phraseMatches(evidenceText(person), keywords);
  const adjacentMatches = phraseMatches(personThemeText(person), adjacentKeywords);
  const organizationMatches = phraseMatches(
    [organization.name, organization.description ?? "", organization.pillar].join(" "),
    keywords,
  );
  const exactPillar = organization.pillar === options.themePillar;
  const complementaryPillar = PILLAR_COMPLEMENTS[options.themePillar]?.includes(organization.pillar) ?? false;

  let themeRelevance = 0;
  if (exactPillar) {
    themeRelevance += 12;
  } else if (complementaryPillar) {
    themeRelevance += 6;
  }
  themeRelevance += Math.min(18, roleMatches.length * 12);
  themeRelevance += Math.min(18, evidenceMatches.length * 9);
  themeRelevance += Math.min(12, expertiseMatches.length * 6);
  themeRelevance += Math.min(8, organizationMatches.length * 4);
  themeRelevance += Math.min(8, adjacentMatches.length * 2);

  if (themeRelevance < 6) {
    return null;
  }

  const evidence = strongestEvidence(person);
  const genericRole = GENERIC_ROLE_PATTERN.test(person.role.trim());
  const relevantRole = !genericRole && RELEVANT_ROLE_PATTERN.test(person.role);
  let roleEvidence = genericRole ? 0 : 7;
  if (relevantRole) {
    roleEvidence += 7;
  }
  if (roleMatches.length > 0) {
    roleEvidence += 7;
  }
  if (evidence) {
    roleEvidence += evidence.confidence === "high" ? 7 : evidence.confidence === "medium" ? 5 : 2;
  }

  const warnings: string[] = [];
  if (genericRole) {
    warnings.push("Functietitel is algemeen; controleer voorafgaand aan uitnodiging");
  }
  if (!relevantRole && directMatches.length === 0 && !evidence) {
    warnings.push("Thema-aansluiting is afgeleid van de organisatie in plaats van expliciete rol");
    themeRelevance = Math.max(0, themeRelevance - 10);
  }
  if (roleMatches.length === 0 && evidenceMatches.length === 0 && expertiseMatches.length > 0) {
    warnings.push("Thema-aansluiting gebaseerd op expertisetags");
    themeRelevance = Math.max(0, themeRelevance - 12);
  }
  if (person.name.includes(",")) {
    warnings.push("Naamsvolgorde/spelling kan handmatige verificatie vereisen");
  }

  const referenceYear = options.referenceYear ?? new Date().getFullYear();
  const earlyCareer = estimateEarlyCareer(person, referenceYear);
  const networkProminence = networkProminenceScore(graph, person, organization);
  const total = themeRelevance + networkProminence + roleEvidence + (earlyCareer.isEarlyCareer ? 2 : 0);
  const contact = contactRoute(person, organization);
  const confidence: PlannedAttendee["confidence"] =
    evidence?.confidence === "high" && relevantRole
      ? "high"
      : evidence || (relevantRole && directMatches.length > 0)
        ? "medium"
        : "low";

  const reasons: string[] = [];
  const strongestDirectMatches = [...new Set([...roleMatches, ...evidenceMatches, ...expertiseMatches])];
  if (strongestDirectMatches.length > 0) {
    reasons.push(
      `Directe ${options.themePillar.toLowerCase()} raakvlakken: ${strongestDirectMatches.slice(0, 3).join(", ")}`,
    );
  } else if (exactPillar) {
    reasons.push(`Werkzaam bij organisatie in de sector ${options.themePillar}`);
  } else if (complementaryPillar) {
    reasons.push(`${organization.pillar} is complementair aan ${options.themePillar}`);
  }
  if (adjacentMatches.length > 0) {
    reasons.push(`Aanpalende expertise: ${adjacentMatches.slice(0, 3).join(", ")}`);
  }
  const networkConnections = graph.neighbors.get(organization.id)?.size ?? 0;
  if (networkConnections > 0) {
    reasons.push(`${networkConnections} geregistreerde ecosysteemrelaties`);
  } else {
    reasons.push(`${graph.peopleCountByOrgId.get(organization.id) ?? 0} geregistreerde professionals`);
  }
  if (earlyCareer.reason) {
    reasons.push(earlyCareer.reason);
  }

  return {
    person,
    organization,
    actorGroup: getActorGroup(organization),
    baseScore: {
      themeRelevance: Number(themeRelevance.toFixed(1)),
      networkProminence: Number(networkProminence.toFixed(1)),
      roleEvidence: Number(roleEvidence.toFixed(1)),
      total: Number(total.toFixed(1)),
    },
    isEarlyCareer: earlyCareer.isEarlyCareer,
    earlyCareerReason: earlyCareer.reason,
    confidence,
    contact,
    evidenceUrl: evidence?.sourceUrl ?? "",
    reasons,
    warnings,
  };
}

function actorGroupRecord() {
  return Object.fromEntries(ACTOR_GROUPS.map((group) => [group, 0])) as Record<ActorGroup, number>;
}

function chooseCandidate(
  candidates: Candidate[],
  selectedIds: Set<string>,
  organizationCounts: Map<string, number>,
  actorGroupCounts: Record<ActorGroup, number>,
  maxPeoplePerOrganization: number,
  predicate: (candidate: Candidate) => boolean,
) {
  let best: Candidate | null = null;
  let bestDynamicScore = -Infinity;
  for (const candidate of candidates) {
    if (
      selectedIds.has(candidate.person.id) ||
      (organizationCounts.get(candidate.organization.id) ?? 0) >= maxPeoplePerOrganization ||
      !predicate(candidate)
    ) {
      continue;
    }

    const organizationPenalty = (organizationCounts.get(candidate.organization.id) ?? 0) * 12;
    const actorGroupPenalty = actorGroupCounts[candidate.actorGroup] * 1.5;
    const contactBonus = candidate.contact.readyToInvite ? 1.5 : 0;
    const confidenceAdjustment =
      candidate.confidence === "high" ? 4 : candidate.confidence === "medium" ? 1 : -25;
    const themePriority = candidate.baseScore.themeRelevance * 0.6;
    const genericRolePenalty = candidate.warnings.some((warning) => warning.includes("Functietitel is algemeen"))
      ? candidate.actorGroup === "Finance" && candidate.confidence !== "low"
        ? 8
        : 20
      : 0;
    const connectorBonus =
      candidate.actorGroup === "Connectors" &&
      /\b(energy community|energiecooperatie|energiecoöperatie|energy common)\b/i.test(
        `${candidate.organization.name} ${candidate.organization.description ?? ""}`,
      )
        ? 14
        : 0;
    const dynamicScore =
      candidate.baseScore.total -
      organizationPenalty -
      actorGroupPenalty +
      contactBonus +
      confidenceAdjustment +
      themePriority +
      connectorBonus -
      genericRolePenalty;
    if (
      dynamicScore > bestDynamicScore ||
      (dynamicScore === bestDynamicScore && candidate.person.name.localeCompare(best?.person.name ?? "") < 0)
    ) {
      best = candidate;
      bestDynamicScore = dynamicScore;
    }
  }
  return best;
}

function planValidation(
  attendees: PlannedAttendee[],
  options: EventPlanningOptions,
  organizationCount: number,
  actorGroupCounts: Record<ActorGroup, number>,
) {
  const organizationCounts = new Map<string, number>();
  for (const attendee of attendees) {
    organizationCounts.set(attendee.organizationId, (organizationCounts.get(attendee.organizationId) ?? 0) + 1);
  }
  const highestOrganizationCount = Math.max(0, ...organizationCounts.values());
  const earlyCareerCount = attendees.filter((attendee) => attendee.isEarlyCareer).length;
  const missingGroups = ACTOR_GROUPS.filter((group) => actorGroupCounts[group] === 0);
  const minimumOrganizations = Math.min(options.targetPeople, Math.ceil(options.targetPeople / options.maxPeoplePerOrganization));

  return [
    {
      id: "headcount",
      label: "Aantal genodigden",
      passed: attendees.length === options.targetPeople,
      detail: `${attendees.length}/${options.targetPeople} professionals`,
    },
    {
      id: "actor-groups",
      label: "Alle 5 organisatiegroepen",
      passed: missingGroups.length === 0,
      detail: missingGroups.length === 0 ? "5/5 vertegenwoordigd" : `Ontbreekt: ${missingGroups.join(", ")}`,
    },
    {
      id: "organization-diversity",
      label: "Organisatiespreiding",
      passed: organizationCount >= minimumOrganizations && highestOrganizationCount <= options.maxPeoplePerOrganization,
      detail: `${organizationCount} organisaties; max. ${highestOrganizationCount} per organisatie`,
    },
    {
      id: "early-career",
      label: "Young professionals / PhDs",
      passed: earlyCareerCount >= options.minimumEarlyCareer,
      detail: `${earlyCareerCount}/${options.minimumEarlyCareer} minimum`,
    },
    {
      id: "student-boundary",
      label: "Geen bachelor/master studenten",
      passed: attendees.every((attendee) => !STUDENT_PATTERN.test(attendee.role) || PHD_PATTERN.test(attendee.role)),
      detail: "PhDs toegestaan; studenten uitgesloten",
    },
  ] satisfies ValidationCheck[];
}

export function planThemedPeopleEvent(data: EcosystemData, options: EventPlanningOptions): PlannedPeopleEvent {
  const graph = getMatchmakingGraph(data);
  const candidates = data.people
    .map((person) => {
      const organization = graph.organizationsById.get(person.currentOrgId);
      return organization ? scoreCandidate(graph, person, organization, options) : null;
    })
    .filter((candidate): candidate is Candidate => candidate !== null)
    .sort(
      (first, second) =>
        second.baseScore.total - first.baseScore.total || first.person.name.localeCompare(second.person.name),
    );

  const selected: Candidate[] = [];
  const selectedIds = new Set<string>();
  const organizationCounts = new Map<string, number>();
  const actorGroupCounts = actorGroupRecord();

  const addCandidate = (candidate: Candidate | null, selectionReason: string) => {
    if (!candidate) {
      return;
    }
    selected.push(candidate);
    selectedIds.add(candidate.person.id);
    organizationCounts.set(
      candidate.organization.id,
      (organizationCounts.get(candidate.organization.id) ?? 0) + 1,
    );
    actorGroupCounts[candidate.actorGroup] += 1;
    candidate.reasons.push(selectionReason);
  };

  // First guarantee one voice from every actor group.
  for (const actorGroup of ACTOR_GROUPS) {
    addCandidate(
      chooseCandidate(
        candidates,
        selectedIds,
        organizationCounts,
        actorGroupCounts,
        options.maxPeoplePerOrganization,
        (candidate) => candidate.actorGroup === actorGroup,
      ),
      `Vult de zetel voor ${actorGroup.toLowerCase()}`,
    );
  }

  // Then guarantee the requested young-professional/PhD representation.
  while (
    selected.length < options.targetPeople &&
    selected.filter((candidate) => candidate.isEarlyCareer).length < options.minimumEarlyCareer
  ) {
    const earlyCareerCandidate = chooseCandidate(
      candidates,
      selectedIds,
      organizationCounts,
      actorGroupCounts,
      options.maxPeoplePerOrganization,
      (candidate) =>
        candidate.isEarlyCareer &&
        candidate.confidence !== "low" &&
        candidate.baseScore.themeRelevance >= 10,
    );
    if (!earlyCareerCandidate) {
      break;
    }
    addCandidate(earlyCareerCandidate, "Vertegenwoordigt het jonge-professional / PhD perspectief");
  }

  // Move toward balanced representation while preserving room for best fit.
  for (const actorGroup of ACTOR_GROUPS) {
    const desired = Math.min(DESIRED_ACTOR_GROUP_COUNTS[actorGroup], options.targetPeople);
    while (selected.length < options.targetPeople && actorGroupCounts[actorGroup] < desired) {
      const candidate = chooseCandidate(
        candidates,
        selectedIds,
        organizationCounts,
        actorGroupCounts,
        options.maxPeoplePerOrganization,
        (item) => item.actorGroup === actorGroup,
      );
      if (!candidate) {
        break;
      }
      addCandidate(candidate, `Versterkt de stem van ${actorGroup.toLowerCase()}`);
    }
  }

  while (selected.length < options.targetPeople) {
    const candidate = chooseCandidate(
      candidates,
      selectedIds,
      organizationCounts,
      actorGroupCounts,
      options.maxPeoplePerOrganization,
      () => true,
    );
    if (!candidate) {
      break;
    }
    addCandidate(candidate, "Hoogste resterende match binnen diversiteitskaders");
  }

  const attendees: PlannedAttendee[] = selected.map((candidate) => ({
    personId: candidate.person.id,
    organizationId: candidate.organization.id,
    name: candidate.person.name,
    role: candidate.person.role,
    organizationName: candidate.organization.name,
    pillar: candidate.organization.pillar,
    actorGroup: candidate.actorGroup,
    isEarlyCareer: candidate.isEarlyCareer,
    earlyCareerReason: candidate.earlyCareerReason,
    confidence: candidate.confidence,
    contact: candidate.contact,
    evidenceUrl: candidate.evidenceUrl,
    score: candidate.baseScore,
    reasons: candidate.reasons,
    warnings: candidate.warnings,
  }));

  let existingOrganizationTies = 0;
  let possibleNewIntroductions = 0;
  const organizationIds = [...organizationCounts.keys()];
  for (let index = 0; index < organizationIds.length; index += 1) {
    for (let nextIndex = index + 1; nextIndex < organizationIds.length; nextIndex += 1) {
      const pair = scorePair(graph, organizationIds[index], organizationIds[nextIndex], {
        prioritizeNewIntroductions: options.prioritizeNewIntroductions,
      });
      if (pair.alreadyConnected) {
        existingOrganizationTies += 1;
      } else {
        possibleNewIntroductions += 1;
      }
    }
  }

  const validation = planValidation(attendees, options, organizationCounts.size, actorGroupCounts);
  return {
    id: `province-${normalize(options.themePillar).replace(/\s+/g, "-")}-${options.targetPeople}`,
    title: `Samenwerkingssessie ${options.themePillar}`,
    themePillar: options.themePillar,
    attendees,
    actorGroupCounts,
    organizationCount: organizationCounts.size,
    readyContactCount: attendees.filter((attendee) => attendee.contact.readyToInvite).length,
    existingOrganizationTies,
    possibleNewIntroductions,
    validation,
    passed: validation.every((check) => check.passed),
    methodology: [
      `Thema-aansluiting combineert functie, expertise, publiek bewijs en de sector van de organisatie (${options.themePillar}).`,
      "Netwerkprominentie benut geregistreerde organisatierelaties, gedeelde professionals, carrièrestromen en functiezwaarte.",
      "Selectie dekt eerst alle vijf de organisatiegroepen, vervolgens jonge professionals/PhDs, en optimaliseert daarna voor balans.",
      `Geen enkele organisatie levert meer dan ${options.maxPeoplePerOrganization} professional(s).`,
      "Contactroutes worden uitsluitend getoond indien openbaar geregistreerd; ontbrekende data wordt expliciet gemarkeerd.",
    ],
  };
}

export function recalculatePlannedPeopleEvent(
  data: EcosystemData,
  basePlan: PlannedPeopleEvent,
  attendees: PlannedAttendee[],
  options: EventPlanningOptions,
): PlannedPeopleEvent {
  const graph = getMatchmakingGraph(data);
  const organizationCounts = new Map<string, number>();
  const actorGroupCounts = actorGroupRecord();

  for (const attendee of attendees) {
    organizationCounts.set(
      attendee.organizationId,
      (organizationCounts.get(attendee.organizationId) ?? 0) + 1,
    );
    actorGroupCounts[attendee.actorGroup] = (actorGroupCounts[attendee.actorGroup] || 0) + 1;
  }

  let existingOrganizationTies = 0;
  let possibleNewIntroductions = 0;
  const organizationIds = [...organizationCounts.keys()];
  for (let index = 0; index < organizationIds.length; index += 1) {
    for (let nextIndex = index + 1; nextIndex < organizationIds.length; nextIndex += 1) {
      const pair = scorePair(graph, organizationIds[index], organizationIds[nextIndex], {
        prioritizeNewIntroductions: options.prioritizeNewIntroductions,
      });
      if (pair.alreadyConnected) {
        existingOrganizationTies += 1;
      } else {
        possibleNewIntroductions += 1;
      }
    }
  }

  const validation = planValidation(attendees, options, organizationCounts.size, actorGroupCounts);

  return {
    ...basePlan,
    attendees,
    actorGroupCounts,
    organizationCount: organizationCounts.size,
    readyContactCount: attendees.filter((attendee) => attendee.contact.readyToInvite).length,
    existingOrganizationTies,
    possibleNewIntroductions,
    validation,
    passed: validation.every((check) => check.passed),
  };
}

function csvCell(value: string | number | boolean) {
  const text = String(value);
  return `"${text.replace(/"/g, '""')}"`;
}

function scheduleSummary(schedule: EventSchedule) {
  const date = schedule.date || "[datum nader te bepalen]";
  const time = schedule.startTime || "[tijd nader te bepalen]";
  const location = schedule.location || "[locatie nader te bepalen]";
  return `${date}, ${time}, ${schedule.durationMinutes} minuten, ${location} (${schedule.format})`;
}

export function buildPersonalizedInvitation(
  plan: PlannedPeopleEvent,
  attendee: PlannedAttendee,
  schedule: EventSchedule,
  language: string = "nl",
) {
  const firstName = attendee.name.trim().split(/\s+/)[0] || attendee.name;

  if (language === "nl") {
    const formatLabel =
      schedule.format === "in-person"
        ? "Fysiek op locatie"
        : schedule.format === "hybrid"
          ? "Hybride"
          : "Online";
    const date = schedule.date || "[datum nader te bepalen]";
    const time = schedule.startTime || "[tijd nader te bepalen]";
    const loc = schedule.location || "[locatie nader te bepalen]";
    const schedText = `${date}, ${time}, ${schedule.durationMinutes} minuten, ${loc} (${formatLabel})`;

    return [
      `Onderwerp: Uitnodiging — ${plan.title}`,
      "",
      `Beste ${firstName},`,
      "",
      `De Provincie Zuid-Holland organiseert een gerichte werksessie rondom ${plan.themePillar.toLowerCase()} met ${plan.attendees.length} deelnemers, gericht op praktische kennismakingen en samenwerking in de energietransitie.`,
      "",
      `We waarderen uw perspectief in het bijzonder: ${attendee.reasons
        .slice(0, 2)
        .join("; ")
        .replace(/^./, (character) => character.toLowerCase())}.`,
      "",
      `Praktische gegevens: ${schedText}.`,
      "",
      "De groep combineert bewust bedrijfsleven, kennisinstellingen, overheid, financiers en jonge professionals/PhDs. Deelname is verkennend en vrijblijvend.",
      "",
      "Bent u in de gelegenheid om hierbij aanwezig te zijn?",
      "",
      "Met vriendelijke groet,",
      "Provincie Zuid-Holland",
    ].join("\n");
  }

  return [
    `Subject: Invitation — ${plan.title}`,
    "",
    `Dear ${firstName},`,
    "",
    `The Province of South Holland is convening an invitation-only working session on ${plan.themePillar.toLowerCase()} with ${plan.attendees.length} participants, focused on actionable connections and collaboration in the energy transition.`,
    "",
    `We would especially value your perspective: ${attendee.reasons
      .slice(0, 2)
      .join("; ")
      .replace(/^./, (character) => character.toLowerCase())}.`,
    "",
    `Details: ${scheduleSummary(schedule)}.`,
    "",
    "The group brings together business, research institutes, government, financial partners and early-career voices. Attendance is exploratory.",
    "",
    "Would you be available to participate?",
    "",
    "Kind regards,",
    "Province of South Holland",
  ].join("\n");
}

export function eventPlanToCsv(plan: PlannedPeopleEvent, schedule: EventSchedule) {
  const headers = [
    "rank",
    "name",
    "role",
    "organization",
    "actor_group",
    "energy_pillar",
    "early_career_or_phd",
    "early_career_evidence",
    "confidence",
    "total_score",
    "theme_relevance_score",
    "network_prominence_score",
    "role_evidence_score",
    "selection_reasons",
    "warnings",
    "contact_status",
    "contact_route",
    "evidence_url",
    "event_date",
    "event_start_time",
    "duration_minutes",
    "event_location",
    "event_format",
    "personalized_invitation",
  ];

  const rows = plan.attendees.map((attendee, index) => [
    index + 1,
    attendee.name,
    attendee.role,
    attendee.organizationName,
    attendee.actorGroup,
    attendee.pillar,
    attendee.isEarlyCareer,
    attendee.earlyCareerReason ?? "",
    attendee.confidence,
    attendee.score.total,
    attendee.score.themeRelevance,
    attendee.score.networkProminence,
    attendee.score.roleEvidence,
    attendee.reasons.join(" | "),
    attendee.warnings.join(" | "),
    attendee.contact.label,
    attendee.contact.value,
    attendee.evidenceUrl,
    schedule.date,
    schedule.startTime,
    schedule.durationMinutes,
    schedule.location,
    schedule.format,
    buildPersonalizedInvitation(plan, attendee, schedule),
  ]);

  return [headers, ...rows].map((row) => row.map(csvCell).join(",")).join("\n");
}

export const SOLAR_DRY_RUN_OPTIONS: EventPlanningOptions = {
  themePillar: "Solar",
  targetPeople: 12,
  maxPeoplePerOrganization: 2,
  minimumEarlyCareer: 2,
  prioritizeNewIntroductions: true,
  referenceYear: 2026,
};

export const DEFAULT_EVENT_SCHEDULE: EventSchedule = {
  date: "",
  startTime: "",
  durationMinutes: 90,
  location: "",
  format: "in-person",
};

export const SOLAR_DRY_RUN_SCHEDULE: EventSchedule = {
  ...DEFAULT_EVENT_SCHEDULE,
  date: "2026-09-17",
  startTime: "14:00",
  location: "Provinciehuis Zuid-Holland, Den Haag",
};
