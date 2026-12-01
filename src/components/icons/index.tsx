import React from "react";

export interface IconProps extends React.SVGProps<SVGSVGElement> {
  size?: number | string;
  className?: string;
}

// ---------------------------------------------------------------------------
// LEONID TSVETKOV / SYSTEM UICONS PACK (viewBox="0 0 21 21", strokeWidth 1.8-2)
// Pure SVG, zero-dependency, currentColor styling for all Tailwind classes
// ---------------------------------------------------------------------------

export const AddIcon: React.FC<IconProps> = ({ size = 20, className = "", ...props }) => (
  <svg
    viewBox="0 0 21 21"
    width={size}
    height={size}
    className={className}
    aria-hidden="true"
    {...props}
  >
    <line x1="10.5" y1="4.5" x2="10.5" y2="16.5" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
    <line x1="4.5" y1="10.5" x2="16.5" y2="10.5" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
  </svg>
);
export const AddCircleBoldIcon = AddIcon;

export const MinusIcon: React.FC<IconProps> = ({ size = 20, className = "", ...props }) => (
  <svg
    viewBox="0 0 21 21"
    width={size}
    height={size}
    className={className}
    aria-hidden="true"
    {...props}
  >
    <line x1="4.5" y1="10.5" x2="16.5" y2="10.5" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
  </svg>
);
export const MinusCircleBoldIcon = MinusIcon;

export const TargetIcon: React.FC<IconProps> = ({ size = 20, className = "", ...props }) => (
  <svg
    viewBox="0 0 21 21"
    width={size}
    height={size}
    className={className}
    aria-hidden="true"
    {...props}
  >
    <circle cx="10.5" cy="10.5" r="6.5" stroke="currentColor" strokeWidth="1.8" fill="none" />
    <line x1="10.5" y1="1.5" x2="10.5" y2="4.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    <line x1="10.5" y1="16.5" x2="10.5" y2="19.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    <line x1="1.5" y1="10.5" x2="4.5" y2="10.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    <line x1="16.5" y1="10.5" x2="19.5" y2="10.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    <circle cx="10.5" cy="10.5" r="2" fill="currentColor" />
  </svg>
);
export const TargetBoldIcon = TargetIcon;

export const MagnifierBoldIcon: React.FC<IconProps> = ({ size = 20, className = "", ...props }) => (
  <svg
    viewBox="0 0 21 21"
    width={size}
    height={size}
    className={className}
    aria-hidden="true"
    {...props}
  >
    <g fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="9.5" cy="9.5" r="5.5" />
      <path d="m13.5 13.5 4 4" />
    </g>
  </svg>
);
export const SearchIcon = MagnifierBoldIcon;

export const AltArrowDownBoldIcon: React.FC<IconProps> = ({ size = 20, className = "", ...props }) => (
  <svg
    viewBox="0 0 21 21"
    width={size}
    height={size}
    className={className}
    aria-hidden="true"
    {...props}
  >
    <path fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" d="m14.5 8.5-4 4-4-4" />
  </svg>
);

export const AltArrowUpBoldIcon: React.FC<IconProps> = ({ size = 20, className = "", ...props }) => (
  <svg
    viewBox="0 0 21 21"
    width={size}
    height={size}
    className={className}
    aria-hidden="true"
    {...props}
  >
    <path fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" d="m6.5 12.5 4-4 4 4" />
  </svg>
);

export const AltArrowLeftBoldIcon: React.FC<IconProps> = ({ size = 20, className = "", ...props }) => (
  <svg
    viewBox="0 0 21 21"
    width={size}
    height={size}
    className={className}
    aria-hidden="true"
    {...props}
  >
    <path fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" d="m12.5 14.5-4-4 4-4" />
  </svg>
);

export const ArrowRightBoldIcon: React.FC<IconProps> = ({ size = 20, className = "", ...props }) => (
  <svg
    viewBox="0 0 21 21"
    width={size}
    height={size}
    className={className}
    aria-hidden="true"
    {...props}
  >
    <path fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" d="m11.5 5.5 5 5-5 5m5-5h-12" />
  </svg>
);

