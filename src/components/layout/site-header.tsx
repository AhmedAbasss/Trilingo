import { useTranslations } from "next-intl";
import { LocaleSwitcher } from "@/components/shared/locale-switcher";
import { Logo } from "@/components/shared/logo";
import { Container } from "@/components/shared/section";
import { ThemeToggle } from "@/components/shared/theme-toggle";
import { Button } from "@/components/ui/button";
import { marketingNav } from "@/config/site";
import { Link } from "@/i18n/navigation";
import { MobileNav } from "./mobile-nav";
import { NavLink } from "./nav-link";

export function SiteHeader() {
  const t = useTranslations();

  return (
    <header className="sticky top-0 z-40 border-b bg-background/85 backdrop-blur">
      <Container className="flex h-16 items-center gap-2">
        <MobileNav />
        <Logo />
        <nav className="ms-6 hidden items-center gap-1 md:flex">
          {marketingNav.map((item) => (
            <NavLink key={item.key} href={item.href}>
              {t(`nav.${item.key}`)}
            </NavLink>
          ))}
        </nav>
        <div className="ms-auto flex items-center gap-1">
          <LocaleSwitcher />
          <ThemeToggle />
          <Button asChild className="hidden sm:inline-flex">
            <Link href="/login">{t("common.login")}</Link>
          </Button>
        </div>
      </Container>
    </header>
  );
}
