import { Mail, MapPin, Phone } from "lucide-react";
import type { Metadata } from "next";
import { useTranslations } from "next-intl";
import { Container, PageHero } from "@/components/shared/section";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { siteConfig } from "@/config/site";
import { pageMetadata } from "@/lib/seo";
import { ContactForm } from "./contact-form";

export function generateMetadata(): Promise<Metadata> {
  return pageMetadata("contact", "/contact");
}

export default function ContactPage() {
  const t = useTranslations("contact");
  const info = [
    { label: t("email"), value: siteConfig.email, icon: Mail, ltr: true },
    { label: t("phone"), value: siteConfig.phone, icon: Phone, ltr: true },
    { label: t("addressLabel"), value: t("address"), icon: MapPin },
  ];

  return (
    <>
      <PageHero title={t("title")} subtitle={t("subtitle")} />
      <Container className="grid gap-4 pb-16 lg:grid-cols-[2fr_1fr]">
        <Card>
          <CardContent>
            <ContactForm />
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>{t("infoTitle")}</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            {info.map(({ label, value, icon: Icon, ltr }) => (
              <div key={label} className="flex items-start gap-3">
                <Icon className="mt-0.5 size-5 text-primary" />
                <div>
                  <p className="text-muted-foreground">{label}</p>
                  <p>
                    <bdi dir={ltr ? "ltr" : undefined}>{value}</bdi>
                  </p>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </Container>
    </>
  );
}
