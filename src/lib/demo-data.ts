import demo from "@/data/demo.json";
import type { Finance } from "./finance";
import type { Order, Product, Role, User, UserStatus } from "./types";

/** Placeholder data, used while `API_URL` is empty. */
export const demoUsers: User[] = demo.users.map((user) => ({
  ...user,
  id: String(user.id),
  role: user.role as Role,
  status: user.status as UserStatus,
}));

export const demoProducts: Product[] = demo.products.map((product) => ({
  ...product,
  id: String(product.id),
}));

export const demoOrders: Order[] = demo.orders.map((order) => ({
  ...order,
  id: String(order.id),
  status: "confirmed",
}));

export const demoFinance: Finance = demo.finance;
