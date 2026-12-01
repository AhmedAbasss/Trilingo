"use client";

import { Check, Moon, RotateCcw, Sun } from "lucide-react";
import { useTranslations } from "next-intl";
import { useTheme } from "next-themes";
import { useAppearance } from "@/components/shared/appearance";
import { Button } from "@/components/ui/button";
import {
  darkPalettes,
  defaultAppearance,
  lightPalettes,
  radiusOptions,
} from "@/config/appearance";
import { cn } from "@/lib/utils";

/** Preview colors only; the real values live in `globals.css`. */
const swatches = {
  indigo: ["#413bce", "#805dca", "#f5f3ff"],
  emerald: ["#047857", "#14b8a6", "#f0fdf6"],
  sunset: ["#c2410c", "#f59e0b", "#fff7f1"],
  plum: ["#5b54e0", "#0e1726", "#241d2f"],
  midnight: ["#2563eb", "#0e1726", "#060818"],
  graphite: ["#0f766e", "#27272a", "#18181b"],
};

const radiusPreview = {
  none: "0px",
  small: "5px",
  medium: "12px",
  large: "24px",
};

const card = "rounded-2xl bg-card p-5 shadow-sm";
const option =
  "flex flex-col items-center gap-2 rounded-xl border-2 p-3 text-sm font-bold transition hover:border-primary/50";

export function AppearancePanel() {
  const t = useTranslations("design");
  const [appearance, update] = useAppearance();
  const { setTheme } = useTheme();

  const groups = [
    { mode: "light", palettes: lightPalettes, icon: Sun },
    { mode: "dark", palettes: darkPalettes, icon: Moon },
  ] as const;

  return (
    <>
      <section className={card}>
        <h2 className="font-extrabold">{t("corners")}</h2>
        <p className="mb-4 text-sm text-muted-foreground">{t("cornersHint")}</p>
        <div className="grid grid-cols-2 gap-3 sm:max-w-xl sm:grid-cols-4">
          {radiusOptions.map((value) => (
            <button
              key={value}
              type="button"
              aria-pressed={appearance.radius === value}
              onClick={() => update({ radius: value })}
              className={cn(
                option,
                appearance.radius === value && "border-primary bg-primary/5",
              )}
            >
              {/* Inline style: the preview must ignore the current setting. */}
              <span
                aria-hidden
                data-preview={value}
                className="size-12 border-s-4 border-t-4 border-primary bg-primary/10"
                style={{ borderStartStartRadius: radiusPreview[value] }}
              />
              {t(`radius_${value}`)}
            </button>
          ))}
        </div>
      </section>

      {groups.map(({ mode, palettes, icon: Icon }) => (
        <section key={mode} className={card}>
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="flex items-center gap-2 font-extrabold">
                <Icon className="size-4" />
                {t(`${mode}Colors`)}
              </h2>
              <p className="text-sm text-muted-foreground">{t("colorsHint")}</p>
            </div>
            <Button variant="outline" onClick={() => setTheme(mode)}>
              {t(`preview_${mode}`)}
            </Button>
          </div>
          <div className="grid grid-cols-3 gap-3 sm:max-w-xl">
            {palettes.map((palette) => {
              const active = appearance[mode] === palette;

              return (
                <button
                  key={palette}
                  type="button"
                  aria-pressed={active}
                  onClick={() => {
                    update({ [mode]: palette });
                    // Show the result straight away.
                    setTheme(mode);
                  }}
                  className={cn(
                    option,
                    active && "border-primary bg-primary/5",
                  )}
                >
                  <span aria-hidden className="flex">
                    {swatches[palette].map((color) => (
                      <span
                        key={color}
                        className="-ms-2 size-8 rounded-full border-2 border-card first:ms-0"
                        style={{ background: color }}
                      />
                    ))}
                  </span>
                  <span className="flex items-center gap-1">
                    {active && <Check className="size-3.5" />}
                    {t(`palette_${palette}`)}
                  </span>
                  {defaultAppearance[mode] === palette && (
                    <span className="text-[11px] text-muted-foreground">
                      {t("templateDefault")}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </section>
      ))}

      <section className={cn(card, "flex flex-wrap items-center gap-3")}>
        <p className="me-auto text-sm text-muted-foreground">{t("saved")}</p>
        <Button variant="outline" onClick={() => setTheme("system")}>
          {t("followSystem")}
        </Button>
        <Button variant="outline" onClick={() => update(defaultAppearance)}>
          <RotateCcw />
          {t("reset")}
        </Button>
      </section>
    </>
  );
}
