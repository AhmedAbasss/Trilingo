/** Turns the API's records into the shapes the pages use. */
import type {
  LocalizedText,
  Order,
  OrderStatus,
  Product,
  Role,
  User,
  UserStatus,
} from "./types";

export type ApiUser = {
  id: string;
  email: string;
  full_name: string;
  full_name_ar: string | null;
  full_name_ku: string | null;
  role: string;
  status?: string;
  createdAt?: string;
};

export type ApiProduct = {
  id: string;
  sku: string;
  name_en: string;
  name_ar: string;
  name_ku: string;
  price: number;
  stock: number;
  is_active: boolean;
  Category: { name_en: string; name_ar: string; name_ku: string };
  Brand: { name: string };
};

export type ApiOrder = {
  id: string;
  number: string;
  status: string;
  is_paid: boolean;
  ordered_at: string;
  total: number;
  Customer: { name: string; name_ar: string | null; name_ku: string | null };
};

// A missing translation falls back to the main name.
const text = (
  en: string,
  ar: string | null,
  ku: string | null,
): LocalizedText => ({ en, ar: ar || en, ku: ku || en });

export const toUser = (row: ApiUser): User => ({
  id: row.id,
  name: text(row.full_name, row.full_name_ar, row.full_name_ku),
  email: row.email,
  role: row.role.toLowerCase() as Role,
  status: (row.status ?? "ACTIVE").toLowerCase() as UserStatus,
  joined: (row.createdAt ?? "").slice(0, 10),
});

export const toProduct = (row: ApiProduct): Product => ({
  id: row.id,
  sku: row.sku,
  name: text(row.name_en, row.name_ar, row.name_ku),
  category: text(
    row.Category.name_en,
    row.Category.name_ar,
    row.Category.name_ku,
  ),
  brand: row.Brand.name,
  stock: row.stock,
  price: row.price,
  active: row.is_active,
});

export const toOrder = (row: ApiOrder): Order => ({
  id: row.id,
  number: row.number,
  customer: text(row.Customer.name, row.Customer.name_ar, row.Customer.name_ku),
  total: row.total,
  paid: row.is_paid,
  status: row.status.toLowerCase() as OrderStatus,
  date: row.ordered_at.slice(0, 10),
});
