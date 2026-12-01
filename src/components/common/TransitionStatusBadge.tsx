import React from "react";
import { BoltBoldIcon, LeafBoldIcon } from "../icons";
import { getTransitionStatusInfo } from "../../lib/ecosystemConfig";
import { useTranslation } from "../../lib/i18n";

interface TransitionStatusBadgeProps {
  status?: string | null;
  compact?: boolean;
}

/**
 * Shared badge for person.transitionStatus, handling both dataset classes
 * ('enabling', 'transition', 'both', 'fossil') and legacy career-transition tags.
 */
export const TransitionStatusBadge: React.FC<TransitionStatusBadgeProps> = ({
  status,
  compact = false,
}) => {
  const { t } = useTranslation();
  const info = getTransitionStatusInfo(status);
  if (!info) return null;

  const raw = (status || "").trim().toLowerCase();
  const displayLabel =
    raw === "hybrid_current"
      ? t("hybrid")
      : raw === "fossil_to_hybrid"
        ? `Fossil → ${t("hybrid")}`
        : info.label;

  const toneClasses =
    info.category === "fossil" || info.category === "other"
      ? "bg-slate-500/10 border-slate-500/20 text-slate-700 dark:text-slate-300"
      : info.category === "hybrid"
        ? "bg-sky-500/10 border-sky-500/20 text-sky-800 dark:text-sky-300"
        : "bg-teal-500/10 border-teal-500/20 text-teal-800 dark:text-teal-300";

  const icon =
    info.category === "transition" ? (
      <LeafBoldIcon className="h-3 w-3 text-emerald-600 dark:text-emerald-400 shrink-0" />
    ) : info.category === "clean" ? (
      <BoltBoldIcon className="h-3 w-3 text-teal-600 dark:text-teal-400 shrink-0" />
    ) : info.category === "hybrid" ? (
      <BoltBoldIcon className="h-3 w-3 text-sky-600 dark:text-sky-400 shrink-0" />
    ) : (
      <span className="h-1.5 w-1.5 rounded-full bg-slate-500 shrink-0" />
    );

  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border font-bold ${toneClasses} ${
        compact ? "px-2 py-0.5 text-[10.5px]" : "px-2.5 py-0.5 text-[11px]"
      }`}
    >
      {icon}
      <span>{displayLabel}</span>
    </span>
  );
};
