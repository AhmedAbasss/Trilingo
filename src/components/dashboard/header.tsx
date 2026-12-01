"use client";

import { Bell, LogOut, Menu, Monitor, Moon, Sun, UserCog } from "lucide-react";
import { useTranslations } from "next-intl";
import { useTheme } from "next-themes";
import { useSyncExternalStore, useState } from "react";
import { LocaleSwitcher } from "@/components/shared/locale-switcher";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { siteConfig } from "@/config/site";
import { Link, useRouter } from "@/i18n/navigation";
import { signOut } from "@/lib/actions";

import { useCloseOnLeave } from "@/lib/use-close-on-leave";

const roundButton =
  "relative flex size-9 items-center justify-center rounded-full bg-muted/70 transition hover:bg-muted hover:text-primary";

const order = ["light", "dark", "system"] as const;
const icons = { light: Sun, dark: Moon, system: Monitor };
const subscribe = () => () => {};

/** One button that cycles light → dark → system. */
function ThemeCycle() {
  const t = useTranslations("common");
  const { theme, setTheme } = useTheme();
  // The stored theme is only known in the browser.
  const mounted = useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
  const current = mounted
    ? ((theme ?? "system") as keyof typeof icons)
    : "light";
  const Icon = icons[current];

  return (
    <button
      type="button"
      className={roundButton}
      aria-label={`${t("theme")}: ${t(current)}`}
      onClick={() => setTheme(order[(order.indexOf(current) + 1) % 3])}
    >
      <Icon className="size-5" />
    </button>
  );
}

export function DashboardHeader({
  source,
  account,
  onMenu,
}: {
  source: "api" | "demo";
  account: React.ReactNode;
  onMenu: () => void;
}) {
  const t = useTranslations();
  const router = useRouter();
  const [menu, setMenu] = useState<"notifications" | "profile" | null>(null);
  useCloseOnLeave(() => setMenu(null));
  const menuProps = (name: "notifications" | "profile") => ({
    open: menu === name,
    onOpenChange: (open: boolean) => setMenu(open ? name : null),
  });

  async function logout() {
    await signOut();
    router.push("/login");
    router.refresh();
  }

  const notifications = [
    "activitySignup",
    "activityOrder",
    "activityPayment",
  ] as const;

  return (
    <header className="px-3 pt-3 sm:px-4 xl:px-5 xl:pt-4">
      <div className="flex w-full items-center gap-2 rounded-2xl bg-sidebar px-3 py-2.5 shadow-sm sm:rounded-3xl sm:px-5 sm:py-3">
        <button
          type="button"
          className={`${roundButton} xl:hidden`}
          aria-label={t("common.menu")}
          onClick={onMenu}
        >
          <Menu className="size-5" />
        </button>
        <div className="hidden min-w-0 flex-1 xl:block">{account}</div>

        <div className="ms-auto flex items-center gap-1.5 xl:gap-2">
          <span
            data-source={source}
            className="hidden rounded-full bg-muted px-3 py-1 text-xs font-bold text-muted-foreground sm:inline"
          >
            {t(
              source === "api" ? "dashboard.sourceApi" : "dashboard.sourceDemo",
            )}
          </span>
          <DropdownMenu {...menuProps("notifications")}>
            <DropdownMenuTrigger
              className={roundButton}
              aria-label={t("dashboard.notifications")}
            >
              <Bell className="size-5" />
              <span className="absolute -end-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#e7515a] px-1 text-[10px] leading-none font-bold text-white">
                {notifications.length}
              </span>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-64">
              <DropdownMenuLabel>
                {t("dashboard.notifications")}
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              {notifications.map((key) => (
                <DropdownMenuItem key={key}>
                  <span className="size-2 rounded-full bg-primary" />
                  {t(`dashboard.${key}`)}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
          <ThemeCycle />
          <LocaleSwitcher compact />
          <DropdownMenu {...menuProps("profile")}>
            <DropdownMenuTrigger
              aria-label={t("dashboard.profile")}
              className="flex size-9 items-center justify-center rounded-full bg-primary text-sm font-bold text-white"
            >
              {siteConfig.name[0]}
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56">
              <DropdownMenuLabel>{account}</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem asChild>
                <Link href="/dashboard/settings">
                  <UserCog />
                  {t("dashboard.updateProfile")}
                </Link>
              </DropdownMenuItem>
              {source === "api" ? (
                <DropdownMenuItem variant="destructive" onSelect={logout}>
                  <LogOut className="rtl:-scale-x-100" />
                  {t("dashboard.logout")}
                </DropdownMenuItem>
              ) : (
                <DropdownMenuItem asChild variant="destructive">
                  <Link href="/login">
                    <LogOut className="rtl:-scale-x-100" />
                    {t("dashboard.logout")}
                  </Link>
                </DropdownMenuItem>
              )}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </header>
  );
}