export const CloseCircleBoldIcon: React.FC<IconProps> = ({ size = 20, className = "", ...props }) => (
  <svg
    viewBox="0 0 21 21"
    width={size}
    height={size}
    className={className}
    aria-hidden="true"
    {...props}
  >
    <g fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="10.5" cy="10.5" r="8" />
      <path d="m8 8 5 5m0-5-5 5" />
    </g>
  </svg>
);
export const XIcon = CloseCircleBoldIcon;

export const SidebarMinimalisticBoldIcon: React.FC<IconProps> = ({ size = 20, className = "", ...props }) => (
  <svg
    viewBox="0 0 21 21"
    width={size}
    height={size}
    className={className}
    aria-hidden="true"
    {...props}
  >
    <g fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3.5" y="3.5" width="14" height="14" rx="2" />
      <line x1="13.5" y1="3.5" x2="13.5" y2="17.5" />
    </g>
  </svg>
);

export const ListBoldIcon: React.FC<IconProps> = ({ size = 20, className = "", ...props }) => (
  <svg width={size} height={size} viewBox="0 0 21 21" fill="currentColor" className={className} aria-hidden="true" {...props}>
    {/* Rij 1 */}
    <circle cx="4.5" cy="5.5" r="1.5" />
    <rect x="8" y="4.5" width="9.5" height="2" rx="1" />
    {/* Rij 2 */}
    <circle cx="4.5" cy="10.5" r="1.5" />
    <rect x="8" y="9.5" width="9.5" height="2" rx="1" />
    {/* Rij 3 */}
    <circle cx="4.5" cy="15.5" r="1.5" />
    <rect x="8" y="14.5" width="9.5" height="2" rx="1" />
  </svg>
);
export const LegendIcon = ListBoldIcon;

export const UsersGroupTwoRoundedBoldIcon: React.FC<IconProps> = ({ size = 20, className = "", ...props }) => (
  <svg
    viewBox="0 0 21 21"
    width={size}
    height={size}
    className={className}
    aria-hidden="true"
    {...props}
  >
    <g fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <rect x="7.5" y="2.5" width="6" height="5" rx="1" />
      <rect x="12.5" y="13.5" width="6" height="5" rx="1" />
      <rect x="2.5" y="13.5" width="6" height="5" rx="1" />
      <path d="M5.5 13.5v-3h10v3m-5-3v-3" />
    </g>
  </svg>
);
export const NetworkIcon = UsersGroupTwoRoundedBoldIcon;

export const MedalRibbonBoldIcon: React.FC<IconProps> = ({ size = 20, className = "", ...props }) => (
  <svg
    viewBox="0 0 21 21"
    width={size}
    height={size}
    className={className}
    aria-hidden="true"
    {...props}
  >
    <g fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="10.5" cy="7.5" r="5" />
      <circle cx="10.5" cy="7.5" r="2" fill="currentColor" stroke="none" />
      <path d="m7.5 12-2 6 5-2.5 5 2.5-2-6" />
    </g>
  </svg>
);

export const StarsBoldIcon: React.FC<IconProps> = ({ size = 20, className = "", ...props }) => (
  <svg
    viewBox="0 0 21 21"
    width={size}
    height={size}
    className={className}
    aria-hidden="true"
    {...props}
  >
    <path d="M10.5 2.5C10.5 6.5 7.5 9.5 3.5 9.5C7.5 9.5 10.5 12.5 10.5 16.5C10.5 12.5 13.5 9.5 17.5 9.5C13.5 9.5 10.5 6.5 10.5 2.5Z" fill="currentColor" />
    <path d="M16.5 2.5C16.5 4 15.5 5 14 5C15.5 5 16.5 6 16.5 7.5C16.5 6 17.5 5 19 5C17.5 5 16.5 4 16.5 2.5Z" fill="currentColor" />
    <path d="M5.5 13.5C5.5 14.5 4.5 15.5 3.5 15.5C4.5 15.5 5.5 16.5 5.5 17.5C5.5 16.5 6.5 15.5 7.5 15.5C6.5 15.5 5.5 14.5 5.5 13.5Z" fill="currentColor" />
  </svg>
);
export const SparklesIcon = StarsBoldIcon;

