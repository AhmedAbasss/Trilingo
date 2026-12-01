import type { Locale } from "@/i18n/config";

export type LocalizedText = Record<Locale, string>;
export type Role = "admin" | "editor" | "viewer";
export type UserStatus = "active" | "invited" | "inactive";
export type OrderStatus = "draft" | "confirmed" | "cancelled";

export type User = {
  id: string;
  name: LocalizedText;
  email: string;
  role: Role;
  status: UserStatus;
  joined: string;
};

export type Product = {
  id: string;
  sku: string;
  name: LocalizedText;
  category: LocalizedText;
  brand: string;
  stock: number;
  price: number;
  active: boolean;
};

export type Order = {
  id: string;
  number: string;
  customer: LocalizedText;
  total: number;
  paid: boolean;
  status: OrderStatus;
  date: string;
};

/** One page of a list, in the API's shape. */
export type Page<T> = { data: T[]; totalCount: number; pageCount: number };
