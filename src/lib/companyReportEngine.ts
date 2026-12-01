import type { EcosystemData, Organization, Person } from "../types/ecosystem";
import { getActorGroup, type ActorGroup } from "./actorGroups";
import {
  inferOrgArchetype,
  PILLAR_COMPLEMENTS,
  resolveSemanticRelType,
  type OrgArchetype,
} from "./coalitionEngine";
import {
  colorForPillar,
  getContrastTextColor,
  getPillarDisplayName,
  RELATIONSHIP_COLORS,
  type ExtendedRelationshipType,
} from "./colors";
import { formatCityName, getOrganizationMetrics } from "./domUtils";
import type { Language } from "./i18n";
import {
  getLocalizedActorGroupLabel,
  getLocalizedPillarLabel,
  getLocalizedRelationshipLabel,
} from "./ecosystemConfig";
import { buildOrgLookupMaps, getEquivalentOrgIds } from "./orgResolver";
import { formatLogicalDepartmentName, formatOrgNameInText, getLogicalOrgName } from "./rationaleUtils";
import type { ReportTone } from "./reportTemplates";
import type { EventScheduleInput } from "./reportAndMailEngine";
import {
  formatCurrencyEur,
  formatLocalizedList,
  getLocalizedDomainNarrative,
  getReportLocale,
} from "./reportLocales";
import {
  computeClientSideTalentMobility,
  getCachedOrgIntelligence,
  getMergedOrgIntelligence,
  type OrgEducationSummary,
  type OrgIntelligenceBundle,
  type OrgSubsidySummary,
  type OrgTalentMobility,
  type TalentBridgeItem,
} from "./orgIntelligence";

export interface CompanyPartnerSummary {
  partnerId: string;
  partnerName: string;
  partnerCity: string;
  partnerPillar: string;
  partnerPillarColor: string;
  relType: ExtendedRelationshipType;
  relLabel: string;
  relColor: string;
  projectCount: number;
  projectTitles: string[];
  startYear?: number;
  endYear?: number;
  sourceSet?: string;
}

export interface CompanyPersonEvidenceSummary {
  personId: string;
  name: string;
  role: string;
  transitionStatusLabel: string;
  transitionToneColor: string;
  transitionYear?: number;
  confidenceLabel?: string;
  topFormerEmployer?: string;
  evidenceProject?: string;
  evidenceSourceType?: string;
  evidenceUrl?: string;
}

export interface CompanyChainOpportunity {
  orgId: string;
  orgName: string;
  city: string;
  pillarLabel: string;
  pillarColor: string;
  archetypeLabel: string;
  reason: string;
  suggestedHook: string;
}

export interface GeneratedCompanyMail {
  subject: string;
  body: string;
  mailtoHref: string;
  recommendedDepartment: string;
  referenceProject?: string;
}

export interface GeneratedCompanyReport {
  org: Organization;
  language: Language;
  logicalName: string;
  city: string;
  pillarLabel: string;
  pillarDisplayLabel: string;
  pillarColor: string;
  pillarContrastColor: string;
  typeLabel: string;
  phaseLabel: string;
  actorGroup: ActorGroup;
  actorGroupLabel: string;
  archetype: OrgArchetype;
  archetypeLabel: string;
  tone: ReportTone;
  generatedDateLabel: string;
  recommendedDepartment: string;
  referenceProject?: string;
  website?: string;
  metrics: {
    verifiedProfessionalsCount: number;
    totalEmployees: number | null;
    fteEnergyEstimate: number | null;
    cleanCurrentCount: number;
    fossilToCleanCount: number;
    hybridCurrentCount: number;
    cleanOrTransitionPct: number;
    partnerOrgsCount: number;
    totalProjectCollabs: number;
    distinctProjectsCount: number;
    subsidySchemesCount: number;
    subsidyTotalEur: number;
    subsidyProjectsCount: number;
    talentInflowTotal: number;
    talentOutflowTotal: number;
    talentNetFlow: number;
    talentBridgesCount: number;
    linkedAlumniCount: number;
    foundedYear?: number;
    sizeBand?: string;
    degreeCentrality?: number;
  };
  chapter1Profile: {
    heading: string;
    paragraphs: string[];
    facts: { label: string; value: string }[];
  };
  chapter2TalentAndWings: {
    heading: string;
    paragraphs: string[];
    departmentWings: string[];
    topFormerEmployers: { name: string; count: number }[];
    talentMobility: OrgTalentMobility;
    educationHighlights?: OrgEducationSummary;
    transitionBreakdown: { label: string; count: number; color: string }[];
  };
  chapter3NetworkAndProjects: {
    heading: string;
    paragraphs: string[];
    relTypeCounts: { type: ExtendedRelationshipType; label: string; count: number; color: string }[];
    topPartners: CompanyPartnerSummary[];
    flagshipProjects: string[];
    subsidySchemes: string[];
    subsidySummary?: OrgSubsidySummary;
    talentBridges: TalentBridgeItem[];
  };
  chapter4AgendaAndOpportunities: {
    heading: string;
    intro: string;
    agendaTopics: string[];
    recommendedContactHint: string;
    closingNote: string;
    opportunities: CompanyChainOpportunity[];
  };
  appendixPartners: CompanyPartnerSummary[];
  appendixPeople: CompanyPersonEvidenceSummary[];
  fullMarkdown: string;
}

