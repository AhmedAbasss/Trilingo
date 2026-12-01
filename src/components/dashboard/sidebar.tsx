"use client";

import {
  LayoutDashboard,
  Package,
  Palette,
  Settings,
  ShoppingCart,
  Users,
} from "lucide-react";
import { useTranslations } from "next-intl";
import { siteConfig } from "@/config/site";
import { Link, usePathname } from "@/i18n/navigation";
import { cn } from "@/lib/utils";

const sections = [
  {
    title: "mainMenu",
    items: [
      { key: "overview", href: "/dashboard", icon: LayoutDashboard },
      { key: "products", href: "/dashboard/products", icon: Package },
      {
        key: "orders",
        href: "/dashboard/orders",
        icon: ShoppingCart,
        count: 4,
      },
    ],
  },
  {
    title: "management",
    items: [{ key: "users", href: "/dashboard/users", icon: Users }],
  },
  {
    title: "system",
    items: [
      { key: "settings", href: "/dashboard/settings", icon: Settings },
      { key: "design", href: "/dashboard/design", icon: Palette },
    ],
  },
] as const;

/** Floating card used by both the desktop sidebar and the mobile drawer. */
type Props = {
  /** Demo data in use: its order count is shown as a badge. */
  demo: boolean;
  onNavigate?: () => void;
};

export function SidebarContent({ demo, onNavigate }: Props) {
  const t = useTranslations("dashboard");
  const pathname = usePathname();

  return (
    <div className="relative flex h-full flex-col overflow-hidden rounded-3xl border border-white/40 bg-sidebar shadow-[0_20px_50px_rgba(0,0,0,0.08)] xl:rounded-[min(calc(var(--radius)*4),2.5rem)] dark:border-white/10 dark:shadow-[0_20px_50px_rgba(0,0,0,0.3)]">
      <div
        aria-hidden
        className="pointer-events-none absolute -start-10 -top-10 size-32 rounded-full bg-primary/20 blur-[80px]"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -end-10 -top-10 size-32 rounded-full bg-brand-accent/20 blur-[80px]"
      />

      <Link
        href="/"
        className="relative flex shrink-0 flex-col items-center px-6 pt-5 pb-2 text-center"
      >
        <span
          aria-hidden
          className="flex size-12 items-center justify-center rounded-2xl bg-linear-to-br from-brand to-brand-accent text-2xl font-black text-white shadow-lg shadow-brand/30"
        >
          {siteConfig.name[0]}
        </span>
        <span dir="ltr" className="mt-2 text-xl font-black tracking-tight">
          {siteConfig.name}
        </span>
        <span className="text-xs text-muted-foreground">{t("appName")}</span>
      </Link>

      <nav className="relative min-h-0 flex-1 [scrollbar-width:thin] overflow-y-auto pb-8">
        {sections.map((section) => (
          <div key={section.title}>
            <p className="px-6 pt-5 pb-2 text-[11px] font-black tracking-[0.2em] text-muted-foreground uppercase">
              {t(section.title)}
            </p>
            <ul>
              {section.items.map((item) => {
                const active =
                  item.href === "/dashboard"
                    ? pathname === item.href
                    : pathname.startsWith(item.href);
                const Icon = item.icon;

                return (
                  <li key={item.key} className="mb-0.5 px-3">
                    <Link
                      href={item.href}
                      onClick={onNavigate}
                      aria-current={active ? "page" : undefined}
                      className={cn(
                        "group flex items-center justify-between rounded-lg px-2.5 py-2 transition-all duration-150",
                        active
                          ? "bg-linear-to-br from-brand/20 to-brand/5 text-highlight shadow-sm"
                          : "text-muted-foreground hover:bg-accent hover:text-highlight",
                      )}
                    >
                      <span className="flex items-center gap-2.5">
                        <span
                          className={cn(
                            "grid size-8 shrink-0 place-items-center rounded-lg transition-all duration-150",
                            active
                              ? "bg-linear-to-br from-brand to-brand-accent text-white shadow-md shadow-brand/40"
                              : "bg-muted group-hover:bg-brand/10 dark:bg-white/5",
                          )}
                        >
                          <Icon className="size-[18px]" />
                        </span>
                        <span className="text-sm font-semibold">
                          {t(item.key)}
                        </span>
                      </span>
                      {demo && "count" in item && (
                        <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-[#e7515a] px-1.5 text-[10px] font-bold text-white">
                          {item.count}
                        </span>
                      )}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>
    </div>
  );
}
