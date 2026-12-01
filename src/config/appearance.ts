/**
 * Look and feel the visitor can change on the "Design tokens" page. Edit
 * `defaultAppearance` to choose what first-time visitors get. Each value has a
 * matching `data-*` block in `app/globals.css`.
 */
export const radiusOptions = ["none", "small", "medium", "large"] as const;
export const lightPalettes = ["indigo", "emerald", "sunset"] as const;
export const darkPalettes = ["plum", "midnight", "graphite"] as const;

export type Appearance = {
  radius: (typeof radiusOptions)[number];
  light: (typeof lightPalettes)[number];
  dark: (typeof darkPalettes)[number];
};

export const defaultAppearance: Appearance = {
  radius: "medium",
  light: "indigo",
  dark: "plum",
};

export const appearanceKey = "appearance";
