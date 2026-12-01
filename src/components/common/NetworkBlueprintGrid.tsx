import React from "react";

export interface NetworkBlueprintGridProps {
  theme?: "light" | "dark";
  className?: string;
}

/**
 * World-space dotted blueprint backdrop shared across Verkenner NetworkView and
 * Bijeenkomsten InviteeNetworkGraph. Paired with `applyWorldGridTransform` inside d3-zoom.
 */
export const NetworkBlueprintGrid = React.forwardRef<
  HTMLDivElement,
  NetworkBlueprintGridProps
>(({ theme = "light", className = "" }, ref) => {
  return (
    <div
      ref={ref}
      aria-hidden="true"
      className={`absolute inset-0 pointer-events-none opacity-40 dark:opacity-20 ${className}`.trim()}
      style={{
        backgroundImage:
          theme === "dark"
            ? "radial-gradient(circle, #38bdf8 0.9px, transparent 1.15px)"
            : "radial-gradient(circle, #0284c7 0.9px, transparent 1.15px)",
        backgroundRepeat: "repeat",
        backgroundSize: "28px 28px",
        backgroundPosition: "-14px -14px",
        willChange: "background-position, background-size",
      }}
    />
  );
});

NetworkBlueprintGrid.displayName = "NetworkBlueprintGrid";