export const LockKeyholeBoldIcon: React.FC<IconProps> = ({ size = 20, className = "", ...props }) => (
  <svg
    viewBox="0 0 21 21"
    width={size}
    height={size}
    className={className}
    aria-hidden="true"
    {...props}
  >
    <g fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <rect x="4.5" y="8.5" width="12" height="10" rx="2" />
      <path d="M7.5 8.5v-3a3 3 0 0 1 6 0v3" />
      <circle cx="10.5" cy="13.5" r="1.5" fill="currentColor" stroke="none" />
    </g>
  </svg>
);

export const LockKeyholeUnlockedBoldIcon: React.FC<IconProps> = ({ size = 20, className = "", ...props }) => (
  <svg
    viewBox="0 0 21 21"
    width={size}
    height={size}
    className={className}
    aria-hidden="true"
    {...props}
  >
    <g fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <rect x="4.5" y="8.5" width="12" height="10" rx="2" />
      <path d="M7.5 8.5v-3a3 3 0 0 1 6 0v1" />
      <circle cx="10.5" cy="13.5" r="1.5" fill="currentColor" stroke="none" />
    </g>
  </svg>
);

export const RefreshBoldIcon: React.FC<IconProps> = ({ size = 20, className = "", ...props }) => (
  <svg
    viewBox="0 0 21 21"
    width={size}
    height={size}
    className={className}
    aria-hidden="true"
    {...props}
  >
    <g fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M6.5 3.5c-2.412 1.378-4 4.024-4 7a8 8 0 0 0 8 8m4-1c2.287-1.408 4-4.118 4-7a8 8 0 0 0-8-8" />
      <path d="M6.5 7.5v-4h-4m12 10v4h4" />
    </g>
  </svg>
);

export const ShuffleBoldIcon: React.FC<IconProps> = ({ size = 20, className = "", ...props }) => (
  <svg
    viewBox="0 0 21 21"
    width={size}
    height={size}
    className={className}
    aria-hidden="true"
    {...props}
  >
    <g fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="m8.5 11.5-3 3 3 3" />
      <path d="M16.5 9.5v2a3 3 0 0 1-3 3h-8m7-5 3-3-3-3" />
      <path d="M4.5 11.5v-2a3 3 0 0 1 3-3h8" />
    </g>
  </svg>
);

export const CopyBoldIcon: React.FC<IconProps> = ({ size = 20, className = "", ...props }) => (
  <svg
    viewBox="0 0 21 21"
    width={size}
    height={size}
    className={className}
    aria-hidden="true"
    {...props}
  >
    <g fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <rect x="6.5" y="7.5" width="10" height="11" rx="1.5" />
      <path d="M8.5 4.5h6a1.5 1.5 0 0 1 1.5 1.5v9" />
    </g>
  </svg>
);

export const PenNewSquareBoldIcon: React.FC<IconProps> = ({ size = 20, className = "", ...props }) => (
  <svg
    viewBox="0 0 21 21"
    width={size}
    height={size}
    className={className}
    aria-hidden="true"
    {...props}
  >
    <g fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M10 4.5H5.5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V11" />
      <path d="m15.5 3.5 2 2-7 7-2.5.5.5-2.5 7-7z" />
    </g>
  </svg>
);

export const BuildingsBoldIcon: React.FC<IconProps> = ({ size = 20, className = "", ...props }) => (
  <svg
    viewBox="0 0 21 21"
    width={size}
    height={size}
    className={className}
    aria-hidden="true"
    {...props}
  >
    <g fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4.5 18.5V4.5a1 1 0 0 1 1-1h7a1 1 0 0 1 1 1v14m-9 0h14" />
      <path d="M13.5 8.5h2a1 1 0 0 1 1 1v9" />
      <path d="M7.5 7.5h1m-1 3.5h1m-1 3.5h1m4-7h1m-1 3.5h1" strokeWidth="2" />
      <path d="M7.5 18.5v-2.5h3v2.5" strokeWidth="1.5" />
    </g>
  </svg>
);

