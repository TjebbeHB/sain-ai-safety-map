/**
 * ecosystem.ts
 * Single Source of Truth TypeScript interfaces for the SAIN AI-safety ecosystem map of the Netherlands.
 * All UI components, filters, and hooks must conform to these definitions.
 */

export type OrganizationType =
  | "corporate"
  | "startup"
  | "scaleup"
  | "research"
  | "government"
  | "ngo"
  | "cooperative";

export type OrganizationPhase = "early" | "growth" | "mature" | "public";

export type RelationshipType =
  | "collaboration"
  | "subsidy_consortium"
  | "curated_organisation_relation"
  | "spinoff"
  | "shared_board"
  | "co_publication"
  | "career_move";

export type TransitionStatus =
  | "enabling"
  | "transition"
  | "both"
  | "fossil"
  | "fossil_current"
  | "clean_current"
  | "hybrid_current"
  | "fossil_to_clean"
  | "fossil_to_hybrid"
  | "non_energy";

export type ConfidenceTier = "high" | "medium" | "low";

export type SectorClass = "fossil" | "clean" | "hybrid" | "non-energy";

export interface GeoLocation {
  lat: number;
  lng: number;
  city: string;
  address?: string | null;
  /** True when only the city is known: the dot sits near the city centre, not at the building. */
  approximate?: boolean;
}

export interface CareerStep {
  orgId: string;
  role: string;
  fromYear: number;
  toYear: number | null;
  sectorClass: SectorClass;
}

export interface OrganizationDepartment {
  name: string;
  category: string;
  domains?: string[];
  headcountEstimate?: number;
}

export interface Organization {
  id: string;
  name: string;
  canonicalName?: string;
  type: OrganizationType;
  pillar: string;
  actorGroup?: "Business" | "Connectors" | "Knowledge" | "Government" | "Finance";
  studyPillar?: string;
  innovationSegment?: string;
  sectorSource?: string;
  phase: OrganizationPhase;
  location: GeoLocation;
  fteMin: number;
  ftePrediction: number | null;
  fteEnergyEstimate: number;
  totalEmployees?: number | null;
  totalEmployeesGlobal?: number | null;
  sizeBand?: string;
  hasLinkedTalent?: boolean;
  /** Public edition: the count of people at this organisation is below ten and has been removed. */
  talentSuppressed?: boolean;
  city?: string | null;
  municipality?: string | null;
  domain?: string | null;
  people?: Person[] | string[];
  founded?: number;
  description?: string;
  website?: string;
  linkedinEmployeesGlobal?: number;
  linkedinSizeBucket?: string;
  betweennessCentrality?: number;
  degreeCentrality?: number;
  coreNumber?: number;
  louvainCommunity?: number | null;
  isBridgingActor?: boolean;
  departments?: OrganizationDepartment[];
  flagshipProjects?: string[];
  subsidySchemes?: string[];
  isEmergingActor?: boolean;
  properties?: Record<string, any>;
  // Backward compatibility aliases
  websiteFte?: number | null;
  fte_website?: number | null;
  datasetFte?: number | null;
  verifiedFte?: number | null;
  minFte?: number | null;
  min_fte?: number | null;
  fte_min?: number | null;
  fte?: number | null;
  fteTotal?: number | null;
  totalFte?: number | null;
  hasWebsiteFte?: boolean;
  zhPartnerConnections?: ZhPartnerConnectionItem[];
  // --- AI-safety map fields ---
  /** Common short name or acronym (e.g. "TU Delft"). */
  shortName?: string | null;
  /** Finer organisation kind, see SUBTYPE_LABELS in lib/aiSafety.ts. */
  subtype?: string | null;
  /** Host organisation when this is a unit of another organisation (e.g. a lab inside a university). */
  parentOrganization?: string | null;
  /** AI-safety domain keys, most relevant first (see DOMAIN_LABELS). */
  domains?: string[];
  aiSafetyRelevance?: "high" | "medium" | "low";
  /** SAIN chapter catchment region (nearest chapter hub within 70 km). */
  chapterRegion?: string;
  /** Strategic-partner tier for the SAIN chapter of its region: 1 core, 2 strong, 3 relevant. */
  chapterTier?: 1 | 2 | 3 | null;
  /** How a SAIN chapter could work with this organisation. */
  chapterNote?: string | null;
  /** Public pages the record was verified against. */
  sources?: string[];
  /** Number of distinct partner organisations in the map (precomputed). */
  connectionCount?: number;
}

export interface ZhPartnerConnectionItem {
  partnerOrgId?: string;
  partnerName: string;
  projectCount: number;
  projectTitles?: string;
}

