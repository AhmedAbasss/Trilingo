"use client";

import { useLayoutEffect } from "react";
import {
  appearanceKey,
  defaultAppearance,
  type Appearance,
} from "@/config/appearance";
import { useStoredState } from "@/lib/use-stored-state";

export function useAppearance() {
  const [stored, setStored] = useStoredState(appearanceKey, defaultAppearance);
  const appearance: Appearance = { ...defaultAppearance, ...stored };
  const update = (patch: Partial<Appearance>) =>
    setStored({ ...appearance, ...patch });

  return [appearance, update] as const;
}

/** Keeps the `data-*` attributes on <html> in step with the saved choice. */
export function AppearanceSync() {
  const [{ radius, light, dark }] = useAppearance();

  useLayoutEffect(() => {
    const { dataset } = document.documentElement;
    dataset.radius = radius;
    dataset.light = light;
    dataset.dark = dark;
  });

  return null;
}