export const UsersGroupRoundedBoldIcon: React.FC<IconProps> = ({ size = 20, className = "", ...props }) => (
  <svg
    viewBox="0 0 21 21"
    width={size}
    height={size}
    className={className}
    aria-hidden="true"
    {...props}
  >
    <g fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="8.5" cy="5.5" r="3" />
      <path d="M3.5 16.5c0-2.8 2.2-4.5 5-4.5s5 1.7 5 4.5" />
      <path d="M12.5 3.5a3 3 0 0 1 2.5 3c0 1.2-.7 2.3-1.8 2.8" />
      <path d="M14.5 12c1.8.4 3 1.8 3 3.5" />
    </g>
  </svg>
);

export const UserBoldIcon: React.FC<IconProps> = ({ size = 20, className = "", ...props }) => (
  <svg
    viewBox="0 0 21 21"
    width={size}
    height={size}
    className={className}
    aria-hidden="true"
    {...props}
  >
    <g fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="10.5" cy="6.5" r="3.5" />
      <path d="M4.5 17.5c0-3.3 2.7-5 6-5s6 1.7 6 5" />
    </g>
  </svg>
);

export const MapPointBoldIcon: React.FC<IconProps> = ({ size = 20, className = "", ...props }) => (
  <svg
    viewBox="0 0 21 21"
    width={size}
    height={size}
    className={className}
    aria-hidden="true"
    {...props}
  >
    <g fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M10.5 18.5s6-5.5 6-10a6 6 0 1 0-12 0c0 4.5 6 10 6 10z" />
      <circle cx="10.5" cy="8.5" r="2.2" />
    </g>
  </svg>
);

export const BoltBoldIcon: React.FC<IconProps> = ({ size = 20, className = "", ...props }) => (
  <svg
    viewBox="0 0 21 21"
    width={size}
    height={size}
    className={className}
    aria-hidden="true"
    {...props}
  >
    <path fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" d="m11.5 2.5-7 9h6l-1.5 7 7-9h-6z" />
  </svg>
);

export const LeafBoldIcon: React.FC<IconProps> = ({ size = 20, className = "", ...props }) => (
  <svg
    viewBox="0 0 21 21"
    width={size}
    height={size}
    className={className}
    aria-hidden="true"
    {...props}
  >
    <g fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M17.5 3.5c-7 0-14 5-14 11a6 6 0 0 0 11 3.5c6-2 3-14.5 3-14.5z" />
      <path d="m3.5 17.5 8-8" />
      <path d="m7.5 13.5 3 1m-1-4 3 1" />
    </g>
  </svg>
);

export const CaseMinimalisticBoldIcon: React.FC<IconProps> = ({ size = 20, className = "", ...props }) => (
  <svg
    viewBox="0 0 21 21"
    width={size}
    height={size}
    className={className}
    aria-hidden="true"
    {...props}
  >
    <g fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3.5" y="6.5" width="14" height="11" rx="2" />
      <path d="M7.5 6.5v-2a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2m-10 4h14" />
    </g>
  </svg>
);

export const ShieldCheckBoldIcon: React.FC<IconProps> = ({ size = 20, className = "", ...props }) => (
  <svg
    viewBox="0 0 21 21"
    width={size}
    height={size}
    className={className}
    aria-hidden="true"
    {...props}
  >
    <g fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M10.5 2.5c4.5 0 7 2.5 7 7 0 5-4.5 8-7 9.5-2.5-1.5-7-4.5-7-9.5 0-4.5 2.5-7 7-7z" />
      <path d="m7.5 10 2 2.5 4.5-4.5" />
    </g>
  </svg>
);

export const SunBoldIcon: React.FC<IconProps> = ({ size = 20, className = "", ...props }) => (
  <svg
    viewBox="0 0 21 21"
    width={size}
    height={size}
    className={className}
    aria-hidden="true"
    {...props}
  >
    <g fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="10.5" cy="10.5" r="3.5" />
      <path d="M10.5 2.5v2m0 12v2m8-8h-2m-12 0h-2m13.7-5.7-1.4 1.4m-8.6 8.6-1.4 1.4m0-11.4 1.4 1.4m8.6 8.6 1.4 1.4" />
    </g>
  </svg>
);