export interface OfficialEvidence {
  cohort: string;
  sourceType: string;
  sourceUrl: string;
  role: string;
  teamOrProject: string;
  energyTopic: string;
  confidence: "high" | "medium" | "low";
  accessedDate: string;
  acceptedDate: string;
  evidenceSnippet: string;
}

export interface Person {
  id: string;
  name: string;
  currentOrgId: string;
  role: string;
  functionTitle?: string;
  expertise?: string[];
  careerHistory: CareerStep[];
  pastEmployers?: string[];
  transitionStatus?: TransitionStatus;
  transitionConfidence?: ConfidenceTier;
  transitionYear?: number;
  officialEvidence?: OfficialEvidence[];
  researchEvidence?: OfficialEvidence[];
  linkedinUrl?: string;
  website?: string;
  linkedin?: string;
}

export interface Relationship {
  id: string;
  sourceId: string;
  targetId: string;
  type: RelationshipType;
  strength: number;
  projectCount?: number;
  isIntraZH?: boolean;
  sourceSet?: string;
  startYear?: number;
  endYear?: number;
  description?: string;
  sharedProjectsList?: string[];
}

export interface EcosystemMetadata {
  generatedAt: string;
  sourceVersion: string;
  notes?: string;
  currentOrganizationCount?: number;
  currentPeopleCount?: number;
  currentRelationshipCount?: number;
  dpiaComplianceVerified?: boolean;
}

export interface EcosystemData {
  organizations: Organization[];
  people: Person[];
  relationships: Relationship[];
  metadata: EcosystemMetadata;
}

export type SelectedEntity =
  | { kind: "organization"; id: string }
  | { kind: "person"; id: string };

// ---------------------------------------------------------------------------
// Macro Statistics & Intelligence Dashboard Interfaces
// ---------------------------------------------------------------------------

export interface StatKPIItem {
  id: string;
  label: string;
  value: string;
  numericValue: number;
  subtitle: string;
  trend?: string;
  highlightColor?: string;
}

export interface AgePyramidRow {
  ageGroup: string;
  male: number;
  female: number;
  unsure: number;
  total: number;
  femalePct: number;
  cohortPct: number;
}

export interface SectorDiversityRow {
  segment: string;
  total: number;
  male: number;
  female: number;
  unsure: number;
  femalePct: number;
  shareOfCohort: number;
}

export interface CompanySizeRow {
  sizeClass: string;
  orgCount: number;
  orgPct: number;
  talentCount: number;
  talentPct: number;
  avgTalent: number;
}

export interface ClassSummaryRow {
  class: string;
  orgCount: number;
  orgPct: number;
  talentCount: number;
  talentPct: number;
}

export interface TopEmployerRow {
  name: string;
  segment: string;
  currentClass: string;
  city: string;
  professionals: number;
  female: number;
  male: number;
  femalePct: number;
  matchedOrgId?: string;
}

export interface CityClassOrgItem {
  id: string;
  matchedOrgId?: string;
  name: string;
  talent: number;
  segment: string;
  sizeClass?: string;
  city?: string;
}

export interface CityClassItem {
  class: string;
  label: string;
  talentCount: number;
  orgCount: number;
  share: number;
  color: string;
  organisations?: CityClassOrgItem[];
}

export interface CitySectorItem {
  sector: string;
  talentCount: number;
  orgCount: number;
  share: number;
  color: string;
}

export interface TopCityRow {
  city: string;
  orgCount: number;
  share: number;
  talentCount?: number;
  talentShare?: number;
  color?: string;
  classes?: CityClassItem[];
  sectors?: CitySectorItem[];
}

export interface CareerOriginRow {
  origin: string;
  count: number;
  share: number;
  color?: string;
}

export interface ClassTransitionItem {
  fromClass: string;
  fromLabel: string;
  toClass: string;
  toLabel: string;
  count: number;
  color: string;
}

export interface ClassMobilityTotal {
  class: string;
  label: string;
  count: number;
  share: number;
  color: string;
}

export interface ClassMobilityData {
  startYear: number;
  endYear: number;
  totalTransitions: number;
  transitions: ClassTransitionItem[];
  sourceTotals: ClassMobilityTotal[];
  destTotals: ClassMobilityTotal[];
}

export interface SectorTransitionItem {
  from: string;
  to: string;
  count: number;
}

export interface SectorMobilityTotal {
  sector: string;
  count: number;
  share: number;
  color: string;
}

export interface SectorMobilityData {
  startYear: number;
  endYear: number;
  totalTransitions: number;
  sectors: string[];
  colors: Record<string, string>;
  transitions: SectorTransitionItem[];
  sourceTotals: SectorMobilityTotal[];
  destTotals: SectorMobilityTotal[];
}

export interface SwitchesTrendRow {
  period: string;
  jobSwitches: number;
  companySwitches: number;
}

