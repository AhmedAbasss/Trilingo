import type { Metadata } from "next";
import { getLocale } from "next-intl/server";
import { Suspense } from "react";
import { Forbidden } from "@/components/dashboard/forbidden";
import { ApiError } from "@/lib/api";
import { getUsers } from "@/lib/data";
import { formatDate } from "@/lib/format";
import { parseListQuery } from "@/lib/list-query";
import { pageMetadata } from "@/lib/seo";
import { UsersTable } from "./users-table";
import Loading from "../loading";

export function generateMetadata(): Promise<Metadata> {
  return pageMetadata("users", "/dashboard/users", { index: false });
}

const sortKeys = ["name", "email", "role", "status", "joined"];

type Props = PageProps<"/[locale]/dashboard/users">;

export default function UsersPage({ searchParams }: Props) {
  // The URL, and the records it selects, are only known per request. Streaming
  // them lets a navigation to this page show something at once.
  return (
    <Suspense fallback={<Loading />}>
      <Users searchParams={searchParams} />
    </Suspense>
  );
}

async function Users({ searchParams }: Pick<Props, "searchParams">) {
  const locale = await getLocale();
  const query = parseListQuery(await searchParams, sortKeys);

  let page;
  try {
    page = await getUsers(query, locale);
  } catch (error) {
    // Only administrators may list users.
    if (error instanceof ApiError && error.status === 403) {
      return <Forbidden />;
    }
    throw error;
  }

  // Resolve names and format dates on the server (see `lib/format.ts`).
  const data = page.data.map((user) => ({
    ...user,
    name: user.name[locale],
    joinedLabel: formatDate(user.joined, locale),
  }));

  return <UsersTable page={{ ...page, data }} query={query} />;
}
