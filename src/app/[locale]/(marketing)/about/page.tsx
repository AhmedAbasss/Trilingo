import { Eye, HeartHandshake, Target } from "lucide-react";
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
  return pageMetadata("about", "/about");
}

const blocks = [
  { title: "missionTitle", body: "missionBody", icon: Target },
  { title: "visionTitle", body: "visionBody", icon: Eye },
  { title: "valuesTitle", body: "valuesBody", icon: HeartHandshake },
] as const;

export default function AboutPage() {
  const t = useTranslations("about");

  return (
    <>
      <PageHero title={t("title")} subtitle={t("subtitle")} />
      <Container className="grid gap-4 pb-16 md:grid-cols-3">
        {blocks.map(({ title, body, icon: Icon }) => (
          <Card key={title}>
            <CardHeader>
              <Icon className="mb-2 size-7 text-primary" />
              <CardTitle>{t(title)}</CardTitle>
              <CardDescription>{t(body)}</CardDescription>
            </CardHeader>
          </Card>
        ))}
      </Container>
    </>
  );
}