export const MoonBoldIcon: React.FC<IconProps> = ({ size = 20, className = "", ...props }) => (
  <svg
    viewBox="0 0 21 21"
    width={size}
    height={size}
    className={className}
    aria-hidden="true"
    {...props}
  >
    <path fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" d="M11.5 3.5c1.328 0 2.57.37 3.628 1.012a6 6 0 0 0-.001 11.977A7 7 0 1 1 11.5 3.5" />
  </svg>
);

export const FilterBoldIcon: React.FC<IconProps> = ({ size = 20, className = "", ...props }) => (
  <svg
    viewBox="0 0 21 21"
    width={size}
    height={size}
    className={className}
    aria-hidden="true"
    {...props}
  >
    <path fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" d="M3.5 4.5h14l-5 6v6l-4-2v-4z" />
  </svg>
);

export const RestartBoldIcon: React.FC<IconProps> = ({ size = 20, className = "", ...props }) => (
  <svg
    viewBox="0 0 21 21"
    width={size}
    height={size}
    className={className}
    aria-hidden="true"
    {...props}
  >
    <g fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3.578 6.487A8 8 0 1 1 2.5 10.5" />
      <path d="M7.5 6.5h-4v-4" />
    </g>
  </svg>
);

export const SquareArrowRightUpBoldIcon: React.FC<IconProps> = ({ size = 20, className = "", ...props }) => (
  <svg
    viewBox="0 0 21 21"
    width={size}
    height={size}
    className={className}
    aria-hidden="true"
    {...props}
  >
    <path fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" d="M18.5 8.5v-5h-5m5 0l-7 7m-1-7h-5a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2v-4" />
  </svg>
);

export const CheckCircleBoldIcon: React.FC<IconProps> = ({ size = 20, className = "", ...props }) => (
  <svg
    viewBox="0 0 21 21"
    width={size}
    height={size}
    className={className}
    aria-hidden="true"
    {...props}
  >
    <g fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="10.5" cy="10.5" r="8" />
      <path d="m6.5 10.5 3 3 5-5" />
    </g>
  </svg>
);

export const ChatSquareBoldIcon: React.FC<IconProps> = ({ size = 20, className = "", ...props }) => (
  <svg
    viewBox="0 0 21 21"
    width={size}
    height={size}
    className={className}
    aria-hidden="true"
    {...props}
  >
    <path fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" d="M4.5 4.5h12a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1h-5l-4 3v-3h-3a1 1 0 0 1-1-1v-9a1 1 0 0 1 1-1z" />
  </svg>
);

export const CompassBoldIcon: React.FC<IconProps> = ({ size = 20, className = "", ...props }) => (
  <svg
    viewBox="0 0 21 21"
    width={size}
    height={size}
    className={className}
    aria-hidden="true"
    {...props}
  >
    <g fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="10.5" cy="10.5" r="7.5" />
      <polygon points="12.5,8.5 14,7 11.5,13.5 9,14 10.5,11.5" fill="currentColor" stroke="none" />
    </g>
  </svg>
);

export const DangerTriangleBoldIcon: React.FC<IconProps> = ({ size = 20, className = "", ...props }) => (
  <svg
    viewBox="0 0 21 21"
    width={size}
    height={size}
    className={className}
    aria-hidden="true"
    {...props}
  >
    <path fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" d="M10.5 3.5l7.5 13.5h-15zm0 4.5v4m0 2.5v.5" />
  </svg>
);

export const FolderBoldIcon: React.FC<IconProps> = ({ size = 20, className = "", ...props }) => (
  <svg
    viewBox="0 0 21 21"
    width={size}
    height={size}
    className={className}
    aria-hidden="true"
    {...props}
  >
    <path fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" d="M3.5 5.5a1 1 0 0 1 1-1h4l2 2h6a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1h-13a1 1 0 0 1-1-1z" />
  </svg>
);

