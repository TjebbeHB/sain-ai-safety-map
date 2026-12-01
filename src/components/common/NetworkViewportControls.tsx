import React from "react";
import {
  AddCircleBoldIcon,
  MinusCircleBoldIcon,
  RefreshBoldIcon,
} from "../icons";

export interface NetworkViewportControlsProps {
  onReset: () => void;
  onZoomIn: () => void;
  onZoomOut: () => void;
  resetTitle?: string;
  zoomInLabel?: string;
  zoomOutLabel?: string;
  className?: string;
}

const BTN_CLASS =
  "rounded-full flex h-9 w-9 items-center justify-center liquid-glass text-slate-800 dark:text-slate-200 hover:bg-white/95 dark:hover:bg-[#2e313a]/90 cursor-pointer transition-[background-color,opacity,transform] duration-150 ease-apple active:scale-[0.98]";

/**
 * Shared floating Liquid Glass Reset / Zoom In / Zoom Out controls for network graphs.
 */
export const NetworkViewportControls: React.FC<NetworkViewportControlsProps> = React.memo(
  ({
    onReset,
    onZoomIn,
    onZoomOut,
    resetTitle = "Posities simuleren / layout herstarten",
    zoomInLabel = "Inzoomen",
    zoomOutLabel = "Uitzoomen",
    className = "",
  }) => {
    return (
      <div
        className={`absolute bottom-6 right-4 z-20 flex flex-col gap-2 pointer-events-auto ${className}`.trim()}
      >
        <button
          aria-label={resetTitle}
          className={BTN_CLASS}
          onClick={onReset}
          title={resetTitle}
          type="button"
        >
          <RefreshBoldIcon className="h-4 w-4 text-sain-orange dark:text-sain-glow" />
        </button>
        <button
          aria-label={zoomInLabel}
          className={BTN_CLASS}
          onClick={onZoomIn}
          title={zoomInLabel}
          type="button"
        >
          <AddCircleBoldIcon className="h-4 w-4 stroke-[2.5]" />
        </button>
        <button
          aria-label={zoomOutLabel}
          className={BTN_CLASS}
          onClick={onZoomOut}
          title={zoomOutLabel}
          type="button"
        >
          <MinusCircleBoldIcon className="h-4 w-4 stroke-[2.5]" />
        </button>
      </div>
    );
  }
);

NetworkViewportControls.displayName = "NetworkViewportControls";
