"use client";

import { useTranslations } from "next-intl";
import { moneyText } from "@/lib/money";

export function useMoney() {
  const t = useTranslations("overview");
  return (value: number) => moneyText(value, t("currency"));
}
