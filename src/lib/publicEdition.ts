/**
 * Public, organisation-level edition of the explorer.
 * This edition ships no person records: the data files hold organisations, their projects and their relations only,
 * and counts of people below ten are suppressed in the data itself. The flag below switches off the parts of the
 * interface that list or search individual people, so nothing is offered that the data cannot answer.
 */
export const IS_PUBLIC_EDITION = true;

/**
 * Generated narrative reports (organisation dossier PDF, event report and invitation emails).
 * Their text templates were written for the energy-transition study and are switched off in the SAIN edition
 * until AI-safety templates exist (see src/lib/reportLocales and src/lib/reportTemplates.ts).
 */
export const ENABLE_REPORTS = false;

/** Data files sit next to the page, so the site also works under a sub-path such as GitHub Pages. */
export const dataUrl = (file: string): string => `${import.meta.env.BASE_URL}data/${file}`;

/** Label for a people count that is suppressed in the public data (fewer than ten profiles). */
export const SUPPRESSED_LABEL = "<10";

/** A people count for display: "<10" when the public data suppresses it, the formatted number otherwise. */
export const formatTalentCount = (
  org: { talentSuppressed?: boolean } | null | undefined,
  count: number,
  locale: string = "nl-NL",
): string => (org && (org as { talentSuppressed?: boolean }).talentSuppressed ? SUPPRESSED_LABEL : Number(count || 0).toLocaleString(locale));
