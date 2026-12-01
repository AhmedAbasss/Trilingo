import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import type { Locale } from "@/i18n/config";
import { ApiError, apiFetch, usingApi } from "./api";
import { demoFinance, demoOrders, demoProducts, demoUsers } from "./demo-data";
import type { Finance } from "./finance";
import { PAGE_SIZE, pageOf, type ListQuery } from "./list-query";
import { ACCESS_COOKIE } from "./session";
import { toOrder, toProduct, toUser } from "./api-mappers";
import type { ApiOrder, ApiProduct, ApiUser } from "./api-mappers";
import type { Order, Page, Product, User } from "./types";

/**
 * The one place pages get data from. With `API_URL` set it calls the backend;
 * without it, the built-in demo data is returned and no backend is needed.
 */

/** An authenticated GET. A rejected token sends the visitor to sign in. */
async function read<T>(path: string, locale: Locale): Promise<T> {
  const token = (await cookies()).get(ACCESS_COOKIE)?.value;
  try {
    return await apiFetch<T>(path, { token });
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) {
      redirect(`/${locale}/login`);
    }
    throw error;
  }
}

async function readPage<Api, Row>(
  path: string,
  locale: Locale,
  query: ListQuery,
  sortBy: Record<string, string>,
  map: (row: Api) => Row,
  filters: Record<string, string> = {},
): Promise<Page<Row>> {
  const params = new URLSearchParams({
    skip: String(query.page),
    take: String(PAGE_SIZE),
    ...filters,
    ...(query.search && { search: query.search }),
    ...(query.sort && {
      sortBy: sortBy[query.sort],
      sortDirection: query.dir,
    }),
  });
  const page = await read<Page<Api>>(`${path}?${params}`, locale);
  return { ...page, data: page.data.map(map) };
}

export async function getUsers(
  query: ListQuery,
  locale: Locale,
): Promise<Page<User>> {
  if (!usingApi()) {
    return pageOf(demoUsers, query, {
      locale,
      searchText: (user) => `${user.name[locale]} ${user.email}`,
      sorters: {
        name: (user) => user.name[locale],
        email: (user) => user.email,
        role: (user) => user.role,
        status: (user) => user.status,
        joined: (user) => user.joined,
      },
    });
  }
  return readPage<ApiUser, User>(
    "/users",
    locale,
    query,
    {
      name: "full_name",
      email: "email",
      role: "role",
      status: "status",
      joined: "createdAt",
    },
    toUser,
  );
}

export async function getProducts(
  query: ListQuery,
  locale: Locale,
): Promise<Page<Product>> {
  if (!usingApi()) {
    return pageOf(demoProducts, query, {
      locale,
      searchText: (row) => `${row.name[locale]} ${row.sku} ${row.brand}`,
      sorters: {
        name: (row) => row.name[locale],
        category: (row) => row.category[locale],
        brand: (row) => row.brand,
        stock: (row) => row.stock,
        price: (row) => row.price,
      },
    });
  }
  return readPage<ApiProduct, Product>(
    "/products",
    locale,
    query,
    {
      name: `name_${locale}`,
      category: "category",
      brand: "brand",
      stock: "stock",
      price: "price",
    },
    toProduct,
  );
}

export const orderTabs = ["all", "paid", "unpaid"] as const;
export type OrderTab = (typeof orderTabs)[number];

const inTab = (order: Order, tab: OrderTab) =>
  tab === "all" || order.paid === (tab === "paid");

const tabFilters: Record<OrderTab, Record<string, string>> = {
  all: {},
  paid: { status: "CONFIRMED", is_paid: "true" },
  unpaid: { status: "CONFIRMED", is_paid: "false" },
};

export async function getOrders(
  query: ListQuery,
  tab: OrderTab,
  locale: Locale,
): Promise<Page<Order>> {
  if (!usingApi()) {
    return pageOf(
      demoOrders.filter((order) => inTab(order, tab)),
      query,
      {
        locale,
        searchText: (row) => `${row.number} ${row.customer[locale]}`,
        sorters: {
          number: (row) => row.number,
          customer: (row) => row.customer[locale],
          total: (row) => row.total,
          date: (row) => row.date,
          status: (row) => String(row.paid),
        },
      },
    );
  }
  return readPage<ApiOrder, Order>(
    "/orders",
    locale,
    query,
    {
      number: "number",
      customer: "customer",
      total: "total",
      date: "ordered_at",
      status: "status",
    },
    toOrder,
    tabFilters[tab],
  );
}

/** How many orders each tab holds. */
export async function getOrderCounts(locale: Locale) {
  const entries = await Promise.all(
    orderTabs.map(async (tab) => {
      if (!usingApi()) {
        return [tab, demoOrders.filter((o) => inTab(o, tab)).length] as const;
      }
      const params = new URLSearchParams({ take: "1", ...tabFilters[tab] });
      const page = await read<Page<ApiOrder>>(`/orders?${params}`, locale);
      return [tab, page.totalCount] as const;
    }),
  );
  return Object.fromEntries(entries) as Record<OrderTab, number>;
}

export async function getFinance(locale: Locale): Promise<Finance> {
  if (!usingApi()) return demoFinance;
  return read<Finance>("/reports/overview", locale);
}

/** The signed-in account, or `null` in demo mode. Fetched once per request. */
export const getMe = cache(async (locale: Locale) => {
  if (!usingApi()) return null;
  return toUser(await read<ApiUser>("/auth/me", locale));
});
