"use client";

import { ExternalLink, Plus, Power, Trash2 } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useState } from "react";
import { toast } from "sonner";
import { DataList } from "@/components/dashboard/data-list";
import {
  DetailsDialog,
  DetailsList,
} from "@/components/dashboard/details-dialog";
import { PageHead } from "@/components/dashboard/page-head";
import { StatusPill } from "@/components/dashboard/status-pill";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { Link, useRouter } from "@/i18n/navigation";
import {
  deleteUser,
  exportUsers,
  setUserStatus,
  type ActionResult,
  type FailReason,
} from "@/lib/actions";
import { downloadCsv } from "@/lib/csv";
import type { ListQuery } from "@/lib/list-query";
import type { Page, Role, UserStatus } from "@/lib/types";

import { useCloseOnLeave } from "@/lib/use-close-on-leave";

export type UserRow = {
  id: string;
  name: string;
  email: string;
  role: Role;
  status: UserStatus;
  joinedLabel: string;
};

const grid = "lg:grid-cols-[1.6fr_1.6fr_0.8fr_1fr_1fr_80px]";
const tone = {
  active: "success",
  invited: "warning",
  inactive: "neutral",
} as const;

function Avatar({ name, large }: { name: string; large?: boolean }) {
  return (
    <span
      aria-hidden
      className={`grid shrink-0 place-items-center rounded-full bg-primary/10 font-extrabold text-primary ${large ? "size-20 text-3xl shadow-xl" : "size-11 text-lg"}`}
    >
      {name[0]}
    </span>
  );
}

export function UsersTable({
  page,
  query,
}: {
  page: Page<UserRow>;
  query: ListQuery;
}) {
  const t = useTranslations("dashboard");
  const common = useTranslations("common");
  const locale = useLocale();
  const router = useRouter();
  // Changes made on this screen, laid over the data from the server (the demo
  // data never changes). `null` marks a deleted row.
  const [changes, setChanges] = useState<Record<string, UserStatus | null>>({});
  const rows = page.data.flatMap((row) => {
    const change = changes[row.id];
    if (change === null) return [];
    return [change ? { ...row, status: change } : row];
  });
  const [selected, setSelected] = useState<UserRow | null>(null);
  const [removing, setRemoving] = useState<UserRow | null>(null);
  useCloseOnLeave(() => {
    setSelected(null);
    setRemoving(null);
  });

  const messages: Partial<Record<FailReason, string>> = {
    forbidden: t("forbidden"),
    expired: t("sessionExpired"),
  };

  /** Applies a change on screen once the server accepted it. */
  async function apply(
    id: string,
    next: UserStatus | null,
    action: Promise<ActionResult>,
  ) {
    const result = await action;
    if (!result.ok) {
      toast.error(messages[result.reason] ?? t("actionFailed"));
      return false;
    }
    setChanges((current) => ({ ...current, [id]: next }));
    router.refresh();
    return true;
  }

  async function exportCsv() {
    try {
      const users = await exportUsers();
      downloadCsv("users.csv", [
        [t("name"), t("email"), t("role"), t("status"), t("joined")],
        ...users.map((user) => [
          user.name[locale],
          user.email,
          t(user.role),
          t(user.status),
          user.joined,
        ]),
      ]);
    } catch {
      toast.error(t("actionFailed"));
    }
  }

  function toggle(row: UserRow) {
    const next = row.status === "active" ? "inactive" : "active";
    return apply(row.id, next, setUserStatus(row.id, next));
  }

  async function remove() {
    const target = removing;
    if (!target) return;
    setRemoving(null);
    if (await apply(target.id, null, deleteUser(target.id))) {
      toast.success(t("deleted"));
    }
  }

  return (
    <>
      <PageHead title={t("users")} subtitle={t("usersSubtitle")}>
        <button
          type="button"
          onClick={exportCsv}
          className="flex items-center gap-2 rounded-2xl border bg-card px-5 py-2.5 text-sm font-bold shadow-sm transition hover:border-emerald-500 hover:text-emerald-600"
        >
          <ExternalLink className="size-4" />
          {t("export")}
        </button>
        <Link
          href="/dashboard/users/new"
          className="flex items-center gap-2 rounded-2xl bg-primary px-6 py-2.5 text-sm font-extrabold text-white shadow-lg transition-all hover:-translate-y-0.5 hover:bg-primary/90"
        >
          <Plus className="size-5" />
          {t("addUser")}
        </Link>
      </PageHead>

      <DataList
        page={{ ...page, data: rows }}
        query={query}
        gridClass={grid}
        searchPlaceholder={t("search")}
        emptyText={t("noResults")}
        onRowClick={setSelected}
        columns={[
          { label: t("name"), sortKey: "name" },
          { label: t("email"), sortKey: "email" },
          { label: t("role"), sortKey: "role" },
          { label: t("status"), sortKey: "status" },
          { label: t("joined"), sortKey: "joined" },
          { label: t("actions") },
        ]}
        renderRow={(row) => (
          <>
            <button
              type="button"
              className="col-span-2 flex min-w-0 items-center gap-3 text-start lg:col-span-1"
            >
              <Avatar name={row.name} />
              <span className="truncate font-extrabold">{row.name}</span>
            </button>
            <bdi
              dir="ltr"
              className="truncate text-sm text-muted-foreground rtl:text-right"
            >
              {row.email}
            </bdi>
            <span className="text-sm font-bold">{t(row.role)}</span>
            <StatusPill tone={tone[row.status]}>{t(row.status)}</StatusPill>
            <span className="text-sm text-muted-foreground">
              {row.joinedLabel}
            </span>
            {/* Clicks here must not open the details dialog. */}
            <div className="flex gap-1" onClick={(e) => e.stopPropagation()}>
              <button
                type="button"
                aria-label={t("toggleStatus")}
                onClick={() => toggle(row)}
                className="grid size-8 place-items-center rounded-lg text-emerald-600 hover:bg-emerald-500/10"
              >
                <Power className="size-4" />
              </button>
              <button
                type="button"
                aria-label={t("delete")}
                onClick={() => setRemoving(row)}
                className="grid size-8 place-items-center rounded-lg text-red-500 hover:bg-red-500/10"
              >
                <Trash2 className="size-4" />
              </button>
            </div>
          </>
        )}
      />

      <DetailsDialog
        open={!!selected}
        onClose={() => setSelected(null)}
        title={t("details")}
      >
        {selected && (
          <div className="flex flex-col items-center gap-4">
            <Avatar name={selected.name} large />
            <p className="text-xl font-extrabold">{selected.name}</p>
            <div className="w-full">
              <DetailsList
                items={[
                  [t("email"), selected.email],
                  [t("role"), t(selected.role)],
                  [t("status"), t(selected.status)],
                  [t("joined"), selected.joinedLabel],
                ]}
              />
            </div>
          </div>
        )}
      </DetailsDialog>

      <Dialog open={!!removing} onOpenChange={() => setRemoving(null)}>
        <DialogContent closeLabel={common("close")}>
          <DialogTitle>{t("delete")}</DialogTitle>
          <DialogDescription>
            {t("confirmDelete", { name: removing?.name ?? "" })}
          </DialogDescription>
          <Button
            className="h-11 w-full rounded-xl bg-[#e7515a] text-white hover:bg-[#e7515a]/90"
            onClick={remove}
          >
            {t("delete")}
          </Button>
        </DialogContent>
      </Dialog>
    </>
  );
}
