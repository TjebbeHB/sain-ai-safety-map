import React from "react";
import type { Person } from "../../types/ecosystem";
import { useTranslation } from "../../lib/i18n";
import { getPersonPrimaryLink } from "../../lib/personUtils";

interface PersonLinkButtonProps {
  person: Person;
  orgName?: string;
  orgWebsite?: string;
  size?: "xs" | "sm" | "md";
  className?: string;
}

export const PersonLinkButton: React.FC<PersonLinkButtonProps> = ({
  person,
  orgName,
  orgWebsite,
  size = "md",
  className = "",
}) => {
  const { t } = useTranslation();
  const linkItem = getPersonPrimaryLink(person, orgWebsite, orgName, t);

  const sizeClasses =
    size === "xs"
      ? "h-4 w-4 rounded"
      : size === "sm"
      ? "h-[18px] w-[18px] rounded"
      : "h-6 w-6 rounded-md";

  const iconSizes =
    size === "xs"
      ? "h-2 w-2"
      : size === "sm"
      ? "h-2.5 w-2.5"
      : "h-3.5 w-3.5";

  let colorClasses = "";
  if (linkItem.kind === "linkedin_direct") {
    colorClasses = "bg-[#0a66c2]/10 hover:bg-[#0a66c2]/20 text-[#0a66c2] dark:text-[#38a0f0]";
  } else if (linkItem.kind === "openalex") {
    colorClasses =
      "bg-purple-500/10 hover:bg-purple-500/20 text-purple-600 dark:text-purple-400 border border-purple-500/20";
  } else if (linkItem.kind === "university") {
    colorClasses =
      "bg-teal-500/10 hover:bg-teal-500/20 text-teal-600 dark:text-teal-400 border border-teal-500/20";
  } else if (linkItem.kind === "web") {
    colorClasses =
      "bg-slate-500/10 hover:bg-slate-500/20 text-slate-700 dark:text-slate-300 border border-slate-500/20";
  } else {
    // linkedin_search
    colorClasses =
      "bg-[#0a66c2]/10 hover:bg-[#0a66c2]/20 text-[#0a66c2] dark:text-[#38a0f0] border border-[#0a66c2]/30";
  }

  return (
    <a
      aria-label={linkItem.tooltip}
      className={`flex items-center justify-center shrink-0 transition-colors cursor-pointer ${sizeClasses} ${colorClasses} ${className}`}
      href={linkItem.url}
      onClick={(e) => e.stopPropagation()}
      rel="noopener noreferrer"
      target="_blank"
      title={linkItem.tooltip}
    >
      {linkItem.kind === "linkedin_direct" && (
        <svg className={`${iconSizes} fill-current`} viewBox="0 0 24 24">
          <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.46 8.76c-.97 0-1.75-.79-1.75-1.76s.78-1.75 1.75-1.75 1.75.78 1.75 1.75-.78 1.76-1.75 1.76m1.39 9.74v-8.37H5.07v8.37h2.78Z" />
        </svg>
      )}

      {linkItem.kind === "openalex" && (
        // Academic cap icon
        <svg className={`${iconSizes} fill-current`} viewBox="0 0 24 24">
          <path d="M12 3L1 9l4 2.18v6L12 21l7-3.82v-6l2-1.09V17h2V9L12 3zm6.82 6L12 12.72 5.18 9 12 5.28 18.82 9zM17 15.99l-5 2.73-5-2.73v-3.72L12 15l5-2.73v3.72z" />
        </svg>
      )}

      {(linkItem.kind === "university" || linkItem.kind === "web") && (
        // Institutional / Web globe icon
        <svg
          className={`${iconSizes} fill-none stroke-current`}
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="2"
          viewBox="0 0 24 24"
        >
          <circle cx="12" cy="12" r="10" />
          <path d="M2 12h20M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
        </svg>
      )}

      {linkItem.kind === "linkedin_search" && (
        // LinkedIn icon with subtle search indicator
        <svg className={`${iconSizes} fill-current`} viewBox="0 0 24 24">
          <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.46 8.76c-.97 0-1.75-.79-1.75-1.76s.78-1.75 1.75-1.75 1.75.78 1.75 1.75-.78 1.76-1.75 1.76m1.39 9.74v-8.37H5.07v8.37h2.78Z" />
        </svg>
      )}
    </a>
  );
};
