import React from "react";
import { classifyCityScope, normalizeCityName } from "../../lib/domUtils";
import { useTranslation } from "../../lib/i18n";

export interface CityScopeBadgeProps {
  rawCity?: string | null;
  className?: string;
}

/**
 * Displays a context badge on organizations whose headquarters is outside the Netherlands,
 * clarifying that the organisation is included because of its activities in the Netherlands.
 */
export const CityScopeBadge: React.FC<CityScopeBadgeProps> = React.memo(
  ({ rawCity, className = "" }) => {
    const { t } = useTranslation();
    const scope = classifyCityScope(rawCity);
    if (scope === "nederland") return null;

    if (scope === "landelijk") {
      return (
        <span
          className={`inline-flex items-center gap-1 rounded-full bg-sky-500/10 border border-sky-500/25 px-2 py-0.5 text-[10px] font-ui font-semibold text-sky-800 dark:text-sky-300 shrink-0 ${className}`.trim()}
          title={t("nationwideTooltip")}
        >
          <span className="h-1.5 w-1.5 rounded-full bg-sky-500 shrink-0" />
          <span>{t("nationwideBadge")}</span>
        </span>
      );
    }

    const canonicalCity = normalizeCityName(rawCity);
    if (!canonicalCity || canonicalCity === "Onbekend") return null;

    return (
      <span
        className={`inline-flex items-center gap-1 rounded-full bg-amber-500/10 border border-amber-500/25 px-2 py-0.5 text-[10px] font-ui font-semibold text-amber-800 dark:text-amber-300 shrink-0 ${className}`.trim()}
        title={t("hqOutsideZhTooltip", { city: canonicalCity })}
      >
        <span className="h-1.5 w-1.5 rounded-full bg-amber-500 shrink-0" />
        <span>
          HQ: {canonicalCity} &bull; {t("talentInZhShort")}
        </span>
      </span>
    );
  }
);

CityScopeBadge.displayName = "CityScopeBadge";