export const LayersBoldIcon: React.FC<IconProps> = ({ size = 20, className = "", ...props }) => (
  <svg
    viewBox="0 0 21 21"
    width={size}
    height={size}
    className={className}
    aria-hidden="true"
    {...props}
  >
    <g fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="m10.5 3.5-7 3.5 7 3.5 7-3.5z" />
      <path d="m3.5 10.5 7 3.5 7-3.5" />
      <path d="m3.5 14 7 3.5 7-3.5" />
    </g>
  </svg>
);

export const LightbulbBoldIcon: React.FC<IconProps> = ({ size = 20, className = "", ...props }) => (
  <svg
    viewBox="0 0 21 21"
    width={size}
    height={size}
    className={className}
    aria-hidden="true"
    {...props}
  >
    <g fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M6.5 7.5a4 4 0 1 1 8 0c0 2-1.5 3-1.5 4.5v1h-5v-1c0-1.5-1.5-2.5-1.5-4.5zM8.5 15.5h4m-3 2h2" />
    </g>
  </svg>
);

export const MagnifierZoomInBoldIcon: React.FC<IconProps> = ({ size = 20, className = "", ...props }) => (
  <svg
    viewBox="0 0 21 21"
    width={size}
    height={size}
    className={className}
    aria-hidden="true"
    {...props}
  >
    <g fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="8.5" cy="8.5" r="5" />
      <path d="m12.5 12.5 4.5 4.5M6.5 8.5h4M8.5 6.5v4" />
    </g>
  </svg>
);

export const MagnifierZoomOutBoldIcon: React.FC<IconProps> = ({ size = 20, className = "", ...props }) => (
  <svg
    viewBox="0 0 21 21"
    width={size}
    height={size}
    className={className}
    aria-hidden="true"
    {...props}
  >
    <g fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="8.5" cy="8.5" r="5" />
      <path d="m12.5 12.5 4.5 4.5M6.5 8.5h4" />
    </g>
  </svg>
);

export const MapBoldIcon: React.FC<IconProps> = ({ size = 20, className = "", ...props }) => (
  <svg
    viewBox="0 0 21 21"
    width={size}
    height={size}
    className={className}
    aria-hidden="true"
    {...props}
  >
    <g fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="m3.5 5.5 5-2 4 2 5-2v12l-5 2-4-2-5 2zM8.5 3.5v12M12.5 5.5v12" />
    </g>
  </svg>
);

export const MaximizeSquareBoldIcon: React.FC<IconProps> = ({ size = 20, className = "", ...props }) => (
  <svg
    viewBox="0 0 21 21"
    width={size}
    height={size}
    className={className}
    aria-hidden="true"
    {...props}
  >
    <path fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" d="M17.5 7.5v-4h-4m4 0l-5.5 5.5m-4.5 4.5l-4 4m0-4v4h4" />
  </svg>
);

export const ShareBoldIcon: React.FC<IconProps> = ({ size = 20, className = "", ...props }) => (
  <svg
    viewBox="0 0 21 21"
    width={size}
    height={size}
    className={className}
    aria-hidden="true"
    {...props}
  >
    <g fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="5.5" cy="10.5" r="2.5" />
      <circle cx="15.5" cy="5.5" r="2.5" />
      <circle cx="15.5" cy="15.5" r="2.5" />
      <line x1="7.7" y1="9.4" x2="13.3" y2="6.6" />
      <line x1="7.7" y1="11.6" x2="13.3" y2="14.4" />
    </g>
  </svg>
);