function stableHash(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function pickVariant(variants: string[], seed: string): string {
  if (!variants.length) return "";
  return variants[stableHash(seed) % variants.length];
}

function fillSlots(tpl: string, slots: Record<string, string | number | undefined>): string {
  return tpl.replace(/\{(\w+)\}/g, (_, key) => {
    const val = slots[key];
    return val !== undefined && val !== null && String(val).trim() !== "" ? String(val) : "";
  });
}

function extractAffiliatedData(org: Organization, fullData: EcosystemData, lang: Language) {
  const orgLookup = buildOrgLookupMaps(fullData.organizations || []);
  const equivalentIds = getEquivalentOrgIds(org, fullData.organizations || []);

  const seenPeopleIds = new Set<string>();
  const affiliatedPeople: Person[] = [];
  for (const p of fullData.people || []) {
    if (equivalentIds.has(p.currentOrgId) && !seenPeopleIds.has(p.id)) {
      seenPeopleIds.add(p.id);
      affiliatedPeople.push(p);
    }
  }

  const partnerMap = new Map<string, CompanyPartnerSummary>();
  for (const r of fullData.relationships || []) {
    if (r.isIntraZH === false) continue;
    const isSource = equivalentIds.has(r.sourceId);
    const isTarget = equivalentIds.has(r.targetId);
    if (!isSource && !isTarget) continue;

    const partnerId = isSource ? r.targetId : r.sourceId;
    if (equivalentIds.has(partnerId)) continue;
    const partner = orgLookup.byId.get(partnerId);
    if (!partner) continue;

    const semanticRelType = resolveSemanticRelType(r, org, partner);
    const rawTitles = [
      ...(r.sharedProjectsList || []),
      ...(r.description ? r.description.split("|") : []),
    ]
      .map((s) => formatOrgNameInText(s.trim()))
      .filter(Boolean);
    const uniqueTitles = Array.from(new Set(rawTitles));
    const count = r.projectCount ?? (uniqueTitles.length > 0 ? uniqueTitles.length : 1);

    const existing = partnerMap.get(partner.id);
    if (existing) {
      existing.projectTitles = Array.from(new Set([...existing.projectTitles, ...uniqueTitles]));
      existing.projectCount = Math.max(existing.projectCount, count);
      if (r.startYear && (!existing.startYear || r.startYear < existing.startYear)) {
        existing.startYear = r.startYear;
      }
      if (r.endYear && (!existing.endYear || r.endYear > existing.endYear)) {
        existing.endYear = r.endYear;
      }
    } else {
      partnerMap.set(partner.id, {
        partnerId: partner.id,
        partnerName: getLogicalOrgName(partner.name),
        partnerCity: formatCityName(partner.location?.city) || "Zuid-Holland",
        partnerPillar: getLocalizedPillarLabel(partner.pillar, lang),
        partnerPillarColor: colorForPillar(partner.pillar),
        relType: semanticRelType,
        relLabel: getLocalizedRelationshipLabel(semanticRelType, lang),
        relColor: RELATIONSHIP_COLORS[semanticRelType] || "#64748b",
        projectCount: count,
        projectTitles: uniqueTitles,
        startYear: r.startYear,
        endYear: r.endYear,
        sourceSet: r.sourceSet,
      });
    }
  }

  const partners = Array.from(partnerMap.values()).sort(
    (a, b) => b.projectCount - a.projectCount || b.projectTitles.length - a.projectTitles.length
  );

  return { equivalentIds, affiliatedPeople, partners, orgMap: orgLookup.byId };
}

function deriveCompanyWings(
  org: Organization,
  affiliatedPeople: Person[],
  archetype: OrgArchetype,
  pillarLabel: string,
  lang: Language
): { primaryWing: string; allWings: string[] } {
  const wings: string[] = [];
  const seen = new Set<string>();
  const pushWing = (raw?: string) => {
    if (!raw || !raw.trim()) return;
    const cleaned = formatLogicalDepartmentName(raw.trim(), org.name);
    const low = cleaned.toLowerCase();
    if (!seen.has(low) && cleaned.length > 2) {
      seen.add(low);
      wings.push(cleaned);
    }
  };

  for (const d of org.departments || []) {
    pushWing(d.name);
  }

  const teamFreq = new Map<string, number>();
  for (const p of affiliatedPeople) {
    const evidences = [...(p.officialEvidence || []), ...(p.researchEvidence || [])];
    for (const ev of evidences) {
      const candidate = ev.teamOrProject?.trim();
      if (candidate && candidate.length >= 4 && candidate.length <= 75) {
        teamFreq.set(candidate, (teamFreq.get(candidate) ?? 0) + 1);
      }
    }
  }
  const sortedTeams = Array.from(teamFreq.entries()).sort((a, b) => b[1] - a[1]);
  for (const [team] of sortedTeams.slice(0, 4)) {
    pushWing(team);
  }

  if (wings.length === 0) {
    if (lang === "nl") {
      if (archetype === "kennis_anker") pushWing(`Onderzoeksgroep ${pillarLabel}`);
      else if (archetype === "publieke_regisseur") pushWing(`Programma & Beleid ${pillarLabel}`);
      else if (archetype === "financier_verbinder") pushWing(`Innovatie- & Partnerdesk ${pillarLabel}`);
      else if (archetype === "opkomende_scaleup") pushWing(`R&D & Business Development (${pillarLabel})`);
      else pushWing(`Afdeling ${pillarLabel} & Projectontwikkeling`);
    } else {
      if (archetype === "kennis_anker") pushWing(`${pillarLabel} Research Group`);
      else if (archetype === "publieke_regisseur") pushWing(`${pillarLabel} Policy & Programme Team`);
      else if (archetype === "financier_verbinder") pushWing(`${pillarLabel} Innovation & Partner Desk`);
      else if (archetype === "opkomende_scaleup") pushWing(`R&D & Business Development (${pillarLabel})`);
      else pushWing(`${pillarLabel} & Project Development`);
    }
  }

  return { primaryWing: wings[0], allWings: wings.slice(0, 6) };
}

function selectChainOpportunities(
  org: Organization,
  equivalentIds: Set<string>,
  partners: CompanyPartnerSummary[],
  fullData: EcosystemData,
  archetype: OrgArchetype,
  lang: Language
): CompanyChainOpportunity[] {
  const loc = getReportLocale(lang);
  const existingPartnerIds = new Set(partners.map((p) => p.partnerId));
  const complements = PILLAR_COMPLEMENTS[org.pillar] || [];
  const city = formatCityName(org.location?.city) || loc.factLabels.regionName;

  const desiredArchetypes: OrgArchetype[] =
    archetype === "opkomende_scaleup"
      ? ["systeem_leider", "kennis_anker", "financier_verbinder"]
      : archetype === "kennis_anker"
        ? ["opkomende_scaleup", "systeem_leider", "publieke_regisseur"]
        : ["opkomende_scaleup", "kennis_anker", "financier_verbinder"];

  const scored: { score: number; cand: Organization; candArchetype: OrgArchetype; complementMatch: boolean }[] = [];

  for (const cand of fullData.organizations || []) {
    if (equivalentIds.has(cand.id) || existingPartnerIds.has(cand.id)) continue;
    const candActorGroup = getActorGroup(cand);
    const candArchetype = inferOrgArchetype(cand, candActorGroup);
    const samePillar = cand.pillar === org.pillar;
    const complementMatch = complements.includes(cand.pillar);
    if (!samePillar && !complementMatch) continue;

    const { networkCount } = getOrganizationMetrics(cand);
    let score = 0;
    if (complementMatch) score += 28;
    else if (samePillar) score += 18;
    if (desiredArchetypes.includes(candArchetype)) score += 24;
    if ((cand.flagshipProjects?.length || 0) > 0) score += 12;
    if (networkCount >= 5) score += Math.min(20, networkCount * 0.5);
    if (cand.location?.city && org.location?.city && cand.location.city.toLowerCase() === org.location.city.toLowerCase()) {
      score += 8;
    }

    if (score >= 30) {
      scored.push({ score, cand, candArchetype, complementMatch });
    }
  }

  scored.sort((a, b) => b.score - a.score);

  const picked: CompanyChainOpportunity[] = [];
  const usedArchetypes = new Set<string>();
  for (const item of scored) {
    if (picked.length >= 4) break;
    if (picked.length < 3 && usedArchetypes.has(item.candArchetype) && scored.length > 6) {
      continue;
    }
    usedArchetypes.add(item.candArchetype);
    const candName = getLogicalOrgName(item.cand.name);
    const candCity = formatCityName(item.cand.location?.city) || loc.factLabels.regionName;
    const candPillar = getLocalizedPillarLabel(item.cand.pillar, lang);
    const proj = item.cand.flagshipProjects?.[0];
    const archLabel = loc.archetypeLabels[item.candArchetype];

    const reason = fillSlots(
      item.complementMatch
        ? loc.companyNarrative.chainReasonComplement
        : loc.companyNarrative.chainReasonSamePillar,
      {
        pillar: candPillar,
        city: candCity,
        archetype: archLabel.toLowerCase(),
      }
    );

    const suggestedHook = proj
      ? fillSlots(loc.companyNarrative.chainHookProject, {
          project: formatOrgNameInText(proj),
          city,
        })
      : fillSlots(loc.companyNarrative.chainHookGeneric, {
          pillar: candPillar.toLowerCase(),
        });

    picked.push({
      orgId: item.cand.id,
      orgName: candName,
      city: candCity,
      pillarLabel: candPillar,
      pillarColor: colorForPillar(item.cand.pillar),
      archetypeLabel: archLabel,
      reason,
      suggestedHook,
    });
  }

  return picked;
}

export function generateCompanyStrategicReport(
  org: Organization,
  fullData: EcosystemData,
  options: {
    tone?: ReportTone;
    schedule?: EventScheduleInput;
    language?: Language;
    intelligence?: OrgIntelligenceBundle | null;
  } = {}
): GeneratedCompanyReport {
  const lang: Language = options.language ?? "nl";
  const loc = getReportLocale(lang);
  const tone: ReportTone = options.tone ?? "bestuurlijk";
  const logicalName = getLogicalOrgName(org.name);
  const city = formatCityName(org.location?.city) || loc.factLabels.regionName;
  const pillarLabel = getLocalizedPillarLabel(org.pillar, lang);
  const pillarDisplayLabel = lang === "nl" ? getPillarDisplayName(org.pillar) : pillarLabel;
  const pillarColor = colorForPillar(org.pillar);
  const pillarContrastColor = getContrastTextColor(pillarColor);
  const typeLabel = loc.orgTypes[org.type] || org.type;
  const phaseLabel = loc.phases[org.phase] || org.phase;
  const actorGroup = getActorGroup(org);
  const actorGroupLabel = getLocalizedActorGroupLabel(actorGroup, lang);
  const archetype = inferOrgArchetype(org, actorGroup);
  const archetypeLabel = loc.archetypeLabels[archetype];

  const { equivalentIds, affiliatedPeople, partners, orgMap } = extractAffiliatedData(org, fullData, lang);
  const intelBundle = options.intelligence !== undefined ? options.intelligence : getCachedOrgIntelligence();
  const intel = getMergedOrgIntelligence(intelBundle, org, equivalentIds);

  const { networkCount: orgNetworkFte } = getOrganizationMetrics(org);
  const verifiedProfessionalsCount =
    (fullData.people?.length || 0) > 0 ? affiliatedPeople.length : orgNetworkFte || 0;

  const rawTotalEmployees = org.totalEmployeesGlobal ?? org.totalEmployees ?? intel?.totalEmployees ?? null;
  const totalEmployees = rawTotalEmployees && rawTotalEmployees > 0 ? rawTotalEmployees : null;
  const rawFteEnergy = org.fteEnergyEstimate ?? org.fteMin ?? intel?.fteEnergy ?? null;
  const fteEnergyEstimate =
    rawFteEnergy && rawFteEnergy > 0 ? rawFteEnergy : verifiedProfessionalsCount > 0 ? verifiedProfessionalsCount : null;
  const sizeBand = org.sizeBand || intel?.sizeBand;

  // Transition metrics
  let cleanCurrentCount = 0;
  let fossilToCleanCount = 0;
  let fossilToHybridCount = 0;
  let hybridCurrentCount = 0;
  let fossilCurrentCount = 0;
  let usesDatasetClasses = false;

  for (const p of affiliatedPeople) {
    const st = p.transitionStatus;
    if (st === "enabling") {
      cleanCurrentCount++;
      usesDatasetClasses = true;
    } else if (st === "transition") {
      fossilToCleanCount++;
      usesDatasetClasses = true;
    } else if (st === "both") {
      hybridCurrentCount++;
      usesDatasetClasses = true;
    } else if (st === "fossil") {
      fossilCurrentCount++;
      usesDatasetClasses = true;
    } else if (st === "clean_current") cleanCurrentCount++;
    else if (st === "fossil_to_clean") fossilToCleanCount++;
    else if (st === "fossil_to_hybrid") fossilToHybridCount++;
    else if (st === "hybrid_current") hybridCurrentCount++;
    else if (st === "fossil_current") fossilCurrentCount++;
  }

  const cleanOrTransitionTotal = cleanCurrentCount + fossilToCleanCount + fossilToHybridCount;
  const cleanOrTransitionPct =
    affiliatedPeople.length > 0 ? Math.round((cleanOrTransitionTotal / affiliatedPeople.length) * 100) : 0;

  const transitionBreakdown = (
    usesDatasetClasses
      ? [
          { label: loc.transitionLabels.enabling, count: cleanCurrentCount, color: "#021c4d" },
          { label: loc.transitionLabels.transition, count: fossilToCleanCount, color: "#10b981" },
          { label: loc.transitionLabels.hybrid, count: hybridCurrentCount + fossilToHybridCount, color: "#0284c7" },
          { label: loc.transitionLabels.fossil, count: fossilCurrentCount, color: "#64748b" },
        ]
      : [
          { label: loc.transitionLabels.cleanCurrent, count: cleanCurrentCount, color: "#059669" },
          { label: loc.transitionLabels.fossilToClean, count: fossilToCleanCount, color: "#0d9488" },
          { label: loc.transitionLabels.hybridTransition, count: hybridCurrentCount + fossilToHybridCount, color: "#d97706" },
          { label: loc.transitionLabels.fossilOther, count: fossilCurrentCount, color: "#64748b" },
        ]
  ).filter((x) => x.count > 0);

  // Bidirectional Talent Mobility ("Moved From & To"): prefer precomputed SQLite bundle, else client-side fallback
  const clientMobility =
    intel?.talentMobility ?? computeClientSideTalentMobility(org, equivalentIds, fullData, orgMap);
  const topFormerEmployers = clientMobility.movedFrom.map((m) => ({ name: m.name, count: m.count })).slice(0, 6);
  const talentBridges = intel?.talentBridges || [];
  const educationHighlights = intel?.education;
  const subsidySummary = intel?.subsidies;

  // Partner & project metrics
  const allProjectTitles = new Set<string>();
  for (const fp of org.flagshipProjects || []) {
    if (fp && fp.trim()) allProjectTitles.add(formatOrgNameInText(fp.trim()));
  }
  for (const sp of subsidySummary?.topProjects || []) {
    if (sp.title && sp.title.trim()) allProjectTitles.add(formatOrgNameInText(sp.title.trim()));
  }
  let totalProjectCollabs = 0;
  const relTypeMap = new Map<ExtendedRelationshipType, number>();
  for (const p of partners) {
    totalProjectCollabs += p.projectCount;
    for (const pt of p.projectTitles) allProjectTitles.add(pt);
    relTypeMap.set(p.relType, (relTypeMap.get(p.relType) ?? 0) + 1);
  }

  const relTypeCounts = Array.from(relTypeMap.entries())
    .map(([type, count]) => ({
      type,
      label: getLocalizedRelationshipLabel(type, lang),
      count,
      color: RELATIONSHIP_COLORS[type] || "#64748b",
    }))
    .sort((a, b) => b.count - a.count);

  const flagshipProjects = Array.from(allProjectTitles).slice(0, 8);
  const subsidySchemes = Array.from(
    new Set([...(org.subsidySchemes || []), ...(subsidySummary?.schemes || [])])
  ).slice(0, 8);

  const { primaryWing, allWings } = deriveCompanyWings(org, affiliatedPeople, archetype, pillarLabel, lang);
  const referenceProject = flagshipProjects[0];

  // Chapter 1: Profile & Strategic Role
  const domainNarrative = getLocalizedDomainNarrative(loc, undefined, org.pillar);
  const archetypeTpl = pickVariant(loc.archetypeTemplates[archetype][tone], `${org.id}::c1`);
  const leadPartnerName =
    partners[0]?.partnerName ||
    talentBridges[0]?.partnerName ||
    (lang === "nl" ? "regionale ketenpartners" : "regional value-chain partners");

  const chapter1RolePara = fillSlots(archetypeTpl, {
    org: logicalName,
    city,
    dept: primaryWing,
    project: referenceProject || pillarDisplayLabel,
    domain: pillarDisplayLabel,
    partner: leadPartnerName,
    count: partners[0]?.projectCount ?? 1,
  });

  const foundedPhrase = org.founded
    ? lang === "nl"
      ? ` (opgericht in ${org.founded})`
      : ` (est. ${org.founded})`
    : "";
  const domainContext = pickVariant(domainNarrative.regionalContext[tone], `${org.id}::domctx`);
  const chapter1ContextPara = fillSlots(
    pickVariant(loc.companyNarrative.contextOpening[tone], `${org.id}::c1open`),
    {
      org: logicalName,
      foundedPhrase,
      city,
      typeLabel: typeLabel.toLowerCase(),
      domain: pillarDisplayLabel,
      phaseLabel: phaseLabel.toLowerCase(),
      actorGroupLabel: actorGroupLabel.toLowerCase(),
      domainContext,
    }
  );

  const chapter1Paragraphs: string[] = [chapter1ContextPara, chapter1RolePara];
  if (org.description && org.description.trim()) {
    chapter1Paragraphs.push(`${loc.companyNarrative.descriptionPrefix} "${org.description.trim()}"`);
  }

  const addressZh = org.location?.address || intel?.addressZh;
  const profileFacts: { label: string; value: string }[] = [
    { label: loc.factLabels.city, value: `${city}, ${loc.factLabels.regionName}` },
    { label: loc.factLabels.pillar, value: pillarDisplayLabel },
    { label: loc.factLabels.typeAndGroup, value: `${typeLabel} • ${actorGroupLabel}` },
    { label: loc.factLabels.phase, value: phaseLabel },
  ];
  if (totalEmployees) {
    profileFacts.push({
      label: loc.factLabels.totalEmployees,
      value: `${totalEmployees.toLocaleString(loc.dateLocale)} FTE`,
    });
  }
  if (fteEnergyEstimate) {
    profileFacts.push({
      label: loc.factLabels.fteEnergy,
      value: `${fteEnergyEstimate.toLocaleString(loc.dateLocale)} FTE`,
    });
  }
  if (sizeBand) profileFacts.push({ label: loc.factLabels.sizeBand, value: sizeBand });
  if (org.founded) profileFacts.push({ label: loc.factLabels.founded, value: String(org.founded) });
  if (addressZh) profileFacts.push({ label: loc.factLabels.address, value: addressZh });
  if (intel?.kvk) profileFacts.push({ label: loc.factLabels.kvk, value: intel.kvk });
  if (intel?.mainSbi) profileFacts.push({ label: loc.factLabels.mainSbi, value: intel.mainSbi });
  if (intel?.transitierol) profileFacts.push({ label: loc.factLabels.transitionRole, value: intel.transitierol });
  if (subsidySummary?.totalEur && subsidySummary.totalEur > 0) {
    profileFacts.push({
      label: loc.factLabels.subsidyTotal,
      value: `${formatCurrencyEur(subsidySummary.totalEur, lang)} (${subsidySummary.projectCount}×)`,
    });
  }
  if (subsidySchemes.length > 0) {
    profileFacts.push({ label: loc.factLabels.subsidySchemes, value: subsidySchemes.slice(0, 4).join(", ") });
  }
  if (org.website) {
    profileFacts.push({ label: loc.factLabels.website, value: org.website.replace(/^https?:\/\//i, "") });
  }
  for (const ef of intel?.extraFacts || []) {
    if (profileFacts.length >= 16) break;
    if (!profileFacts.some((x) => x.label.toLowerCase() === ef.label.toLowerCase())) {
      profileFacts.push(ef);
    }
  }

  // Chapter 2: FTE, Talent Mobility (Moved From & To), Education & Wings
  const chapter2Paragraphs: string[] = [];
  if (totalEmployees && fteEnergyEstimate) {
    chapter2Paragraphs.push(
      fillSlots(loc.companyNarrative.fteScaleWithTotalAndEnergy, {
        org: logicalName,
        totalEmployees: totalEmployees.toLocaleString(loc.dateLocale),
        fteEnergy: fteEnergyEstimate.toLocaleString(loc.dateLocale),
        sizeBand: sizeBand || phaseLabel,
      })
    );
  } else if (fteEnergyEstimate) {
    chapter2Paragraphs.push(
      fillSlots(loc.companyNarrative.fteScaleEnergyOnly, {
        org: logicalName,
        fteEnergy: fteEnergyEstimate.toLocaleString(loc.dateLocale),
        sizeBand: sizeBand || phaseLabel,
      })
    );
  } else if (sizeBand) {
    chapter2Paragraphs.push(
      fillSlots(loc.companyNarrative.fteScaleBandOnly, {
        org: logicalName,
        sizeBand,
        domain: pillarDisplayLabel,
      })
    );
  }

  if (affiliatedPeople.length > 0) {
    const breakdownText = transitionBreakdown.map((b) => `${b.count} ${b.label}`).join(", ");
    const variantSuffix =
      equivalentIds.size > 1
        ? lang === "nl"
          ? ` (${equivalentIds.size} samengevoegde entiteitsvarianten)`
          : ` (${equivalentIds.size} merged entity variants)`
        : "";
    chapter2Paragraphs.push(
      fillSlots(loc.companyNarrative.affiliatedTalentIntro, {
        org: logicalName,
        peopleCount: affiliatedPeople.length.toLocaleString(loc.dateLocale),
        variantSuffix,
        cleanPct: cleanOrTransitionPct,
        breakdownText: breakdownText || `${affiliatedPeople.length}`,
      })
    );
  } else {
    const fteHint = fteEnergyEstimate
      ? `${fteEnergyEstimate.toLocaleString(loc.dateLocale)} FTE`
      : sizeBand || phaseLabel;
    chapter2Paragraphs.push(
      fillSlots(loc.companyNarrative.talentUnlinkedFallback, {
        org: logicalName,
        fteHint,
        primaryWing,
      })
    );
  }

  // Bidirectional Mobility paragraph
  const { inflowTotal, outflowTotal, netFlow, movedFrom, movedTo, fossilToCleanInflow } = clientMobility;
  const fromListStr =
    formatLocalizedList(
      movedFrom.slice(0, 4).map((m) => `${m.name} (${m.count}×)`),
      lang
    ) || "regionale partners";
  const toListStr =
    formatLocalizedList(
      movedTo.slice(0, 4).map((m) => `${m.name} (${m.count}×)`),
      lang
    ) || "regionale partners";
  const netSigned = netFlow > 0 ? `+${netFlow}` : String(netFlow);

  if (inflowTotal > 0 && outflowTotal > 0) {
    const bank =
      netFlow >= 3
        ? loc.companyNarrative.mobilityNetMagnet[tone]
        : netFlow <= -3
          ? loc.companyNarrative.mobilityTalentIncubator[tone]
          : loc.companyNarrative.mobilityBalanced[tone];
    chapter2Paragraphs.push(
      fillSlots(pickVariant(bank, `${org.id}::mob`), {
        org: logicalName,
        inflow: inflowTotal.toLocaleString(loc.dateLocale),
        outflow: outflowTotal.toLocaleString(loc.dateLocale),
        netSigned,
        fromList: fromListStr,
        toList: toListStr,
      })
    );
  } else if (inflowTotal > 0) {
    chapter2Paragraphs.push(
      fillSlots(pickVariant(loc.companyNarrative.mobilityInflowOnly[tone], `${org.id}::mobin`), {
        org: logicalName,
        inflow: inflowTotal.toLocaleString(loc.dateLocale),
        fromList: fromListStr,
      })
    );
  } else if (outflowTotal > 0) {
    chapter2Paragraphs.push(
      fillSlots(pickVariant(loc.companyNarrative.mobilityOutflowOnly[tone], `${org.id}::mobout`), {
        org: logicalName,
        outflow: outflowTotal.toLocaleString(loc.dateLocale),
        toList: toListStr,
      })
    );
  }

  if (fossilToCleanInflow && fossilToCleanInflow > 0) {
    chapter2Paragraphs.push(
      fillSlots(loc.companyNarrative.fossilTransitionNote, {
        count: fossilToCleanInflow.toLocaleString(loc.dateLocale),
      })
    );
  }

  if (educationHighlights && educationHighlights.topInstitutes.length > 0) {
    const institutesList = formatLocalizedList(
      educationHighlights.topInstitutes.slice(0, 3).map((i) => `${i.name} (${i.sharePct}%)`),
      lang
    );
    const fieldsClause =
      educationHighlights.topFields && educationHighlights.topFields.length > 0
        ? ` (${educationHighlights.topFields
            .slice(0, 2)
            .map((f) => f.name)
            .join(", ")})`
        : "";
    chapter2Paragraphs.push(
      fillSlots(pickVariant(loc.companyNarrative.educationNarrative[tone], `${org.id}::edu`), {
        alumniCount: educationHighlights.linkedAlumniCount.toLocaleString(loc.dateLocale),
        institutesList,
        fieldsClause,
      })
    );
  }

  if (allWings.length > 0) {
    const wingIntro = fillSlots(loc.companyNarrative.wingsPrimaryIntro, { primaryWing });
    const wingSuffix =
      allWings.length > 1
        ? fillSlots(loc.companyNarrative.wingsSecondarySuffix, {
            otherWings: formatLocalizedList(allWings.slice(1, 4), lang),
          })
        : "";
    chapter2Paragraphs.push(`${wingIntro}${wingSuffix}.`);
  }

  // Chapter 3: Network, Subsidies & Talent Bridges
  const chapter3Paragraphs: string[] = [];
  if (partners.length > 0) {
    const typeSummary = relTypeCounts
      .slice(0, 3)
      .map((rt) => `${rt.count}× ${rt.label.toLowerCase()}`)
      .join(", ");
    chapter3Paragraphs.push(
      fillSlots(pickVariant(loc.companyNarrative.networkStrongParagraph[tone], `${org.id}::c3net`), {
        org: logicalName,
        partnerCount: partners.length,
        collabCount: totalProjectCollabs,
        projectCount: allProjectTitles.size,
        typeSummary: typeSummary || "-",
      })
    );
    const topPartnerText = partners
      .slice(0, 3)
      .map(
        (p) =>
          `${p.partnerName} (${p.projectCount}×${p.projectTitles[0] ? `, '${p.projectTitles[0]}'` : ""})`
      )
      .join("; ");
    chapter3Paragraphs.push(fillSlots(loc.companyNarrative.networkPartnersLine, { partnersList: topPartnerText }));
  } else {
    chapter3Paragraphs.push(
      fillSlots(pickVariant(loc.companyNarrative.networkUntappedParagraph[tone], `${org.id}::c3un`), {
        org: logicalName,
        domain: pillarDisplayLabel,
      })
    );
  }

  if (subsidySummary && (subsidySummary.totalEur || subsidySummary.projectCount > 0)) {
    const totalEurStr = subsidySummary.totalEur
      ? formatCurrencyEur(subsidySummary.totalEur, lang)
      : `${subsidySummary.projectCount}×`;
    const yearClause = subsidySummary.yearRange
      ? ` (${subsidySummary.yearRange[0]}–${subsidySummary.yearRange[1]})`
      : "";
    const coordClause =
      subsidySummary.coordinatorCount && subsidySummary.coordinatorCount > 0
        ? `, ${subsidySummary.coordinatorCount}× coordinator`
        : "";
    chapter3Paragraphs.push(
      fillSlots(pickVariant(loc.companyNarrative.subsidyTrackRecordParagraph[tone], `${org.id}::c3sub`), {
        org: logicalName,
        projectCount: subsidySummary.projectCount,
        totalEur: totalEurStr,
        yearClause,
        coordClause,
      })
    );
  }

  if (subsidySchemes.length > 0) {
    chapter3Paragraphs.push(
      fillSlots(loc.companyNarrative.subsidySchemesLine, { schemes: subsidySchemes.slice(0, 6).join(", ") })
    );
  }

  if (talentBridges.length > 0) {
    const bridgesList = formatLocalizedList(
      talentBridges.slice(0, 4).map((b) => `${b.partnerName} (${b.sharedMoves}×)`),
      lang
    );
    chapter3Paragraphs.push(
      fillSlots(pickVariant(loc.companyNarrative.talentBridgeNetworkLine[tone], `${org.id}::c3br`), {
        org: logicalName,
        bridgesList,
      })
    );
  }

  // Chapter 4: Agenda, Contact & Opportunities
  const opportunities = selectChainOpportunities(org, equivalentIds, partners, fullData, archetype, lang);
  const customTopics: string[] = [];
  if (referenceProject) {
    customTopics.push(fillSlots(loc.companyNarrative.topicScaleProject, { project: referenceProject }));
  }
  if (opportunities.length > 0) {
    customTopics.push(
      fillSlots(loc.companyNarrative.topicExploreChain, {
        opportunities: formatLocalizedList(opportunities.slice(0, 2).map((o) => o.orgName), lang),
      })
    );
  }
  for (const tTopic of domainNarrative.agendaTopics) {
    if (customTopics.length >= 4) break;
    customTopics.push(tTopic);
  }

  const recommendedContactHint = referenceProject
    ? fillSlots(loc.companyNarrative.recommendedContactWithProject, { primaryWing, project: referenceProject })
    : fillSlots(loc.companyNarrative.recommendedContactGeneric, { primaryWing, domain: pillarDisplayLabel });

  const closingNote = fillSlots(loc.companyNarrative.closingNote[tone], {
    org: logicalName,
    primaryWing,
    pillar: pillarLabel,
  });

  // Appendix B: Professionals list
  const appendixPeople: CompanyPersonEvidenceSummary[] = affiliatedPeople.slice(0, 24).map((p) => {
    const st = p.transitionStatus;
    const trLabel =
      st === "enabling"
        ? loc.transitionLabels.enabling
        : st === "transition"
          ? loc.transitionLabels.transition
          : st === "both"
            ? loc.transitionLabels.hybrid
            : st === "fossil"
              ? loc.transitionLabels.fossil
              : st === "clean_current"
                ? loc.transitionLabels.cleanCurrent
                : st === "fossil_to_clean"
                  ? loc.transitionLabels.fossilToClean
                  : st === "fossil_to_hybrid" || st === "hybrid_current"
                    ? loc.transitionLabels.hybridTransition
                    : st === "fossil_current"
                      ? loc.transitionLabels.fossilOther
                      : loc.transitionLabels.registered;
    const trColor =
      st === "enabling"
        ? "#021c4d"
        : st === "transition" || st === "fossil_to_clean" || st === "clean_current"
          ? "#10b981"
          : st === "both" || st === "fossil_to_hybrid" || st === "hybrid_current"
            ? "#0284c7"
            : "#64748b";

    const evList = [...(p.officialEvidence || []), ...(p.researchEvidence || [])];
    const primaryEv = evList[0];
    let topFormerEmployer: string | undefined;
    for (const step of p.careerHistory || []) {
      if (step.orgId && equivalentIds.has(step.orgId)) continue;
      const empName =
        (step.orgId && orgMap.get(step.orgId)?.name) ||
        (step as unknown as { orgName?: string }).orgName;
      if (empName && !/onbekend|unknown/i.test(empName)) {
        topFormerEmployer = getLogicalOrgName(empName);
        break;
      }
    }
    return {
      personId: p.id,
      name: p.name,
      role: p.role || p.functionTitle || "Energy Professional",
      transitionStatusLabel: trLabel,
      transitionToneColor: trColor,
      transitionYear: p.transitionYear,
      confidenceLabel: p.transitionConfidence,
      topFormerEmployer,
      evidenceProject: primaryEv?.teamOrProject || primaryEv?.energyTopic,
      evidenceSourceType: primaryEv?.sourceType,
      evidenceUrl: primaryEv?.sourceUrl,
    };
  });

  const generatedDateLabel = new Date().toLocaleDateString(loc.dateLocale, {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  const tempReport: GeneratedCompanyReport = {
    org,
    language: lang,
    logicalName,
    city,
    pillarLabel,
    pillarDisplayLabel,
    pillarColor,
    pillarContrastColor,
    typeLabel,
    phaseLabel,
    actorGroup,
    actorGroupLabel,
    archetype,
    archetypeLabel,
    tone,
    generatedDateLabel,
    recommendedDepartment: primaryWing,
    referenceProject,
    website: org.website,
    metrics: {
      verifiedProfessionalsCount,
      totalEmployees,
      fteEnergyEstimate,
      cleanCurrentCount,
      fossilToCleanCount,
      hybridCurrentCount,
      cleanOrTransitionPct,
      partnerOrgsCount: partners.length,
      totalProjectCollabs,
      distinctProjectsCount: allProjectTitles.size,
      subsidySchemesCount: subsidySchemes.length,
      subsidyTotalEur: subsidySummary?.totalEur || 0,
      subsidyProjectsCount: subsidySummary?.projectCount || 0,
      talentInflowTotal: inflowTotal,
      talentOutflowTotal: outflowTotal,
      talentNetFlow: netFlow,
      talentBridgesCount: talentBridges.length,
      linkedAlumniCount: educationHighlights?.linkedAlumniCount || 0,
      foundedYear: org.founded,
      sizeBand,
      degreeCentrality: org.degreeCentrality,
    },
    chapter1Profile: {
      heading: loc.companyNarrative.chapter1Title,
      paragraphs: chapter1Paragraphs,
      facts: profileFacts,
    },
    chapter2TalentAndWings: {
      heading: loc.companyNarrative.chapter2Title,
      paragraphs: chapter2Paragraphs,
      departmentWings: allWings,
      topFormerEmployers,
      talentMobility: clientMobility,
      educationHighlights,
      transitionBreakdown,
    },
    chapter3NetworkAndProjects: {
      heading: loc.companyNarrative.chapter3Title,
      paragraphs: chapter3Paragraphs,
      relTypeCounts,
      topPartners: partners.slice(0, 6),
      flagshipProjects,
      subsidySchemes,
      subsidySummary,
      talentBridges,
    },
    chapter4AgendaAndOpportunities: {
      heading: loc.companyNarrative.chapter4Title,
      intro: fillSlots(loc.companyNarrative.chapter4Intro, { org: logicalName }),
      agendaTopics: customTopics,
      recommendedContactHint,
      closingNote,
      opportunities,
    },
    appendixPartners: partners,
    appendixPeople,
    fullMarkdown: "",
  };

  const sampleMail = generateCompanyInvitationMail(tempReport, options.schedule, tone);

  const md: string[] = [
    `# ${loc.ui.strategicCompanyDossier}: ${logicalName}`,
    `**${loc.ui.dateLabel}:** ${generatedDateLabel} | **${loc.ui.stylePrefix}:** ${tone} | **${loc.factLabels.city}:** ${city} | **${loc.factLabels.pillar}:** ${pillarDisplayLabel}`,
    "",
    `## ${tempReport.chapter1Profile.heading}`,
    ...chapter1Paragraphs.map((p) => `${p}\n`),
    ...profileFacts.slice(0, 8).map((f) => `- **${f.label}:** ${f.value}`),
    "",
    `## ${tempReport.chapter2TalentAndWings.heading}`,
    ...chapter2Paragraphs.map((p) => `${p}\n`),
    `- **${loc.ui.recommendedDeptLabel}:** ${primaryWing}`,
    ...(movedFrom.length > 0
      ? [`- **${loc.ui.movedFromLabel}:** ${movedFrom.slice(0, 5).map((m) => `${m.name} (${m.count}×)`).join(", ")}`]
      : []),
    ...(movedTo.length > 0
      ? [`- **${loc.ui.movedToLabel}:** ${movedTo.slice(0, 5).map((m) => `${m.name} (${m.count}×)`).join(", ")}`]
      : []),
    "",
    `## ${tempReport.chapter3NetworkAndProjects.heading}`,
    ...chapter3Paragraphs.map((p) => `${p}\n`),
    ...(flagshipProjects.length > 0 ? [`- **${loc.ui.subsidyTopProjectsLabel}:** ${flagshipProjects.join(" | ")}`] : []),
    "",
    `## ${tempReport.chapter4AgendaAndOpportunities.heading}`,
    `- **${loc.ui.recommendedContactHeading}:** ${recommendedContactHint}`,
    ...customTopics.map((topic) => `- ${topic}`),
    ...(opportunities.length > 0
      ? [
          `\n**${loc.ui.opportunitiesHeading}:**`,
          ...opportunities.map((o) => `- **${o.orgName}** (${o.pillarLabel}, ${o.city}): ${o.suggestedHook}`),
        ]
      : []),
    `\n${closingNote}`,
    "",
    "---",
    "",
    `# ${loc.ui.appendixBannerTitle}`,
    "",
    `## ${loc.ui.appendixPartnersTitle} (${partners.length})`,
    ...(partners.length > 0
      ? partners.map(
          (p) =>
            `- **${p.partnerName}** (${p.relLabel} • ${p.projectCount}× • ${p.partnerCity})${p.projectTitles.length > 0 ? ` — ${p.projectTitles.join(" | ")}` : ""}`
        )
      : [loc.ui.noPartnersFallback]),
    "",
    `## ${loc.ui.appendixPeopleTitle} (${affiliatedPeople.length})`,
    ...(appendixPeople.length > 0
      ? appendixPeople.map(
          (ap) =>
            `- **${ap.name}** — ${ap.role} (${ap.transitionStatusLabel})${ap.evidenceProject ? ` • ${ap.evidenceProject}` : ""}`
        )
      : [loc.ui.noPeopleFallback]),
    "",
    `### ${loc.ui.appendixMailTitle}`,
    `**${loc.ui.subjectLabel}:** ${sampleMail.subject}\n`,
    sampleMail.body,
  ];

  tempReport.fullMarkdown = md.join("\n");
  return tempReport;
}

export function generateCompanyInvitationMail(
  report: GeneratedCompanyReport,
  schedule: EventScheduleInput = {
    date: "",
    startTime: "15:00",
    durationMinutes: 60,
    location: "",
    organizerName: "",
    organizerEmail: "",
  },
  tone: ReportTone = report.tone
): GeneratedCompanyMail {
  const lang = report.language || "nl";
  const loc = getReportLocale(lang);
  const { logicalName, recommendedDepartment: dept, referenceProject, pillarDisplayLabel, city } = report;
  const topPartner = report.appendixPartners[0]?.partnerName;
  const oppNames = formatLocalizedList(
    report.chapter4AgendaAndOpportunities.opportunities.slice(0, 2).map((o) => o.orgName),
    lang
  );

  const greeting = fillSlots(pickVariant(loc.mail.companyGreetings[tone], `${logicalName}::cg`), {
    dept,
    org: logicalName,
  });
  const opening = fillSlots(pickVariant(loc.mail.companyOpenings[tone], `${logicalName}::co`), {
    domain: pillarDisplayLabel,
    org: logicalName,
    city,
    dept,
  });

  const partnerClause = topPartner
    ? lang === "nl"
      ? ` en uw samenwerking met partners zoals ${topPartner}`
      : ` and collaboration with partners such as ${topPartner}`
    : "";
  const evidenceHook = referenceProject
    ? fillSlots(loc.mail.companyEvidenceProject, { project: referenceProject, partnerClause })
    : topPartner
      ? fillSlots(loc.mail.companyEvidencePartner, { partner: topPartner, domain: pillarDisplayLabel })
      : fillSlots(loc.mail.companyEvidenceGeneric, {
          archetype: report.archetypeLabel.toLowerCase(),
          domain: pillarDisplayLabel,
          org: logicalName,
        });

  const opportunityLine = oppNames
    ? fillSlots(loc.mail.companyOpportunityChain, {
        dept,
        opportunities: oppNames,
        agendaTopic: report.chapter4AgendaAndOpportunities.agendaTopics[0]?.toLowerCase() || pillarDisplayLabel,
      })
    : fillSlots(loc.mail.companyOpportunityGeneric, { dept });

  const dateLine = schedule.date ? schedule.date : loc.mail.dateTbd;
  const timeLine = schedule.startTime
    ? `${schedule.startTime}${loc.mail.timeUnitSuffix ? ` ${loc.mail.timeUnitSuffix}` : ""} (${schedule.durationMinutes} min.)`
    : loc.mail.timeTbd;
  const locationLine = schedule.location?.trim() || loc.mail.defaultLocationCompany;
  const organizer = schedule.organizerName?.trim() || loc.mail.defaultOrganizer;

  const closing = fillSlots(pickVariant(loc.mail.companyClosings[tone], `${logicalName}::ccl`), {
    dept,
    domain: pillarDisplayLabel,
    city,
  });

  const subject = fillSlots(loc.mail.companySubjectPattern, {
    org: logicalName,
    dept,
  });

  const body = [
    greeting,
    "",
    opening,
    "",
    evidenceHook,
    "",
    opportunityLine,
    "",
    loc.mail.companyProposalHeading,
    `• ${loc.mail.companyProposalFocus}: ${pillarDisplayLabel}${referenceProject ? ` ('${referenceProject}')` : ""}`,
    `• ${loc.mail.companyProposalDateTime}: ${dateLine}, ${timeLine}`,
    `• ${loc.mail.companyProposalLocation}: ${locationLine}`,
    `• ${fillSlots(loc.mail.companyProposalContact, { dept })}`,
    "",
    closing,
    "",
    loc.mail.eventSignOff,
    organizer,
  ].join("\n");

  return {
    subject,
    body,
    mailtoHref: `mailto:?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`,
    recommendedDepartment: dept,
    referenceProject,
  };
}
