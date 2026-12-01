import type { Person } from "../types/ecosystem";

export type PersonLinkKind =
  | "linkedin_direct"
  | "openalex"
  | "university"
  | "web"
  | "linkedin_search";

export interface PersonEvidenceLink {
  url: string;
  sourceType: "openalex" | "university" | "web";
  label: string;
  domain?: string;
}

export interface PersonLinkItem {
  url: string;
  kind: PersonLinkKind;
  isDirect: boolean;
  label: string;
  tooltip: string;
  badgeText: string;
  domain?: string;
}

/**
 * Type guards
 */
export function hasLinkedInUrl(person: Person): person is Person & { linkedinUrl: string } {
  return typeof person.linkedinUrl === "string" && person.linkedinUrl.trim().length > 0;
}

export function hasLinkedIn(person: Person): person is Person & { linkedin: string } {
  return typeof person.linkedin === "string" && person.linkedin.startsWith("http");
}

export function hasWebsite(person: Person): person is Person & { website: string } {
  return typeof person.website === "string" && person.website.startsWith("http") && !person.website.includes("linkedin.com");
}

/**
 * Extracts or reconstructs a verified LinkedIn profile URL if present in the dataset.
 */
export function getPersonLinkedInUrl(person: Person): string | null {
  if (!person) return null;

  // 1. Explicit property if provided directly
  if (hasLinkedInUrl(person)) {
    return person.linkedinUrl.trim();
  }
  if (hasLinkedIn(person)) {
    return person.linkedin.trim();
  }

  // 2. Verified evidence sources matching LinkedIn
  const evidenceList = [...(person.officialEvidence || []), ...(person.researchEvidence || [])];
  for (const ev of evidenceList) {
    if (ev.sourceUrl && ev.sourceUrl.includes("linkedin.com/in/")) {
      return ev.sourceUrl;
    }
  }

  // 3. Dataset ingested profile ID prefix: per_linkedin_<slug>
  if (person.id && person.id.startsWith("per_linkedin_")) {
    const rawSlug = person.id.replace(/^per_linkedin_/, "").trim();
    if (rawSlug && rawSlug !== "unknown") {
      // In LinkedIn URLs, slug separators are hyphens
      const formattedSlug = rawSlug.replace(/_/g, "-");
      return `https://www.linkedin.com/in/${formattedSlug}/`;
    }
  }

  return null;
}

/**
 * Extracts the best academic, university staff, personal or official web evidence URL for a person.
 * If none is found on the person, falls back to the organization's website if available.
 */
export function getPersonEvidenceUrl(
  person: Person,
  orgWebsite?: string
): PersonEvidenceLink | null {
  if (!person) return null;

  // 1. Explicit person website or URL if present
  if (hasWebsite(person)) {
    let domain = "";
    try {
      domain = new URL(person.website).hostname.replace(/^www\./, "");
    } catch {
      domain = "Website";
    }
    return {
      url: person.website.trim(),
      sourceType: "web",
      label: domain ? `${domain} website` : "Website",
      domain,
    };
  }

  // 2. Evidence sources (officialEvidence & researchEvidence)
  const evidenceList = [...(person.officialEvidence || []), ...(person.researchEvidence || [])];
  for (const ev of evidenceList) {
    if (ev.sourceUrl && ev.sourceUrl.startsWith("http") && !ev.sourceUrl.includes("linkedin.com")) {
      const url = ev.sourceUrl;
      if (url.includes("openalex.org")) {
        return {
          url,
          sourceType: "openalex",
          label: "OpenAlex auteursprofiel",
          domain: "openalex.org",
        };
      }
      if (
        url.includes("tudelft.nl") ||
        url.includes("eur.nl") ||
        url.includes("universiteitleiden.nl") ||
        url.includes(".edu") ||
        ev.sourceType === "official_organization_web"
      ) {
        let domain = "";
        try {
          domain = new URL(url).hostname.replace(/^www\./, "");
        } catch {
          domain = "Universiteit";
        }
        return {
          url,
          sourceType: "university",
          label: domain ? `${domain} stafpagina` : "Universitaire stafpagina",
          domain,
        };
      }
      let domain = "";
      try {
        domain = new URL(url).hostname.replace(/^www\./, "");
      } catch {
        domain = "Bron";
      }
      return {
        url,
        sourceType: "web",
        label: domain ? `${domain} bronpagina` : "Officiële bronpagina",
        domain,
      };
    }
  }

  // 3. Organization website fallback if available
  if (orgWebsite && orgWebsite.startsWith("http") && !orgWebsite.includes("linkedin.com")) {
    let domain = "";
    try {
      domain = new URL(orgWebsite).hostname.replace(/^www\./, "");
    } catch {
      domain = "Website";
    }
    return {
      url: orgWebsite.trim(),
      sourceType: "web",
      label: domain ? `${domain} website` : "Website",
      domain,
    };
  }

  return null;
}

