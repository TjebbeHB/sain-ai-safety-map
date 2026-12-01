import React from "react";
import { CloseCircleBoldIcon } from "../icons";
import { DRAWER_LAYOUT_CONFIG } from "../../lib/ecosystemConfig";

export interface SlideOverDrawerProps {
  ariaLabel: string;
  onClose: () => void;
  closeLabel?: string;
  topClass?: string;
  widthClass?: string;
  zIndexClass?: string;
  headerHeightClass?: string;
  extraAsideClasses?: string;
  headerLeft: React.ReactNode;
  headerActions?: React.ReactNode;
  children: React.ReactNode;
}

/**
 * Shared floating Liquid Glass right-hand drawer container used identically across
 * Map, Network, Statistics, and Matchmaking views.
 */
export const SlideOverDrawer: React.FC<SlideOverDrawerProps> = ({
  ariaLabel,
  onClose,
  closeLabel = "Sluiten",
  topClass = DRAWER_LAYOUT_CONFIG.topOffsets.default,
  widthClass = DRAWER_LAYOUT_CONFIG.widths.standard,
  zIndexClass = DRAWER_LAYOUT_CONFIG.zIndex.company,
  headerHeightClass = "h-14",
  extraAsideClasses = "",
  headerLeft,
  headerActions,
  children,
}) => {
  return (
    <aside
      aria-label={ariaLabel}
      className={`fixed ${topClass} right-4 bottom-4 ${widthClass} max-w-[calc(100vw-2rem)] ${zIndexClass} drawer-container flex flex-col rounded-[24px] liquid-glass-strong overflow-hidden transition-[transform,opacity] duration-300 ease-apple animate-in fade-in slide-in-from-right-8 fill-mode-both cursor-default ${extraAsideClasses}`.trim()}
      role="dialog"
    >
      <div
        className={`${headerHeightClass} px-5 border-b border-black/[0.06] dark:border-white/10 flex items-center justify-between shrink-0 bg-white/30 dark:bg-white/[0.04] gap-3`}
      >
        <div className="flex items-center gap-3 min-w-0">{headerLeft}</div>

        <div className="flex items-center gap-1.5 shrink-0">
          {headerActions}
          <button
            aria-label={closeLabel}
            className="flex h-9 w-9 items-center justify-center rounded-full bg-black/[0.05] dark:bg-white/[0.08] text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white hover:bg-black/10 dark:hover:bg-white/15 border border-black/[0.05] dark:border-white/10 transition-[background-color,color,transform] duration-150 cursor-pointer shrink-0 active:scale-[0.98]"
            onClick={onClose}
            title={closeLabel}
            type="button"
          >
            <CloseCircleBoldIcon className="h-5 w-5" />
          </button>
        </div>
      </div>

      {children}
    </aside>
  );
};
