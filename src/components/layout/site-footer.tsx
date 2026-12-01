import { useTranslations } from "next-intl";
import { Logo } from "@/components/shared/logo";
import { Container } from "@/components/shared/section";
import { marketingNav, siteConfig } from "@/config/site";
import { Link } from "@/i18n/navigation";

export function SiteFooter() {
  const t = useTranslations();

  return (
    <footer className="mt-auto border-t bg-muted">
      <Container className="flex flex-col items-center gap-4 py-8 text-sm sm:flex-row sm:justify-between">
        <Logo />
        <nav className="flex flex-wrap justify-center gap-4">
          {marketingNav.map((item) => (
            <Link
              key={item.key}
              href={item.href}
              className="text-muted-foreground hover:text-foreground"
            >
              {t(`nav.${item.key}`)}
            </Link>
          ))}
        </nav>
        <p className="text-muted-foreground">
          © {siteConfig.name}. {t("common.rights")}
        </p>
      </Container>
    </footer>
  );
}