export const StarBoldIcon: React.FC<IconProps> = ({ size = 20, className = "", ...props }) => (
  <svg
    viewBox="0 0 21 21"
    width={size}
    height={size}
    className={className}
    aria-hidden="true"
    {...props}
  >
    <polygon points="10.5,2.5 12.8,7.3 18,8 14.2,11.7 15.1,16.9 10.5,14.5 5.9,16.9 6.8,11.7 3,8 8.2,7.3" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const TrashBinTrashBoldIcon: React.FC<IconProps> = ({ size = 20, className = "", ...props }) => (
  <svg
    viewBox="0 0 21 21"
    width={size}
    height={size}
    className={className}
    aria-hidden="true"
    {...props}
  >
    <g fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M5.5 5.5h10v11a2 2 0 0 1-2 2h-6a2 2 0 0 1-2-2zM8.5 5.5v-2a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1v2m-8 0h14m-9 3v7m4-7v7" />
    </g>
  </svg>
);

export const Tuning2BoldIcon: React.FC<IconProps> = ({ size = 20, className = "", ...props }) => (
  <svg
    viewBox="0 0 21 21"
    width={size}
    height={size}
    className={className}
    aria-hidden="true"
    {...props}
  >
    <g fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M14.5 9V2.5m0 16V14" />
      <circle cx="14.5" cy="11.5" r="2.5" />
      <path d="M6.5 5V2.5m0 16V10" />
      <circle cx="6.5" cy="7.5" r="2.5" />
    </g>
  </svg>
);

export const GlobeBoldIcon: React.FC<IconProps> = ({ size = 20, className = "", ...props }) => (
  <svg
    viewBox="0 0 21 21"
    width={size}
    height={size}
    className={className}
    aria-hidden="true"
    {...props}
  >
    <g fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="10.5" cy="10.5" r="7.5" />
      <path d="M3.5 10.5h14" />
      <path d="M10.5 3a10.5 10.5 0 0 0 0 15 10.5 10.5 0 0 0 0-15z" />
    </g>
  </svg>
);
export const GlobeIcon = GlobeBoldIcon;
export const BuildingOfficeIcon = BuildingsBoldIcon;
export const UsersBoldIcon = UsersGroupRoundedBoldIcon;

export const BarChartBoldIcon: React.FC<IconProps> = ({ size = 20, className = "", ...props }) => (
  <svg
    viewBox="0 0 21 21"
    width={size}
    height={size}
    className={className}
    aria-hidden="true"
    {...props}
  >
    <path
      d="M3.5 3.5v14h14"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <rect x="6.5" y="12.5" width="2" height="5" rx="1" fill="currentColor" />
    <rect x="10.5" y="9" width="2" height="8.5" rx="1" fill="currentColor" />
    <rect x="14.5" y="5.5" width="2" height="12" rx="1" fill="currentColor" />
  </svg>
);
export const StatisticsIcon = BarChartBoldIcon;

export const DocumentTextBoldIcon: React.FC<IconProps> = ({ size = 20, className = "", ...props }) => (
  <svg
    viewBox="0 0 21 21"
    width={size}
    height={size}
    className={className}
    aria-hidden="true"
    {...props}
  >
    <g fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M5.5 3.5h7l3 3v11a1 1 0 0 1-1 1h-9a1 1 0 0 1-1-1v-13a1 1 0 0 1 1-1z" />
      <path d="M12.5 3.5v3h3" />
      <path d="M7.5 10.5h6M7.5 13.5h6M7.5 16h3.5" />
    </g>
  </svg>
);

export const LetterBoldIcon: React.FC<IconProps> = ({ size = 20, className = "", ...props }) => (
  <svg
    viewBox="0 0 21 21"
    width={size}
    height={size}
    className={className}
    aria-hidden="true"
    {...props}
  >
    <g fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="5" width="15" height="11" rx="2" />
      <path d="m4.5 6.5 6 4.5 6-4.5" />
    </g>
  </svg>
);

export const PrinterBoldIcon: React.FC<IconProps> = ({ size = 20, className = "", ...props }) => (
  <svg
    viewBox="0 0 21 21"
    width={size}
    height={size}
    className={className}
    aria-hidden="true"
    {...props}
  >
    <g fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M6.5 7.5v-4h8v4" />
      <path d="M6.5 14.5h-2a1.5 1.5 0 0 1-1.5-1.5V9.5A1.5 1.5 0 0 1 4.5 8h12a1.5 1.5 0 0 1 1.5 1.5V13a1.5 1.5 0 0 1-1.5 1.5h-2" />
      <rect x="6.5" y="12.5" width="8" height="5" rx="0.8" />
    </g>
  </svg>
);

export const DownloadBoldIcon: React.FC<IconProps> = ({ size = 20, className = "", ...props }) => (
  <svg
    viewBox="0 0 21 21"
    width={size}
    height={size}
    className={className}
    aria-hidden="true"
    {...props}
  >
    <g fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M10.5 3.5v9.5m0 0-3.5-3.5m3.5 3.5 3.5-3.5" />
      <path d="M4.5 14.5v2a1 1 0 0 0 1 1h10a1 1 0 0 0 1-1v-2" />
    </g>
  </svg>
);

export const CupHotBoldIcon: React.FC<IconProps> = ({ size = 20, className = "", ...props }) => (
  <svg
    viewBox="0 0 21 21"
    width={size}
    height={size}
    className={className}
    aria-hidden="true"
    {...props}
  >
    <g fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4.5 8.5h9.5v4.5a4 4 0 0 1-4 4H8.5a4 4 0 0 1-4-4V8.5z" />
      <path d="M14 9.5h1.5a2 2 0 0 1 0 4H14" />
      <path d="M7 4.5c0 .9-.7 1.3-.7 2M10.5 4.5c0 .9-.7 1.3-.7 2" />
    </g>
  </svg>
);

export const RoundTableBoldIcon: React.FC<IconProps> = ({ size = 20, className = "", ...props }) => (
  <svg
    viewBox="0 0 21 21"
    width={size}
    height={size}
    className={className}
    aria-hidden="true"
    {...props}
  >
    <circle cx="10.5" cy="10.5" r="3.6" fill="none" stroke="currentColor" strokeWidth="1.8" />
    <circle cx="10.5" cy="3.1" r="1.35" fill="currentColor" />
    <circle cx="16.9" cy="6.8" r="1.35" fill="currentColor" />
    <circle cx="16.9" cy="14.2" r="1.35" fill="currentColor" />
    <circle cx="10.5" cy="17.9" r="1.35" fill="currentColor" />
    <circle cx="4.1" cy="14.2" r="1.35" fill="currentColor" />
    <circle cx="4.1" cy="6.8" r="1.35" fill="currentColor" />
  </svg>
);

export const ConsortiumPartnersBoldIcon: React.FC<IconProps> = ({ size = 20, className = "", ...props }) => (
  <svg
    viewBox="0 0 21 21"
    width={size}
    height={size}
    className={className}
    aria-hidden="true"
    {...props}
  >
    <g fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="10.5" cy="4.6" r="2.2" />
      <circle cx="4.8" cy="15.0" r="2.2" />
      <circle cx="16.2" cy="15.0" r="2.2" />
      <path d="m9.4 6.6-3.5 6.4" />
      <path d="m11.6 6.6 3.5 6.4" />
      <path d="M7.0 15.0h7.0" />
    </g>
    <circle cx="10.5" cy="11.4" r="1.15" fill="currentColor" />
  </svg>
);

export const LineChartBoldIcon: React.FC<IconProps> = ({ size = 20, className = "", ...props }) => (
  <svg
    viewBox="0 0 21 21"
    width={size}
    height={size}
    className={className}
    aria-hidden="true"
    {...props}
  >
    <path
      d="M3.5 3.5v14h14"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M5.5 13.5l4-5 3.5 3.5 5-6"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <circle cx="18" cy="6" r="1.5" fill="currentColor" />
  </svg>
);

export const PieChartBoldIcon: React.FC<IconProps> = ({ size = 20, className = "", ...props }) => (
  <svg
    viewBox="0 0 21 21"
    width={size}
    height={size}
    className={className}
    aria-hidden="true"
    {...props}
  >
    <path
      d="M10.5 2.5a8 8 0 1 0 8 8h-8z"
      fill="currentColor"
      fillOpacity="0.85"
    />
    <path
      d="M12.5 2.65A8 8 0 0 1 18.35 8.5H12.5z"
      fill="currentColor"
    />
  </svg>
);
