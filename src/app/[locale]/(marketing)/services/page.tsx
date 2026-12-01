import { Globe, Languages, PenTool, Search } from "lucide-react";
import type { Metadata } from "next";
import { useTranslations } from "next-intl";
import { Container, PageHero } from "@/components/shared/section";
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { pageMetadata } from "@/lib/seo";

export function generateMetadata(): Promise<Metadata> {
  return pageMetadata("services", "/services");
}

const services = [
  { key: "web", icon: Globe },
  { key: "design", icon: PenTool },
  { key: "localization", icon: Languages },
  { key: "seo", icon: Search },
] as const;

export default function ServicesPage() {
  const t = useTranslations("services");

  return (
    <>
      <PageHero title={t("title")} subtitle={t("subtitle")} />
      <Container className="grid gap-4 pb-16 sm:grid-cols-2">
        {services.map(({ key, icon: Icon }) => (
          <Card key={key}>
            <CardHeader>
              <Icon className="mb-2 size-7 text-primary" />
              <CardTitle>{t(`${key}.title`)}</CardTitle>
              <CardDescription>{t(`${key}.body`)}</CardDescription>
            </CardHeader>
          </Card>
        ))}
      </Container>
    </>
  );
}
