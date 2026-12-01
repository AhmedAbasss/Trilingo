import type { Metadata } from "next";
import { useTranslations } from "next-intl";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { pageMetadata } from "@/lib/seo";
import { AppearancePanel } from "./appearance-panel";

export function generateMetadata(): Promise<Metadata> {
  return pageMetadata("design", "/dashboard/design", { index: false });
}

// Full class names so Tailwind can find them.
const swatches = [
  ["brand", "bg-brand"],
  ["brand-accent", "bg-brand-accent"],
  ["primary", "bg-primary"],
  ["secondary", "bg-secondary"],
  ["accent", "bg-accent"],
  ["muted", "bg-muted"],
  ["success", "bg-success"],
  ["warning", "bg-warning"],
  ["destructive", "bg-destructive"],
  ["border", "bg-border"],
] as const;

const variants = [
  "default",
  "secondary",
  "outline",
  "ghost",
  "destructive",
] as const;

export default function DesignPage() {
  const t = useTranslations("dashboard");

  return (
    <>
      <h1 className="text-2xl font-extrabold">{t("design")}</h1>
      <div className="mt-4 flex flex-col gap-4">
        <AppearancePanel />
      </div>

      <Card className="mt-4 rounded-2xl">
        <CardHeader>
          <CardTitle>{t("colors")}</CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-2 gap-3 sm:grid-cols-5">
          {swatches.map(([name, className]) => (
            <figure key={name}>
              <div className={`h-16 rounded-lg border ${className}`} />
              <figcaption className="mt-1 font-mono text-xs" dir="ltr">
                --{name}
              </figcaption>
            </figure>
          ))}
        </CardContent>
      </Card>

      <Card className="mt-4 rounded-2xl">
        <CardHeader>
          <CardTitle>{t("typography")}</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-2">
          <p className="text-3xl font-bold">{t("sample")}</p>
          <p className="text-lg font-medium">{t("sample")}</p>
          <p className="text-sm text-muted-foreground">{t("sample")}</p>
        </CardContent>
      </Card>

      <Card className="mt-4 rounded-2xl">
        <CardHeader>
          <CardTitle>{t("buttons")}</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4 md:grid-cols-2">
          {(["ltr", "rtl"] as const).map((dir) => (
            <div key={dir} dir={dir} className="rounded-lg border p-3">
              <p className="mb-3 font-mono text-xs uppercase">{dir}</p>
              <div className="flex flex-wrap gap-2">
                {variants.map((variant) => (
                  <Button key={variant} variant={variant}>
                    {variant}
                  </Button>
                ))}
                <Badge>{t("active")}</Badge>
                <Badge variant="outline">{t("invited")}</Badge>
              </div>
              <p className="mt-3 border-s-4 border-primary ps-3 text-sm">
                border-s · ps
              </p>
            </div>
          ))}
        </CardContent>
      </Card>
    </>
  );
}
