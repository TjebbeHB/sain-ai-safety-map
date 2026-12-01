import type { RelationshipType } from "../types/ecosystem";
import type { ActorGroup, OrganizationColorMode } from "./actorGroups";
import {
  ACTOR_GROUP_CONFIG,
  FALLBACK_NODE_COLOR,
  normalizeActorGroupKey,
  PILLAR_CONFIG,
  PILLAR_LOOKUP_MAP,
  SAIN_COLORS,
  RELATIONSHIP_TYPE_CONFIG,
  SPECTRUM_GRADIENT,
  type ExtendedRelationshipType,
} from "./ecosystemConfig";

export { SAIN_COLORS, SPECTRUM_GRADIENT, FALLBACK_NODE_COLOR };
export type { ExtendedRelationshipType };

export interface PillarPalette {
  light: string;
  dark: string;
}

export const PILLAR_SEMANTIC_PALETTE: Record<string, PillarPalette> = Object.fromEntries(
  Object.entries(PILLAR_LOOKUP_MAP).map(([key, entry]) => [
    key,
    { light: entry.light, dark: entry.dark },
  ]),
);

export const PILLAR_COLORS: Record<string, string> = Object.fromEntries(
  Object.entries(PILLAR_LOOKUP_MAP).map(([key, entry]) => [key, entry.light]),
);

export const PILLAR_DISPLAY_NAMES: Record<string, string> = Object.fromEntries(
  Object.entries(PILLAR_LOOKUP_MAP).map(([key, entry]) => [key, entry.displayNameNL]),
);

export function getPillarDisplayName(pillar: string): string {
  return PILLAR_DISPLAY_NAMES[pillar] || pillar;
}

export const ACTOR_GROUP_SEMANTIC_PALETTE: Record<string, PillarPalette> = {
  Business: { light: ACTOR_GROUP_CONFIG.Business.light, dark: ACTOR_GROUP_CONFIG.Business.dark },
  Connectors: { light: ACTOR_GROUP_CONFIG.Connectors.light, dark: ACTOR_GROUP_CONFIG.Connectors.dark },
  Knowledge: { light: ACTOR_GROUP_CONFIG.Knowledge.light, dark: ACTOR_GROUP_CONFIG.Knowledge.dark },
  Government: { light: ACTOR_GROUP_CONFIG.Government.light, dark: ACTOR_GROUP_CONFIG.Government.dark },
  Finance: { light: ACTOR_GROUP_CONFIG.Finance.light, dark: ACTOR_GROUP_CONFIG.Finance.dark },
  // Backward-compatible legacy aliases
  Corporate: { light: ACTOR_GROUP_CONFIG.Business.light, dark: ACTOR_GROUP_CONFIG.Business.dark },
  "In-between": { light: ACTOR_GROUP_CONFIG.Connectors.light, dark: ACTOR_GROUP_CONFIG.Connectors.dark },
  Research: { light: ACTOR_GROUP_CONFIG.Knowledge.light, dark: ACTOR_GROUP_CONFIG.Knowledge.dark },
};

export const ACTOR_GROUP_COLORS: Record<ActorGroup, string> = {
  Business: ACTOR_GROUP_CONFIG.Business.light,
  Connectors: ACTOR_GROUP_CONFIG.Connectors.light,
  Knowledge: ACTOR_GROUP_CONFIG.Knowledge.light,
  Government: ACTOR_GROUP_CONFIG.Government.light,
  Finance: ACTOR_GROUP_CONFIG.Finance.light,
};

export const RELATIONSHIP_COLORS: Record<ExtendedRelationshipType, string> = Object.fromEntries(
  Object.entries(RELATIONSHIP_TYPE_CONFIG).map(([key, entry]) => [key, entry.color]),
) as Record<ExtendedRelationshipType, string>;

export function colorForPillar(pillar: string, theme: "light" | "dark" = "light"): string {
  const palette = PILLAR_SEMANTIC_PALETTE[pillar] ?? PILLAR_CONFIG[pillar as keyof typeof PILLAR_CONFIG];
  if (palette) {
    return theme === "dark" ? palette.dark : palette.light;
  }
  return PILLAR_COLORS[pillar] || FALLBACK_NODE_COLOR;
}

export function colorForActorGroup(group: string, theme: "light" | "dark" = "light"): string {
  const canonical = normalizeActorGroupKey(group) ?? group;
  const palette = ACTOR_GROUP_SEMANTIC_PALETTE[canonical];
  if (palette) {
    return theme === "dark" ? palette.dark : palette.light;
  }
  return ACTOR_GROUP_COLORS[canonical as ActorGroup] || FALLBACK_NODE_COLOR;
}

export function colorForOrganizationKey(
  key: string,
  colorMode: OrganizationColorMode,
  theme: "light" | "dark" = "light"
): string {
  return colorMode === "actorGroup"
    ? colorForActorGroup(key, theme)
    : colorForPillar(key, theme);
}

export function withOpacity(hexColor: string, opacity: number): string {
  const normalized = hexColor.replace("#", "");
  const bigint = Number.parseInt(normalized, 16);
  if (Number.isNaN(bigint)) return hexColor;
  const red = (bigint >> 16) & 255;
  const green = (bigint >> 8) & 255;
  const blue = bigint & 255;

  return `rgba(${red}, ${green}, ${blue}, ${opacity})`;
}

export function getContrastTextColor(hexColor: string): string {
  const normalized = hexColor.replace("#", "");
  const bigint = Number.parseInt(normalized, 16);
  if (Number.isNaN(bigint)) return "#ffffff";
  const r = ((bigint >> 16) & 255) / 255;
  const g = ((bigint >> 8) & 255) / 255;
  const b = (bigint & 255) / 255;
  // WCAG relative luminance
  const lumR = r <= 0.03928 ? r / 12.92 : Math.pow((r + 0.055) / 1.055, 2.4);
  const lumG = g <= 0.03928 ? g / 12.92 : Math.pow((g + 0.055) / 1.055, 2.4);
  const lumB = b <= 0.03928 ? b / 12.92 : Math.pow((b + 0.055) / 1.055, 2.4);
  const luminance = 0.2126 * lumR + 0.7152 * lumG + 0.0722 * lumB;
  return luminance > 0.45 ? "#18181b" : "#ffffff";
}

export type { RelationshipType };
