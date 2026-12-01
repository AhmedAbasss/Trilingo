import {
  ArrowRight,
  FlaskConical,
  FormInput,
  Languages,
  Search,
  SunMoon,
  TextAlignStart,
} from "lucide-react";
import type { Metadata } from "next";
import { useLocale, useTranslations } from "next-intl";
import { JsonLd } from "@/components/shared/json-ld";
import { Container } from "@/components/shared/section";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { siteConfig } from "@/config/site";
import { Link } from "@/i18n/navigation";
import { formatNumber } from "@/lib/format";
import { pageMetadata } from "@/lib/seo";
import { localeUrl } from "@/lib/urls";

export function generateMetadata(): Promise<Metadata> {
  return pageMetadata("home", "/");
}

const features = [
  { key: "i18n", icon: Languages },
  { key: "rtl", icon: TextAlignStart },
  { key: "theme", icon: SunMoon },
  { key: "seo", icon: Search },
  { key: "forms", icon: FormInput },
  { key: "quality", icon: FlaskConical },
] as const;

const stats = [
  { key: "languages", value: 3 },
  { key: "pages", value: 14 },
  { key: "directions", value: 2 },
  { key: "typed", value: 100 },
] as const;

const testimonials = ["first", "second", "third"] as const;

export default function HomePage() {
  const t = useTranslations();
  const locale = useLocale();

  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": "Organization",
              name: siteConfig.name,
              url: siteConfig.url,
              email: siteConfig.email,
            },
            {
              "@type": "WebSite",
              name: siteConfig.name,
              url: localeUrl(locale, "/"),
              inLanguage: locale,
            },
          ],
        }}
      />

      <section className="bg-linear-to-b from-accent to-background">
        <Container className="flex flex-col items-center gap-6 py-20 text-center sm:py-28">
          <Badge variant="outline" dir="ltr">
            {t("home.badge")}
          </Badge>
          <h1 className="max-w-3xl text-4xl leading-tight font-bold text-primary sm:text-6xl sm:leading-tight">
            {t("home.title")}
          </h1>
          <p className="max-w-2xl text-lg text-muted-foreground">
            {t("home.subtitle")}
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            <Button asChild size="lg">
              <Link href="/register">
                {t("common.getStarted")}
                <ArrowRight className="rtl:rotate-180" />
              </Link>
            </Button>
            <Button asChild size="lg" variant="outline">
              <Link href="/dashboard">{t("home.viewDashboard")}</Link>
            </Button>
          </div>
        </Container>
      </section>

      <Container className="py-16">
        <h2 className="text-center text-3xl font-bold">
          {t("home.featuresTitle")}
        </h2>
        <p className="mt-2 text-center text-muted-foreground">
          {t("home.featuresSubtitle")}
        </p>
        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {features.map(({ key, icon: Icon }) => (
            <Card key={key}>
              <CardHeader>
                <Icon className="mb-2 size-7 text-primary" />
                <CardTitle>{t(`home.features.${key}.title`)}</CardTitle>
                <CardDescription>
                  {t(`home.features.${key}.body`)}
                </CardDescription>
              </CardHeader>
            </Card>
          ))}
        </div>
      </Container>

      <section className="bg-muted">
        <Container>
          <dl className="grid grid-cols-2 gap-6 py-12 text-center md:grid-cols-4">
            {stats.map(({ key, value }) => (
              <div key={key} className="flex flex-col-reverse gap-1">
                <dt className="text-sm text-muted-foreground">
                  {t(`home.stats.${key}`)}
                </dt>
                <dd className="text-4xl font-bold text-primary">
                  {formatNumber(value, locale)}
                </dd>
              </div>
            ))}
          </dl>
        </Container>
      </section>

      <Container className="py-16">
        <h2 className="text-center text-3xl font-bold">
          {t("home.testimonialsTitle")}
        </h2>
        <p className="mt-2 text-center text-sm text-muted-foreground">
          {t("home.testimonialsNote")}
        </p>
        <div className="mt-10 grid gap-4 md:grid-cols-3">
          {testimonials.map((key) => (
            <Card key={key}>
              <CardContent className="flex h-full flex-col justify-between gap-4">
                <blockquote>{t(`home.testimonials.${key}.quote`)}</blockquote>
                <footer className="text-sm">
                  <span className="font-semibold">
                    {t(`home.testimonials.${key}.name`)}
                  </span>
                  <span className="block text-muted-foreground">
                    {t(`home.testimonials.${key}.role`)}
                  </span>
                </footer>
              </CardContent>
            </Card>
          ))}
        </div>
      </Container>

      <Container className="pb-16">
        <div className="flex flex-col items-center gap-4 rounded-2xl bg-linear-to-br from-brand to-brand-accent p-10 text-center text-white">
          <h2 className="text-3xl font-bold">{t("home.ctaTitle")}</h2>
          <p>{t("home.ctaBody")}</p>
          <Button asChild size="lg" variant="secondary">
            <Link href="/contact">{t("nav.contact")}</Link>
          </Button>
        </div>
      </Container>
    </>
  );
}