/**
 * Generates an automatic LinkedIn search fallback URL strictly using the person's name (without company).
 */
export function getPersonFallbackLinkedInSearchUrl(person: Person): string {
  if (!person || !person.name) return "https://www.linkedin.com/";
  return `https://www.linkedin.com/search/results/all/?keywords=${encodeURIComponent(person.name.trim())}`;
}

/**
 * Resolves the primary best link for a person:
 * 1. Direct LinkedIn profile (if known)
 * 2. Academic / university staff / web evidence / organization website (if known)
 * 3. Automatic LinkedIn search link with strictly the person's name (fallback)
 */
export function getPersonPrimaryLink(
  person: Person,
  orgWebsite?: string,
  orgName?: string,
  t?: (k: string, vars?: any) => string
): PersonLinkItem {
  const directLinkedIn = getPersonLinkedInUrl(person);
  if (directLinkedIn) {
    return {
      url: directLinkedIn,
      kind: "linkedin_direct",
      isDirect: true,
      label: t ? t("viewLinkedinProfile") : "Bekijk LinkedIn-profiel",
      tooltip: t ? t("linkedinProfileOf", { name: person.name }) : `LinkedIn-profiel van ${person.name}`,
      badgeText: "LinkedIn",
    };
  }

  const evidence = getPersonEvidenceUrl(person, orgWebsite);
  if (evidence) {
    if (evidence.sourceType === "openalex") {
      return {
        url: evidence.url,
        kind: "openalex",
        isDirect: true,
        label: t ? t("viewAcademicProfile") : "Bekijk OpenAlex-profiel & publicaties",
        tooltip: t ? t("academicProfileOf", { name: person.name }) : `OpenAlex publicatieprofiel van ${person.name}`,
        badgeText: "OpenAlex",
        domain: evidence.domain,
      };
    }
    if (evidence.sourceType === "university") {
      return {
        url: evidence.url,
        kind: "university",
        isDirect: true,
        label: t ? t("viewStaffProfile") : `Bekijk stafpagina (${evidence.domain})`,
        tooltip: t ? t("staffProfileOf", { name: person.name }) : `Stafpagina van ${person.name} (${evidence.domain})`,
        badgeText: evidence.domain || "Stafpagina",
        domain: evidence.domain,
      };
    }
    return {
      url: evidence.url,
      kind: "web",
      isDirect: true,
      label: t ? t("viewSourceProfile") : `Bekijk website (${evidence.domain})`,
      tooltip: t
        ? t("sourceProfileOf", { name: person.name })
        : `Website van ${person.name} (${evidence.domain || orgName || ""})`.trim(),
      badgeText: evidence.domain || "Website",
      domain: evidence.domain,
    };
  }

  // Fallback: Automatic LinkedIn search using ONLY person name
  const searchUrl = getPersonFallbackLinkedInSearchUrl(person);
  return {
    url: searchUrl,
    kind: "linkedin_search",
    isDirect: false,
    label: t ? t("searchOnLinkedin") : "Zoek op LinkedIn",
    tooltip: t ? t("searchLinkedinFor", { name: person.name }) : `Zoek ${person.name} op LinkedIn`,
    badgeText: "Zoek op LinkedIn",
  };
}
