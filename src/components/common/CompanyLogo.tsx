import React, { useState, useMemo, useEffect, useRef, useCallback } from "react";
import type { Organization } from "../../types/ecosystem";
import { getLogicalOrgName } from "../../lib/rationaleUtils";
import {
  analyzeFaviconImage,
  buildFaviconCandidateSources,
  getCachedFaviconAnalysis,
  getPrimaryOrganizationDomain,
  getSmartBrandMonogramStyle,
  getSmartCompanyInitials,
  type FaviconVisualResult,
} from "../../lib/companyBrandUtils";

export interface CompanyLogoProps {
  org: Organization;
  size?: "sm" | "md" | "lg";
  className?: string;
  priority?: boolean;
}

export function getCleanDomain(org: Organization): string | null {
  return getPrimaryOrganizationDomain(org);
}

export function getOrganizationFaviconUrls(org: Organization): string[] {
  return buildFaviconCandidateSources(org).map((c) => c.url);
}

export function getCompanyInitials(name: string): string {
  return getSmartCompanyInitials(name);
}

const SIZE_STYLES = {
  sm: {
    container: "w-8 h-8 rounded-lg",
    text: "text-xs font-ui font-bold tracking-wider",
  },
  md: {
    container: "w-11 h-11 rounded-xl",
    text: "text-sm font-ui font-bold tracking-wider",
  },
  lg: {
    container: "w-14 h-14 rounded-2xl",
    text: "text-base font-ui font-bold tracking-wider",
  },
};

export const CompanyLogo: React.FC<CompanyLogoProps> = ({
  org,
  size = "md",
  className = "",
  priority = false,
}) => {
  const logicalName = useMemo(() => getLogicalOrgName(org.name) || org.name, [org.name]);
  const initials = useMemo(() => getSmartCompanyInitials(org.name || logicalName), [org.name, logicalName]);
  const monogramPalette = useMemo(
    () => getSmartBrandMonogramStyle(org, logicalName),
    [org, logicalName]
  );
  const candidates = useMemo(() => buildFaviconCandidateSources(org), [org]);

  const initialIdx = useMemo(() => {
    for (let i = 0; i < candidates.length; i++) {
      const cached = getCachedFaviconAnalysis(candidates[i].url);
      if (!cached || cached.valid) return i;
    }
    return candidates.length;
  }, [candidates]);

  const [candidateIdx, setCandidateIdx] = useState<number>(initialIdx);
  const activeCandidate = candidateIdx < candidates.length ? candidates[candidateIdx] : null;

  const [visualResult, setVisualResult] = useState<FaviconVisualResult | null>(() => {
    if (!activeCandidate) return null;
    const cached = getCachedFaviconAnalysis(activeCandidate.url);
    return cached?.valid ? cached : null;
  });

  const imgRef = useRef<HTMLImageElement | null>(null);

  // Sync state whenever org or candidate list changes
  useEffect(() => {
    setCandidateIdx(initialIdx);
    const first = initialIdx < candidates.length ? candidates[initialIdx] : null;
    const cached = first ? getCachedFaviconAnalysis(first.url) : undefined;
    setVisualResult(cached?.valid ? cached : null);
  }, [org.id, initialIdx, candidates]);

  const advanceCandidate = useCallback(() => {
    setVisualResult(null);
    setCandidateIdx((prev) => {
      let next = prev + 1;
      while (next < candidates.length) {
        const cached = getCachedFaviconAnalysis(candidates[next].url);
        if (!cached || cached.valid) break;
        next++;
      }
      return next;
    });
  }, [candidates]);

  const processLoadedImage = useCallback(
    (imgEl: HTMLImageElement) => {
      if (!activeCandidate) return;
      const result = analyzeFaviconImage(
        imgEl,
        activeCandidate.url,
        activeCandidate.provider,
        activeCandidate.domain
      );
      if (!result.valid) {
        advanceCandidate();
        return;
      }
      setVisualResult(result);
    },
    [activeCandidate, advanceCandidate]
  );

  // Vang afbeeldingen die al direct uit browser-cache compleet zijn vóór React's onLoad-attach
  useEffect(() => {
    if (!activeCandidate) return;
    const cached = getCachedFaviconAnalysis(activeCandidate.url);
    if (cached) {
      if (cached.valid) {
        setVisualResult(cached);
      } else {
        advanceCandidate();
      }
      return;
    }
    const imgEl = imgRef.current;
    if (imgEl && imgEl.complete && imgEl.naturalWidth > 0) {
      processLoadedImage(imgEl);
    }
  }, [activeCandidate, advanceCandidate, processLoadedImage]);

  const currentSize = SIZE_STYLES[size] || SIZE_STYLES.md;

  // Definitieve fallback: strakke merk-kleur monogram-tegel (hoge contrast, geen wereldbol)
  if (!activeCandidate) {
    return (
      <div
        className={`flex items-center justify-center font-ui font-bold border border-black/10 dark:border-white/20 shadow-xs shrink-0 select-none ${currentSize.container} ${currentSize.text} ${className}`}
        style={{ backgroundColor: monogramPalette.bgColor, color: monogramPalette.textColor }}
        title={logicalName}
      >
        {initials}
      </div>
    );
  }

  const isReady = Boolean(visualResult?.valid);
  const bgColor = isReady ? visualResult!.backgroundColor : monogramPalette.bgColor;
  const imgModeClass =
    visualResult?.mode === "full-bleed"
      ? "object-cover"
      : "object-contain";
  const paddingClass = visualResult?.paddingClass || "p-0.5";

  return (
    <div
      className={`relative shrink-0 overflow-hidden border border-black/[0.08] dark:border-white/[0.15] shadow-xs transition-colors duration-150 ${currentSize.container} ${className}`}
      style={{ backgroundColor: bgColor }}
      title={logicalName}
    >
      {/* Monogram staat klaar als onzichtbare/onderliggende placeholder zolang HD-favicon valideert */}
      {!isReady && (
        <div
          className={`absolute inset-0 flex items-center justify-center select-none ${currentSize.text}`}
          style={{ backgroundColor: monogramPalette.bgColor, color: monogramPalette.textColor }}
          aria-hidden="true"
        >
          {initials}
        </div>
      )}

      <img
        ref={imgRef}
        alt={`${logicalName} logo`}
        crossOrigin={activeCandidate.cors ? "anonymous" : undefined}
        className={`relative z-10 w-full h-full transition-opacity duration-150 ${imgModeClass} ${paddingClass} ${
          isReady ? "opacity-100" : "opacity-0"
        }`}
        style={{
          transform: visualResult && visualResult.scale !== 1 ? `scale(${visualResult.scale})` : undefined,
        }}
        onLoad={(e) => processLoadedImage(e.currentTarget)}
        onError={advanceCandidate}
        src={activeCandidate.url}
        loading={priority ? "eager" : "lazy"}
      />
    </div>
  );
};