export interface ExFossilBridgeData {
  totalLeavers: number;
  enablerBridgeCount: number;
  enablerBridgePct: number;
  cleantechStartupsCount: number;
  cleantechStartupsPct: number;
  otherTransitionCount: number;
  otherTransitionPct: number;
  topExEmployers: { name: string; count: number }[];
}

export interface TopInstitutionRow {
  name: string;
  count: number;
  share: number;
}

export interface EducationByClassRow {
  level: string;
  total: number;
  share: number;
  enabling: number;
  transition: number;
  both: number;
  fossil: number;
}

export interface SectorVolumeRow {
  segment: string;
  professionals: number;
  share: number;
}

export interface LongitudinalYearlyStatus {
  year: number;
  energyCount: number;
  nonEnergyCount: number;
  total: number;
  share: number;
}

export interface LongitudinalArchetype {
  id: string;
  label: string;
  count: number;
  share: number;
  color: string;
  desc: string;
}

export interface LongitudinalClassEvolution {
  year: number;
  enabling: number;
  transition: number;
  fossil: number;
  both: number;
  external: number;
}

export interface LongitudinalJobMagnet {
  name: string;
  count2018: number;
  count2022: number;
  count2026: number;
  growth: number;
  growthPct: number;
  honkvast?: number;
  retentionPct?: number;
  newInstroomPct?: number;
  profile: "expansie" | "retentie" | "nieuwkomer";
  characteristic: string;
  founded?: number;
  city?: string;
  matchedOrgId?: string;
}

export interface LongitudinalCohortData {
  totalCohort: number;
  nettoGrowth: number;
  nettoGrowthPct: number;
  retentionTotal: number;
  retentionTotalPct: number;
  mobileTotal: number;
  mobileTotalPct: number;
  verifiedFossilToClean: number;
  yearlyStatus: LongitudinalYearlyStatus[];
  archetypes: LongitudinalArchetype[];
  classEvolution: LongitudinalClassEvolution[];
  jobMagnets: LongitudinalJobMagnet[];
  newcomers?: LongitudinalJobMagnet[];
}

export interface InternationalPartnerZhConnection {
  name: string;
  projectCount: number;
  orgId?: string;
  matchedOrgId?: string;
}

export interface InternationalPartner {
  id: string;
  name: string;
  displayName: string;
  city: string;
  country: string;
  countryFlag: string;
  category: "industry" | "research" | "public";
  zhConnectionsCount: number;
  totalProjectsCount: number;
  relationshipStrength: "zeer_sterk" | "sterk" | "actief";
  topZhPartners: InternationalPartnerZhConnection[];
  sampleTitles: string[];
  sources: string[];
}

export interface InternationalPartnersData {
  totalUniquePartners: number;
  totalCollaborativeEdges: number;
  totalSharedProjects: number;
  partners: InternationalPartner[];
}

export interface CollaborationLeaderboardItem {
  rank: number;
  name: string;
  displayName: string;
  location: string;
  type: string;
  pillar: string;
  country: string;
  countryFlag: string;
  totalCollaborations: number;
  networkShare: number;
  uniqueEdges: number;
  strongCollaborations: number;
  collaborationsInsideZh: number;
  collaborationsOutsideZh: number;
  insideZhPercentage: number;
  outsideZhPercentage: number;
  isExternalPartner: boolean;
  focus?: string;
  zhPartners?: string;
  intlPartners?: string;
  projects?: string;
  matchedOrgId?: string;
  zhPartnerConnections?: ZhPartnerConnectionItem[];
}

export interface TopCollaborationsData {
  tableTitle: string;
  totalNetworkCollaborations: number;
  totalNetworkEdges: number;
  items: CollaborationLeaderboardItem[];
}

export interface StatisticsSummaryData {
  meta: {
    totalPeople: number;
    totalOrganisations: number;
    referenceYear: number;
    enablerAbsorptionShare: number;
    enablingWorkforceShare: number;
    superEmployersTalentShare: number;
    generatedAt: string;
  };
  kpis: StatKPIItem[];
  educationByClass: EducationByClassRow[];
  sectorVolume: SectorVolumeRow[];
  careerOrigins?: CareerOriginRow[];
  organizationMarket: {
    sizeDistribution: CompanySizeRow[];
    classDistribution: ClassSummaryRow[];
    topEmployers: TopEmployerRow[];
    topCities: TopCityRow[];
  };
  mobility: {
    switchesTrend: SwitchesTrendRow[];
    classMobility?: ClassMobilityData;
    sectorMobility?: SectorMobilityData;
    exFossilBridge: ExFossilBridgeData;
  };
  education: {
    topInstitutions: TopInstitutionRow[];
  };
  longitudinalCohort?: LongitudinalCohortData;
  internationalPartners?: InternationalPartnersData;
  topCollaborations?: TopCollaborationsData;
}

