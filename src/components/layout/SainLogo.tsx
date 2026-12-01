import React from "react";

const asset = (file: string) => `${import.meta.env.BASE_URL}assets/${file}`;

/**
 * SAIN (Safe AI Netherlands) brand mark.
 * Light mode uses the transparent navy wordmark; dark mode uses the white-on-navy lockup as a small badge.
 * Source files come from safeainetherlands.org and live in public/assets.
 */
export const SainLogo: React.FC<{ className?: string }> = ({ className = "" }) => (
  <span className={`inline-flex items-center shrink-0 ${className}`}>
    <img
      alt="Safe AI Netherlands"
      className="block dark:hidden h-8 w-auto"
      height={37}
      src={asset("sain-logo-navy.png")}
      width={140}
    />
    <img
      alt="Safe AI Netherlands"
      className="hidden dark:block h-10 w-auto rounded-lg ring-1 ring-white/10"
      height={48}
      src={asset("sain-logo-light.png")}
      width={113}
    />
  </span>
);

/** The SAIN symbol on its own (navy + orange, or white + orange on dark surfaces). */
export const SainSymbol: React.FC<{ className?: string; variant?: "auto" | "light" | "dark" }> = ({
  className = "h-6 w-6",
  variant = "auto",
}) => {
  if (variant === "light") return <img alt="" aria-hidden className={className} src={asset("sain-symbol-light.svg")} />;
  if (variant === "dark") return <img alt="" aria-hidden className={className} src={asset("sain-symbol.svg")} />;
  return (
    <>
      <img alt="" aria-hidden className={`${className} dark:hidden`} src={asset("sain-symbol.svg")} />
      <img alt="" aria-hidden className={`${className} hidden dark:block`} src={asset("sain-symbol-light.svg")} />
    </>
  );
};
